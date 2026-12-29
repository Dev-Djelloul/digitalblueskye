import assert from 'node:assert/strict';
import test from 'node:test';
import { getVectorStoreProvider } from './vectorStore/index.js';

function memoryDb() {
  const rows = new Map();
  return {
    prepare(sql) {
      let args = [];
      const statement = {
        bind(...values) { args = values; return statement; },
        async run() {
          if (sql.startsWith('INSERT')) rows.set(args[0], { id: args[0], namespace: args[1], vector: args[2], metadata: args[3] });
          if (sql.startsWith('DELETE')) rows.delete(args[0]);
        },
        async all() { return { results: [...rows.values()].filter((row) => row.namespace === args[0]) }; }
      };
      return statement;
    }
  };
}

test('en local, les passages les plus proches sont rendus, filtrés et supprimables', async () => {
  const provider = getVectorStoreProvider({ LOCAL_VECTORS: 'd1', DB: memoryDb(), VECTOR_INDEX: {} });
  await provider.upsert({ namespace: 'rag', items: [
    { id: 'a', values: [1, 0], metadata: { projectId: 'p1' } },
    { id: 'b', values: [0, 1], metadata: { projectId: 'p1' } },
    { id: 'c', values: [1, 0], metadata: { projectId: 'p2' } }
  ] });
  const found = await provider.query({ namespace: 'rag', vector: [1, 0.1], topK: 5, filter: { projectId: 'p1' } });
  assert.deepEqual(found.matches.map((match) => match.id), ['a', 'b']);
  await provider.deleteByIds({ ids: ['a'] });
  assert.equal((await provider.query({ namespace: 'rag', vector: [1, 0], filter: { projectId: 'p1' } })).matches.length, 1);
});

test('en ligne, rien ne change', async () => {
  assert.equal(getVectorStoreProvider({ DB: memoryDb() }), null);
});
