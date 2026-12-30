import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readSubtasks, runTeam } from './agentTeam.js';

const usage = { inputTokens: 1, outputTokens: 1, costUsd: 0.01 };
const member = (objective) => Promise.resolve({
  status: 'done', usage, steps: [{ tool: 'search_documents' }],
  answer: `Rapport sur ${objective.split('\n')[0]} [S1].`,
  sources: [{ id: 'S1', title: objective.startsWith('A') ? 'Fiche A' : 'Fiche B', url: '', excerpt: '' }]
});

test('le découpage illisible ou trop long est ramené à trois enquêtes au plus', () => {
  assert.deepEqual(readSubtasks('Voici : ["a","b","c","d"]'), ['a', 'b', 'c']);
  assert.deepEqual(readSubtasks('non'), []);
});

test('l’équipe fond les sources, rédige et additionne les coûts', async () => {
  const replies = [{ content: '["A","B"]', usage }, { content: 'Bilan [S1] [S2].', usage }];
  let writerSaw = '';
  const result = await runTeam({ objective: 'Fais le point', runMember: member, callModel: async ({ messages }) => { writerSaw = messages[1].content; return replies.shift(); } });
  assert.equal(result.answer, 'Bilan [S1] [S2].');
  assert.deepEqual(result.sources.map((source) => [source.id, source.title]), [['S1', 'Fiche A'], ['S2', 'Fiche B']]);
  assert.match(writerSaw, /Rapport sur B \[S2\]/);
  assert.equal(result.team, 2);
  assert.ok(Math.abs(result.usage.costUsd - 0.04) < 1e-9);
  assert.deepEqual(result.unknownCitations, []);
});

test('sans découpage un seul agent répond ; sans rédaction les rapports partent', async () => {
  const alone = await runTeam({ objective: 'A', runMember: member, callModel: async () => ({ content: '[]', usage }) });
  assert.equal(alone.team, undefined);
  assert.match(alone.answer, /^Rapport sur A/);
  const replies = [{ content: '["A","B"]', usage }];
  const raw = await runTeam({ objective: 'Point', runMember: member, callModel: async () => { if (!replies.length) throw new Error('panne'); return replies.shift(); } });
  assert.match(raw.answer, /## Rapport 1 : A[\s\S]*## Rapport 2 : B/);
});
