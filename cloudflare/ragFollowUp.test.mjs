import test from 'node:test';
import assert from 'node:assert/strict';
import { createRagKnowledgeSource, mixPassages, previousQuestion } from './knowledge/sources/ragSource.js';

const passage = (id, score) => ({ documentId: id, documentName: id, chunkIndex: 0, text: id, score });
const history = [
  { role: 'user', content: 'Quels critères de réussite ?' },
  { role: 'assistant', content: 'Voici.' },
  { role: 'user', content: 'Et pour la durée ?' }
];

test('la question précédente ignore la demande en cours', () => {
  assert.equal(previousQuestion(history), 'Quels critères de réussite ?');
  assert.equal(previousQuestion(history.slice(0, 2)), 'Quels critères de réussite ?');
  assert.equal(previousQuestion(history.slice(2)), '');
  assert.equal(previousQuestion([]), '');
});

test('les deux recherches sont mêlées à tour de rôle, sans doublon', () => {
  const mixed = mixPassages(['a', 'b', 'c'].map((id) => passage(id, 0.5)), ['a', 'd', 'e'].map((id) => passage(id, 0.9)), 4);
  assert.deepEqual(mixed.map((item) => item.documentId), ['a', 'b', 'd', 'c']);
});

test('une question de suivi cherche deux fois et les scores gardent l’ordre du mélange', async () => {
  const queries = [];
  const source = createRagKnowledgeSource({
    queryRagFn: async (_env, { query }) => {
      queries.push(query);
      return { ok: true, selected: queries.length === 1 ? [passage('seul', 0.4), passage('seul2', 0.39)] : [passage('contexte', 0.8)] };
    }
  });
  const results = await source.semanticSearch({}, 'Et pour la durée ?', { history, maxPassages: 8 });
  assert.deepEqual(queries, ['Et pour la durée ?', 'Quels critères de réussite ?\nEt pour la durée ?']);
  assert.deepEqual([...results].sort((a, b) => b.score - a.score).map((item) => item.documentId), ['seul', 'contexte', 'seul2']);
});

test('sans question précédente, une seule recherche', async () => {
  let calls = 0;
  const source = createRagKnowledgeSource({ queryRagFn: async () => { calls += 1; return { ok: true, selected: [passage('a', 0.4)] }; } });
  await source.semanticSearch({}, 'Bonjour', { history: [{ role: 'user', content: 'Bonjour' }] });
  assert.equal(calls, 1);
});
