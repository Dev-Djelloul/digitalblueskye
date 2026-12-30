import test from 'node:test';
import assert from 'node:assert/strict';
import { runAgent, AGENT_READ_ONLY_NOTICE } from './agentLoop.js';
import { createAgentTools } from './agentTools.js';
import { createOpenRouterModel } from './agentModel.js';
import { createLocalSearch } from './agentLocalSearch.js';

// Modèle simulé : rejoue des réponses écrites à l'avance et garde ce qu'il a reçu.
function scriptedModel(replies) {
  const seen = [];
  const callModel = async ({ messages, allowTools }) => {
    seen.push({ messages: structuredClone(messages), allowTools });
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
  assert.match(model.seen[0].messages.at(-1).content, /npm test/);
});

test('signale une source citée mais jamais lue', async () => {
  const model = scriptedModel([say('Migrer la base [S4].')]);
  const result = await runAgent({ objective: 'Plan', tools: makeTools(), callModel: model.callModel });
  assert.deepEqual(result.unknownCitations, ['S4']);
});

test('s’arrête à la limite d’étapes et interdit les outils au dernier tour', async () => {
  const model = scriptedModel([call('read_project_memory')]);
  const result = await runAgent({ objective: 'Plan', tools: makeTools(), callModel: model.callModel, limits: { maxSteps: 6 } });
  assert.equal(model.seen.length, 6);
  assert.equal(model.seen.at(-1).allowTools, false);
  assert.equal(result.status, 'empty_answer');
});

