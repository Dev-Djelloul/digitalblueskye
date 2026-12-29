/*
 * Agenda Google en lecture seule. L'autorisation est demandée à part de la connexion
 * au site ; le jeton longue durée est chiffré en base et ne quitte pas le Worker API.
 */
export const CALENDAR_SCOPE = 'https://www.googleapis.com/auth/calendar.events.readonly';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';

const encoder = new TextEncoder();
const toBase64 = (bytes) => btoa(String.fromCharCode(...bytes));
const fromBase64 = (text) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));

async function key(env) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(`agenda:${env.AUTH_SESSION_SECRET}`));
  return crypto.subtle.importKey('raw', digest, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

const table = (env) => env.DB.prepare(
  'CREATE TABLE IF NOT EXISTS calendar_links (user_id TEXT PRIMARY KEY, token TEXT NOT NULL, created_at TEXT NOT NULL)'
).run();

async function readToken(env, userId) {
  await table(env);
  const row = await env.DB.prepare('SELECT token FROM calendar_links WHERE user_id = ?').bind(userId).first();
  if (!row) return '';
  const [iv, data] = row.token.split('.').map(fromBase64);
  try {
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await key(env), data));
  } catch (_) {
    return '';
  }
}

export async function saveCalendarLink(env, userId, refreshToken) {
  await table(env);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(env), encoder.encode(refreshToken)));
  await env.DB.prepare('INSERT OR REPLACE INTO calendar_links (user_id, token, created_at) VALUES (?, ?, ?)')
    .bind(userId, `${toBase64(iv)}.${toBase64(data)}`, new Date().toISOString()).run();
}

const forget = (env, userId) => env.DB.prepare('DELETE FROM calendar_links WHERE user_id = ?').bind(userId).run();

export async function hasCalendarLink(env, userId) {
  return Boolean(await readToken(env, userId));
}

export async function removeCalendarLink(env, userId, fetchImpl = fetch) {
  const token = await readToken(env, userId);
  if (token) {
    // Retire aussi l'accord chez Google ; la ligne est effacée même si cet appel échoue.
    await fetchImpl('https://oauth2.googleapis.com/revoke', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ token }).toString()
    }).catch(() => {});
  }
  await forget(env, userId);
}

// Jeton d'une heure pour une mission. Vide si l'agenda n'est pas relié.
export async function calendarAccessToken(env, userId, fetchImpl = fetch) {
  try {
    const refreshToken = await readToken(env, userId);
    if (!refreshToken) return '';
    const response = await fetchImpl(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, refresh_token: refreshToken, grant_type: 'refresh_token' }).toString()
    });
    const data = await response.json().catch(() => ({}));
    // Accord retiré ou expiré : l'agenda apparaît de nouveau comme non relié.
    if (data.error === 'invalid_grant') await forget(env, userId);
    return data.access_token || '';
  } catch (_) {
    return '';
  }
}

export async function readCalendarEvents(accessToken, { days = 7, fetchImpl = fetch, now = new Date() } = {}) {
  const span = Math.min(31, Math.max(1, Math.round(Number(days)) || 7));
  const params = new URLSearchParams({
    timeMin: now.toISOString(), timeMax: new Date(now.getTime() + span * 86400000).toISOString(),
    singleEvents: 'true', orderBy: 'startTime', maxResults: '50', timeZone: 'Europe/Paris'
  });
  const response = await fetchImpl(`https://www.googleapis.com/calendar/v3/calendars/primary/events?${params}`, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  if (!response.ok) throw new Error(`agenda_indisponible_${response.status}`);
  const format = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const allDay = new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
  const data = await response.json();
  const lines = (data.items || []).filter((event) => event.status !== 'cancelled').map((event) => {
    const when = event.start?.dateTime
      ? `${format.format(new Date(event.start.dateTime))} → ${format.format(new Date(event.end.dateTime)).split(' ').pop()}`
      : `${allDay.format(new Date(`${event.start?.date}T00:00:00Z`))}, journée entière`;
    return `- ${when} : ${String(event.summary || '(sans titre)').slice(0, 120)}${event.location ? ` (${String(event.location).slice(0, 80)})` : ''}`;
  });
  // Pour l'agenda principal, Google donne l'adresse du compte comme nom.
  return { calendar: String(data.summary || ''), days: span, today: format.format(now), lines };
}
