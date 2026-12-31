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

test('rattrapage : plusieurs messages en un appel, sans les lignes qui portent un secret', async () => {
  let sent = '';
  const fetchImpl = async (_url, init) => {
    sent = JSON.parse(init.body).messages[1].content;
    return Response.json({ choices: [{ message: { content: '{"souvenirs":[{"contenu":"Je suis product builder.","general":true},{"contenu":"Deux offres."},{"contenu":"Trois."}]}' } }] });
  };
  const { body } = await handleMemoryProposalRequest({ batch: true, message: 'Je suis product builder junior.\nMa clé est sk-or-v1-FACTICE000000\nLa page aura deux offres.' }, { RAG_OWNER_ID: 'u' }, { apiKey: 'k', fetchImpl });
  assert.doesNotMatch(sent, /FACTICE/);
  assert.equal(body.proposals.length, 3);
  assert.equal(body.proposals[0].general, true);
});

test('la bio est rédigée à partir des seuls souvenirs, et rien sans souvenir', async () => {
  const fetchImpl = async () => Response.json({ choices: [{ message: { content: 'Je construis des produits.' } }] });
  const run = (existing) => handleMemoryProposalRequest({ bio: true, existing }, { RAG_OWNER_ID: 'u' }, { apiKey: 'k', fetchImpl });
  assert.equal((await run(['Product builder.'])).body.bio, 'Je construis des produits.');
  assert.equal((await run([])).body.bio, '');
});

test('un retour donne une consigne à valider, jamais enregistrée par le modèle', async () => {
  const { handleCompanionSuggestionRequest } = await import('./memoryProposals.js');
  const fetchImpl = async () => new Response(JSON.stringify({ choices: [{ message: { content: '- « Donne une échéance. »' } }] }));
  const env = { RAG_OWNER_ID: 'u' };
  const ok = await handleCompanionSuggestionRequest({ rating: 'down', reason: 'pas de date', answer: 'Voici.' }, env, { apiKey: 'k', fetchImpl });
  assert.deepEqual(ok.body, { ok: true, suggestion: 'Donne une échéance.' });
  assert.equal((await handleCompanionSuggestionRequest({ reason: '', answer: 'x' }, env, { apiKey: 'k', fetchImpl })).status, 400);
});

test('oublier et consigne : numéros bornés, demandes courtes comprises', async () => {
  const { parseExtras, worthProposing } = await import('./memoryProposals.js');
  const { sentMemories } = await import('./userMemories.js');
  assert.deepEqual(parseExtras('{"souvenirs":[],"oublie":[2,9,2],"consigne":"Sois bref."}', ['a', 'b']), { forget: [1], instruction: 'Sois bref.' });
  assert.deepEqual(parseExtras('pas du JSON', ['a']), {});
  assert.equal(worthProposing('Sois plus court.'), true);
  assert.equal(worthProposing('Peux-tu oublier mon vélo ?'), true);
  const rows = [{ id: 1, content: 'x'.repeat(5000) }, { id: 2, content: 'y'.repeat(5000) }, { id: 3, content: 'court' }];
  assert.deepEqual(sentMemories(rows).map((row) => row.id), [1, 3]);
});
