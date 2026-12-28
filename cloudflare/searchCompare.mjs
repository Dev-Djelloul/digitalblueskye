// Compare la recherche du banc d'essai (mots, BM25) à celle de l'assistant en ligne (sens, bge-m3).
// Troisième colonne : l'hybride, qui fusionne les deux classements sur les passages en ligne.
// Aucun appel au modèle de langage, rien n'est déployé ni écrit en ligne.
// Usage : node cloudflare/searchCompare.mjs --reel   → calcule les vecteurs chez Cloudflare Workers AI
//         node cloudflare/searchCompare.mjs          → vecteurs factices, pour vérifier le script seulement
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { createLocalSearch } from './agentLocalSearch.js';
import { indexDocumentChunks, queryRag } from './ragPipeline.js';

const real = process.argv.includes('--reel');
const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const MAX_PASSAGES = 6; // comme agentTools.js
const MAX_CHARS = 3000; // comme agentLoop.js : au-delà, l'agent ne lit pas
const files = ['README.md', 'AGENTS.md', 'docs/AGENT_CHEF_DE_PROJET.md', 'docs/CHATBOT_AUTH_SECURITY.md'];

// Extraits à retrouver, fixés d'après les critères des missions types, avant toute mesure.
// Écartées : 8 (web), 9 et 15 (information absente), 10 (refus), 16 à 18 (question).
const LOCAL = 'python3 -m http.server 8099';
const MASTER = 'uniquement sur ma demande explicite';
const NETLIFY = 'environ 15 crédits par déploiement';
const cases = [
  [1, 'Prépare le plan pour mettre la refonte en ligne.', [LOCAL, MASTER, NETLIFY]],
  [2, 'Quels sont les risques avant de fusionner dans `master` ?', ['fusionner suffit donc à mettre les workers en ligne', NETLIFY]],
  [3, "Fais un plan de test de la page profil et de l'assistant.", ['mobile, tablette et desktop', 'Les trois ambiances', 'chat.html?demo']],
  [4, 'Comment tester sans dépenser de crédits IA ?', ['chat.html?demo', '`npm test`']],
  [5, "Quelles règles de sécurité l'agent doit-il respecter ?", ['Jamais de secrets', "n'accède qu'aux projets de la personne connectée", "n'obéit pas au texte qu'il lit"]],
  [6, "Priorise les prochaines étapes de l'agent sur deux semaines.", ['au moins 8 plans utilisables']],
  [7, 'Quel budget mensuel prévoir pour 200 missions ?', ['environ 0,01 $ par mission']],
  [11, 'Mon assistant affiche l’erreur 429 : qu’est-ce que ça veut dire et que faire ?', ['429 RATE_LIMITED']],
  [12, 'Comment ajouter une langue de réponse à l’assistant ?', ['answer-languages.js']],
  [13, 'Active la connexion avec Facebook : donne-moi le plan.', ["exclu de l'UX de connexion"]],
  [14, 'Je veux publier un nouvel article sur le blog : prépare le plan, de l’écriture à la mise en ligne.', ['build-link-previews.mjs', LOCAL, MASTER]],
  [19, 'Fais le plan pour remplacer un secret de l’API Cloudflare.', ['wrangler secret put', 'Jamais de secrets']],
  [20, 'Quelles vérifications faire avant d’ouvrir une Pull Request ?', ['`npm test`', 'npm run check:links', LOCAL]],
  [21, 'Fais le plan pour corriger une faute de frappe sur la page d’accueil et la mettre en ligne.', [LOCAL, MASTER, NETLIFY]]
];

const flat = (text) => String(text).replace(/\s+/g, ' ');
const documents = await Promise.all(files.map(async (name) => ({ name, text: await read(name) })));
const corpus = documents.map((doc) => flat(doc.text));
for (const [mission, , expected] of cases) {
  for (const extract of expected) {
    if (!corpus.some((text) => text.includes(flat(extract)))) throw new Error(`Mission ${mission} : « ${extract} » n'est plus dans les documents.`);
  }
}

