/*
 * Recherche lexicale (classement BM25) pour les essais locaux ; la version en ligne utilise le RAG.
 * Un mot rare pèse plus qu'un mot courant, et un long passage n'est pas avantagé par sa taille.
 */
const words = (text) => String(text).toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').match(/[a-z0-9]{3,}/g) || [];
const K1 = 1.2;
const B = 0.75;

export function createLocalSearch(passages) {
  const indexed = passages.map((passage) => {
    const counts = new Map();
    const all = words(passage.text);
    for (const word of all) counts.set(word, (counts.get(word) || 0) + 1);
    return { passage, counts, length: all.length };
  });
  const averageLength = indexed.reduce((sum, item) => sum + item.length, 0) / (indexed.length || 1);

  return async function searchDocuments(env, { query, maxPassages = 6 }) {
    const weights = [...new Set(words(query))].map((word) => {
      const containing = indexed.filter((item) => item.counts.has(word)).length;
      return [word, Math.log(1 + (indexed.length - containing + 0.5) / (containing + 0.5))];
    });
    const ranked = indexed
      .map(({ passage, counts, length }) => {
        const norm = K1 * (1 - B + B * length / averageLength);
        const score = weights.reduce((sum, [word, weight]) => {
          const count = counts.get(word) || 0;
          return sum + weight * count * (K1 + 1) / (count + norm);
        }, 0);
        return { ...passage, score };
      })
      .filter((passage) => passage.score > 0)
      .sort((a, b) => b.score - a.score);
    // D'abord le meilleur passage de chaque document, pour qu'un long fichier n'évince pas les autres.
    const best = new Map();
    for (const passage of ranked) if (!best.has(passage.documentName)) best.set(passage.documentName, passage);
    const first = [...best.values()];
    const rest = ranked.filter((passage) => !first.includes(passage));
    return { ok: true, selected: [...first, ...rest].slice(0, maxPassages) };
  };
}
