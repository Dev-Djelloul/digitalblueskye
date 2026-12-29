/*
 * Agenda Google : lecture par défaut, écriture accordée à part, compte par compte. L'autorisation est demandée à part de la connexion
 * au site ; le jeton longue durée est chiffré en base et ne quitte pas le Worker API.
 */
export const CALENDAR_SCOPE = 'https://www.googleapis.com/auth/calendar.events.readonly';
// Facultatif : sans lui, seul l'agenda principal est lu.
export const CALENDAR_LIST_SCOPE = 'https://www.googleapis.com/auth/calendar.calendarlist.readonly';
// Demandé seulement quand la personne coche « Créer des rendez-vous ».
export const CALENDAR_WRITE_SCOPE = 'https://www.googleapis.com/auth/calendar.events';
const API = 'https://www.googleapis.com/calendar/v3';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';

const encoder = new TextEncoder();
const toBase64 = (bytes) => btoa(String.fromCharCode(...bytes));
const fromBase64 = (text) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));

async function key(env) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(`agenda:${env.AUTH_SESSION_SECRET}`));
  return crypto.subtle.importKey('raw', digest, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

export const MAX_CALENDAR_ACCOUNTS = 12;

const table = async (env) => {
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS calendar_accounts (user_id TEXT NOT NULL, account TEXT NOT NULL, token TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY (user_id, account))').run();
  // Les agendas décochés, par compte : tout nouvel agenda est lu tant qu'il n'y figure pas.
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS calendar_hidden (user_id TEXT NOT NULL, account TEXT NOT NULL, ids TEXT NOT NULL, PRIMARY KEY (user_id, account))').run();
};

async function readHidden(env, userId) {
  const { results } = await env.DB.prepare('SELECT account, ids FROM calendar_hidden WHERE user_id = ?').bind(userId).all();
  return new Map((results || []).map((row) => [row.account, JSON.parse(row.ids)]));
}

export async function selectCalendars(env, userId, account, ids, selected) {
  await table(env);
  const hidden = new Set((await readHidden(env, userId)).get(account) || []);
  for (const id of ids) {
    if (selected) hidden.delete(id);
    else hidden.add(id);
  }
  await env.DB.prepare('INSERT OR REPLACE INTO calendar_hidden (user_id, account, ids) VALUES (?, ?, ?)')
    .bind(userId, account, JSON.stringify([...hidden].slice(0, 100))).run();
}

export async function seal(env, text) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(env), encoder.encode(text)));
  return `${toBase64(iv)}.${toBase64(data)}`;
}

export const accessTokenFor = async (env, refreshToken, fetchImpl = fetch) => {
  const response = await fetchImpl(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, refresh_token: refreshToken, grant_type: 'refresh_token' }).toString()
  }).catch(() => null);
  return response?.json().catch(() => ({}));
};

export async function unseal(env, stored) {
  const [iv, data] = stored.split('.').map(fromBase64);
  try {
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await key(env), data));
  } catch (_) {
    return '';
  }
}

// Les comptes Google reliés à ce compte du site, avec leur jeton longue durée.
async function readLinks(env, userId) {
  await table(env);
  const { results } = await env.DB.prepare('SELECT account, token FROM calendar_accounts WHERE user_id = ? ORDER BY created_at').bind(userId).all();
  const hidden = await readHidden(env, userId);
  const links = await Promise.all((results || []).map(async (row) => ({ account: row.account, token: await unseal(env, row.token), hidden: hidden.get(row.account) || [] })));
  return links.filter((link) => link.token);
}

export async function saveCalendarLink(env, userId, account, refreshToken) {
  const links = await readLinks(env, userId);
  if (links.length >= MAX_CALENDAR_ACCOUNTS && !links.some((link) => link.account === account)) return false;
  await env.DB.prepare('INSERT OR REPLACE INTO calendar_accounts (user_id, account, token, created_at) VALUES (?, ?, ?, ?)')
    .bind(userId, account, await seal(env, refreshToken), new Date().toISOString()).run();
  return true;
}

