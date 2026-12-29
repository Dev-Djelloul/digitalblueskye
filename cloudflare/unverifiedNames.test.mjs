import assert from 'node:assert/strict';
import test from 'node:test';
import { unverifiedNames, unverifiedNote } from './unverifiedNames.js';

const read = 'Voir `scripts/ai-assistant.js`, README.md et https://example.com/guide pour la mise en ligne.';

test('les noms lus ne sont pas signalés', () => {
  assert.deepEqual(unverifiedNames('Ouvre ai-assistant.js puis https://example.com/guide. Node.js suffit, comme index.html.', read), []);
});

test('un nom ou une adresse jamais lus sont signalés une fois', () => {
  const answer = 'Modifie pages/musique-remix.html et musique-remix.html, voir https://exemple.fr/faux.';
  assert.deepEqual(unverifiedNames(answer, read), ['pages/musique-remix.html', 'musique-remix.html', 'https://exemple.fr/faux']);
  assert.match(unverifiedNote(answer, read), /À vérifier/);
  assert.equal(unverifiedNote('Aucun fichier.', read), '');
});
