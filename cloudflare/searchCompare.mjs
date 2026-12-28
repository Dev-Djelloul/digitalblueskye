// Compare la recherche du banc d'essai (mots, BM25) à celle de l'assistant en ligne (sens, bge-m3).
// Troisième colonne : l'hybride, qui fusionne les deux classements sur les passages en ligne.
// Aucun appel au modèle de langage, rien n'est déployé ni écrit en ligne.
// Usage : node cloudflare/searchCompare.mjs --reel   → calcule les vecteurs chez Cloudflare Workers AI
//         node cloudflare/searchCompare.mjs          → vecteurs factices, pour vérifier le script seulement
import { createLocalSearch } from './agentLocalSearch.js';
import { queryRag } from './ragPipeline.js';
import { loadDocuments, openSenseSearch, splitSections } from './senseSearch.mjs';

const real = process.argv.includes('--reel');
const MAX_PASSAGES = 6; // comme agentTools.js
const MAX_CHARS = 3000; // comme agentLoop.js : au-delà, l'agent ne lit pas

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
const documents = await loadDocuments();
const corpus = documents.map((doc) => flat(doc.text));
for (const [mission, , expected] of cases) {
  for (const extract of expected) {
    if (!corpus.some((text) => text.includes(flat(extract)))) throw new Error(`Mission ${mission} : « ${extract} » n'est plus dans les documents.`);
  }
}

const sections = splitSections(documents);
const { env, passages, dispose } = await openSenseSearch(documents, { real });

try {
  // Un nom unique par passage : le classement par mots reste brut, sans priorité d'un document sur l'autre.
  const onlinePassages = passages.map((item) => ({ ...item, documentName: `${item.documentName}::${item.index}` }));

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
  console.log(`${sections.length} sections (mots), ${passages.length} passages (sens et hybride), ${MAX_PASSAGES} transmis par recherche.\nRang de chaque extrait attendu, « - » s'il n'est pas transmis.`);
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
  await dispose();
}
