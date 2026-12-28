// Essai réel du mode Discussion sur les documents du dépôt (consomme des crédits OpenRouter).
// Le vrai worker tourne sur l'ordinateur ; D1 et Vectorize sont remplacés en mémoire, rien n'est déployé.
// La demande, la mémoire et des passages des documents partent vers OpenRouter, les documents vers
// Cloudflare Workers AI (recherche par sens) et, si le web est utilisé, la requête vers Tavily.
// Usage : OPENROUTER_API_KEY=… [TAVILY_API_KEY=…] node cloudflare/discussionReal.mjs "demande"
// DISCUSSION_MODE=factice : modèle, web et vecteurs simulés, sans clé, sans réseau ni crédits.
// DISCUSSION_MEMORY : mémoire du projet. DISCUSSION_PLANNERS=non : planificateurs éteints.
// DISCUSSION_USER_MEMORIES : souvenirs validés (tableau JSON). DISCUSSION_DOCUMENT : un document de plus.
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { loadDocuments, openSenseSearch } from './senseSearch.mjs';
import worker from './worker-openrouter.js';

const fake = process.env.DISCUSSION_MODE === 'factice';
const apiKey = fake ? 'sk-or-factice' : process.env.OPENROUTER_API_KEY?.trim();
const tavilyKey = fake ? 'tvly-factice' : process.env.TAVILY_API_KEY?.trim();
const stop = (message) => { console.error(`${message} Rien n’a été envoyé.`); process.exit(1); };
if (process.env.DISCUSSION_MODE && !fake) stop('DISCUSSION_MODE ne connaît que « factice ».');
if (!apiKey?.startsWith('sk-or-')) stop('Clé absente ou invalide : une clé OpenRouter commence par « sk-or- ».');
if (tavilyKey && !tavilyKey.startsWith('tvly-')) stop('Clé invalide : une clé Tavily commence par « tvly- ».');
const message = process.argv[2]?.trim();
if (!message) stop('Il manque la demande, entre guillemets.');
const planners = process.env.DISCUSSION_PLANNERS === 'non' ? 'false' : 'true';

const config = await readFile(new URL('./wrangler.ai.toml', import.meta.url), 'utf8');
const vars = Object.fromEntries([...config.split(/^\[vars\]$/m)[1].matchAll(/^([A-Z_]+) = "([^"]*)"/gm)].map(([, name, value]) => [name, value]));
if (vars.KNOWLEDGE_ORCHESTRATOR_ENABLED !== 'true' || !vars.EMBEDDING_MODEL) stop('Réglages introuvables dans wrangler.ai.toml.');
const extra = process.env.DISCUSSION_DOCUMENT;
const documents = [...await loadDocuments(), ...(extra ? [{ name: basename(extra), text: await readFile(extra, 'utf8') }] : [])];
const userMemories = process.env.DISCUSSION_USER_MEMORIES ? JSON.parse(process.env.DISCUSSION_USER_MEMORIES) : undefined;
const sense = await openSenseSearch(documents, { real: !fake });
const env = {
  ...sense.env,
  ...vars,
  // Les vecteurs factices n'atteignent jamais le vrai seuil.
  ...(fake ? { RAG_SIMILARITY_THRESHOLD: '0.01' } : {}),
  OPENROUTER_API_KEY: apiKey,
  TAVILY_API_KEY: tavilyKey,
  // Leur valeur en ligne est masquée par Cloudflare : supposés allumés.
  CAPABILITY_PLANNER_ENABLED: planners,
  SOURCE_PLANNER_ENABLED: planners,
  EXECUTION_PLANNER_ENABLED: planners,
  TOOL_PLANNER_ENABLED: planners,
  // Vecteurs seulement : le modèle de secours de Cloudflare fausserait l'essai.
  AI: {
    async run(model, input) {
      if (model !== vars.EMBEDDING_MODEL) throw new Error('modele_de_secours_desactive');
      return sense.env.AI.run(model, input);
    }
  }
};

const calls = [];
const refusals = new Set();
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, options) => {
  const target = new URL(typeof url === 'string' ? url : url.url || url).hostname;
  if (target === 'openrouter.ai') calls.push(JSON.parse(options.body));
  if (!fake) {
    const response = await realFetch(url, options);
    if (!response.ok) refusals.add(`${target} ${response.status} : ${(await response.clone().text()).slice(0, 200)}`);
    return response;
  }
  if (target === 'api.tavily.com') return Response.json({ results: [{ title: 'Page factice', url: 'https://exemple.test/', content: 'Extrait factice.', score: 0.9 }] });
  if (target !== 'openrouter.ai') throw new Error(`appel réseau inattendu : ${target}`);
  const events = [
    { choices: [{ delta: { content: 'Réponse factice [K1].' }, finish_reason: 'stop' }] },
    { choices: [], usage: { prompt_tokens: 10, completion_tokens: 2, cost: 0.000002 } }
  ];
  return new Response(`${events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join('')}data: [DONE]\n\n`, { headers: { 'Content-Type': 'text/event-stream' } });
};

// Les journaux du worker noieraient la réponse.
const print = console.log.bind(console);
console.log = console.info = console.warn = console.error = () => {};

