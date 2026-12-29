import test from 'node:test';
import assert from 'node:assert/strict';
import '../scripts/agent-intent.js';

const { isMission } = globalThis.DBSAgentIntent;

test('les missions vont à l’agent', () => {
  for (const text of [
    'Prépare le plan de mise en ligne de la refonte.',
    'Peux-tu me faire un plan détaillé ? Fais-moi un plan',
    'Établis le planning de la semaine',
    'J’ai besoin d’un plan d’action',
    'Organise ma journée de travail',
    'Vérifie sur la page officielle la taille d’un Worker',
    'Fais un point sur le projet',
    'Lis https://developers.cloudflare.com/workers/',
    'Make a plan to launch my website'
  ]) assert.equal(isMission(text), true, text);
});

test('les questions ordinaires restent en discussion', () => {
  for (const text of [
    'Quels sont les critères de réussite de l’agent ?',
    'Et pour la durée ?',
    'Peux-tu me dire ce que tu as en mémoire ?',
    'Quel plan tarifaire choisir ?',
    'Montre-moi le plan du métro',
    'Fais un arrière-plan bleu',
    'Que veut dire organiser ?'
  ]) assert.equal(isMission(text), false, text);
});

test('hors projet, seules les demandes sur les documents de la personne vont à l’agent', () => {
  const { aboutDocuments } = globalThis.DBSAgentIntent;
  assert.equal(aboutDocuments('Prépare un plan à partir de mes documents'), true);
  assert.equal(aboutDocuments('Fais un point sur ma bibliothèque'), true);
  assert.equal(aboutDocuments('Prépare un plan d’entraînement pour un semi-marathon'), false);
});
