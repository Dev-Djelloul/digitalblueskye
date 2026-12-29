// Mesure les questions de suivi (docs/RAG.md) : la suite cherchée seule, puis précédée de la question d'avant.
// Aucun modèle de langage ; rien n'est déployé ni écrit en ligne.
// Usage : node cloudflare/followCompare.mjs --reel   → vecteurs de Cloudflare Workers AI
//         node cloudflare/followCompare.mjs          → factices, pour vérifier le script
import { queryRag } from './ragPipeline.js';
import { changeCases, followCases, newChangeCases, newFollowCases } from './searchCases.mjs';
import { loadDocuments, openSenseSearch } from './senseSearch.mjs';

const real = process.argv.includes('--reel');
const flat = (text) => String(text).replace(/\s+/g, ' ');
const sets = [
  ['Questions de suivi neuves', newFollowCases], ['Changements de sujet neufs', newChangeCases],
  ['Questions de suivi déjà utilisées', followCases], ['Changements de sujet déjà utilisés', changeCases]
];
// Un passage de chaque recherche à tour de rôle, sans doublon, jusqu'à 6.
const mix = (alone, context) => {
  const kept = new Map();
  for (let i = 0; i < 6; i += 1) {
    for (const item of [alone[i], context[i]]) {
      if (item && kept.size < 6) kept.set(`${item.documentName}::${item.chunkIndex}`, item);
    }
  }
  return [...kept.values()];
};
const documents = await loadDocuments();
const corpus = documents.map((doc) => flat(doc.text));
for (const [id, , , expected] of sets.flatMap(([, set]) => set)) {
  for (const extract of expected) {
    if (!corpus.some((text) => text.includes(flat(extract)))) throw new Error(`${id} : « ${extract} » n'est plus dans les documents.`);
  }
}

const { env, dispose } = await openSenseSearch(documents, { real });
try {
  console.log(real ? 'VRAIS VECTEURS (bge-m3)' : 'VECTEURS FACTICES : les chiffres ne veulent rien dire.');
  for (const [title, set] of sets) {
    console.log(`\n${title} (rang de l'extrait attendu, « - » s'il n'est pas transmis)`);
    const totals = { seule: 0, 'avec la précédente': 0, 'mêlée': 0 };
    let extracts = 0;
    for (const [id, previous, question, expected] of set) {
      const queries = { seule: question, 'avec la précédente': `${previous}\n${question}` };
      const lists = {};
      for (const [name, query] of Object.entries(queries)) {
        const found = await queryRag(env, { query, projectId: 'refonte', includeGlobalLibrary: false, maxPassages: 6 });
        if (!found.ok) throw new Error(`Recherche : ${found.detail || found.error}`);
        lists[name] = found.selected;
      }
      lists['mêlée'] = mix(lists.seule, lists['avec la précédente']);
      for (const extract of expected) {
        const ranks = Object.entries(lists).map(([name, list]) => {
          const rank = list.findIndex((item) => flat(item.text.slice(0, 3000)).includes(flat(extract))) + 1;
          if (rank) totals[name] += 1;
          return `${name} ${rank || '-'}`;
        });
        extracts += 1;
        console.log(`  ${id} : ${ranks.join(' · ')} · ${extract}`);
      }
    }
    console.log(`${title} : ${Object.entries(totals).map(([name, total]) => `${name} ${total}/${extracts}`).join(' · ')}`);
  }
} finally {
  await dispose();
}
