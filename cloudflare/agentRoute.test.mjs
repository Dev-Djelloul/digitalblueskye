import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleAgentRequest, readImages } from './agentRoute.js';
import { handleAiAgent } from './auth.js';
import aiWorker from './worker-openrouter.js';

const admin = { RAG_ADMIN: true, RAG_OWNER_ID: 'moi' };
const mission = { objective: 'Prépare le plan', projectId: 'refonte' };

function fakeModel(...messages) {
  let turn = 0;
  return async () => new Response(JSON.stringify({ choices: [{ message: messages[Math.min(turn++, messages.length - 1)] }] }));
}

test('l’agent refuse sans compte ou sans demande, avant tout appel au modèle', async () => {
  const fetchImpl = async () => { throw new Error('appel interdit'); };
  const deps = { apiKey: 'sk-or-test', fetchImpl };
  assert.equal((await handleAgentRequest(mission, { RAG_ADMIN: true }, deps)).status, 401);
  assert.equal((await handleAgentRequest({ projectId: 'refonte' }, admin, deps)).status, 400);
});

test('l’agent cherche dans les documents du compte et du projet fixés par le serveur', async () => {
  const seen = [];
  const searchDocuments = async (env, options) => {
    seen.push({ owner: env.RAG_OWNER_ID, ...options });
    return { ok: true, selected: [{ documentName: 'AGENTS.md', text: 'règles' }] };
  };
  const fetchImpl = fakeModel(
    { tool_calls: [{ id: 'a', function: { name: 'search_documents', arguments: '{"query":"règles","projectId":"autre"}' } }] },
    { content: 'Plan [S1].' }
  );
  const { status, body } = await handleAgentRequest(mission, admin, { apiKey: 'sk-or-test', fetchImpl, searchDocuments });
  assert.equal(status, 200);
  assert.equal(body.status, 'done');
  assert.equal(seen[0].owner, 'moi');
  assert.equal(seen[0].projectId, 'refonte');
  assert.equal(seen[0].includeGlobalLibrary, false);
});

test('le worker IA exige une identité, et réserve les actions à l’administrateur', async () => {
  const ask = (body) => aiWorker.fetch(new Request('https://ai-worker/', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'agent', ...body })
  }), { ADMIN_TOKEN: 'secret-long' }, { waitUntil() {} });
  assert.equal((await ask(mission)).status, 401);
  assert.equal((await ask({ user: { userId: 'moi' }, approval: 'x.y' })).status, 403);
  assert.equal((await ask({ ...mission, user: { userId: 'moi' } })).status, 503);
});

// Base factice : une seule session valide, le reste est accepté sans effet.
function fakeDb() {
  const statement = (sql) => ({
    bind() { return this; },
    async first() {
      return sql.includes('FROM user_sessions') ? { session_id: 's', id: 'moi', email: 'a@b.test', expires_at: '2999-01-01' } : null;
    },
    async run() { return {}; },
    async all() { return { results: [] }; }
  });
  return { prepare: statement, async batch() { return []; }, async exec() {} };
}

test('l’API exige une session, ouvre l’agent à tout compte et impose son identité', async () => {
  const forwarded = [];
  const env = {
    DB: fakeDb(),
    ADMIN_TOKEN: 'secret-long',
    AI_WORKER: { async fetch(request) { forwarded.push({ auth: request.headers.get('Authorization'), body: await request.json() }); return new Response('{"ok":true}'); } }
  };
  const call = (headers) => handleAiAgent(new Request('https://api.test/ai/agent', {
    method: 'POST',
    headers,
    body: JSON.stringify({ ...mission, mode: 'rag_diagnose', user: { userId: 'intrus' } })
  }), env);

  assert.equal((await call({})).status, 401);
  assert.equal((await call({ Cookie: 'dbs_session=x' })).status, 200);
  assert.equal((await call({ Cookie: 'dbs_session=x', Authorization: 'Bearer faux' })).status, 200);
  assert.deepEqual(forwarded.map((sent) => sent.auth), [null, null]);
  assert.equal(forwarded[0].body.mode, 'agent');
  assert.equal(forwarded[0].body.user.userId, 'moi');
});

const readEvents = async (stream) => (await new Response(stream).text()).split('\n\n').filter(Boolean).map((line) => JSON.parse(line.slice(6)));

