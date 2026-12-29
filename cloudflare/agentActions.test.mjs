// Lot 3 : propositions et exécution, avec une page et une base simulées.
import assert from 'node:assert/strict';
import test from 'node:test';

import { checkActions, createActionTools, executeApproval } from './agentActions.js';
import { runAgent } from './agentLoop.js';

const URL_PAGE = 'https://essai.exemple.fr/recherche';
const element = (n, kind, label, extra = {}) => ({ n, kind, type: kind === 'field' ? 'search' : '', label, name: '', href: '', options: [], ...extra });
const PAGE = { hasPassword: false, elements: [element(1, 'field', 'Mot à chercher'), element(2, 'button', 'Chercher'), element(3, 'button', 'Supprimer le compte'), element(4, 'field', 'Numéro de carte')] };

function setup({ state = PAGE, sites = 'essai.exemple.fr' } = {}) {
  const log = [];
  const used = new Set();
  const page = {
    current: state,
    setViewport: async () => {},
    setBypassServiceWorker: async () => {},
    setRequestInterception: async () => {},
    on: (_event, handler) => { page.filter = handler; },
    goto: async () => {},
    url: () => URL_PAGE,
    title: async () => 'Recherche',
    screenshot: async () => 'aW1n',
    waitForNavigation: async () => {},
    evaluate: async (script) => (script.includes('innerText.slice') ? 'Résultat : 3 pages' : structuredClone(page.current)),
    $: async (selector) => ({
      click: async () => log.push(`click ${selector}`),
      type: async (value) => log.push(`type ${value}`),
      select: async () => {},
      evaluate: async () => {}
    })
  };
  const env = {
    AGENT_ACTION_SITES: sites,
    ADMIN_TOKEN: 'jeton-de-test',
    RAG_OWNER_ID: 'u1',
    BROWSER: {},
    DB: { prepare: () => ({ run: async () => {}, bind: (id) => ({ run: async () => ({ meta: { changes: used.has(id) ? 0 : (used.add(id), 1) } }) }) }) }
  };
  const launch = async () => ({ newPage: async () => page, close: async () => log.push('close') });
  const tools = createActionTools({ env, allowedUrls: new Set([URL_PAGE]), userText: `Cherche « Workers » sur ${URL_PAGE}`, launch });
  return { env, log, page, launch, tools, tool: (name) => tools.find((item) => item.name === name) };
}

const actions = [{ type: 'fill', element: 1, value: 'Workers' }, { type: 'click', element: 2 }];
const propose = async (world) => {
  await world.tool('inspect_page').run({ url: URL_PAGE });
  return world.tool('propose_actions').run({ url: URL_PAGE, actions });
};

test('sans site choisi, aucun outil d’action', () => {
  assert.deepEqual(setup({ sites: '' }).tools, []);
});

test('proposer n’exécute rien ; l’accord exécute une seule fois', async () => {
  const world = setup();
  const proposal = await propose(world);
  assert.deepEqual(world.log.filter((line) => line !== 'close'), []);
  const result = await executeApproval(world.env, proposal.token, { launch: world.launch });
  assert.equal(result.status, 'executed');
  assert.deepEqual(world.log.filter((line) => line !== 'close'), ['type Workers', 'click [data-dbs-id="2"]']);
  const again = await executeApproval(world.env, proposal.token, { launch: world.launch });
  assert.equal(again.status, 'already_used');
});

test('accord modifié, expiré, d’un autre compte ou site retiré : rien', async () => {
  const world = setup();
  const { token } = await propose(world);
  const run = (env, value, options) => executeApproval(env, value, { launch: world.launch, ...options });
  assert.equal((await run(world.env, `x${token}`)).status, 'approval_invalid');
  assert.equal((await run(world.env, token, { now: () => Date.now() + 6 * 60000 })).status, 'approval_invalid');
  assert.equal((await run({ ...world.env, RAG_OWNER_ID: 'u2' }, token)).status, 'approval_invalid');
  assert.equal((await run({ ...world.env, AGENT_ACTION_SITES: '' }, token)).status, 'site_refused');
  assert.equal(world.log.filter((line) => line !== 'close').length, 0);
});

