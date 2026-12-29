import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanExcerpt } from './agentLoop.js';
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
