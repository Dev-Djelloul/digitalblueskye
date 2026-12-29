import test from 'node:test';
import assert from 'node:assert/strict';
import '../scripts/local-backup.js';

const memory = (entries = {}) => {
  const data = new Map(Object.entries(entries));
  return { data, getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: (key) => data.delete(key) };
};
const { build, restore, scopeOf } = globalThis.DBSBackup;
const full = {
  'ai_assistant_conversations_v1::u1': '{"sessions":[{"id":"s1"}]}',
  'ai_assistant_projects_v1::u1': '{"projects":[]}',
  'ai_assistant_settings_v3::u1': '{"documents":{}}',
  'ai_assistant_knowledge_library_v1::u1': '{"documents":[{"id":"d1"}]}'
};

test('une sauvegarde se restaure sur un navigateur vide, pour le même compte seulement', () => {
  const target = memory({ 'ai_assistant_conversations_known_v1::u1': '["s1"]' });
  assert.equal(restore(target, 'u1', build(memory(full), 'u1')), true);
  assert.deepEqual(JSON.parse(target.getItem('ai_assistant_conversations_v1::u1')).sessions, [{ id: 's1' }]);
  assert.deepEqual(JSON.parse(target.getItem('ai_assistant_knowledge_library_v1::u1')).documents, [{ id: 'd1' }]);
  // Sinon la synchronisation prendrait l'élément restauré pour une suppression faite ailleurs.
  assert.equal(target.getItem('ai_assistant_conversations_known_v1::u1'), null);
  assert.equal(build(memory(full), 'u2').sessions.sessions, undefined);
});

test('un fichier étranger est refusé et une ancienne sauvegarde garde la bibliothèque', () => {
  const target = memory(full);
  assert.equal(restore(target, 'u1', { schema: 'autre' }), false);
  const old = build(memory(full), 'u1');
  delete old.library;
  assert.equal(restore(target, 'u1', old), true);
  assert.match(target.getItem('ai_assistant_knowledge_library_v1::u1'), /d1/);
  assert.equal(scopeOf({ id: 'Usr A' }), 'usr_a');
  assert.equal(scopeOf(null), 'anonymous');
});
