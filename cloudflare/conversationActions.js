/*
 * Actions de la fiche « Conversation » du Studio. Il n'existe pas de table des
 * conversations : ce sont les événements d'une même session.
 */
const ARCHIVE_TABLE = "CREATE TABLE IF NOT EXISTS admin_archived_conversations (session_id TEXT PRIMARY KEY, archived_at TEXT NOT NULL DEFAULT (datetime('now')))";
export const ARCHIVED_SESSIONS = 'SELECT session_id FROM admin_archived_conversations';

export const ensureArchiveTable = (env) => env.DB.prepare(ARCHIVE_TABLE).run();

export async function isArchived(env, sessionId) {
  await ensureArchiveTable(env);
  return Boolean(await env.DB.prepare('SELECT session_id FROM admin_archived_conversations WHERE session_id = ?').bind(sessionId).first());
}

export async function setArchived(env, sessionId, archived) {
  await ensureArchiveTable(env);
  await env.DB.prepare(archived
    ? 'INSERT OR IGNORE INTO admin_archived_conversations (session_id) VALUES (?)'
    : 'DELETE FROM admin_archived_conversations WHERE session_id = ?').bind(sessionId).run();
}

export async function duplicateConversation(env, sessionId) {
  const copyId = `copie-${crypto.randomUUID()}`;
  const result = await env.DB.prepare(
    `INSERT INTO ai_assistant_events (session_id, event_type, event_value, language, page_url, meta, created_at, ip_address, user_agent)
     SELECT ?, event_type, event_value, language, page_url, meta, created_at, ip_address, user_agent
     FROM ai_assistant_events WHERE session_id = ? ORDER BY id`
  ).bind(copyId, sessionId).run();
  return Number(result?.meta?.changes || 0) ? copyId : null;
}
