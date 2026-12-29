import test from 'node:test';
import assert from 'node:assert/strict';
import { recordChatExport } from './chatExports.js';

test('un export de l’assistant est enregistré, un format inconnu est refusé', async () => {
  const rows = [];
  const env = { DB: { prepare: () => ({ bind: (...values) => ({ run: async () => rows.push(values) }) }) } };
  assert.equal(await recordChatExport(env, { format: 'PDF', filename: 'plan.pdf', size: 1200, sessionId: 's1' }), true);
  assert.equal(await recordChatExport(env, { format: 'exe' }), false);
  assert.deepEqual(rows, [['pdf', null, 's1', 'plan.pdf', 1200, 'completed']]);
});
