/**
 * Index vectoriel des essais sur ordinateur (cloudflare/local.sh) : Vectorize
 * n'existe pas en local. Jamais activé en ligne, faute de LOCAL_VECTORS.
 */
function cosine(a, b) {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return normA && normB ? dot / Math.sqrt(normA * normB) : 0;
}

export function createLocalD1Provider(db) {
  const ready = () => db.prepare('CREATE TABLE IF NOT EXISTS local_vectors (id TEXT PRIMARY KEY, namespace TEXT, vector TEXT, metadata TEXT)').run();
  const remove = async (ids = []) => {
    await ready();
    for (const id of ids) await db.prepare('DELETE FROM local_vectors WHERE id = ?').bind(id).run();
  };
  return {
    async upsert({ namespace, items }) {
      await ready();
      for (const item of items || []) {
        await db.prepare('INSERT OR REPLACE INTO local_vectors (id, namespace, vector, metadata) VALUES (?, ?, ?, ?)')
          .bind(item.id, namespace, JSON.stringify(item.values), JSON.stringify(item.metadata || {})).run();
      }
    },
    async query({ namespace, vector, topK, filter }) {
      await ready();
      const rows = await db.prepare('SELECT id, vector, metadata FROM local_vectors WHERE namespace = ?').bind(namespace).all();
      const matches = (rows?.results || [])
        .map((row) => ({ id: row.id, score: cosine(vector, JSON.parse(row.vector)), metadata: JSON.parse(row.metadata) }))
        .filter((match) => Object.entries(filter || {}).every(([key, value]) => match.metadata[key] === value))
        .sort((a, b) => b.score - a.score)
        .slice(0, topK || 10);
      return { matches, filterApplied: true };
    },
    async deleteByIds({ ids }) { await remove(ids); },
    async deleteByNamespace({ knownIds }) { await remove(knownIds); }
  };
}
