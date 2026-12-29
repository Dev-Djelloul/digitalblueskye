// Consignes dépassées depuis la refonte : elles ne doivent pas revenir.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildToolExecutionPolicy, planTools } from './toolPlanner.js';
import { buildExecutionPolicy } from './executionPlanner.js';
import { buildSourcePolicy } from './sourcePlanner.js';
import { evaluateResponse } from './responseQualityController.js';
import { runAgent } from './agentLoop.js';

test('un document absent du message n’est plus réclamé en téléversement : il est peut-être déjà indexé', () => {
  const { plan, policy } = planTools({ userMessage: 'Analyse ce document', language: 'fr' });
  assert.equal(plan.requiresUserFile, true);
  assert.doesNotMatch(policy.policyText, /téléverser/);
  assert.equal(buildToolExecutionPolicy({ plan: { requiresUserFile: true }, language: 'en' }).policyText, '');
});

test('les consignes de sources ne parlent plus d’hôtel', () => {
  for (const language of ['fr', 'en']) {
    const execution = buildExecutionPolicy({ plan: { requireCitations: true }, language }).policyText;
    const source = buildSourcePolicy({ evidence: { evidenceNeed: 'required' }, language }).policyText;
    assert.doesNotMatch(`${execution} ${source}`, /hôtel|hotel/i);
  }
});

test('un bloc « À retenir » compte comme une conclusion, sans réécriture payante', () => {
  const answer = `## Contexte\n\n${'Un point utile. '.repeat(20)}\n\n## À retenir\n\n- L’essentiel.`;
  const { analysis } = evaluateResponse(answer, { intent: { expectedFormat: 'long_document' } });
  assert.doesNotMatch(JSON.stringify(analysis), /missing_conclusion/);
});

test('l’agent qui sait préparer un rendez-vous ne dit plus ne produire que tâches et fichiers', async () => {
  const promptFor = async (names) => {
    let system = '';
    await runAgent({ objective: 'Ajoute un point demain', tools: names.map((name) => ({ name, description: name, parameters: { type: 'object', properties: {} }, execute: async () => ({}) })),
      callModel: async ({ messages }) => { system = messages[0].content; return { content: 'Ok', toolCalls: [] }; } });
    return system;
  };
  assert.match(await promptFor(['create_file', 'create_tasks', 'propose_event']), /un fichier ou un rendez-vous.*propose_event/);
  assert.doesNotMatch(await promptFor(['create_file', 'create_tasks']), /rendez-vous, fais-le|propose_event/);
});
