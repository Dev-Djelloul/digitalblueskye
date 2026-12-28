// Compare la recherche par sens avant et après le découpage par sections (docs/RAG.md).
// Aucun modèle de langage ; rien n'est déployé ni écrit en ligne.
// Usage : node cloudflare/chunkCompare.mjs --reel   → vecteurs de Cloudflare Workers AI
//         node cloudflare/chunkCompare.mjs          → vecteurs factices, pour vérifier le script
import { execFileSync } from 'node:child_process';
import { queryRag } from './ragPipeline.js';
import { cases, newCases } from './searchCases.mjs';
import { loadDocuments, openSenseSearch } from './senseSearch.mjs';

const real = process.argv.includes('--reel');
const BEFORE = '649f7d3'; // dernier commit avec l'ancien découpage
const flat = (text) => String(text).replace(/\s+/g, ' ');
const documents = await loadDocuments();
const corpus = documents.map((doc) => flat(doc.text));
for (const [mission, , expected] of [...cases, ...newCases]) {
  for (const extract of expected) {
    if (!corpus.some((text) => text.includes(flat(extract)))) throw new Error(`Mission ${mission} : « ${extract} » n'est plus dans les documents.`);
  }
}

const old = execFileSync('git', ['show', `${BEFORE}:scripts/ai-assistant.js`], { encoding: 'utf8', maxBuffer: 1e8 });
const variants = {
  avant: { client: old, context: false },
  'après': {},
  'contexte seul': { client: old },
  'découpage seul': { context: false }
};
console.log(real ? 'VECTEURS RÉELS (bge-m3)' : 'VECTEURS FACTICES : les chiffres ne veulent rien dire.');
const results = {};
for (const [name, variant] of Object.entries(variants)) {
  const { env, passages, dispose } = await openSenseSearch(documents, { real, ...variant });
  try {
    results[name] = { passages: passages.length, ranks: new Map() };
    for (const [mission, query, expected] of [...cases, ...newCases]) {
      const found = await queryRag(env, { query, projectId: 'refonte', includeGlobalLibrary: false, maxPassages: 6 });
      if (!found.ok) throw new Error(`Recherche « ${name} » : ${found.detail || found.error}`);
      results[name].ranks.set(mission, expected.map((extract) => found.selected.findIndex((item) => flat(item.text.slice(0, 3000)).includes(flat(extract))) + 1));
    }
  } finally {
    await dispose();
  }
}

console.log(`Passages indexés : ${Object.keys(variants).map((name) => `${name} ${results[name].passages}`).join(' · ')}`);
for (const [title, set] of [['Questions déjà utilisées', cases], ['Questions neuves', newCases]]) {
  console.log(`\n${title} (rang de l'extrait attendu, « - » s'il n'est pas transmis)`);
  const totals = Object.fromEntries(Object.keys(variants).map((name) => [name, 0]));
  let extracts = 0;
  for (const [mission, , expected] of set) {
    expected.forEach((extract, i) => {
      console.log(`  ${mission} : ${Object.keys(totals).map((name) => `${name} ${results[name].ranks.get(mission)[i] || '-'}`).join(' · ')} · ${extract}`);
      for (const name of Object.keys(totals)) if (results[name].ranks.get(mission)[i]) totals[name] += 1;
      extracts += 1;
    });
  }
  console.log(`${title} : ${Object.keys(totals).map((name) => `${name} ${totals[name]}/${extracts}`).join(' · ')}`);
}
