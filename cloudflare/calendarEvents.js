/*
 * Rendez-vous proposés par l'agent. L'agent ne fait que les préparer ; la création
 * a lieu quand la personne clique, sur un compte dont elle a autorisé l'écriture.
 * Aucun invité ni envoi : rien ne part vers un tiers.
 */
const API = 'https://www.googleapis.com/calendar/v3';
const TIME_ZONE = 'Europe/Paris';

const clean = (value, max) => String(value || '').replace(/\s+/g, ' ').trim().slice(0, max);
const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(`${value}T00:00:00Z`).toISOString().startsWith(value);
const isTime = (value) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

// Calcul en UTC : il sert seulement à ajouter des heures ou des jours à une heure locale.
const shift = (date, time, minutes) => new Date(Date.parse(`${date}T${time}:00Z`) + minutes * 60000).toISOString();

export function checkEvent(input) {
  const title = clean(input?.title, 120);
  const date = clean(input?.date, 10);
  const start = clean(input?.start, 5);
  const end = clean(input?.end, 5);
  if (!title || !isDate(date)) return null;
  if ((start && !isTime(start)) || (end && !isTime(end))) return null;
  if (end && (!start || end <= start)) return null;
  return {
    title,
    date,
    start,
    end: start ? end || shift(date, start, 60).slice(11, 16) : '',
    location: clean(input?.location, 120),
    notes: clean(input?.notes, 500)
  };
}

function googleBody(event) {
  const { title, date, start, end, location, notes } = event;
  const body = { summary: title, ...(location ? { location } : {}), ...(notes ? { description: notes } : {}) };
  if (!start) {
    return { ...body, start: { date }, end: { date: shift(date, '00:00', 1440).slice(0, 10) } };
  }
  // Une fin avant le début tombe le lendemain (23:30 → 00:30).
  const endDate = end > start ? date : shift(date, '00:00', 1440).slice(0, 10);
  return {
    ...body,
    start: { dateTime: `${date}T${start}:00`, timeZone: TIME_ZONE },
    end: { dateTime: `${endDate}T${end}:00`, timeZone: TIME_ZONE }
  };
}

// Le même rendez-vous donne le même identifiant : un second clic ne crée pas de doublon.
async function eventId(event) {
  const text = JSON.stringify([event.title, event.date, event.start, event.end]);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  return `dbs${[...digest.slice(0, 20)].map((byte) => byte.toString(16).padStart(2, '0')).join('')}`;
}

export async function createCalendarEvent(accessToken, event, fetchImpl = fetch) {
  const response = await fetchImpl(`${API}/calendars/primary/events?sendUpdates=none`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: await eventId(event), ...googleBody(event) })
  }).catch(() => null);
  if (response?.status === 409) return { ok: true, already: true };
  if (!response?.ok) return { ok: false, error: response?.status === 403 ? 'write_refused' : 'calendar_unavailable' };
  const link = String((await response.json().catch(() => ({}))).htmlLink || '');
  return { ok: true, link: link.startsWith('https://') ? link : '' };
}