const forget = (env, userId, account) => env.DB.prepare('DELETE FROM calendar_accounts WHERE user_id = ? AND account = ?').bind(userId, account).run();

export async function removeCalendarLink(env, userId, account, fetchImpl = fetch) {
  const link = (await readLinks(env, userId)).find((item) => item.account === account);
  if (link) {
    // Retire aussi l'accord chez Google ; la ligne est effacée même si cet appel échoue.
    await fetchImpl('https://oauth2.googleapis.com/revoke', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ token: link.token }).toString()
    }).catch(() => {});
  }
  await forget(env, userId, account);
  await env.DB.prepare('DELETE FROM calendar_hidden WHERE user_id = ? AND account = ?').bind(userId, account).run();
}

const writeTable = (env) => env.DB.prepare(
  'CREATE TABLE IF NOT EXISTS calendar_write (user_id TEXT NOT NULL, account TEXT NOT NULL, token TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY (user_id, account))'
).run();

export async function writeAccounts(env, userId) {
  await writeTable(env);
  const { results } = await env.DB.prepare('SELECT account FROM calendar_write WHERE user_id = ? ORDER BY created_at').bind(userId).all();
  return (results || []).map((row) => row.account);
}

export async function saveWriteLink(env, userId, account, refreshToken) {
  await writeTable(env);
  await env.DB.prepare('INSERT OR REPLACE INTO calendar_write (user_id, account, token, created_at) VALUES (?, ?, ?, ?)')
    .bind(userId, account, await seal(env, refreshToken), new Date().toISOString()).run();
}

// Sans révocation chez Google : elle retirerait aussi l'accord de lecture du même compte.
export async function removeWriteLink(env, userId, account) {
  await writeTable(env);
  await env.DB.prepare('DELETE FROM calendar_write WHERE user_id = ? AND account = ?').bind(userId, account).run();
}

export async function writeAccessToken(env, userId, account, fetchImpl = fetch) {
  await writeTable(env);
  const row = await env.DB.prepare('SELECT token FROM calendar_write WHERE user_id = ? AND account = ?').bind(userId, account).first();
  const stored = row ? await unseal(env, row.token) : '';
  if (!stored) return '';
  const data = await accessTokenFor(env, stored, fetchImpl);
  if (data?.error === 'invalid_grant') await removeWriteLink(env, userId, account);
  return data?.access_token || '';
}

// Un jeton d'une heure par compte relié, pour une mission. Vide pour un accord expiré.
export async function calendarAccessTokens(env, userId, fetchImpl = fetch) {
  try {
    return await Promise.all((await readLinks(env, userId)).map(async ({ account, token, hidden }) => {
      const data = await accessTokenFor(env, token, fetchImpl);
      // Accord retiré ou expiré : le compte disparaît de la liste, à relier de nouveau.
      if (data?.error === 'invalid_grant') await forget(env, userId, account);
      return { account, token: data?.access_token || '', hidden };
    })).then((list) => list.filter((item) => item.token));
  } catch (_) {
    return [];
  }
}

// L'adresse du compte : l'identifiant de son agenda principal.
export async function calendarAccountOf(accessToken, fetchImpl = fetch) {
  const main = (await listCalendars(accessToken, fetchImpl).catch(() => null))?.find((item) => item.primary);
  if (main) return main.id;
  const response = await fetchImpl(`${API}/calendars/primary/events?maxResults=1`, { headers: { Authorization: `Bearer ${accessToken}` } });
  return response.ok ? String((await response.json()).summary || '') : '';
}

// Les agendas du compte, ou null si la liste n'est pas autorisée.
export async function listCalendars(accessToken, fetchImpl = fetch) {
  const response = await fetchImpl(`${API}/users/me/calendarList?maxResults=100`, { headers: { Authorization: `Bearer ${accessToken}` } });
  if (!response.ok) return null;
  return ((await response.json()).items || [])
    .filter((item) => item.id && item.accessRole !== 'freeBusyReader')
    .sort((a, b) => Number(Boolean(b.primary)) - Number(Boolean(a.primary)))
    .slice(0, 15)
    .map((item) => ({ id: item.id, name: String(item.summaryOverride || item.summary || item.id).slice(0, 80), primary: Boolean(item.primary) }));
}

