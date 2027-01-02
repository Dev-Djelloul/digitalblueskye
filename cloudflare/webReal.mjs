// Essai réel de la recherche web en Discussion, globe allumé (consomme des crédits OpenRouter et Tavily).
// Le vrai worker tourne sur l'ordinateur, sans documents ni base ; rien n'est déployé.
// Seuls les échanges écrits ci-dessous partent vers OpenRouter et Tavily.
// Usage : OPENROUTER_API_KEY=… TAVILY_API_KEY=… node cloudflare/webReal.mjs
// WEB_MODE=factice : modèle et web simulés, sans clé, sans réseau ni crédits.
import { readFile } from 'node:fs/promises';
import worker from './worker-openrouter.js';
import { WEB_QUERY_PROMPT } from './webQuery.js';

const fake = process.env.WEB_MODE === 'factice';
const apiKey = fake ? 'sk-or-factice' : process.env.OPENROUTER_API_KEY?.trim();
const tavilyKey = fake ? 'tvly-factice' : process.env.TAVILY_API_KEY?.trim();
const stop = (message) => { console.error(`${message} Rien n’a été envoyé.`); process.exit(1); };
if (process.env.WEB_MODE && !fake) stop('WEB_MODE ne connaît que « factice ».');
if (!apiKey?.startsWith('sk-or-')) stop('Clé absente ou invalide : une clé OpenRouter commence par « sk-or- ».');
if (!tavilyKey?.startsWith('tvly-')) stop('Clé absente ou invalide : une clé Tavily commence par « tvly- ».');

