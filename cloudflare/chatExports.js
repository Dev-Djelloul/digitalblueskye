/*
 * Les exports de l'assistant sont fabriqués dans le navigateur : il les signale
 * ici pour que la page « Exports » du Studio les compte.
 */
const FORMATS = ['md', 'html', 'pdf', 'docx'];
// Une ligne D1 est limitée à 2 Mo : au-delà, l'export est compté sans copie.
const MAX_CONTENT = 1_900_000;
const TYPES = {
  md: 'text/markdown;charset=utf-8',
  json: 'application/json',
  csv: 'text/csv;charset=utf-8',
  html: 'text/html;charset=utf-8',
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
};
const FILES_TABLE = 'CREATE TABLE IF NOT EXISTS export_files (export_id INTEGER PRIMARY KEY, content_type TEXT NOT NULL, data TEXT NOT NULL)';

export async function saveExportFile(env, exportId, format, content) {
  if (!exportId || !content || content.length > MAX_CONTENT) return;
  await env.DB.prepare(FILES_TABLE).run();
  await env.DB.prepare('INSERT OR REPLACE INTO export_files (export_id, content_type, data) VALUES (?, ?, ?)')
    .bind(exportId, TYPES[format], content).run();
}

export function toBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let index = 0; index < bytes.length; index += 0x8000) binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  return btoa(binary);
}

export async function loadExportFile(env, exportId) {
  await env.DB.prepare(FILES_TABLE).run();
  return env.DB.prepare('SELECT content_type, data FROM export_files WHERE export_id = ?').bind(exportId).first();
}

export async function deleteExportFiles(env, ids) {
  await env.DB.prepare(FILES_TABLE).run();
  await env.DB.prepare(`DELETE FROM export_files WHERE export_id IN (${ids.map(() => '?').join(',')})`).bind(...ids).run();
}

export async function recordChatExport(env, body) {
  const format = String(body?.format || '').toLowerCase();
  if (!env?.DB || !FORMATS.includes(format)) return false;
  const size = Number(body?.size);
  const failed = body?.failed === true;
  const inserted = await env.DB.prepare(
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
  const content = typeof body.content === 'string' ? body.content : '';
  const id = inserted?.meta?.last_row_id;
  if (!failed) await saveExportFile(env, id, format, content);
  return true;
}
