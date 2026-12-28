/*
 * Garde-fou de la recherche web : une requête part chez un tiers, elle ne doit
 * pas emporter le contenu des documents ou de la mémoire du projet.
 *
 * Bloque les requêtes longues, les données identifiables et les suites de mots
 * recopiées d'un texte privé, sauf si l'utilisateur les a écrites lui-même.
 * Un mot isolé (un nom, un montant) peut passer : le web reste donc un choix
 * de l'utilisateur, mission par mission, et chaque requête est affichée.
 */
export const MAX_WEB_QUERY_CHARS = 120;
const COPIED_WORDS = 5;

const words = (text) => String(text).toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').match(/\p{N}+(?:[.,]\p{N}+)+|[\p{L}\p{N}]+/gu) || [];

function sequences(text) {
  const list = words(text);
  return new Set(list.slice(COPIED_WORDS - 1).map((_, i) => list.slice(i, i + COPIED_WORDS).join(' ')));
}

// Adresse e-mail, URL, numéro long (téléphone, IBAN…), clé ou jeton.
const IDENTIFYING = [
  /[^\s@]+@[^\s@]+/,
  /https?:\/\/|www\./i,
  /(?:\d[\s.-]?){9,}/,
  /\bsk-|[0-9a-f]{8}-[0-9a-f]{4}-|\b(?=\w*\d)\w{20,}\b/i
];

// Renvoie la raison du blocage, ou une chaîne vide si la requête peut partir.
export function webQueryBlocked(query, { privateTexts = [], objective = '' } = {}) {
  const text = String(query || '').trim();
  if (!text) return 'requête vide';
  if (text.length > MAX_WEB_QUERY_CHARS) return `requête trop longue (${MAX_WEB_QUERY_CHARS} caractères au maximum)`;
  if (IDENTIFYING.some((pattern) => pattern.test(text))) return 'la requête contient une adresse, un numéro ou une clé';
  const written = sequences(objective);
  const wanted = [...sequences(text)].filter((sequence) => !written.has(sequence));
  if (wanted.length && privateTexts.some((source) => { const known = sequences(source); return wanted.some((sequence) => known.has(sequence)); })) {
    return 'la requête recopie un passage du projet';
  }
  return '';
}
