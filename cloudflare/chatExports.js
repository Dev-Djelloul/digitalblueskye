/*
 * Les exports de l'assistant sont fabriqués dans le navigateur : il les signale
 * ici pour que la page « Exports » du Studio les compte.
 */
const FORMATS = ['md', 'html', 'pdf', 'docx'];

export async function recordChatExport(env, body) {
  const format = String(body?.format || '').toLowerCase();
  if (!env?.DB || !FORMATS.includes(format)) return false;
  const size = Number(body?.size);
  const failed = body?.failed === true;
  await env.DB.prepare(
    `INSERT INTO exports (export_type, export_format, source_module, project_id, conversation_id, filename, size_bytes, generated_by, completed_at, status)
     VALUES ('chat', ?, 'assistant', ?, ?, ?, ?, 'assistant', datetime('now'), ?)`
  ).bind(
    format,
    String(body?.projectId || '').slice(0, 120) || null,
    String(body?.sessionId || '').slice(0, 120) || null,
    String(body?.filename || '').slice(0, 160) || null,
    Number.isFinite(size) && size > 0 ? Math.round(size) : null,
    failed ? 'failed' : 'completed'
  ).run();
  return true;
}