const config = await readFile(new URL('./wrangler.ai.toml', import.meta.url), 'utf8');
const vars = Object.fromEntries([...config.split(/^\[vars\]$/m)[1].matchAll(/^([A-Z_]+) = "([^"]*)"/gm)].map(([, name, value]) => [name, value]));
const env = {
  ...vars,
  OPENROUTER_API_KEY: apiKey,
  TAVILY_API_KEY: tavilyKey,
  CAPABILITY_PLANNER_ENABLED: 'true',
  SOURCE_PLANNER_ENABLED: 'true',
  EXECUTION_PLANNER_ENABLED: 'true',
  TOOL_PLANNER_ENABLED: 'true'
};

const user = (content) => ({ role: 'user', content });
const assistant = (content) => ({ role: 'assistant', content });
const TALK = [
  user('comment vérifier que mon compte Stripe est en prod et non plus en mode test ?'),
  assistant('Regarde le bandeau « Mode test » du tableau de bord, l’activation du compte, puis les clés API : sk_test_ en test, sk_live_ en réel.'),
  user('voici la capture écran, quels secrets dois-je modifier ?'),
  assistant('Aucun de ces secrets n’est une clé Stripe : il faut les ajouter. Veux-tu la liste des noms attendus ?'),
  user('pardon je m’étais trompé de projet 😅'),
  assistant('Pas de souci, ça arrive. Qu’est-ce que tu voulais faire exactement ?'),
  user('Récupérer les nouveaux secrets sur Stripe, un par un. Guide moi étape après étape et commence par me donner le lien direct'),
  assistant('Passe en mode live, puis Développeurs → Clés API : révèle la clé secrète, copie la clé publique, puis crée le webhook.'),
  user('je ne vois que la publishable key !'),
  assistant('Ta clé secrète live n’existe pas encore : clique sur « Créer une clé secrète ».'),
  user('et pour le webhook, je fais comment ?'),
  assistant('Dans Développeurs → Webhooks, ajoute un point de terminaison puis copie son secret de signature.'),
  user('merci, c’est parfait !')
];
// Les tours rejoués : la place du message dans l'échange, et s'il faut chercher.
const TURNS = [[0, true], [4, false], [6, true], [8, true], [10, true], [12, false]];

const print = console.log.bind(console);
console.log = console.info = console.warn = console.error = () => {};
const hide = (text) => String(text).replace(/(sk-or|tvly)-[A-Za-z0-9_-]+/g, '$1-…');
const short = (text, size) => hide(text).replace(/\s+/g, ' ').trim().slice(0, size);

let turn;
const realFetch = globalThis.fetch;
const simulate = (host, body) => {
  if (host === 'api.tavily.com') return Response.json({ results: [{ title: 'Page factice', url: 'https://exemple.test/', content: 'Extrait factice.', score: 0.9 }] });
  if (host !== 'openrouter.ai') throw new Error(`appel réseau inattendu : ${host}`);
  const content = body.messages[0].content === WEB_QUERY_PROMPT
    ? JSON.stringify({ chercher: !/pardon|merci/.test(body.messages[1].content.split('Dernier message :')[1]), requete: `Stripe ${body.messages[1].content.split('Dernier message :')[1].trim()}` })
    : 'Réponse factice [1].';
  return Response.json({ choices: [{ message: { content }, finish_reason: 'stop' }], usage: { cost: 0.000002 } });
};
globalThis.fetch = async (url, options) => {
  const host = new URL(typeof url === 'string' ? url : url.url || url).hostname;
  const body = JSON.parse(options.body);
  if (host === 'api.tavily.com') turn.queries.push(body.query);
  const response = fake ? simulate(host, body) : await realFetch(url, options);
  if (!response.ok) turn.refusals.push(`${host} ${response.status} : ${short(await response.clone().text(), 200)}`);
  if (host === 'openrouter.ai' && response.ok) {
    const data = await response.clone().json().catch(() => ({}));
    if (typeof data.usage?.cost === 'number') turn.cost += data.usage.cost;
    if (body.messages[0].content === WEB_QUERY_PROMPT) turn.planner = String(data.choices?.[0]?.message?.content || '');
  }
  return response;
};

print(`Mode : ${fake ? 'factice' : 'réel'} · globe allumé · ${TURNS.length} tours\n`);
const total = { right: 0, sourced: 0, searches: 0, cost: 0 };
const expected = TURNS.filter(([, search]) => search).length;

for (const [number, [position, search]] of TURNS.entries()) {
  turn = { queries: [], refusals: [], cost: 0, planner: null };
  const message = TALK[position].content;
  const now = new Date();
  const response = await worker.fetch(new Request('https://ai-worker/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message, messagePreview: message, webSearchQuery: message, history: TALK.slice(0, position), conversationSummary: '',
      language: 'fr', mode: 'chat', sessionId: `essai-web-${number}`,
      currentDate: { isoDate: now.toISOString().slice(0, 10), localeDate: now.toLocaleDateString('fr-FR', { dateStyle: 'full' }), timezone: 'Europe/Paris' },
      webSearchSettings: { tavilyEnabled: true, economyMode: true, expertMode: false, maxResults: 3, userPreference: 'preferred' },
      user: { userId: 'essai', verified: true }
    })
  }), env, { waitUntil() {} });
  const reply = await response.json();

  const results = reply.web_search_results || [];
  const cited = [...new Set([...String(reply.reply || '').matchAll(/\[(\d{1,3}(?:\s*,\s*\d{1,3})*)\](?!\()/g)]
    .flatMap(([, list]) => list.split(',').map(Number)))].filter((index) => results.some((result) => result.index === index));
  // Une requête déjà faite est servie par le cache, sans nouvel appel : la réponse du worker fait foi.
  const searched = Boolean(reply.web_search_performed || turn.queries.length);
  const query = reply.web_search_query || turn.queries[0] || '';
  const right = searched === search && (!searched || /stripe/i.test(query));
  total.right += right ? 1 : 0;
  total.sourced += search && cited.length ? 1 : 0;
  total.searches += turn.queries.length;
  total.cost += turn.cost;

  print(`— ${number + 1}. « ${short(message, 110)} »`);
  print(`Attendu : ${search ? 'une recherche sur Stripe' : 'aucune recherche'} · ${right ? 'CONFORME' : 'NON CONFORME'}`);
  if (turn.planner !== null && !/"chercher"\s*:\s*(true|false)/.test(turn.planner)) print(`Reformulation illisible : « ${short(turn.planner, 160)} »`);
  print(searched ? `Requête : « ${short(query, 160)} »${turn.planner === null ? ' (message tel quel, sans reformulation)' : ''}` : 'Requête : aucune');
  for (const result of results) print(`  [${result.index}]${cited.includes(result.index) ? ' citée' : '      '} ${short(result.title, 80)} — ${new URL(result.link).hostname}`);
  print(`Réponse (${reply.model || 'aucun modèle'}) : ${short(reply.reply || reply.message || reply.error || 'vide', 300)}`);
  for (const refusal of turn.refusals) print(`Refus : ${refusal}`);
  print(`Coût : ${turn.cost.toFixed(5)} $\n`);
}

print(`Décisions conformes : ${total.right}/${TURNS.length}`);
print(`Réponses qui citent une source : ${total.sourced}/${expected}`);
print(`Recherches Tavily : ${total.searches} · coût OpenRouter : ${total.cost.toFixed(5)} $`);