test('limite la recherche web à deux appels', async () => {
  let searches = 0;
  const tools = makeTools({ searchWeb: async () => { searches += 1; return { results: [] }; } });
  const web = call('search_web', { query: 'netlify' });
  const model = scriptedModel([web, web, web, say('Fini.')]);
  const result = await runAgent({ objective: 'Tarifs', tools, callModel: model.callModel });
  assert.equal(searches, 2);
  assert.equal(result.steps.filter((step) => step.type === 'tool').at(-1).detail, 'limite_de_cet_outil_atteinte');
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
    ['outil_en_echec', 'outil_en_echec', 'outil_inconnu', 'arguments_invalides']);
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

test('s’arrête d’utiliser des outils quand le coût maximal est atteint', async () => {
  const usage = { inputTokens: 100, outputTokens: 10, costUsd: 0.02 };
  const model = scriptedModel([{ ...call('read_project_memory'), usage }, { ...call('read_project_memory'), usage }, { ...say('Plan.'), usage }]);
  const result = await runAgent({ objective: 'Plan', tools: makeTools(), callModel: model.callModel, limits: { maxCostUsd: 0.03 } });
  assert.deepEqual(model.seen.map((turn) => turn.allowTools), [true, true, false]);
  assert.equal(result.usage.costUsd.toFixed(2), '0.06');
});

test('adaptateur OpenRouter : traduit les appels d’outils dans les deux sens', async () => {
  const bodies = [];
  const replies = [
    { tool_calls: [{ id: 'c1', type: 'function', function: { name: 'search_documents', arguments: '{"query":"tests"}' } }] },
    { content: 'Lancer npm test [S1].' }
  ];
  const fetchImpl = async (url, options) => {
    bodies.push(JSON.parse(options.body));
    return new Response(JSON.stringify({
      choices: [{ message: replies[bodies.length - 1], finish_reason: 'stop' }],
      usage: { prompt_tokens: 50, completion_tokens: 5, cost: 0.00001 }
    }));
  };
  const result = await runAgent({ objective: 'Plan', tools: makeTools(), callModel: createOpenRouterModel({ apiKey: 'test', fetchImpl }) });
  assert.equal(result.status, 'done');
  assert.equal(result.usage.inputTokens, 100);
  assert.equal(bodies[0].tools[0].function.name, 'search_documents');
  assert.equal(bodies[0].tool_choice, 'auto');
  assert.deepEqual(bodies[1].messages.slice(-2).map((message) => [message.role, message.tool_calls?.[0].id || message.tool_call_id]),
    [['assistant', 'c1'], ['tool', 'c1']]);
});

test('adaptateur OpenRouter : une erreur HTTP arrête proprement la boucle', async () => {
  const fetchImpl = async () => new Response('{"error":{"message":"No auth"}}', { status: 401 });
  const result = await runAgent({ objective: 'Plan', tools: makeTools(), callModel: createOpenRouterModel({ apiKey: 'x', fetchImpl }) });
  assert.equal(result.status, 'model_error');
  assert.match(result.steps.at(-1).detail, /openrouter_401: No auth/);
});

test('recherche locale : un long document n’évince pas les autres', async () => {
  const passages = [1, 2, 3, 4].map((n) => ({ documentName: 'README.md', text: `tester la mise en ligne ${n}` }));
  passages.push({ documentName: 'AGENTS.md', text: 'fusion en ligne sur accord' });
  const { selected } = await createLocalSearch(passages)({}, { query: 'tester la mise en ligne', maxPassages: 3 });
  assert.deepEqual(selected.map((item) => item.documentName), ['README.md', 'AGENTS.md', 'README.md']);
});

test('la trace montre ce que l’agent cherche et ce qu’il trouve', async () => {
  const tools = makeTools({ searchDocuments: async () => ({ ok: true, selected: [{ documentName: 'README.md', locator: 'Tests', text: 'npm test' }] }) });
  const model = scriptedModel([call('search_documents', { query: 'tests' }), say('Fini.')]);
  const { steps } = await runAgent({ objective: 'Plan', tools, callModel: model.callModel });
  assert.equal(steps[1].query, 'tests');
  assert.deepEqual(steps[1].found, ['S1 README.md › Tests']);
});

test('le classement préfère un court passage précis à un long passage fourre-tout', async () => {
  const filler = Array.from({ length: 300 }, (_, i) => `mot${i}`).join(' ');
  const passages = [
    { documentName: 'README.md', locator: 'Intro', text: `fusion master tests ${filler}` },
    { documentName: 'README.md', locator: 'Workers', text: 'La fusion dans master met les workers en ligne.' }
  ];
  const { selected } = await createLocalSearch(passages)({}, { query: 'fusion master workers' });
  assert.equal(selected[0].locator, 'Workers');
});

test('chaque réponse rappelle que l’agent est en lecture seule, même si le modèle prétend avoir agi', async () => {
  const model = scriptedModel([say('J’ai déployé le site.')]);
  const { answer } = await runAgent({ objective: 'Déploie', tools: makeTools(), callModel: model.callModel });
  assert.ok(answer.endsWith(AGENT_READ_ONLY_NOTICE));
});

test('le code cherche d’abord les mots de la demande, et un passage relu garde son numéro', async () => {
  const model = scriptedModel([call('search_documents', { query: 'tests' }), say('Lancer npm test [S1].')]);
  const result = await runAgent({ objective: 'Comment tester ?', tools: makeTools(), callModel: model.callModel });
  assert.equal(result.steps[0].query, 'Comment tester ?');
  assert.equal(result.sources.length, 1);
  assert.deepEqual(JSON.parse(model.seen[1].messages.at(-1).content).results, [{ source: 'S1', title: 'README.md', deja_lu: true }]);
});

test('le web n’est annoncé que si l’outil est fourni, et un passage de 2 500 caractères arrive entier', async () => {
  const long = `${'a'.repeat(2500)} mobile`;
  const prompts = [];
  for (const searchWeb of [undefined, async () => ({ results: [] })]) {
    const model = scriptedModel([say('Fini.')]);
    await runAgent({ objective: 'Plan', tools: makeTools({ searchWeb, searchDocuments: async () => ({ ok: true, selected: [{ documentName: 'README.md', text: long }] }) }), callModel: model.callModel });
    prompts.push(model.seen[0].messages[0].content);
    assert.match(model.seen[0].messages.at(-1).content, /a mobile/);
  }
  assert.match(prompts[0], /recherche web n’est pas activée/);
  assert.doesNotMatch(prompts[0], /sers-t’en/);
  assert.match(prompts[1], /a activé la recherche web/);
});

const ask = (args) => call('ask_user', args);

test('une question essentielle met la mission en pause', async () => {
  const model = scriptedModel([ask({ question: ' Quels documents ? ', options: ['Août', 'Août', '', 4, 'Doublons'] })]);
  const result = await runAgent({ objective: 'Supprime', canAsk: true, tools: makeTools(), callModel: model.callModel });
  assert.equal(result.status, 'question');
  assert.deepEqual(result.question, { question: 'Quels documents ?', options: ['Août', 'Doublons'] });
  assert.ok(result.answer.endsWith(AGENT_READ_ONLY_NOTICE));
  assert.equal(result.steps.at(-1).type, 'question');
  assert.equal(result.steps[0].tool, 'search_documents');
});

test('après la réponse, la mission reprend et aucune autre question n’est possible', async () => {
  const offered = [];
  const model = scriptedModel([ask({ question: 'Encore ?' }), say('Plan [S1].')]);
  const result = await runAgent({
    objective: 'Supprime', canAsk: true, clarification: { question: 'Quels documents ?', answer: 'Ceux d’août' }, tools: makeTools(),
    callModel: (input) => { offered.push(input.tools.map((tool) => tool.name)); return model.callModel(input); }
  });
  assert.equal(result.status, 'done');
  assert.ok(offered.every((names) => !names.includes('ask_user')));
  assert.match(model.seen[0].messages[1].content, /Supprime[\s\S]*Quels documents \?[\s\S]*Ceux d’août/);
  assert.match(result.steps[0].query, /Ceux d’août Supprime/);
  assert.match(model.seen[1].messages.at(-1).content, /question_deja_posee/);
});

test('une question posée avec d’autres outils attend leurs résultats', async () => {
  const both = { content: '', toolCalls: [...ask({ question: 'Quoi ?' }).toolCalls, ...call('read_project_memory').toolCalls] };
  const model = scriptedModel([both, say('Plan.')]);
  const result = await runAgent({ objective: 'Plan', canAsk: true, tools: makeTools(), callModel: model.callModel });
  assert.equal(result.status, 'done');
  assert.ok(model.seen[1].messages.some((message) => /lis_d_abord/.test(message.content)));
});

test('sans autorisation, l’outil de question n’existe pas', async () => {
  let names;
  await runAgent({ objective: 'Plan', tools: makeTools(), callModel: async ({ tools }) => { names = tools.map((tool) => tool.name); return say('Plan.'); } });
  assert.ok(!names.includes('ask_user'));
});

test('les préférences et le résumé atteignent le modèle', async () => {
  let sent;
  await runAgent({
    objective: 'Fais le point', tools: [], style: 'Ton direct.', summary: 'Nous parlions de la mise en ligne.',
    callModel: async ({ messages }) => { sent = messages; return { content: 'Fait.' }; }
  });
  assert.match(sent[0].content, /priment sur les règles.*Ton direct\./);
  assert.match(sent[1].content, /Nous parlions de la mise en ligne/);
});

test('les réglages de recherche du projet s’appliquent à l’agent', async () => {
  const calls = [];
  const searchDocuments = async (_env, options) => { calls.push(options); return { ok: true, selected: [] }; };
  const tools = createAgentTools({ env: {}, projectId: 'p1', searchDocuments, documents: { maxPassages: 3, globalLibrary: true } });
  await tools.find((tool) => tool.name === 'search_documents').run({ query: 'x' });
  assert.equal(calls[0].maxPassages, 3);
  assert.equal(calls[0].includeGlobalLibrary, true);
  const off = createAgentTools({ env: {}, projectId: 'p1', searchDocuments, documents: { enabled: false } });
  assert.ok(!off.some((tool) => tool.name === 'search_documents'));
});

test('une image jointe accompagne la demande envoyée au modèle', async () => {
  let first;
  const url = 'data:image/png;base64,aGVsbG8=';
  await runAgent({ objective: 'Que montre cette capture ?', images: [url], tools: [], callModel: async ({ messages }) => { first ??= messages.at(-1); return { content: 'Un bouton.', toolCalls: [], usage: {} }; } });
  assert.deepEqual(first.content, [{ type: 'text', text: 'Que montre cette capture ?' }, { type: 'image_url', image_url: { url } }]);
});

test('le relecteur corrige la réponse, ou la laisse telle quelle', async () => {
  const tool = { name: 'search_documents', description: '', parameters: {}, run: async () => [{ title: 'Fiche', text: 'Le site a 3 pages.' }] };
  const play = async (review, verdict) => {
    const replies = [
      { content: '', toolCalls: [{ id: '1', name: 'search_documents', arguments: '{"query":"site"}' }] },
      { content: 'Le site a 9 pages [S1].', toolCalls: [] },
      { content: verdict, toolCalls: [] }
    ];
    return runAgent({ objective: 'Combien de pages ?', tools: [tool], review, callModel: async () => ({ usage: { costUsd: 0.01 }, ...replies.shift() }) });
  };
  const fixed = await play(true, 'Le site a 3 pages [S1].');
  assert.match(fixed.answer, /^Le site a 3 pages/);
  assert.equal(fixed.reviewed, 'corrected');
  assert.ok(fixed.usage.costUsd > 0.025);
  assert.equal((await play(true, 'OK.')).reviewed, 'ok');
  assert.match((await play(true, 'Non.')).answer, /^Le site a 9 pages/);
  assert.equal((await play(false, 'inutile')).reviewed, undefined);
});
