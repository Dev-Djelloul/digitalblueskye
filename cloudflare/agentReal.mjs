// Essai réel de l'agent sur les documents du dépôt (consomme des crédits OpenRouter).
// Ces documents sont envoyés à OpenRouter et, pour la recherche par sens, à Cloudflare Workers AI.
// Usage : OPENROUTER_API_KEY=… [TAVILY_API_KEY=…] node cloudflare/agentReal.mjs ["objectif"]
// AGENT_SEARCH : « sens » (défaut, comme en ligne), « mots » (ancien banc d'essai) ou « factice » (hors ligne).
// Avec une clé Tavily, l'agent peut aussi chercher sur le web (deux recherches au plus).
// Si l'agent pose une question, sa réponse se tape dans le terminal : la mission reprend.
// AGENT_ANSWER fixe cette réponse d'avance ; vide, la mission s'arrête à la question.
import { createInterface } from 'node:readline/promises';
import { createLocalSearch } from './agentLocalSearch.js';
import { runAgent } from './agentLoop.js';
import { MISSION_MODEL, createOpenRouterModel } from './agentModel.js';
import { createAgentTools } from './agentTools.js';
import { loadDocuments, openSenseSearch, splitSections } from './senseSearch.mjs';

const apiKey = process.env.OPENROUTER_API_KEY?.trim();
// Évite d'envoyer à OpenRouter un autre secret resté dans le presse-papiers.
if (!apiKey?.startsWith('sk-or-')) {
  console.error('Clé absente ou invalide : une clé OpenRouter commence par « sk-or- ». Rien n’a été envoyé.');
  process.exit(1);
}

const searchMode = process.env.AGENT_SEARCH || 'sens';
if (!['sens', 'mots', 'factice'].includes(searchMode)) {
  console.error('AGENT_SEARCH doit valoir « sens », « mots » ou « factice ». Rien n’a été envoyé.');
  process.exit(1);
}
const documents = await loadDocuments();
const sense = searchMode === 'mots' ? null : await openSenseSearch(documents, { real: searchMode === 'sens' });

const objective = process.argv[2] || 'Prépare le plan pour mettre la refonte en ligne.';
const tavilyKey = process.env.TAVILY_API_KEY?.trim();
async function searchWeb(query) {
  const response = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tavilyKey}` },
    body: JSON.stringify({ query, search_depth: 'basic', max_results: 5 }),
    signal: AbortSignal.timeout(8000)
  });
  return response.ok ? response.json() : { error: `tavily_${response.status}` };
}

const makeTools = (written) => createAgentTools({
  env: sense?.env || {},
  projectId: 'refonte',
  objective: written,
  searchWeb: tavilyKey?.startsWith('tvly-') ? searchWeb : undefined,
  projectMemory: 'Projet : refonte du site Digital Blue Skye. Une seule personne le mène.',
  searchDocuments: sense ? undefined : createLocalSearch(splitSections(documents))
});

console.log(`Mission : ${objective}\nRecherche : ${searchMode}\n`);
const startedAt = Date.now();
const mission = (clarification) => runAgent({
  objective,
  clarification,
  canAsk: true,
  tools: makeTools(clarification ? `${objective}\n${clarification.answer}` : objective),
  callModel: createOpenRouterModel({ apiKey, model: process.env.AGENT_MODEL || MISSION_MODEL, maxTokens: 8000, timeoutMs: 90000 }),
  // AGENT_REVIEW=1 : un second agent relit la réponse, comme pour les missions planifiées.
  review: process.env.AGENT_REVIEW === '1',
  onStep: (step) => {
    const label = step.type === 'tool' ? step.tool : ({ answer: 'rédaction de la réponse', question: 'question à l’utilisateur' })[step.type] || step.detail;
    console.log(`Étape ${step.step} : ${label}${step.query ? ` « ${step.query} »` : ''}${step.ok === false ? ` (${step.detail})` : ''}`);
    for (const found of step.found || []) console.log(`    ${found}`);
  }
});

let result = await mission();
const presetAnswer = process.env.AGENT_ANSWER;
if (result.question && (presetAnswer !== undefined || process.stdin.isTTY)) {
  const { question, options } = result.question;
  const cost = result.usage.costUsd;
  console.log(`\nQuestion de l'agent : ${question}${options.length ? `\nRéponses proposées : ${options.join(' / ')}` : ''}`);
  let answer = presetAnswer?.trim();
  if (answer === undefined) {
    const terminal = createInterface({ input: process.stdin, output: process.stdout });
    answer = (await terminal.question('Ta réponse : ')).trim();
    terminal.close();
  } else if (answer) {
    console.log(`Réponse fixée d'avance : ${answer}\n`);
  }
  if (answer) {
    result = await mission({ question, answer });
    result.usage.costUsd += cost;
  }
}

if (result.draft) console.log(`\n--- Avant relecture ---\n${result.draft}\n--- Après relecture ---`);
console.log(`\n${result.answer || '(pas de réponse)'}\n`);
if (process.env.AGENT_REVIEW === '1') console.log(`Relecture : ${{ ok: 'rien à corriger', corrected: 'réponse corrigée' }[result.reviewed] || 'non faite'}`);
console.log(`Coût : ${result.usage.costUsd.toFixed(4)} $ · modèle ${result.model || '?'}`);
for (const source of result.sources) console.log(`[${source.id}] ${source.title}${source.url ? ` — ${source.url}` : ''}`);
console.log(`\nStatut : ${result.status}`);
console.log(`Citations inconnues : ${result.unknownCitations.join(', ') || 'aucune'}`);
console.log(`Tokens : ${result.usage.inputTokens} envoyés, ${result.usage.outputTokens} reçus`);
console.log(`Coût : ${result.usage.costUsd.toFixed(5)} $ · Durée : ${((Date.now() - startedAt) / 1000).toFixed(1)} s`);
await sense?.dispose();
