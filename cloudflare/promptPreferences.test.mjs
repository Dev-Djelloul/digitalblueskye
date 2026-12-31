import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCompanionPromptBlock, buildPreferencesPromptBlock } from './promptPreferences.js';

test('compagnon, ton et langue deviennent des consignes ; les valeurs inconnues sont ignorées', () => {
  assert.match(buildCompanionPromptBlock('builder', 'fr'), /Builder/);
  assert.match(buildPreferencesPromptBlock({ tone: 'direct', preferredLanguage: 'es' }, 'fr'), /espagnol[\s\S]*Ton direct/i);
  assert.equal(buildCompanionPromptBlock('inconnu', 'fr'), '');
  assert.equal(buildPreferencesPromptBlock({ tone: 'inconnu' }, 'fr'), '');
});

test('les consignes d’un compagnon s’ajoutent à son bloc, même pour Skye', () => {
  assert.match(buildCompanionPromptBlock('pilot', 'fr', 'Finis par une échéance.'), /Pilot[\s\S]*Consignes de l’utilisateur[\s\S]*Finis par une échéance\./);
  assert.match(buildCompanionPromptBlock('skye', 'fr', 'Sois bref.'), /Sois bref\./);
  assert.equal(buildCompanionPromptBlock('skye', 'fr', ''), '');
});
