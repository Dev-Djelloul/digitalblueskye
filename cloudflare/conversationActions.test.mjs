import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { duplicateConversation, isArchived, setArchived } from './conversationActions.js';

function database() {
  const db = new DatabaseSync(':memory:');
  const schema = readFileSync(new URL('./d1/schema.sql', import.meta.url), 'utf8');
  db.exec(schema.match(/CREATE TABLE IF NOT EXISTS ai_assistant_events \([\s\S]*?\n\);/)[0]);
  const wrap = (sql, values = []) => ({
    bind: (...next) => wrap(sql, next),
    first: async () => db.prepare(sql).get(...values) ?? null,
    run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...values).changes) } })
  });
  return { db, env: { DB: { prepare: (sql) => wrap(sql) } } };
}

test('dupliquer copie les événements sous une nouvelle session', async () => {
  const { db, env } = database();
  db.exec("INSERT INTO ai_assistant_events (session_id, event_type, event_value, ip_address, user_agent) VALUES ('s1', 'user_message', 'Salut', 'x', 'y')");
  const copyId = await duplicateConversation(env, 's1');
  assert.match(copyId, /^copie-/);
  assert.equal(db.prepare('SELECT event_value FROM ai_assistant_events WHERE session_id = ?').get(copyId).event_value, 'Salut');
  assert.equal(await duplicateConversation(env, 'absente'), null);
});

test('archiver puis désarchiver', async () => {
  const { env } = database();
  await setArchived(env, 's1', true);
  assert.equal(await isArchived(env, 's1'), true);
  await setArchived(env, 's1', false);
  assert.equal(await isArchived(env, 's1'), false);
});
