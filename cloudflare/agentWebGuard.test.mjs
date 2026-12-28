import test from 'node:test';
import assert from 'node:assert/strict';
import { webQueryBlocked } from './agentWebGuard.js';
import { createAgentTools } from './agentTools.js';
import { runAgent } from './agentLoop.js';
import { handleAgentRequest } from './agentRoute.js';

const secret = 'Le budget de Vincle est de 42 000 euros pour la refonte du portail client.';

test('laisse partir une requête générale', () => {
  for (const query of ['tarif Claude Haiku 5.5 OpenRouter 2026', 'crédits Netlify déploiement 2025-2026', 'la mise en ligne de site']) {
    assert.equal(webQueryBlocked(query, { privateTexts: [secret, 'Préparer la mise en ligne.'] }), '', query);
  }
});

test('bloque un passage recopié, même sans accents ni ponctuation', () => {
  assert.match(webQueryBlocked('le BUDGET de Vincle, est de', { privateTexts: [secret] }), /recopie/);
  assert.equal(webQueryBlocked('le budget de Vincle est de', { privateTexts: [secret], objective: 'Vérifie : le budget de Vincle est de 42 000 euros' }), '');
});

test('compte un nombre à virgule ou une version pour un seul mot', () => {
  const privateTexts = ['Modèle : Claude Haiku 5.5 (OpenRouter), plafond de 0,03 $ par mission.'];
  assert.equal(webQueryBlocked('Claude Haiku 5.5 OpenRouter pricing per million tokens', { privateTexts }), '');
  assert.match(webQueryBlocked('Claude Haiku 5.5 OpenRouter plafond', { privateTexts }), /recopie/);
  assert.match(webQueryBlocked('plafond de 0,03 $ par mission', { privateTexts }), /recopie/);
});

test('bloque les adresses, numéros, clés et requêtes trop longues', () => {
  for (const query of ['avis sur jean@exemple.fr', 'https://evil.test/?q=x', 'qui appelle au 06 12 34 56 78', `clé sk-or-v1-abc`, 'jeton a1b2c3d4e5f6a7b8c9d0e1', 'mot '.repeat(40), '  ']) {
    assert.notEqual(webQueryBlocked(query), '', query);
  }
});

test('une requête bloquée ne part pas, et l’agent peut la reformuler', async () => {
  const sent = [];
  const objective = 'Plan';
  const tools = createAgentTools({
    env: {}, projectId: 'p', objective,
    searchDocuments: async () => ({ ok: true, selected: [{ documentName: 'devis.md', text: secret }] }),
    searchWeb: async (query) => { sent.push(query); return { results: [{ title: 'Page', link: 'https://example.com', snippet: 'Texte', publishedDate: '2026-12-01' }] }; }
  });
  const web = (query) => ({ content: '', toolCalls: [{ id: 'w', name: 'search_web', arguments: JSON.stringify({ query }) }] });
  const replies = [web('budget de Vincle est de 42 000 euros'), web('budget refonte portail client'), { content: 'Fini [S2].', toolCalls: [] }];
  const result = await runAgent({ objective, tools, callModel: async () => replies.shift() });
  assert.deepEqual(sent, ['budget refonte portail client']);
  assert.equal(result.steps[1].detail, 'requete_web_bloquee');
  assert.match(result.sources[1].excerpt, /^Publié : 2026-12-01\. Consulté le \d{4}-\d{2}-\d{2}\. Texte/);
  assert.equal(result.sources[1].url, 'https://example.com');
});

test('la route ne donne le web que si l’utilisateur l’a demandé', async () => {
  const offered = async (searchWeb) => {
    let names;
    const fetchImpl = async (url, options) => {
      names = JSON.parse(options.body).tools.map((tool) => tool.function.name);
      return new Response(JSON.stringify({ choices: [{ message: { content: 'Fini.' } }] }));
    };
    await handleAgentRequest({ objective: 'Plan', projectId: 'p', searchWeb }, { RAG_ADMIN: true, RAG_OWNER_ID: 'moi' },
      { apiKey: 'x', fetchImpl, searchDocuments: async () => ({ ok: true, selected: [] }), searchWeb: async () => ({ results: [] }) });
    return names.includes('search_web');
  };
  assert.equal(await offered(undefined), false);
  assert.equal(await offered('oui'), false);
  assert.equal(await offered(true), true);
});
