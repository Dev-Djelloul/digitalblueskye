// Voir la boucle tourner, sans réseau ni crédits : node cloudflare/agentDemo.mjs
import { runAgent } from './agentLoop.js';
import { createAgentTools } from './agentTools.js';

const tools = createAgentTools({
  env: {},
  projectId: 'demo',
  projectMemory: 'Jamais de fusion dans master sans accord.',
  searchDocuments: async () => ({ ok: true, selected: [{ documentName: 'README.md', text: 'npm test lance tous les tests sans crédits.' }] })
});

// Modèle simulé : ses choix sont écrits à l'avance.
const replies = [
  { toolCalls: [{ id: '1', name: 'read_project_memory', arguments: '{}' }] },
  { toolCalls: [{ id: '2', name: 'search_documents', arguments: '{"query":"tests"}' }] },
  { content: 'Plan : 1. lancer npm test [S2] ; 2. demander l’accord avant de fusionner [S1].', toolCalls: [] }
];

const result = await runAgent({
  objective: 'Prépare le plan de test avant la prochaine mise en ligne.',
  tools,
  callModel: async () => replies.shift(),
  onStep: (step) => console.log(`Étape ${step.step} : ${step.type === 'tool' ? step.tool : 'rédaction de la réponse'}`)
});

console.log(`\n${result.answer}\n`);
for (const source of result.sources) console.log(`[${source.id}] ${source.title}`);
