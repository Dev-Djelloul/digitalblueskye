import assert from 'node:assert/strict';
import test from 'node:test';
import { createOpenRouterModel } from './agentModel.js';
import { handleAgentRequest } from './agentRoute.js';
import { createOpenRouterSseRelay } from './worker-openrouter.js';

const env = { RAG_OWNER_ID: 'moi' };
const answering = (content) => async () => new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status: 200 });

test('le tri rend mission ou discussion, sans outil ni document', async () => {
  let sent;
  const fetchImpl = async (_url, options) => { sent = JSON.parse(options.body); return answering('MISSION')(); };
  const reply = await handleAgentRequest({ route: true, objective: 'Organise le lancement' }, env, { apiKey: 'sk-or-test', fetchImpl });
  assert.deepEqual(reply.body, { ok: true, mission: true });
  assert.equal(sent.tools, undefined);
  assert.equal((await handleAgentRequest({ route: true, objective: 'Bonjour toi' }, env, { apiKey: 'sk-or-test', fetchImpl: answering('DISCUSSION') })).body.mission, false);
  assert.equal((await handleAgentRequest({ route: true, objective: 'Bonjour toi' }, env, { apiKey: 'sk-or-test', fetchImpl: answering('peut-être') })).status, 502);
});

test('la réponse arrive au fil de l’eau et les appels d’outils sont recollés', async () => {
  const chunk = (delta, extra = {}) => `data: ${JSON.stringify({ choices: [{ delta, ...extra }] })}\n\n`;
  const stream = chunk({ content: 'Bon' }) + chunk({ content: 'jour' })
    + chunk({ tool_calls: [{ index: 0, id: 'a', function: { name: 'search_documents', arguments: '{"que' } }] })
    + chunk({ tool_calls: [{ index: 0, function: { arguments: 'ry":"x"}' } }] }, { finish_reason: 'tool_calls' })
    + `data: ${JSON.stringify({ choices: [], usage: { cost: 0.001 } })}\n\ndata: [DONE]\n\n`;
  const fetchImpl = async () => new Response(stream, { headers: { 'Content-Type': 'text/event-stream' } });
  const seen = [];
  const reply = await createOpenRouterModel({ apiKey: 'k', fetchImpl })({ messages: [], onDelta: (text) => seen.push(text) });
  assert.deepEqual(seen, ['Bon', 'jour']);
  assert.equal(reply.content, 'Bonjour');
  assert.deepEqual(reply.toolCalls, [{ id: 'a', name: 'search_documents', arguments: '{"query":"x"}' }]);
  assert.equal(reply.usage.costUsd, 0.001);
});

test('la discussion ajoute la réserve à la fin du flux', async () => {
  const upstreamBody = new Response(`data: ${JSON.stringify({ choices: [{ delta: { content: 'Ouvre faux.md' } }] })}\n\n`).body;
  const { readable } = createOpenRouterSseRelay({ upstreamBody, closingNote: () => 'À vérifier' });
  const text = await new Response(readable).text();
  assert.match(text, /\\n\\nÀ vérifier/);
});
