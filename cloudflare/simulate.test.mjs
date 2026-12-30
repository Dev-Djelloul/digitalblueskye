import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createOpenRouterModel } from './agentModel.js';
import { simulateFetch } from './simulate.js';

const forbidden = async () => { throw new Error('appel réel'); };

test('en mode simulé, le modèle et le web ne sont jamais appelés', async () => {
  const fetchImpl = simulateFetch(forbidden);
  const model = createOpenRouterModel({ apiKey: 'sk-or-simule', fetchImpl });
  const answer = await model({ messages: [{ role: 'user', content: 'Fais le point' }] });
  assert.match(answer.content, /Réponse simulée/);
  assert.equal(answer.usage.costUsd, 0);
  let streamed = '';
  const flowing = await model({ messages: [{ role: 'user', content: 'Bonjour' }], onDelta: (text) => { streamed += text; } });
  assert.equal(streamed, flowing.content);
  assert.equal((await (await fetchImpl('https://api.tavily.com/search', {})).json()).results.length, 1);
});