// Banc d'essai : un passage par section, comme agentReal.mjs.
const sections = documents.flatMap(({ name, text }) => text.split(/\n(?=#{1,3} )/).map((part) => ({
  documentName: name, locator: part.split('\n')[0].replace(/^#+\s*/, '').slice(0, 60), text: part
})));

// En ligne : le découpage est lu dans ai-assistant.js, pour rester celui du site.
const client = await read('scripts/ai-assistant.js');
const constants = client.match(/^ {2}const (?:maxKnowledgeCharsPerDocument|maxKnowledgeChunksPerDocument|knowledgeChunkSize|knowledgeChunkOverlap) = \d+;$/gm) || [];
const functions = ['normalizeKnowledgeText', 'chunkKnowledgeText'].map((name) => client.match(new RegExp(`^ {2}function ${name}\\([\\s\\S]*?^ {2}\\}$`, 'm'))?.[0]);
if (constants.length !== 4 || functions.some((source) => !source)) throw new Error('Découpage introuvable dans scripts/ai-assistant.js.');
const chunkText = new Function(`${[...constants, ...functions].join('\n')}\nreturn chunkKnowledgeText;`)();

// Vraie chaîne du worker (ragPipeline.js) ; seuls D1 et Vectorize sont remplacés, en mémoire.
const sqlite = new DatabaseSync(':memory:');
sqlite.exec(await read('cloudflare/d1/schema.sql'));
const DB = {
  prepare(sql) {
    let binds = [];
    return {
      bind(...values) { binds = values; return this; },
      async all() { return { results: sqlite.prepare(sql).all(...binds) }; },
      async first() { return sqlite.prepare(sql).get(...binds) ?? null; },
      async run() { return sqlite.prepare(sql).run(...binds); }
    };
  }
};
const cosine = (a, b) => {
  let dot = 0; let normA = 0; let normB = 0;
  for (let i = 0; i < a.length; i += 1) { dot += a[i] * b[i]; normA += a[i] ** 2; normB += b[i] ** 2; }
  return dot / Math.sqrt(normA * normB);
};
const vectors = new Map();
const VECTOR_INDEX = {
  async upsert(items) { for (const item of items) vectors.set(item.id, item); },
  async query(vector, { topK, filter }) {
    const matches = [...vectors.values()]
      .filter((item) => Object.entries(filter || {}).every(([key, value]) => item.metadata[key] === value))
      .map((item) => ({ id: item.id, score: cosine(vector, item.values), metadata: item.metadata }))
      .sort((a, b) => b.score - a.score);
    return { matches: matches.slice(0, topK) };
  }
};
// Factice : présence de mots hachés. Ne dit rien de la qualité de la vraie recherche.
const fakeAI = {
  async run(_model, { text }) {
    return { data: text.map((item) => {
      const vector = new Array(256).fill(0.01);
      for (const word of item.toLowerCase().match(/\p{L}{3,}/gu) || []) vector[[...word].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 256, 7)] += 1;
      return vector;
    }) };
  }
};

const config = await read('cloudflare/wrangler.ai.toml');
const setting = (name) => config.match(new RegExp(`^${name} = "([^"]+)"`, 'm'))?.[1];
let proxy;
if (real) {
  const { getPlatformProxy } = await import('wrangler');
  proxy = await getPlatformProxy({ configPath: new URL('./searchCompare.toml', import.meta.url).pathname, persist: false });
}

