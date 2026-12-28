// Cloisonnement des documents par utilisateur et routes sensibles du worker IA.
// D1 est simulé par SQLite en mémoire : le SQL exécuté est celui du worker.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from './worker-openrouter.js';
import {
  listIndexedDocuments,
  queryDocumentTail,
  getChunksByIndices,
  lexicalSearchChunks
} from './ragPipeline.js';

const realLog = console.log;
console.log = console.warn = () => {};

const sqlite = new DatabaseSync(':memory:');
sqlite.exec(readFileSync(new URL('./d1/schema.sql', import.meta.url), 'utf8'));
const DB = {
  prepare(sql) {
    let binds = [];
    return {
      bind(...values) { binds = values.map((v) => (v === undefined ? null : v)); return this; },
      async all() { return { results: sqlite.prepare(sql).all(...binds) }; },
      async first() { return sqlite.prepare(sql).get(...binds) ?? null; },
      async run() { return sqlite.prepare(sql).run(...binds); }
    };
  },
  async batch(statements) { return Promise.all(statements.map((s) => s.run())); }
};

const vectors = new Map();
const env = {
  DB,
  ADMIN_TOKEN: 'jeton-admin',
  AI: { async run(_model, input) { return { data: (input.text || ['x']).map(() => [0.1, 0.2]) }; } },
  VECTOR_INDEX: {
    async upsert(items) { items.forEach((item) => vectors.set(item.id, item)); },
    async query() { return { matches: [...vectors.values()].map((v) => ({ id: v.id, score: 0.9, metadata: v.metadata })) }; },
    async deleteByIds(ids) { ids.forEach((id) => vectors.delete(id)); }
  }
};

async function call(body, { user, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const payload = user ? { ...body, user: { userId: user, verified: true } } : body;
  const res = await worker.fetch(new Request('https://ai.test/', { method: 'POST', headers, body: JSON.stringify(payload) }), env, { waitUntil() {} });
  return { status: res.status, ...(await res.json()) };
}

const index = (user, documentId, text) => call({ mode: 'rag_index', documentId, projectId: `p-${user}`, documentName: `${documentId}.md`, chunks: [{ index: 0, text }] }, { user });
const search = (user) => call({ mode: 'rag_query', query: 'secret', includeGlobalLibrary: true }, { user });
const textsOf = (result) => (result.selected || []).map((item) => item.text);
const count = (documentId) => sqlite.prepare('SELECT COUNT(*) AS n FROM rag_chunks WHERE document_id = ?').get(documentId).n;

assert.equal((await index('alice', 'docA', 'secret d’Alice')).ok, true);
assert.equal((await index('bob', 'docB', 'secret de Bob')).ok, true);

// Chacun ne lit que ses documents, même avec la bibliothèque globale.
assert.deepEqual(textsOf(await search('alice')), ['secret d’Alice']);
assert.deepEqual(textsOf(await search('bob')), ['secret de Bob']);

// Sans utilisateur : rien, ni lecture, ni écriture, ni suppression.
assert.equal((await search()).error, 'auth_required');
assert.equal((await index('', 'docX', 'intrus')).error, 'auth_required');
assert.equal((await call({ mode: 'rag_delete', documentId: 'docA' })).error, 'auth_required');
assert.equal(count('docA'), 1);

// Bob ne peut ni écraser ni supprimer le document d'Alice.
assert.equal((await index('bob', 'docA', 'remplacé')).error, 'forbidden');
assert.equal((await call({ mode: 'rag_delete', documentId: 'docA' }, { user: 'bob' })).error, 'forbidden');
assert.equal(count('docA'), 1);

// Autres voies de lecture, avec l'identité de Bob.
const asBob = { ...env, RAG_OWNER_ID: 'bob' };
assert.deepEqual((await listIndexedDocuments(asBob, { includeGlobalLibrary: true })).map((d) => d.id), ['docB']);
assert.deepEqual((await queryDocumentTail(asBob, { documentId: 'docA' })).selected, []);
assert.deepEqual(await getChunksByIndices(asBob, { documentId: 'docA', indices: [0] }), []);
assert.deepEqual((await lexicalSearchChunks(asBob, { terms: ['secret'], documentId: 'docA' })).selected, []);
assert.deepEqual((await listIndexedDocuments(env, { includeGlobalLibrary: true })), []);

// Ancien document sans propriétaire : invisible jusqu'à réindexation.
sqlite.prepare("INSERT INTO rag_chunks (id, document_id, project_id, document_name, chunk_index, locator, text) VALUES ('old::0', 'old', 'p-alice', 'old.md', 0, '', 'ancien secret')").run();
vectors.set('old::0', { id: 'old::0', metadata: { documentId: 'old', projectId: 'p-alice' } });
assert.ok(!textsOf(await search('alice')).includes('ancien secret'));
assert.equal((await index('alice', 'old', 'ancien secret')).ok, true);

// Suppression par le propriétaire, puis par l'administrateur.
assert.equal((await call({ mode: 'rag_delete', documentId: 'docA' }, { user: 'alice' })).ok, true);
assert.equal(count('docA'), 0);
assert.equal((await call({ mode: 'rag_delete', documentId: 'docB' }, { token: 'jeton-admin' })).ok, true);
assert.equal(count('docB'), 0);

// Suppression par lot (« Vider la bibliothèque ») : seulement ses propres documents.
await index('alice', 'docC', 'c');
await index('alice', 'docD', 'd');
await index('bob', 'docE', 'e');
const batch = await call({ mode: 'rag_delete', documentIds: ['docC', 'docD', 'docE'] }, { user: 'alice' });
assert.equal(batch.ok, false);
assert.deepEqual(batch.results.map((item) => item.ok), [true, true, false]);
assert.deepEqual(['docC', 'docD', 'docE'].map(count), [0, 0, 1]);

// Diagnostics : administrateur uniquement, même pour un utilisateur connecté.
for (const mode of ['rag_diagnose', 'openai_diagnose', 'openrouter_key_diagnose']) {
  assert.equal((await call({ mode }, { user: 'alice' })).status, 401, mode);
  assert.equal((await call({ mode }, { token: 'faux' })).status, 403, mode);
}

// L'adresse publique du worker IA reste fermée.
const toml = readFileSync(new URL('./wrangler.ai.toml', import.meta.url), 'utf8');
assert.match(toml, /^workers_dev = false$/m);
assert.match(toml, /^preview_urls = false$/m);

console.log = realLog;
console.log('ragOwnership.test.mjs: all assertions passed');