export async function readCalendarEvents(accessToken, { days = 7, fetchImpl = fetch, now = new Date(), hidden = [] } = {}) {
  const span = Math.min(31, Math.max(1, Math.round(Number(days)) || 7));
  const params = new URLSearchParams({
    timeMin: now.toISOString(), timeMax: new Date(now.getTime() + span * 86400000).toISOString(),
    singleEvents: 'true', orderBy: 'startTime', maxResults: '50', timeZone: 'Europe/Paris'
  });
  const list = await listCalendars(accessToken, fetchImpl).catch(() => null);
  const calendars = (list?.length ? list : [{ id: 'primary', name: '', primary: true }]).filter((calendar) => !hidden.includes(calendar.id));
  const read = await Promise.all(calendars.map(async (calendar) => {
    const response = await fetchImpl(`${API}/calendars/${encodeURIComponent(calendar.id)}/events?${params}`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    return response.ok ? { calendar, data: await response.json() } : { calendar, status: response.status };
  }));
  const done = read.filter((item) => item.data);
  if (calendars.length && !done.length) throw new Error(`agenda_indisponible_${read[0].status}`);
  const format = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const allDay = new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
  const events = done.flatMap(({ calendar, data }) => (data.items || []).filter((event) => event.status !== 'cancelled').map((event) => {
    const when = event.start?.dateTime
      ? `${format.format(new Date(event.start.dateTime))} → ${format.format(new Date(event.end.dateTime)).split(' ').pop()}`
      : `${allDay.format(new Date(`${event.start?.date}T00:00:00Z`))}, journée entière`;
    return {
      own: calendar.primary,
      at: Date.parse(event.start?.dateTime || `${event.start?.date}T00:00:00+01:00`) || 0,
      line: `- ${when} : ${String(event.summary || '(sans titre)').slice(0, 120)}${event.location ? ` (${String(event.location).slice(0, 80)})` : ''}${calendar.primary ? '' : ` [agenda « ${calendar.name} »]`}`
    };
  })).sort((a, b) => a.at - b.at);
  // Pour l'agenda principal, Google donne l'adresse du compte comme nom.
  const main = done.find((item) => item.calendar.primary);
  return {
    calendar: String(main?.data.summary || ''),
    calendars: list ? done.map((item) => item.calendar.name) : null,
    unread: read.filter((item) => !item.data).map((item) => item.calendar.name),
    days: span, today: format.format(now), events: events.slice(0, 80), lines: events.slice(0, 80).map((event) => event.line)
  };
}

// Tous les comptes reliés, dans l'ordre du temps. Un même rendez-vous partagé n'est cité qu'une fois.
export async function readAllCalendars(links, options = {}) {
  const read = await Promise.all(links.map(async ({ account, token, hidden }) => {
    try {
      return { account, found: await readCalendarEvents(token, { ...options, hidden }) };
    } catch (_) {
      return { account };
    }
  }));
  const done = read.filter((item) => item.found);
  if (!done.length) throw new Error('agenda_indisponible');
  const seen = new Set();
  const lines = done
    .flatMap(({ account, found }) => found.events.map((event) => ({ ...event, account })))
    .sort((a, b) => a.at - b.at)
    .filter((event) => {
      const shared = event.line.replace(/ \[agenda « .* »\]$/, '');
      return seen.has(shared) ? false : seen.add(shared);
    })
    .slice(0, 150)
    .map((event) => (done.length > 1 ? `${event.line} (compte ${event.account})` : event.line));
  return {
    days: done[0].found.days,
    today: done[0].found.today,
    accounts: done.map(({ account, found }) => ({ account, calendars: found.calendars })),
    unread: [...read.filter((item) => !item.found).map((item) => item.account), ...done.flatMap((item) => item.found.unread)],
    lines
  };
}
