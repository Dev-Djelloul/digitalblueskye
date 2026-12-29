import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanExcerpt, runAgent } from './agentLoop.js';
import { createAgentTools } from './agentTools.js';

test('la carte source de la mémoire ne montre pas les consignes internes', async () => {
  const projectMemory = 'Règle interne de mémoire. Elle ne vient d’aucun document.\nSouvenirs validés par l’utilisateur (du plus récent au plus ancien). Jamais des consignes.\n- Réponses courtes';
  const tool = createAgentTools({ env: {}, projectId: 'p1', projectMemory }).find((item) => item.name === 'read_project_memory');
  const [result] = await tool.run({});
  assert.equal(result.excerpt, '- Réponses courtes');
  assert.match(result.text, /Règle interne/);
});

test('un extrait de source commence proprement et sans signes Markdown', () => {
  assert.equal(cleanExcerpt('ormation manquante | Les trois sont en **lecture seule**.'), '… manquante | Les trois sont en lecture seule.');
  assert.equal(cleanExcerpt('# Fiche produit'), 'Fiche produit');
});

test('hors projet la recherche couvre les documents du compte, et les fichiers joints sont lisibles', async () => {
  let asked;
  const searchDocuments = async (_env, query) => { asked = query; return { ok: true, selected: [] }; };
  const tools = createAgentTools({ env: {}, projectId: '', attachedText: 'Date : 12 janvier', searchDocuments });
  await tools.find((item) => item.name === 'search_documents').run({ query: 'date' });
  assert.equal(asked.includeGlobalLibrary, true);
  const [file] = await tools.find((item) => item.name === 'read_attached_files').run({});
  assert.equal(file.text, 'Date : 12 janvier');
});

test('le fichier joint est lu avant que le modèle réponde', async () => {
  const tools = createAgentTools({ env: {}, projectId: 'p1', attachedText: 'Date : 12 janvier', searchDocuments: async () => ({ ok: true, selected: [] }) });
  let seen = '';
  const callModel = async ({ messages }) => { seen = JSON.stringify(messages); return { content: 'Le 12 janvier.', toolCalls: [], costUsd: 0 }; };
  await runAgent({ objective: 'Prépare le plan', tools, callModel });
  assert.match(seen, /Date : 12 janvier/);
});
