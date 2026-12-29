import assert from 'node:assert/strict';
import { getKnowledgeAuthStatus, handleKnowledgeRoute } from './worker-openrouter.js';

function makeRequest(method, pathOrUrl, { headers = {}, body } = {}) {
  return new Request(`https://worker.test${pathOrUrl}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
}

// getKnowledgeAuthStatus -------------------------------------------------

{
  const request = makeRequest('POST', '/knowledge/index');
  assert.equal(getKnowledgeAuthStatus(request, { ADMIN_TOKEN: 'secret' }), 401, 'no Authorization header -> 401');
}

{
  const request = makeRequest('POST', '/knowledge/index', { headers: { Authorization: 'Bearer wrong' } });
  assert.equal(getKnowledgeAuthStatus(request, { ADMIN_TOKEN: 'secret' }), 403, 'wrong token -> 403');
}

{
  const request = makeRequest('POST', '/knowledge/index', { headers: { Authorization: 'Bearer secret' } });
  assert.equal(getKnowledgeAuthStatus(request, { ADMIN_TOKEN: 'secret' }), 0, 'ADMIN_TOKEN match -> authorized');
}

{
  const request = makeRequest('POST', '/knowledge/index', { headers: { Authorization: 'Bearer k-secret' } });
  assert.equal(
    getKnowledgeAuthStatus(request, { ADMIN_TOKEN: 'secret', KNOWLEDGE_ADMIN_TOKEN: 'k-secret' }),
    0,
    'KNOWLEDGE_ADMIN_TOKEN match -> authorized'
  );
}

// handleKnowledgeRoute -----------------------------------------------------

for (const path of ['/knowledge/index', '/knowledge/refresh']) {
  const url = new URL(`https://worker.test${path}`);
  const request = makeRequest('POST', path, { headers: { Authorization: 'Bearer secret' }, body: {} });
  const result = await handleKnowledgeRoute(request, { ADMIN_TOKEN: 'secret' }, url, {});
  assert.equal(result.error, 'not_found', `${path} est retirée avec le connecteur Obsidian`);
  assert.equal(result.status, 404);
}

{
  const url = new URL('https://worker.test/knowledge/document/abc');
  const request = makeRequest('GET', '/knowledge/document/abc');
  const result = await handleKnowledgeRoute(request, { ADMIN_TOKEN: 'secret' }, url);
  assert.equal(result.ok, false);
  assert.equal(result.error, 'unauthorized');
  assert.equal(result.status, 401);
}

{
  // /knowledge/query stays reachable without auth, but refuses when the orchestrator flag is off,
  // and rejects oversized queries to avoid abuse even when enabled.
  const url = new URL('https://worker.test/knowledge/query');
  const request = makeRequest('POST', '/knowledge/query', { body: { query: 'hello' } });
  const result = await handleKnowledgeRoute(request, {}, url, { query: 'hello' });
  assert.equal(result.ok, false);
  assert.equal(result.error, 'knowledge_orchestrator_disabled');
  assert.equal(result.status, 403);
}

{
  const url = new URL('https://worker.test/knowledge/query');
  const request = makeRequest('POST', '/knowledge/query');
  const tooLongQuery = 'a'.repeat(2001);
  const result = await handleKnowledgeRoute(
    request,
    { KNOWLEDGE_ORCHESTRATOR_ENABLED: 'true' },
    url,
    { query: tooLongQuery }
  );
  assert.equal(result.ok, false);
  assert.equal(result.error, 'query_too_long');
  assert.equal(result.status, 400);
}

console.log('knowledgeAuth.test.mjs: all assertions passed');
