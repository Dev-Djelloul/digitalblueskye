/*
 * Mails Gmail en lecture seule : expéditeur, objet, date et aperçu, jamais de pièce
 * jointe ni d'envoi. Un accord à part de celui de l'agenda, compte par compte.
 */
import { accessTokenFor, seal, unseal } from './googleCalendar.js';
import { MAX_IMAGE_BYTES } from './sourceImages.js';

export const MAIL_SCOPE = 'https://www.googleapis.com/auth/gmail.readonly';
const API = 'https://gmail.googleapis.com/gmail/v1/users/me';

const table = (env) => env.DB.prepare(
  'CREATE TABLE IF NOT EXISTS mail_accounts (user_id TEXT NOT NULL, account TEXT NOT NULL, token TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY (user_id, account))'
).run();

async function readLinks(env, userId) {
  await table(env);
  const { results } = await env.DB.prepare('SELECT account, token FROM mail_accounts WHERE user_id = ? ORDER BY created_at').bind(userId).all();
  const links = await Promise.all((results || []).map(async (row) => ({ account: row.account, token: await unseal(env, row.token) })));
  return links.filter((link) => link.token);
}

export const mailAccounts = async (env, userId) => (await readLinks(env, userId)).map((link) => link.account);

export async function saveMailLink(env, userId, account, refreshToken) {
  await table(env);
  await env.DB.prepare('INSERT OR REPLACE INTO mail_accounts (user_id, account, token, created_at) VALUES (?, ?, ?, ?)')
    .bind(userId, account, await seal(env, refreshToken), new Date().toISOString()).run();
}

// Sans révocation chez Google : elle retirerait aussi l'accord de l'agenda du même compte.
export async function removeMailLink(env, userId, account) {
  await table(env);
  await env.DB.prepare('DELETE FROM mail_accounts WHERE user_id = ? AND account = ?').bind(userId, account).run();
}

export async function mailAccessTokens(env, userId, fetchImpl = fetch) {
  try {
    return await Promise.all((await readLinks(env, userId)).map(async ({ account, token }) => {
      const data = await accessTokenFor(env, token, fetchImpl);
      if (data?.error === 'invalid_grant') await removeMailLink(env, userId, account);
      return { account, token: data?.access_token || '' };
    })).then((list) => list.filter((item) => item.token));
  } catch (_) {
    return [];
  }
}

