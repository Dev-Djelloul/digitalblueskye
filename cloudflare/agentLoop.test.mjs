import test from 'node:test';
import assert from 'node:assert/strict';
import { runAgent } from './agentLoop.js';
import { createAgentTools } from './agentTools.js';

// Modèle simulé : rejoue des réponses écrites à l'avance et garde ce qu'il a reçu.
function scriptedModel(replies) {
  const seen = [];
  const callModel = async ({ messages, tools }) => {
    seen.push({ messages: structuredClone(messages), tools: tools.map((tool) => tool.name) });
    return replies[Math.min(seen.length - 1, replies.length - 1)];
  };
  return { callModel, seen };
}

const call = (name, args = {}, id = name) => ({ content: '', toolCalls: [{ id, name, arguments: JSON.stringify(args) }] });
const say = (content) => ({ content, toolCalls: [] });

function makeTools(overrides = {}) {
  return createAgentTools({
    env: {},
    projectId: 'refonte',
    projectMemory: 'Tester en local avant toute fusion.',
    searchDocuments: async () => ({ ok: true, selected: [{ documentName: 'README.md', text: 'npm test' }] }),
    searchWeb: async () => ({ results: [{ title: 'Tarifs', link: 'https://example.com', snippet: '15 crédits' }] }),
    ...overrides
  });
}

test('lit les documents puis répond en citant sa source', async () => {
  const model = scriptedModel([call('search_documents', { query: 'tests' }), say('Lancer npm test [S1].')]);
  const result = await runAgent({ objective: 'Plan de test', tools: makeTools(), callModel: model.callModel });
  assert.equal(result.status, 'done');
  assert.deepEqual(result.sources.map((source) => [source.id, source.title]), [['S1', 'README.md']]);
  assert.deepEqual(result.unknownCitations, []);
  assert.match(model.seen[1].messages.at(-1).content, /npm test/);
});

test('signale une source citée mais jamais lue', async () => {
  const model = scriptedModel([say('Migrer la base [S4].')]);
  const result = await runAgent({ objective: 'Plan', tools: makeTools(), callModel: model.callModel });
  assert.deepEqual(result.unknownCitations, ['S4']);
});

test('s’arrête à la limite d’étapes et retire les outils au dernier tour', async () => {
  const model = scriptedModel([call('read_project_memory')]);
  const result = await runAgent({ objective: 'Plan', tools: makeTools(), callModel: model.callModel });
  assert.equal(model.seen.length, 6);
  assert.deepEqual(model.seen.at(-1).tools, []);
  assert.equal(result.status, 'empty_answer');
});

test('limite la recherche web à deux appels', async () => {
  let searches = 0;
  const tools = makeTools({ searchWeb: async () => { searches += 1; return { results: [] }; } });
  const web = call('search_web', { query: 'netlify' });
  const model = scriptedModel([web, web, web, say('Fini.')]);
  const result = await runAgent({ objective: 'Tarifs', tools, callModel: model.callModel });
  assert.equal(searches, 2);
  assert.equal(result.steps[2].detail, 'limite_de_cet_outil_atteinte');
});

test('rapporte au modèle un outil en échec, inconnu ou mal appelé', async () => {
  const tools = makeTools({ searchDocuments: async () => ({ ok: false, error: 'query_failed' }) });
  const model = scriptedModel([
    call('search_documents', { query: 'x' }),
    call('delete_documents'),
    { content: '', toolCalls: [{ id: 'bad', name: 'read_project_memory', arguments: '{' }] },
    say('Les documents sont indisponibles.')
  ]);
  const result = await runAgent({ objective: 'Plan', tools, callModel: model.callModel });
  assert.deepEqual(result.steps.filter((step) => step.type === 'tool').map((step) => step.detail),
    ['outil_en_echec', 'outil_inconnu', 'arguments_invalides']);
  assert.equal(result.status, 'done');
});

test('le modèle ne choisit ni le projet ni le propriétaire', async () => {
  let received;
  const tools = makeTools({ searchDocuments: async (env, options) => { received = options; return { ok: true, selected: [] }; } });
  const model = scriptedModel([call('search_documents', { query: 'a'.repeat(500), projectId: 'projet-d-un-autre' }), say('Rien.')]);
  await runAgent({ objective: 'Plan', tools, callModel: model.callModel });
  assert.equal(received.projectId, 'refonte');
  assert.equal(received.query.length, 200);
});

test('s’arrête après le délai et survit à une panne du modèle', async () => {
  let clock = 0;
  const slow = await runAgent({
    objective: 'Plan', tools: makeTools(), now: () => (clock += 40000),
    callModel: scriptedModel([call('read_project_memory')]).callModel
  });
  assert.equal(slow.status, 'timeout');
  const broken = await runAgent({ objective: 'Plan', tools: makeTools(), callModel: async () => { throw new Error('503'); } });
  assert.equal(broken.status, 'model_error');
});