const now = new Date();
const memory = process.env.DISCUSSION_MEMORY?.trim() || '';
const pending = [];
const startedAt = Date.now();
print(`Demande : ${message}\nMode : ${fake ? 'factice' : 'réel'} · planificateurs ${planners === 'true' ? 'allumés' : 'éteints'} · mémoire ${memory ? `« ${memory} »` : 'vide'}\n`);

let failed = false;
try {
  // Même demande que le navigateur (ai-assistant.js), avec les préférences d'un nouveau compte.
  const response = await worker.fetch(new Request('https://ai-worker/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message, messagePreview: message, webSearchQuery: message, history: [], conversationSummary: '',
      language: 'fr', mode: 'chat', stream: true, compareModels: false, sessionId: 'banc-essai',
      currentDate: { isoDate: now.toISOString().slice(0, 10), localeDate: now.toLocaleDateString('fr-FR', { dateStyle: 'full' }), timezone: 'Europe/Paris' },
      projectId: 'refonte', projectName: 'Refonte Digital Blue Skye', projectMemory: memory, ragScope: 'project',
      hasFileContext: false, fileContextLength: 0, attachments: [], ragTelemetry: [],
      webSearchSettings: { tavilyEnabled: true, economyMode: true, expertMode: false, maxResults: 3, userPreference: 'auto' },
      preferences: {
        projectStyle: 'digital_project_manager', favoriteFormat: 'auto', detailLevel: 'balanced',
        preferredLanguage: 'fr', tone: 'standard', companion: 'skye'
      },
      user: { userId: sense.env.RAG_OWNER_ID, verified: true },
      userMemories
    })
  }), env, { waitUntil: (task) => pending.push(task) });

  const text = await response.text();
  const streamed = response.headers.get('Content-Type')?.includes('event-stream');
  const events = streamed ? text.split('\n').filter((line) => line.startsWith('data: ')).map((line) => JSON.parse(line.slice(6))) : [];
  const meta = streamed ? events.find((event) => event.type === 'meta') : JSON.parse(text);
  const reply = streamed ? events.filter((event) => event.type === 'delta').map((event) => event.text).join('') : meta.reply;
  const error = events.find((event) => event.type === 'error')?.message || (meta.ok === false && (meta.message || meta.error));
  const usage = events.find((event) => event.type === 'done')?.usage;
  await Promise.allSettled(pending);

  const system = (calls.at(-1)?.messages || []).filter((item) => item.role === 'system').map((item) => item.content).join('\n');
  const citations = meta.knowledge_citations || [];
  print('Passages du projet transmis :');
  // Chaque passage est retrouvé dans la consigne envoyée, pas seulement annoncé par le worker.
  const passages = sense.passages.filter((passage) => system.includes(passage.text.trim().slice(0, 200)));
  for (const passage of passages) print(`    ${passage.documentName} — ${passage.locator} : ${(passage.text.match(/^#{1,3} .+$/m)?.[0] || passage.text.trim()).replace(/\s+/g, ' ').slice(0, 70)}`);
  if (!passages.length) print('    aucun');
  print(`Mémoire transmise : ${memory ? `${system.split(memory).length - 1} fois` : 'vide'}`);
  if (userMemories) print(`Souvenirs transmis : ${userMemories.filter((item) => system.includes(`- ${item}`)).length} sur ${userMemories.length}`);
  print(`Web : ${meta.web_search_performed ? `« ${meta.web_search_query} »` : meta.web_search_error || 'non utilisé'}\n`);
  print(`${reply || '(pas de réponse)'}\n`);
  for (const citation of citations) print(`[${citation.id}] ${citation.title}`);
  for (const result of meta.web_search_results || []) print(`[web ${result.index}] ${result.title} — ${result.link}`);

  const known = new Set(citations.map((citation) => citation.id));
  const unknown = [...new Set((reply || '').match(/\bK\d+\b/g) || [])].filter((id) => !known.has(id));
  failed = !reply || Boolean(error);
  print(`\nStatut : ${failed ? `échec technique (${error || 'réponse vide'})` : 'répondu'} · intention : ${meta.assistant_intent || 'aucune'}`);
  for (const refusal of refusals) print(`Refus : ${refusal}`);
  const note = meta.fallback_model_used
    ? ` (modèle de secours après échec de ${calls[0]?.model} : essai à écarter)`
    : meta.model && meta.model !== vars.OPENROUTER_MODEL ? ' (choisi d’emblée par le routeur : essai valable)' : '';
  print(`Modèle : ${meta.model || 'aucun'}${note} · appels : ${calls.length}`);
  print(`Citations inconnues : ${unknown.join(', ') || 'aucune'}`);
  print(`Tokens : ${usage?.prompt_tokens ?? '?'} envoyés, ${usage?.completion_tokens ?? '?'} reçus`);
  print(`Coût : ${typeof usage?.cost === 'number' ? `${usage.cost.toFixed(5)} $` : 'non communiqué'} · Durée : ${((Date.now() - startedAt) / 1000).toFixed(1)} s`);
} finally {
  await sense.dispose();
}
process.exitCode = failed ? 1 : 0;