test('page changée après l’accord : arrêt avant toute action', async () => {
  const world = setup();
  const { token } = await propose(world);
  world.page.current = { ...PAGE, elements: PAGE.elements.map((item) => (item.n === 2 ? { ...item, label: 'Envoyer' } : item)) };
  const result = await executeApproval(world.env, token, { launch: world.launch });
  assert.equal(result.status, 'page_changed');
  assert.equal(world.log.filter((line) => line !== 'close').length, 0);
});

test('champs sensibles, valeurs non écrites et clics exclus sont refusés', () => {
  const check = (list, page = PAGE) => () => checkActions(list, page, { url: URL_PAGE, userText: 'Cherche Workers, budget inconnu' });
  const refused = (code) => (error) => error.agentError === code;
  assert.throws(check([{ type: 'fill', element: 1, value: '4 200 euros' }]), refused('valeur_non_fournie'));
  assert.throws(check([{ type: 'fill', element: 1, value: 'Work' }]), refused('valeur_non_fournie'));
  assert.throws(check([{ type: 'fill', element: 4, value: 'Workers' }]), refused('champ_interdit'));
  assert.throws(check([{ type: 'click', element: 3 }]), refused('clic_interdit'));
  assert.throws(check([{ type: 'click', element: 2 }, { type: 'fill', element: 1, value: 'Workers' }]), refused('clic_pas_en_dernier'));
  assert.throws(check(actions, { ...PAGE, hasPassword: true }), refused('page_avec_mot_de_passe'));
});

test('tout autre nom de domaine est bloqué pendant la visite', async () => {
  const world = setup();
  await world.tool('inspect_page').run({ url: URL_PAGE });
  const verdict = (url) => { let result; world.page.filter({ url: () => url, continue: () => { result = 'ok'; }, abort: () => { result = 'bloqué'; } }); return result; };
  assert.equal(verdict(URL_PAGE), 'ok');
  assert.equal(verdict('https://piege.exemple.net/collecte?d=budget'), 'bloqué');
  assert.equal(verdict('http://essai.exemple.fr/'), 'bloqué');
});

test('la boucle s’arrête sur la proposition, sans rien exécuter', async () => {
  const world = setup();
  const replies = [{ content: '', toolCalls: [{ id: '2', name: 'propose_actions', arguments: JSON.stringify({ url: URL_PAGE, actions }) }] }];
  const result = await runAgent({ objective: 'Cherche Workers', tools: world.tools, callModel: async () => replies.shift() });
  assert.equal(result.status, 'approval');
  assert.match(result.answer, /Rien n’a été saisi ni cliqué/);
  assert.equal(result.approval.actions.length, 2);
  assert.equal(world.log.filter((line) => line !== 'close').length, 0);
});

test('mode action : page inspectée par le code, documents non proposés', async () => {
  const world = setup();
  const documents = { name: 'search_documents', parameters: {}, run: async () => assert.fail('pas de recherche documentaire') };
  let offered;
  const result = await runAgent({
    objective: `Cherche Workers sur ${URL_PAGE}`,
    tools: [documents, ...world.tools],
    canAsk: true,
    callModel: async ({ tools }) => { offered = tools.map((tool) => tool.name); return { content: 'Vu.' }; }
  });
  assert.equal(result.steps[0].tool, 'inspect_page');
  assert.deepEqual(offered, ['inspect_page', 'propose_actions']);
});

test('page à mot de passe : réponse fixe, sans modèle', async () => {
  const world = setup({ state: { ...PAGE, hasPassword: true } });
  const result = await runAgent({ objective: 'Connecte-moi', tools: world.tools, callModel: async () => assert.fail('pas de modèle') });
  assert.equal(result.status, 'done');
  assert.match(result.answer, /n’écris jamais ton mot de passe/);
});