export async function mailAccountOf(accessToken, fetchImpl = fetch) {
  const response = await fetchImpl(`${API}/profile`, { headers: { Authorization: `Bearer ${accessToken}` } });
  return response.ok ? String((await response.json()).emailAddress || '') : '';
}

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };
// Un lien reçu par mail ne doit ni être ouvert ni ressortir dans une réponse.
const clean = (value, max) => String(value || '')
  .replace(/&(amp|lt|gt|quot|#39);/g, (entity) => ENTITIES[entity])
  .replace(/[\u200b-\u200f\u2028\u2029\ufeff\u034f]/g, '')
  .replace(/\b(?:https?:\/\/|www\.)\S+/gi, '[lien]')
  .replace(/\s+/g, ' ').trim().slice(0, max);

async function readMailbox({ account, token }, { query, fetchImpl, max, keep = max }) {
  const headers = { Authorization: `Bearer ${token}` };
  const listed = await fetchImpl(`${API}/messages?${new URLSearchParams({ q: query, maxResults: String(max) })}`, { headers });
  if (!listed.ok) throw new Error(`mails_indisponibles_${listed.status}`);
  const { messages: found = [], resultSizeEstimate = 0 } = await listed.json();
  // `keep` garde la fin de la liste, donc les plus anciens.
  const messages = found.slice(-keep);
  const read = await Promise.all(messages.map(async ({ id }) => {
    const response = await fetchImpl(`${API}/messages/${encodeURIComponent(id)}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=To`, { headers });
    return response.ok ? response.json() : null;
  }));
  return { account, more: resultSizeEstimate > messages.length || found.length > messages.length, messages: read.filter(Boolean) };
}

const DAY = 86400000;
const gmailDay = (time) => new Date(time).toISOString().slice(0, 10).replaceAll('-', '/');
const isoDay = (value) => (/^\d{4}-\d{2}-\d{2}$/.test(String(value || '')) ? String(value) : '');

// Gmail rend toujours les plus récents d'abord : on cherche par dichotomie la date avant laquelle tiennent les premiers messages.
async function oldestSearch({ token }, { words, max, fetchImpl }) {
  let low = Math.floor(Date.UTC(2004, 0, 1) / DAY);
  let high = Math.floor(Date.now() / DAY) + 2;
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    const found = await fetchImpl(`${API}/messages?${new URLSearchParams({ q: `before:${gmailDay(middle * DAY)} ${words}`.trim(), maxResults: String(max) })}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!found.ok) throw new Error(`mails_indisponibles_${found.status}`);
    if (((await found.json()).messages || []).length >= max) high = middle;
    else low = middle;
  }
  return `before:${gmailDay(high * DAY)} ${words}`.trim();
}

export async function readAllMail(links, { days, query = '', since, until, oldest = false, account = '', fetchImpl = fetch } = {}) {
  const words = String(query || '').trim().slice(0, 200);
  const from = isoDay(since);
  const to = isoDay(until);
  const asked = Math.round(Number(days)) || 0;
  // Trois jours par défaut ; une recherche, des dates ou les premiers messages portent sur tout l'historique.
  const span = asked > 0 ? Math.min(36500, asked) : (words || from || to || oldest ? 0 : 3);
  const period = [
    oldest && 'les plus anciens',
    span && `${span} derniers jours`,
    from && `depuis le ${from}`,
    to && `jusqu’au ${to}`
  ].filter(Boolean).join(', ') || 'tout l’historique';
  const search = [
    span && `newer_than:${span}d`,
    from && `after:${from.replaceAll('-', '/')}`,
    // `before:` exclut le jour donné : on avance d'un jour pour l'inclure.
    to && `before:${gmailDay(Date.parse(to) + DAY)}`,
    // Sans recherche précise, les publicités et les réseaux sociaux sont écartés des mails récents.
    words || (span && span <= 31 && !oldest ? '-category:promotions -category:social' : '')
  ].filter(Boolean).join(' ');
  const wanted = links.filter((link) => link.account === String(account || '').trim().toLowerCase());
  const chosen = wanted.length ? wanted : links;
  const max = Math.max(3, Math.min(15, Math.floor(40 / chosen.length)));
  const read = await Promise.all(chosen.map(async (link) => {
    try {
      if (!oldest) return await readMailbox(link, { query: search, fetchImpl, max });
      return await readMailbox(link, { query: await oldestSearch(link, { words: search, max, fetchImpl }), fetchImpl, max: 100, keep: max });
    } catch (_) {
      return { account: link.account, failed: true };
    }
  }));
  const done = read.filter((box) => !box.failed);
  if (!done.length) throw new Error('mails_indisponibles');
  const format = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const items = done.flatMap((box) => box.messages.map((message) => {
    const header = (name) => message.payload?.headers?.find((item) => item.name.toLowerCase() === name)?.value;
    const at = Number(message.internalDate) || 0;
    const labels = message.labelIds || [];
    const sender = clean(header('from'), 120);
    const [, name, email] = sender.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>/) || [null, '', sender];
    const mail = {
      id: String(message.id || ''), threadId: String(message.threadId || message.id || ''), account: box.account,
      name: name || email, email, to: clean(header('to'), 120), at,
      subject: clean(header('subject'), 140) || '(sans objet)',
      snippet: clean(message.snippet, 200),
      unread: labels.includes('UNREAD'), important: labels.includes('IMPORTANT')
    };
    const line = `- ${format.format(new Date(at))}${mail.unread ? ' [non lu]' : ''} · ${sender} · « ${mail.subject} » : ${mail.snippet}${done.length > 1 ? ` (compte ${box.account})` : ''}`;
    return { mail, line };
  })).sort((a, b) => (oldest ? a.mail.at - b.mail.at : b.mail.at - a.mail.at));
  return {
    period,
    accounts: done.map((box) => box.account),
    partial: done.filter((box) => box.more).map((box) => box.account),
    unread: read.filter((box) => box.failed).map((box) => box.account),
    mails: items.map((item) => item.mail),
    lines: items.map((item) => item.line)
  };
}

const decode = (data) => new TextDecoder().decode(Uint8Array.from(atob(String(data || '').replace(/-/g, '+').replace(/_/g, '/')), (char) => char.charCodeAt(0)));

// Le texte d'un message, pièces jointes citées par leur nom seulement.
export async function readMailMessage({ token, id }, fetchImpl = fetch) {
  const response = await fetchImpl(`${API}/messages/${encodeURIComponent(id)}?format=full`, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) throw new Error(`mail_indisponible_${response.status}`);
  const message = await response.json();
  const parts = [];
  const walk = (part) => {
    if (!part) return;
    parts.push(part);
    (part.parts || []).forEach(walk);
  };
  walk(message.payload);
  const body = (type) => parts.filter((part) => part.mimeType === type && !part.filename && part.body?.data).map((part) => decode(part.body.data)).join('\n');
  const html = () => body('text/html').replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ');
  // Les images jointes seulement : une image distante d'une lettre d'information sert à pister.
  const pictures = parts.filter((part) => /^image\/(jpeg|png|gif|webp)$/.test(part.mimeType) && part.body?.attachmentId && part.body.size <= MAX_IMAGE_BYTES).slice(0, 2);
  const images = await Promise.all(pictures.map(async (part) => {
    const file = await fetchImpl(`${API}/messages/${encodeURIComponent(id)}/attachments/${encodeURIComponent(part.body.attachmentId)}`, { headers: { Authorization: `Bearer ${token}` } });
    const data = file.ok ? (await file.json()).data : '';
    return data ? `data:${part.mimeType};base64,${String(data).replace(/-/g, '+').replace(/_/g, '/')}` : '';
  }));
  return {
    images: images.filter(Boolean),
    text: clean(body('text/plain') || html(), 6000),
    attachments: parts.filter((part) => part.filename).map((part) => clean(part.filename, 100)).slice(0, 10)
  };
}

// Brouillons : un accord de plus, compte par compte. L'assistant ne fait que créer des
// brouillons ; aucun appel d'envoi n'existe ici.
export const MAIL_DRAFT_SCOPE = 'https://www.googleapis.com/auth/gmail.compose';

const draftTable = (env) => env.DB.prepare(
  'CREATE TABLE IF NOT EXISTS mail_drafts (user_id TEXT NOT NULL, account TEXT NOT NULL, token TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY (user_id, account))'
).run();

export async function draftAccounts(env, userId) {
  await draftTable(env);
  const { results } = await env.DB.prepare('SELECT account FROM mail_drafts WHERE user_id = ? ORDER BY created_at').bind(userId).all();
  return (results || []).map((row) => row.account);
}

export async function saveDraftLink(env, userId, account, refreshToken) {
  await draftTable(env);
  await env.DB.prepare('INSERT OR REPLACE INTO mail_drafts (user_id, account, token, created_at) VALUES (?, ?, ?, ?)')
    .bind(userId, account, await seal(env, refreshToken), new Date().toISOString()).run();
}

export async function removeDraftLink(env, userId, account) {
  await draftTable(env);
  await env.DB.prepare('DELETE FROM mail_drafts WHERE user_id = ? AND account = ?').bind(userId, account).run();
}

export async function draftAccessToken(env, userId, account, fetchImpl = fetch) {
  await draftTable(env);
  const row = await env.DB.prepare('SELECT token FROM mail_drafts WHERE user_id = ? AND account = ?').bind(userId, account).first();
  const stored = row ? await unseal(env, row.token) : '';
  if (!stored) return '';
  const data = await accessTokenFor(env, stored, fetchImpl);
  if (data?.error === 'invalid_grant') await removeDraftLink(env, userId, account);
  return data?.access_token || '';
}

// Un retour à la ligne dans un en-tête ajouterait un destinataire caché : il est retiré.
export function checkDraft(input) {
  const line = (value, max) => String(value || '').replace(/[\r\n]+/g, ' ').trim().slice(0, max);
  const to = line(input?.to, 500).split(/[,;]/).map((item) => item.trim()).filter(Boolean);
  const subject = line(input?.subject, 200);
  const body = String(input?.body || '').trim().slice(0, 10000);
  if (to.some((item) => !/^[^\s<>@"]+@[^\s<>@"]+\.[^\s<>@"]+$/.test(item)) || !body) return null;
  return { to: to.join(', '), subject, body };
}

const base64 = (value) => btoa(String.fromCharCode(...new TextEncoder().encode(value)));

export async function createMailDraft(accessToken, draft, fetchImpl = fetch) {
  const subject = draft.subject.match(/.{1,30}/gu) || [];
  const message = [
    ...(draft.to ? [`To: ${draft.to}`] : []),
    `Subject: ${subject.map((part) => `=?UTF-8?B?${base64(part)}?=`).join('\r\n ')}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    base64(draft.body).replace(/.{76}/g, '$&\r\n')
  ].join('\r\n');
  const response = await fetchImpl(`${API}/drafts`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: { raw: base64(message).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') } })
  });
  return response.ok ? { ok: true } : { ok: false, error: response.status === 403 ? 'gmail_refused' : 'gmail_unavailable' };
}
