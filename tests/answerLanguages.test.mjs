import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { ANSWER_LANGUAGES, answerLanguageName } from '../cloudflare/answerLanguages.js';

const groups = globalThis.DBS_ANSWER_LANGUAGES;
const entries = groups.flatMap(([, list]) => list);

test('chaque langue de réponse a un code unique, un nom et un bonjour', () => {
  assert.equal(ANSWER_LANGUAGES.size, entries.length);
  for (const [code, native, greeting] of entries) {
    // Même forme que celle acceptée par scripts/dbs-auth.js.
    assert.match(code, /^(?:[a-z]{2,3}|bilingual)$/);
    assert.ok(native && greeting, code);
  }
});

test('le profil propose chaque région de la liste', () => {
  const html = readFileSync(new URL('../profile.html', import.meta.url), 'utf8');
  for (const [group] of groups) {
    assert.ok(html.includes(`data-pf-region="${group}"`), group);
    assert.ok(html.includes(`${group}: [`), group);
  }
});

test('le modèle reçoit un nom lisible, même pour une langue inconnue du moteur', () => {
  assert.equal(answerLanguageName('es', 'en'), 'Spanish (Español)');
  assert.equal(answerLanguageName('iu', 'fr'), 'inuktitut (ᐃᓄᒃᑎᑐᑦ)');
});
