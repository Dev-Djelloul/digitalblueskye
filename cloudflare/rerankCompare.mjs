// Mesure le second tri (docs/RAG.md) : les 20 premiers passages, reclassés, puis les 6 meilleurs.
// Aucun modèle de langage ; rien n'est déployé ni écrit en ligne.
// Usage : node cloudflare/rerankCompare.mjs --reel   → modèles de Cloudflare Workers AI
//         node cloudflare/rerankCompare.mjs          → factices, pour vérifier le script
import { queryRag } from './ragPipeline.js';
import { cases, hardCases, newCases, rerankCases } from './searchCases.mjs';
import { loadDocuments, openSenseSearch } from './senseSearch.mjs';

const real = process.argv.includes('--reel');
const RERANKER = '@cf/baai/bge-reranker-base';
const flat = (text) => String(text).replace(/\s+/g, ' ');
const sets = [['Demandes de plan neuves', hardCases], ['Questions déjà utilisées', [...cases, ...newCases, ...rerankCases]]];
const documents = await loadDocuments();
const corpus = documents.map((doc) => flat(doc.text));
for (const [mission, , expected] of sets.flatMap(([, set]) => set)) {
  for (const extract of expected) {
    if (!corpus.some((text) => text.includes(flat(extract)))) throw new Error(`Mission ${mission} : « ${extract} » n'est plus dans les documents.`);
  }
}

const { env, dispose } = await openSenseSearch(documents, { real });
try {
  console.log(real ? `VRAIS MODÈLES (bge-m3, ${RERANKER})` : 'MODÈLES FACTICES : les chiffres ne veulent rien dire.');
  let calls = 0;
  let milliseconds = 0;
  for (const [title, set] of sets) {
    console.log(`\n${title} (rang de l'extrait attendu, « - » s'il n'est pas transmis)`);
    const totals = { avant: 0, 'après': 0 };
    let extracts = 0;
    for (const [mission, query, expected] of set) {
      const found = await queryRag(env, { query, projectId: 'refonte', includeGlobalLibrary: false, maxPassages: 20 });
      if (!found.ok) throw new Error(`Recherche : ${found.detail || found.error}`);
      const startedAt = Date.now();
      const scores = await env.AI.run(RERANKER, { query, contexts: found.selected.map((item) => ({ text: item.text })) });
      milliseconds += Date.now() - startedAt;
      calls += 1;
      if (scores?.response?.length !== found.selected.length) throw new Error(`Second tri : réponse inattendue ${JSON.stringify(scores).slice(0, 200)}`);
      const lists = {
        avant: found.selected.slice(0, 6),
        'après': [...scores.response].sort((a, b) => b.score - a.score).slice(0, 6).map(({ id }) => found.selected[id])
      };
      expected.forEach((extract) => {
        const ranks = Object.entries(lists).map(([name, list]) => {
          const rank = list.findIndex((item) => flat(item.text.slice(0, 3000)).includes(flat(extract))) + 1;
          if (rank) totals[name] += 1;
          return `${name} ${rank || '-'}`;
        });
        extracts += 1;
        console.log(`  ${mission} : ${ranks.join(' · ')} · ${extract}`);
      });
    }
    console.log(`${title} : avant ${totals.avant}/${extracts} · après ${totals['après']}/${extracts}`);
  }
  console.log(`\nDurée moyenne du second tri : ${Math.round(milliseconds / calls)} ms (depuis cet ordinateur).`);
} finally {
  await dispose();
}
