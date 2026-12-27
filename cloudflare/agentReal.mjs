// Essai réel de l'agent sur les documents du dépôt (consomme des crédits OpenRouter).
// Ces documents sont envoyés à OpenRouter.
// Usage : OPENROUTER_API_KEY=… node cloudflare/agentReal.mjs ["objectif"]
import { readFile } from 'node:fs/promises';
import { runAgent } from './agentLoop.js';
import { createOpenRouterModel } from './agentModel.js';
import { createAgentTools } from './agentTools.js';

const apiKey = process.env.OPENROUTER_API_KEY?.trim();
if (!apiKey) {
  console.error('Clé absente : définis OPENROUTER_API_KEY pour cet essai.');
  process.exit(1);
}

// Les documents des missions types (docs/AGENT_MISSIONS_TYPES.md).
const files = ['README.md', 'AGENTS.md', 'docs/AGENT_CHEF_DE_PROJET.md', 'docs/CHATBOT_AUTH_SECURITY.md'];
const passages = [];
for (const file of files) {
  const text = await readFile(new URL(`../${file}`, import.meta.url), 'utf8');
  for (const part of text.split(/\n(?=#{1,3} )/)) passages.push({ documentName: file, text: part });
}

const words = (text) => new Set(text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').match(/[a-z0-9]{3,}/g) || []);

// Recherche locale par mots communs, à la place de la recherche vectorielle en ligne.
async function searchDocuments(env, { query, maxPassages }) {
  const wanted = [...words(query)];
  const selected = passages
    .map((passage) => {
      const found = words(passage.text);
      return { ...passage, score: wanted.filter((word) => found.has(word)).length };
    })
    .filter((passage) => passage.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxPassages);
  return { ok: true, selected };
}

const objective = process.argv[2] || 'Prépare le plan pour mettre la refonte en ligne.';
const tools = createAgentTools({
  env: {},
  projectId: 'refonte',
  projectMemory: 'Projet : refonte du site Digital Blue Skye. Une seule personne le mène.',
  searchDocuments
});

console.log(`Mission : ${objective}\n`);
const startedAt = Date.now();
const result = await runAgent({
  objective,
  tools,
  callModel: createOpenRouterModel({ apiKey }),
  onStep: (step) => console.log(`Étape ${step.step} : ${step.type === 'tool' ? step.tool : step.type === 'answer' ? 'rédaction de la réponse' : step.detail}${step.ok === false ? ` (${step.detail})` : ''}`)
});

console.log(`\n${result.answer || '(pas de réponse)'}\n`);
for (const source of result.sources) console.log(`[${source.id}] ${source.title}`);
console.log(`\nStatut : ${result.status}`);
console.log(`Citations inconnues : ${result.unknownCitations.join(', ') || 'aucune'}`);
console.log(`Tokens : ${result.usage.inputTokens} envoyés, ${result.usage.outputTokens} reçus`);
console.log(`Coût : ${result.usage.costUsd.toFixed(5)} $ · Durée : ${((Date.now() - startedAt) / 1000).toFixed(1)} s`);