test('le flux annonce chaque étape puis le résultat', async () => {
  const fetchImpl = fakeModel(
    { tool_calls: [{ id: 'a', function: { name: 'search_documents', arguments: '{"query":"règles"}' } }] },
    { content: 'Plan [S1].' }
  );
  const searchDocuments = async () => ({ ok: true, selected: [{ documentName: 'AGENTS.md', text: 'règles' }] });
  const { stream } = await handleAgentRequest({ ...mission, stream: true }, admin, { apiKey: 'sk-or-test', fetchImpl, searchDocuments });
  const events = await readEvents(stream);
  assert.deepEqual(events.map((event) => event.type), ['step_start', 'step', 'step_start', 'step', 'step', 'result']);
  assert.equal(events.at(-1).sources[0].excerpt, 'règles');
});

test('fermer le flux arrête l’agent avant tout appel au modèle', async () => {
  let calls = 0;
  let release;
  const fetchImpl = async () => {
    calls += 1;
    return new Response(JSON.stringify({ choices: [{ message: { tool_calls: [{ id: 'a', function: { name: 'search_documents', arguments: '{"query":"x"}' } }] } }] }));
  };
  const searchDocuments = () => new Promise((resolve) => { release = () => resolve({ ok: true, selected: [] }); });
  const { stream } = await handleAgentRequest({ ...mission, stream: true }, admin, { apiKey: 'sk-or-test', fetchImpl, searchDocuments });
  const reader = stream.getReader();
  await reader.read();
  await reader.cancel();
  release();
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(calls, 0);
});

test('la question de l’agent passe par la route, et la réponse relance la mission', async () => {
  const requests = [];
  const deps = {
    apiKey: 'sk-or-test',
    searchDocuments: async () => ({ ok: true, selected: [] }),
    fetchImpl: async (url, options) => {
      const sent = JSON.parse(options.body);
      requests.push(sent);
      const canAsk = sent.tools.some((tool) => tool.function.name === 'ask_user');
      const message = canAsk
        ? { tool_calls: [{ id: 'q', function: { name: 'ask_user', arguments: '{"question":"Quels documents ?"}' } }] }
        : { content: 'Plan.' };
      return new Response(JSON.stringify({ choices: [{ message }] }));
    }
  };
  const first = await handleAgentRequest(mission, admin, deps);
  assert.equal(first.body.ok, true);
  assert.equal(first.body.question.question, 'Quels documents ?');
  const clarification = { question: first.body.question.question, answer: 'Ceux d’août' };
  const second = await handleAgentRequest({ ...mission, clarification }, admin, deps);
  assert.equal(second.body.status, 'done');
  assert.match(requests[1].messages[1].content, /Ceux d’août/);
});

test('l’API transmet la précision de l’utilisateur à l’agent', async () => {
  const forwarded = [];
  const clarification = { question: 'Quoi ?', answer: 'Ça' };
  await handleAiAgent(new Request('https://api.test/ai/agent', {
    method: 'POST',
    headers: { Cookie: 'dbs_session=x', Authorization: 'Bearer secret-long' },
    body: JSON.stringify({ ...mission, clarification })
  }), {
    DB: fakeDb(),
    ADMIN_TOKEN: 'secret-long',
    AI_WORKER: { async fetch(request) { forwarded.push(await request.json()); return new Response('{"ok":true}'); } }
  });
  assert.deepEqual(forwarded[0].clarification, clarification);
});

test('un compte reconnu une fois garde les actions sans redonner le jeton', async () => {
  const owners = new Set();
  const base = fakeDb();
  const DB = {
    ...base,
    prepare(sql) {
      if (!sql.includes('agent_owners') || sql.startsWith('CREATE')) return base.prepare(sql);
      let id;
      return {
        bind(value) { id = value; return this; },
        async first() { return owners.has(id) ? { user_id: id } : null; },
        async run() { owners.add(id); return {}; }
      };
    }
  };
  const forwarded = [];
  const env = {
    DB,
    ADMIN_TOKEN: 'secret-long',
    AI_WORKER: { async fetch(request) { forwarded.push(request.headers.get('Authorization')); return new Response('{"ok":true}'); } }
  };
  const call = (headers, payload) => handleAiAgent(new Request('https://api.test/ai/agent', {
    method: 'POST', headers, body: JSON.stringify(payload)
  }), env);

  assert.equal((await call({ Cookie: 'dbs_session=x' }, mission)).status, 200);
  assert.equal((await call({ Cookie: 'dbs_session=x', Authorization: 'Bearer secret-long' }, { enroll: true })).status, 200);
  assert.equal((await call({ Cookie: 'dbs_session=x' }, mission)).status, 200);
  assert.deepEqual(forwarded, [null, 'Bearer secret-long']);
  assert.equal((await call({}, mission)).status, 401);
});

test('seules les images intégrées sont transmises à l’agent', () => {
  assert.deepEqual(readImages(['data:image/png;base64,aGk=', 'https://example.test/a.png', 'data:text/html;base64,aGk=', 5]), ['data:image/png;base64,aGk=']);
});
