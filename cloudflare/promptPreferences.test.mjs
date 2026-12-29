import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCompanionPromptBlock, buildPreferencesPromptBlock } from './promptPreferences.js';

test('compagnon, ton et langue deviennent des consignes ; les valeurs inconnues sont ignorées', () => {
  assert.match(buildCompanionPromptBlock('builder', 'fr'), /Builder/);
  assert.match(buildPreferencesPromptBlock({ tone: 'direct', preferredLanguage: 'es' }, 'fr'), /espagnol[\s\S]*Ton direct/i);
  assert.equal(buildCompanionPromptBlock('inconnu', 'fr'), '');
  assert.equal(buildPreferencesPromptBlock({ tone: 'inconnu' }, 'fr'), '');
});