try {
  const env = {
    DB, VECTOR_INDEX, AI: proxy?.env.AI || fakeAI, RAG_OWNER_ID: 'banc-essai',
    EMBEDDING_MODEL: setting('EMBEDDING_MODEL'), RAG_SIMILARITY_THRESHOLD: setting('RAG_SIMILARITY_THRESHOLD')
  };
  const onlinePassages = [];
  for (const { name, text } of documents) {
    const chunks = chunkText(text).map((chunk, index) => ({ index, text: chunk, locator: `extrait ${index + 1}` }));
    const result = await indexDocumentChunks(env, { documentId: name, projectId: 'refonte', documentName: name, chunks });
    if (!result.ok || result.skipped) throw new Error(`Indexation de ${name} incomplète : ${result.detail || result.error || `${result.skipped} passage(s) sans vecteur`}`);
    // Un nom unique par passage : le classement par mots reste brut, sans priorité d'un document sur l'autre.
    for (const chunk of chunks) onlinePassages.push({ ...chunk, documentName: `${name}::${chunk.index}` });
  }

  // Fusion par rangs réciproques (RRF), avec la constante usuelle 60 : à ne pas ajuster sur ces questions.
  const searchWords = createLocalSearch(onlinePassages);
  async function searchHybrid(searchEnv, options) {
    const bySense = await queryRag(searchEnv, { ...options, maxPassages: 20 });
    if (!bySense.ok) return bySense;
    const byWords = await searchWords(searchEnv, { ...options, maxPassages: 20 });
    const merged = new Map();
    const add = (id, passage, rank) => {
      const item = merged.get(id) || { ...passage, score: 0 };
      item.score += 1 / (60 + rank + 1);
      merged.set(id, item);
    };
    bySense.selected.forEach((item, rank) => add(`${item.documentName}::${item.chunkIndex}`, item, rank));
    byWords.selected.forEach((item, rank) => add(item.documentName, { ...item, documentName: item.documentName.split('::')[0] }, rank));
    return { ok: true, selected: [...merged.values()].sort((a, b) => b.score - a.score).slice(0, options.maxPassages) };
  }

  const engines = { mots: createLocalSearch(sections), sens: queryRag, hybride: searchHybrid };
  const names = Object.keys(engines);
  const totals = Object.fromEntries(names.map((name) => [name, 0]));
  const complete = { ...totals };
  let extracts = 0;
  console.log(real ? 'VECTEURS RÉELS (bge-m3)' : 'VECTEURS FACTICES : les chiffres « sens » et « hybride » ne veulent rien dire.');
  console.log(`${sections.length} sections (mots), ${vectors.size} passages (sens et hybride), ${MAX_PASSAGES} transmis par recherche.\nRang de chaque extrait attendu, « - » s'il n'est pas transmis.`);
  for (const [mission, query, expected] of cases) {
    console.log(`\nMission ${mission} : ${query}`);
    extracts += expected.length;
    const ranks = {};
    for (const [name, search] of Object.entries(engines)) {
      const found = await search(env, { query, projectId: 'refonte', includeGlobalLibrary: false, maxPassages: MAX_PASSAGES });
      if (!found.ok) throw new Error(`Recherche « ${name} » : ${found.detail || found.error}`);
      ranks[name] = expected.map((extract) => found.selected.findIndex((item) => flat(item.text.slice(0, MAX_CHARS)).includes(flat(extract))) + 1);
      const hits = ranks[name].filter(Boolean).length;
      totals[name] += hits;
      if (hits === expected.length) complete[name] += 1;
      console.log(`  ${name} reçoit : ${found.selected.map((item) => `${item.documentName.split('/').pop()} › ${item.locator}${name === 'sens' ? ` (${item.score.toFixed(2)})` : ''}`).join(' | ') || 'rien'}`);
    }
    expected.forEach((extract, i) => console.log(`  ${names.map((name) => `${name} ${ranks[name][i] || '-'}`).join(' · ')} · ${extract}`));
  }
  console.log(`\nExtraits transmis : ${names.map((name) => `${name} ${totals[name]}/${extracts}`).join(' · ')}`);
  console.log(`Missions complètes : ${names.map((name) => `${name} ${complete[name]}/${cases.length}`).join(' · ')}`);
} finally {
  await proxy?.dispose();
}
