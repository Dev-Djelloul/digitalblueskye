// Consigne réellement envoyée au modèle en mode Discussion : le worker entier
// tourne, seuls le modèle, le web, D1 et Vectorize sont simulés.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import worker from './worker-openrouter.js';
import { WEB_QUERY_PROMPT } from './webQuery.js';

console.log = console.warn = () => {};

const sqlite = new DatabaseSync(':memory:');
sqlite.exec(readFileSync(new URL('./d1/schema.sql', import.meta.url), 'utf8'));
const DB = {
  prepare(sql) {
    let binds = [];
    return {
      bind(...values) { binds = values.map((v) => (v === undefined ? null : v)); return this; },
      async all() { return { results: sqlite.prepare(sql).all(...binds) }; },
      async first() { return sqlite.prepare(sql).get(...binds) ?? null; },
      async run() { return sqlite.prepare(sql).run(...binds); }
    };
  }
};
const vectors = new Map();
const env = {
  DB,
  OPENROUTER_API_KEY: 'sk-or-factice',
  OPENROUTER_MODEL: 'modele/factice',
  HEALTH_CHECK_TOKEN: 'jeton-de-sante',
  TAVILY_API_KEY: 'tvly-factice',
  KNOWLEDGE_ORCHESTRATOR_ENABLED: 'true',
  RESPONSE_QUALITY_CONTROLLER_ENABLED: 'false',
  // La recherche dans les documents dépend des planificateurs.
  CAPABILITY_PLANNER_ENABLED: 'true',
  SOURCE_PLANNER_ENABLED: 'true',
  EXECUTION_PLANNER_ENABLED: 'true',
  TOOL_PLANNER_ENABLED: 'true',
  AI: { async run(_model, input) { return { data: (input.text || ['x']).map(() => [0.1, 0.2]) }; } },
  VECTOR_INDEX: {
    async upsert(items) { items.forEach((item) => vectors.set(item.id, item)); },
    async query() { return { matches: [...vectors.values()].map((v) => ({ id: v.id, score: 0.9, metadata: v.metadata })) }; }
  }
};

let webResults = [];
let sent = [];
// Requêtes parties chez le moteur de recherche, et ce que le modèle répond avant chacune.
let searched = [];
let planned = [];
let plan = null;
globalThis.fetch = async (url, options) => {
  if (String(url).includes('tavily')) {
    searched.push(JSON.parse(options.body).query);
    return Response.json({ results: webResults });
  }
  const request = JSON.parse(options.body);
  if (request.messages[0].content === WEB_QUERY_PROMPT) {
    planned.push(request.messages[1].content);
    return plan ? Response.json({ choices: [{ message: { content: JSON.stringify(plan) } }] }) : new Response('panne', { status: 500 });
  }
  sent.push(request);
  return Response.json({ choices: [{ message: { content: 'Réponse de test.' }, finish_reason: 'stop' }] });
};

async function call(body) {
  const response = await worker.fetch(new Request('https://ai.test/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ language: 'fr', projectId: 'p1', user: { userId: 'alice', verified: true }, ...body })
  }), env, { waitUntil() {} });
  return response.json();
}

async function ask(message, extra = {}) {
  sent = [];
  const reply = await call({ message, sessionId: `s-${message}`, ...extra });
  assert.equal(reply.ok, true, JSON.stringify(reply));
  assert.equal(sent.length, 1);
  const system = sent[0].messages.filter((item) => item.role === 'system').map((item) => item.content).join('\n');
  return { reply, system };
}

const count = (text, part) => text.split(part).length - 1;
const DOCUMENT = 'Le lancement est fixé au 14 mars.';
await call({ mode: 'rag_index', documentId: 'd1', documentName: 'cadrage.md', chunks: [{ index: 0, text: DOCUMENT }] });

test('sans web, les documents du projet sont transmis', async () => {
  const { system } = await ask('Quelle est la date du lancement ?');
  assert.equal(count(system, DOCUMENT), 1);
});

test('une recherche web garde les documents du projet', async () => {
  webResults = [{ title: 'Page web', url: 'https://exemple.test/a', content: 'Extrait venu du web.', score: 0.9 }];
  const { system } = await ask('Fais une recherche web sur la date du lancement');
  assert.ok(system.includes('Extrait venu du web.'));
  assert.equal(count(system, DOCUMENT), 1);
  assert.match(system, /passages du projet[^.]*\[K1\]/);
});

test('une recherche web sans résultat garde les documents du projet', async () => {
  webResults = [];
  const { system } = await ask('Fais une recherche web sur le lancement du projet');
  assert.match(system, /pas retourne de resultats exploitables/);
  assert.equal(count(system, DOCUMENT), 1);
});

test('parler de risques n’ajoute pas l’état interne de la plateforme', async () => {
  const { system } = await ask('Revois l’architecture de mon backend et signale les risques', { projectId: '' });
  assert.doesNotMatch(system, /DONNÉES DE DÉCISION|DECISION DATA|monitoring actuel|1\.5\.0/);
});

