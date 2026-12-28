import assert from 'node:assert/strict';
import test from 'node:test';
import { orchestrate } from './promptOrchestrator.js';
import { detectCapabilities } from './capabilityPlanner.js';
import { planExecution } from './executionPlanner.js';

const profile = (userMessage, hasRagSources = false) => orchestrate({ userMessage, language: 'fr', hasRagSources });

const plans = [
  'Prépare un plan pour lancer mon site',
  'Fais-moi un plan',
  'Peux-tu me faire un plan détaillé de la refonte ?',
  'Propose un plan de communication',
  'Établis le plan de la semaine',
  'J’ai besoin d’un plan d’action',
  'Aide-moi à organiser ma journée de travail sur mon projet.',
  'Make a plan to launch my website',
  'Help me organize my week'
];
const autres = [
  'Quelle est la capitale du Portugal ?',
  'Quel plan tarifaire choisir ?',
  'Montre-moi le plan du métro',
  'Mets cette idée au premier plan',
  'Fais un arrière-plan bleu',
  'Que veut dire organiser ?'
];

for (const message of plans) {
  test(`demande de plan : ${message}`, () => {
    for (const rag of [false, true]) {
      const { plan, systemPrompt } = profile(message, rag);
      assert.equal(plan.promptProfile, 'project_manager');
      assert.match(systemPrompt, /raisonne comme un chef de projet/);
      assert.doesNotMatch(systemPrompt, /Style : réponse courte/);
    }
    const capabilities = detectCapabilities({ userMessage: message, language: 'fr' });
    assert.equal(capabilities.needsPlanning, true);
    const { policy } = planExecution({ userMessage: message, language: 'fr', capabilityPlan: { capabilities } });
    assert.doesNotMatch(policy.policyText, /sans sur-structuration/);
  });
}

for (const message of autres) {
  test(`pas une demande de plan : ${message}`, () => {
    assert.notEqual(profile(message).plan.promptProfile, 'project_manager');
    assert.equal(detectCapabilities({ userMessage: message, language: 'fr' }).needsPlanning, false);
  });
}
