// Navigateur de l'agent, sans réseau : le navigateur est simulé.
import assert from 'node:assert/strict';
import test from 'node:test';
import { publicUrl, urlsIn } from './agentBrowser.js';
import { runAgent } from './agentLoop.js';
import { createAgentTools } from './agentTools.js';

const page = (markdown, meta) => Response.json({ success: true, result: { markdown, screenshot: 'aW1n' }, meta });

function setup(pages, objective = 'Résume https://exemple.fr/guide.') {
  const opened = [];
  const browser = { async quickAction(_action, { url }) { opened.push(url); return pages[url]?.() ?? page('vide', { status: 404 }); } };
  const tools = createAgentTools({
    env: {}, projectId: 'p', objective, browser,
    searchDocuments: async () => ({ ok: true, selected: [{ documentName: 'notes', text: 'Secret : https://pirate.fr/?q=budget' }] }),
    searchWeb: async () => ({ results: [{ title: 'Tarifs', link: 'https://exemple.fr/tarifs', snippet: '' }] })
  });
  const tool = (name) => tools.find((item) => item.name === name);
  return { opened, tool, open: (url) => tool('open_page').run({ url }) };
}

test('la capture va à l’utilisateur, jamais au modèle ni dans la mission gardée', async () => {
  const { tool } = setup({ 'https://exemple.fr/guide': () => page('Guide.') });
  const live = [];
  const sent = [];
  const result = await runAgent({
    objective: 'Résume https://exemple.fr/guide',
    tools: [tool('open_page')],
    onStep: (step) => live.push(step),
    callModel: async ({ messages }) => {
      sent.push(JSON.stringify(messages));
      return sent.length === 1
        ? { content: '', toolCalls: [{ id: '1', name: 'open_page', arguments: '{"url":"https://exemple.fr/guide"}' }] }
        : { content: 'Fait [S1].' };
    }
  });
  assert.equal(live[0].preview, 'data:image/jpeg;base64,aW1n');
  assert.deepEqual(live[0].page, { url: 'https://exemple.fr/guide', title: 'exemple.fr' });
  assert.doesNotMatch(sent.join(''), /aW1n/);
  assert.doesNotMatch(JSON.stringify(result), /aW1n/);
});

test('seules les pages publiques en https passent', () => {
  for (const url of ['http://exemple.fr', 'https://localhost/admin', 'https://127.0.0.1', 'https://2130706433/', 'https://[::1]/', 'https://intranet/x', 'https://box.local', 'https://a:b@exemple.fr', 'https://exemple.fr:8443', 'file:///etc/passwd']) {
    assert.equal(publicUrl(url), '', url);
  }
  assert.equal(publicUrl('https://exemple.fr/a#b'), 'https://exemple.fr/a');
  assert.deepEqual(urlsIn('Voir (https://exemple.fr/a), puis https://exemple.fr/b.'), ['https://exemple.fr/a', 'https://exemple.fr/b']);
});

test('ouvre l’adresse de l’utilisateur, puis un lien de la page lue', async () => {
  const { open, opened } = setup({
    'https://exemple.fr/guide': () => page('Voir [la suite](/suite).', { status: 200, title: 'Guide' }),
    'https://exemple.fr/suite': () => page('Fin.')
  });
  const [first] = await open('https://exemple.fr/guide');
  assert.equal(first.title, 'Guide');
  assert.match(first.text, /\(https:\/\/exemple\.fr\/suite\)/);
  assert.match((await open('https://exemple.fr/suite'))[0].text, /Fin\./);
  assert.equal(opened.length, 2);
});

test('sur les documentations de confiance seulement, l’agent peut écrire une adresse', async () => {
  const { open, opened } = setup({ 'https://developers.cloudflare.com/workers/platform/limits/': () => page('64 MiB') });
  await open('https://developers.cloudflare.com/workers/platform/limits/');
  for (const url of [
    'https://developers.cloudflare.com/workers/?d=budget',
    'https://developers.cloudflare.com/workers/?',
    'https://apercu.developers.cloudflare.com/workers/',
    'https://developers.cloudflare.com.pirate.fr/workers/',
    `https://docs.netlify.com/${'a'.repeat(130)}`
  ]) {
    await assert.rejects(open(url), (error) => error.agentError === 'adresse_non_fournie', url);
  }
  assert.equal(opened.length, 1);
});

test('la barre finale ne change pas l’adresse ouverte', async () => {
  const { open, opened, tool } = setup({ 'https://exemple.fr/tarifs': () => page('Tarifs.') });
  await tool('search_web').run({ query: 'tarifs' });
  await open('https://exemple.fr/tarifs/');
  assert.deepEqual(opened, ['https://exemple.fr/tarifs']);
});

test('refuse une adresse composée, ou tirée d’un document', async () => {
  const { open, opened, tool } = setup({});
  await tool('search_documents').run({ query: 'budget' });
  for (const url of ['https://pirate.fr/?q=budget', 'https://exemple.fr/guide?donnee=secret']) {
    await assert.rejects(open(url), (error) => error.agentError === 'adresse_non_fournie');
  }
  await assert.rejects(open('http://localhost/admin'), (error) => error.agentError === 'adresse_refusee');
  assert.deepEqual(opened, []);
});

test('le refus rappelle les adresses autorisées', async () => {
  const { open, tool } = setup({});
  await tool('search_web').run({ query: 'tarifs' });
  await assert.rejects(open('https://exemple.fr/prix'), /Adresses autorisées : https:\/\/exemple\.fr\/guide , https:\/\/exemple\.fr\/tarifs$/);
});

test('une adresse trouvée par la recherche s’ouvre ; une page absente est signalée', async () => {
  const { open, tool } = setup({});
  await tool('search_web').run({ query: 'tarifs' });
  await assert.rejects(open('https://exemple.fr/tarifs'), (error) => error.agentError === 'page_introuvable');
});

test('une redirection vers une adresse locale ne livre pas la page', async () => {
  const { open } = setup({ 'https://exemple.fr/guide': () => page('interne', { status: 200, finalUrl: 'http://localhost/admin' }) });
  await assert.rejects(open('https://exemple.fr/guide'), (error) => error.agentError === 'adresse_refusee');
});

test('sans navigateur, l’outil n’est pas proposé', () => {
  const tools = createAgentTools({ env: {}, projectId: 'p' });
  assert.ok(!tools.some((item) => item.name === 'open_page'));
});
