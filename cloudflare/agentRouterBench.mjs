// Essai réel du tri : OPENROUTER_API_KEY=… node cloudflare/agentRouterBench.mjs (consomme peu de crédits).
import { createOpenRouterModel } from './agentModel.js';
import { chooseMission } from './agentRouter.js';

const CASES = [
  [true, true, 'Prépare le plan de mise en ligne de la refonte.'],
  [true, true, 'Où en est le projet et que reste-t-il à faire ?'],
  [true, true, 'Aide-moi à ne rien oublier avant de publier.'],
  [true, true, 'Le tarif Netlify dans mes notes est-il toujours bon ? Regarde en ligne.'],
  [true, false, 'Organise ma semaine d’après mes documents.'],
  [true, false, 'Compare ce que disent mes fichiers sur les coûts.'],
  [false, true, 'Quels sont les critères de réussite de l’agent ?'],
  [false, true, 'Explique-moi ce qu’est un worker.'],
  [false, true, 'Peux-tu me dire ce que tu as en mémoire ?'],
  [false, false, 'Prépare un plan d’entraînement pour un semi-marathon.'],
  [false, false, 'Écris un message pour souhaiter la bonne année à mon équipe.'],
  [false, false, 'Merci beaucoup, c’est parfait !']
];

const apiKey = process.env.OPENROUTER_API_KEY;
if (!apiKey) throw new Error('OPENROUTER_API_KEY manquante');
let good = 0;
let cost = 0;
for (const [expected, hasProject, objective] of CASES) {
  const model = createOpenRouterModel({ apiKey, maxTokens: 8, timeoutMs: 8000 });
  const callModel = async (request) => { const reply = await model(request); cost += reply.usage.costUsd; return reply; };
  const got = await chooseMission({ objective, hasProject, hasFile: false, callModel });
  if (got === expected) good += 1;
  console.log(`${got === expected ? 'ok ' : 'NON'} ${got ? 'mission   ' : 'discussion'} ${objective}`);
}
console.log(`${good}/${CASES.length} bien triées, ${cost.toFixed(4)} $`);
