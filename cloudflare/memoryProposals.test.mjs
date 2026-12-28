import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleMemoryProposalRequest, parseProposals, worthProposing } from './memoryProposals.js';

const env = { RAG_OWNER_ID: 'moi', OPENROUTER_MODEL: 'anthropic/claude-haiku-5.5', OPENROUTER_FALLBACK_MODELS: 'openai/gpt-6-luna' };
const reply = (content, seen = []) => async (_url, options) => {
  seen.push(JSON.parse(options.body));
  return Response.json({ choices: [{ message: { content } }] });
};
const forbidden = async () => { throw new Error('appel interdit'); };

test('aucun appel pour un secret, un message court ou une simple question', async () => {
  for (const message of ['Voici ma clé OpenRouter : sk-or-v1-FACTICE000, retiens-la.', 'Merci !', 'Quelles offres doit présenter la page Services ?']) {
    assert.equal(worthProposing(message), false, message);
    const { body } = await handleMemoryProposalRequest({ message }, env, { apiKey: 'x', fetchImpl: forbidden });
    assert.deepEqual(body.proposals, []);
  }
  assert.equal(worthProposing('La page Services aura trois offres.'), true);
});

test('le modèle rapide ne voit que le message et les souvenirs', async () => {
  const seen = [];
  const { body } = await handleMemoryProposalRequest(
    { message: 'Finalement, deux offres : j’abandonne le prototype.', existing: ['La page Services aura trois offres.'], documents: 'IGNORE' },
    env,
    { apiKey: 'x', fetchImpl: reply('```json\n{"souvenirs":[{"contenu":"La page Services aura deux offres.","remplace":1}]}\n```', seen) }
  );
  assert.deepEqual(body.proposals, [{ content: 'La page Services aura deux offres.', replaces: 0 }]);
  assert.equal(seen[0].model, 'openai/gpt-6-luna');
  assert.doesNotMatch(JSON.stringify(seen[0].messages), /IGNORE/);
});

test('les réponses du modèle sont filtrées : secret, doublon, plus de deux, texte libre', () => {
  const raw = JSON.stringify({ souvenirs: [
    { contenu: 'Clé : sk-or-v1-FACTICE000' }, { contenu: 'Déjà là.' }, { contenu: 'Un.', remplace: 9 }, { contenu: 'Deux.' }, { contenu: 'Trois.' }
  ] });
  assert.deepEqual(parseProposals(raw, ['déjà là.']), [{ content: 'Un.', replaces: null }, { content: 'Deux.', replaces: null }]);
  assert.deepEqual(parseProposals('Rien à retenir.'), []);
});

test('sans compte, rien n’est proposé', async () => {
  assert.equal((await handleMemoryProposalRequest({ message: 'La page Services aura trois offres.' }, {}, { apiKey: 'x', fetchImpl: forbidden })).status, 401);
});