test('le format favori n’est demandé que s’il a été choisi', async () => {
  const choisi = await ask('Quels sont les risques ?', { preferences: { favoriteFormat: 'table' } });
  assert.match(choisi.system, /privilegie par defaut : un tableau Markdown/);
  const libre = await ask('Quels sont les jalons ?', { preferences: { favoriteFormat: 'auto' } });
  assert.doesNotMatch(libre.system, /privilegie par defaut/);
});

test('la mémoire du projet est envoyée une seule fois, sans numéro de source', async () => {
  const MEMORY = 'Le client préfère un ton sobre.';
  webResults = [{ title: 'Page web', url: 'https://exemple.test/a', content: 'Extrait venu du web.', score: 0.9 }];
  for (const message of ['Quel ton adopter pour le lancement ?', 'Fais une recherche web sur le ton du lancement']) {
    const { reply, system } = await ask(message, { projectMemory: MEMORY });
    assert.equal(count(system, MEMORY), 1);
    assert.match(system, /Memoire persistante du projet/);
    assert.equal(count(system, DOCUMENT), 1);
    assert.deepEqual(reply.knowledge_citations.map((item) => item.source), ['rag']);
  }
});

test('le contrôle de santé dit quels interrupteurs de consigne sont allumés, sans valeur secrète', async () => {
  const health = async (extra = {}, headers = { 'X-Health-Check-Token': 'jeton-de-sante' }) => {
    const reply = await worker.fetch(new Request('https://ai.test/admin/health', { headers }), { ...env, ...extra }, { waitUntil() {} });
    return { status: reply.status, body: await reply.json() };
  };
  const allume = await health();
  assert.equal(allume.status, 200);
  assert.deepEqual(allume.body.prompt_flags, { prompt_orchestrator: true, capability_planner: true, source_planner: true, execution_planner: true, tool_planner: true });
  const eteint = await health({ SOURCE_PLANNER_ENABLED: undefined, TOOL_PLANNER_ENABLED: 'false', PROMPT_ORCHESTRATOR_ENABLED: 'false' });
  assert.deepEqual(eteint.body.prompt_flags, { prompt_orchestrator: false, capability_planner: true, source_planner: false, execution_planner: true, tool_planner: false });
  const refuse = await health({}, {});
  assert.equal(refuse.status, 401);
  assert.equal(refuse.body.prompt_flags, undefined);
});

// Bouton globe allumé, au milieu d'une conversation (pépin du 31/12 : cinq « sources » sans rapport).
const GLOBE = { webSearchSettings: { userPreference: 'preferred' } };
const STRIPE = [
  { role: 'user', content: 'Comment vérifier que mon compte Stripe est en production ?' },
  { role: 'assistant', content: 'Dans Développeurs puis Clés API, les clés live commencent par sk_live_.' }
];

async function globe(message, answer) {
  searched = [];
  planned = [];
  plan = answer;
  webResults = [{ title: 'Page web', url: 'https://exemple.test/b', content: 'Extrait venu du web.', score: 0.9 }];
  return ask(message, { ...GLOBE, history: STRIPE, webSearchQuery: message });
}

test('globe allumé : une excuse ne lance aucune recherche', async () => {
  const { reply, system } = await globe('pardon je m’étais trompé de projet 😅', { chercher: false, requete: '' });
  assert.deepEqual(searched, []);
  assert.ok(!reply.web_search_requested);
  assert.ok(!system.includes('Extrait venu du web.'));
});

test('globe allumé : un simple merci ne coûte même pas la reformulation', async () => {
  await globe('Super, merci beaucoup !', { chercher: true, requete: 'merci' });
  assert.deepEqual(planned, []);
  assert.deepEqual(searched, []);
});

test('globe allumé : une suite de conversation est cherchée avec son sujet', async () => {
  const { system } = await globe('je ne vois que la publishable key !', { chercher: true, requete: 'Stripe clé secrète live introuvable' });
  assert.deepEqual(searched, ['Stripe clé secrète live introuvable']);
  assert.match(planned[0], /compte Stripe/);
  assert.ok(system.includes('Extrait venu du web.'));
  assert.match(system, /n’en cite aucun/);
});

test('reformulation en panne : l’excuse reste sans recherche, la question part telle quelle', async () => {
  await globe('désolé, fausse manipulation de ma part', null);
  assert.deepEqual(searched, []);
  await globe('Où créer le webhook du mode live ?', null);
  assert.deepEqual(searched, ['Où créer le webhook du mode live ?']);
});

test('une recherche demandée en toutes lettres part même si le modèle dit non', async () => {
  await globe('Fais une recherche web sur les webhooks Stripe', { chercher: false, requete: '' });
  assert.equal(searched.length, 1);
});

test('ni clé ni adresse ne partent chez le moteur de recherche', async () => {
  await globe('Ma clé sk_live_abcdefghijklmnop ne marche pas, écris à moi@exemple.test ?', null);
  assert.ok(!/abcdefghijklmnop|@exemple/.test(`${searched[0]} ${planned[0]}`), searched[0]);
});

test('la question cherchée reste celle posée, même avec « action » et le nom d’une entreprise', async () => {
  const question = 'Quel plan d’action pour le parcours Google Analytics ?';
  await globe(question, null);
  assert.deepEqual(searched, [question]);
});
