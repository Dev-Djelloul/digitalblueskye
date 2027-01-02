import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decideWebSearch, resolveWebQuery } from './worker-openrouter.js';

const decide = (message, userPreference) => decideWebSearch({ message, body: { webSearchSettings: { userPreference } }, env: {}, sessionId: '', hasFileContext: false, attachments: [] });

test('le bouton globe déclenche la recherche, quels que soient les mots', async () => {
  assert.equal((await decide('qu’en est-il de GPT Ada ?', 'preferred')).shouldSearch, true);
  assert.equal((await decide('qu’en est-il de GPT Ada ?', 'auto')).shouldSearch, false);
  assert.equal((await decide('Explique-le sans recherche web.', 'preferred')).shouldSearch, false);
});

test('une relance cherche la question précédente, pas la relance', () => {
  const history = [{ role: 'user', content: 'qu’en est-il de GPT Ada ?' }, { role: 'assistant', content: '…' }];
  for (const relance of ['je viens d’activer la recherche internet donc tu peux y aller !', 'vas-y', 'Cherche sur internet !']) {
    assert.equal(resolveWebQuery(relance, relance, history), 'qu’en est-il de GPT Ada ?', relance);
  }
  assert.equal(resolveWebQuery('Cherche le tarif de GPT Ada', '', history), 'Cherche le tarif de GPT Ada');
  assert.equal(resolveWebQuery('Refais la recherche sur internet !', '', history), 'qu’en est-il de GPT Ada ?');
  // Une nouvelle demande n'est pas une relance : c'est elle qu'on cherche.
  assert.equal(resolveWebQuery('Fais une recherche web sur les webhooks', '', history), 'Fais une recherche web sur les webhooks');
});
