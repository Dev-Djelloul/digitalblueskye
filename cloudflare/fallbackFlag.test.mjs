// « Secours » : un autre modèle que celui que le routeur devait essayer en premier.
import assert from 'node:assert/strict';
import test from 'node:test';
import worker from './worker-openrouter.js';

console.log = console.warn = console.error = () => {};

const env = {
  OPENROUTER_API_KEY: 'sk-or-factice',
  OPENROUTER_MODEL: 'anthropic/claude-haiku-5.5',
  OPENROUTER_FALLBACK_MODELS: 'openai/gpt-6-luna',
  RESPONSE_QUALITY_CONTROLLER_ENABLED: 'false',
  CAPABILITY_PLANNER_ENABLED: 'true',
  SOURCE_PLANNER_ENABLED: 'true',
  EXECUTION_PLANNER_ENABLED: 'true',
  TOOL_PLANNER_ENABLED: 'true'
};

let down = '';
let tried = [];
globalThis.fetch = async (_url, options) => {
  const { model, stream } = JSON.parse(options.body);
  tried.push(model);
  if (model === down) return Response.json({ error: { message: 'indisponible' } }, { status: 503 });
  if (stream) return new Response('data: [DONE]\n\n', { headers: { 'Content-Type': 'text/event-stream' } });
  return Response.json({ choices: [{ message: { content: 'Réponse de test.' }, finish_reason: 'stop' }] });
};

async function ask(stream) {
  tried = [];
  const response = await worker.fetch(new Request('https://ai.test/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'Quel fichier envoie la newsletter du site ?', language: 'fr', stream })
  }), env, { waitUntil() {} });
  const text = await response.text();
  return stream ? JSON.parse(text.split('\n').find((line) => line.startsWith('data: ')).slice(6)) : JSON.parse(text);
}

for (const stream of [false, true]) {
  const mode = stream ? 'en direct' : 'd’un bloc';

  test(`le modèle rapide choisi d’emblée n’est pas un secours (réponse ${mode})`, async () => {
    down = '';
    const reply = await ask(stream);
    assert.equal(reply.model, 'openai/gpt-6-luna');
    assert.deepEqual(tried, ['openai/gpt-6-luna']);
    assert.equal(reply.fallback_model_used, false);
  });

  test(`le modèle suivant après un échec est un secours (réponse ${mode})`, async () => {
    down = 'openai/gpt-6-luna';
    const reply = await ask(stream);
    assert.equal(reply.model, 'anthropic/claude-haiku-5.5');
    assert.equal(reply.fallback_model_used, true);
  });
}
