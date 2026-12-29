import test from 'node:test';
import assert from 'node:assert/strict';
import { recordChatExport } from './chatExports.js';
import { aiQuota, watchModel } from './auth.js';

test('un export de l’assistant est enregistré, un format inconnu est refusé', async () => {
  const rows = [];
  const env = { DB: { prepare: () => ({ bind: (...values) => ({ run: async () => rows.push(values) }) }) } };
  assert.equal(await recordChatExport(env, { format: 'PDF', filename: 'plan.pdf', size: 1200, sessionId: 's1' }), true);
  assert.equal(await recordChatExport(env, { format: 'exe' }), false);
  assert.deepEqual(rows, [['pdf', null, 's1', 'plan.pdf', 1200, 'completed']]);
});

test('la copie du fichier est gardée pour le Studio, pas celle d’un échec', async () => {
  const saved = [];
  const env = { DB: { prepare: (sql) => ({
    run: async () => ({}),
    bind: (...values) => ({ run: async () => { if (sql.includes('export_files')) saved.push(values); return { meta: { last_row_id: 7 } }; } })
  }) } };
  await recordChatExport(env, { format: 'md', filename: 'plan.md', content: 'IyBQbGFu' });
  await recordChatExport(env, { format: 'pdf', failed: true, content: 'IyBQbGFu' });
  assert.deepEqual(saved, [[7, 'text/markdown;charset=utf-8', 'IyBQbGFu']]);
});

test('signaler un export n’entame pas le quota de messages', () => {
  assert.equal(aiQuota({ mode: 'event', event_type: 'chat_exported' }, 'u1', {}).key, 'export:u1');
  assert.deepEqual(aiQuota({ mode: 'chat' }, 'u1', {}), { key: 'user:u1', limit: 200 });
  assert.equal(aiQuota({ mode: 'event', event_type: 'autre' }, 'u1', {}).key, 'user:u1');
});

test('le modèle est relevé dans un flux sans le modifier', async () => {
  const sent = 'data: {"type":"meta","resolved_model":"openai/gpt-5-mini"}\n\ndata: {"type":"done"}\n\n';
  let saved = '';
  const body = watchModel(new Response(sent).body, async (model) => { saved = model; });
  assert.equal(await new Response(body).text(), sent);
  assert.equal(saved, 'openai/gpt-5-mini');
});
