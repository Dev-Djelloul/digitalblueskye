/*
 * Mails Gmail en lecture seule : expéditeur, objet, date et aperçu, jamais de pièce
 * jointe ni d'envoi. Un accord à part de celui de l'agenda, compte par compte.
 */
import { accessTokenFor, seal, unseal } from './googleCalendar.js';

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

async function readMailbox({ account, token }, { query, fetchImpl, max }) {
  const headers = { Authorization: `Bearer ${token}` };
  const listed = await fetchImpl(`${API}/messages?${new URLSearchParams({ q: query, maxResults: String(max) })}`, { headers });
  if (!listed.ok) throw new Error(`mails_indisponibles_${listed.status}`);
  const { messages = [], resultSizeEstimate = 0 } = await listed.json();
  const read = await Promise.all(messages.map(async ({ id }) => {
    const response = await fetchImpl(`${API}/messages/${encodeURIComponent(id)}?format=metadata&metadataHeaders=Subject&metadataHeaders=From`, { headers });
    return response.ok ? response.json() : null;
  }));
  return { account, more: resultSizeEstimate > messages.length, messages: read.filter(Boolean) };
}

export async function readAllMail(links, { days = 3, query = '', fetchImpl = fetch } = {}) {
  const span = Math.min(31, Math.max(1, Math.round(Number(days)) || 3));
  const words = String(query || '').trim().slice(0, 200);
  // Sans recherche précise, les publicités et les réseaux sociaux sont écartés.
  const search = `newer_than:${span}d ${words || '-category:promotions -category:social'}`;
  const max = Math.max(3, Math.min(15, Math.floor(40 / links.length)));
  const read = await Promise.all(links.map(async (link) => {
    try {
      return await readMailbox(link, { query: search, fetchImpl, max });
    } catch (_) {
      return { account: link.account, failed: true };
    }
  }));
  const done = read.filter((box) => !box.failed);
  if (!done.length) throw new Error('mails_indisponibles');
  const format = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const lines = done.flatMap((box) => box.messages.map((message) => {
    const header = (name) => message.payload?.headers?.find((item) => item.name.toLowerCase() === name)?.value;
    const at = Number(message.internalDate) || 0;
    const unread = message.labelIds?.includes('UNREAD') ? ' [non lu]' : '';
    const sender = clean(header('from'), 90);
    const subject = clean(header('subject'), 140) || '(sans objet)';
    return { at, subject, line: `- ${format.format(new Date(at))}${unread} · ${sender} · « ${subject} » : ${clean(message.snippet, 180)}${done.length > 1 ? ` (compte ${box.account})` : ''}` };
  })).sort((a, b) => b.at - a.at);
  return {
    days: span,
    accounts: done.map((box) => box.account),
    partial: done.filter((box) => box.more).map((box) => box.account),
    unread: read.filter((box) => box.failed).map((box) => box.account),
    subjects: lines.map((item) => item.subject),
    lines: lines.map((item) => item.line)
  };
}
