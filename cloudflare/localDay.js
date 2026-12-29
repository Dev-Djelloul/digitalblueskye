/*
 * Les jours et les heures du Studio sont ceux de Paris ; la base, elle, note
 * l'heure universelle, parfois sans le dire.
 */
const PARIS = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23'
});

export function parisParts(value) {
  const text = String(value || '');
  const date = value instanceof Date || typeof value === 'number' ? new Date(value)
    : new Date(/^\d{4}-\d\d-\d\d \d\d:\d\d/.test(text) ? `${text.replace(' ', 'T')}Z` : text);
  if (Number.isNaN(date.getTime())) return null;
  const parts = Object.fromEntries(PARIS.formatToParts(date).map((part) => [part.type, part.value]));
  const day = `${parts.year}-${parts.month}-${parts.day}`;
  return { day, hour: Number(parts.hour), weekday: new Date(`${day}T00:00:00Z`).getUTCDay() };
}

export const dayKey = (value) => parisParts(value)?.day || '';
