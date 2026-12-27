/*
 * Recherche par mots communs, pour les essais locaux (la version en ligne utilise le RAG).
 */
const words = (text) => new Set(String(text).toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').match(/[a-z0-9]{3,}/g) || []);

export function createLocalSearch(passages) {
  return async function searchDocuments(env, { query, maxPassages = 6 }) {
    const wanted = [...words(query)];
    const ranked = passages
      .map((passage) => {
        const found = words(passage.text);
        return { ...passage, score: wanted.filter((word) => found.has(word)).length };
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
