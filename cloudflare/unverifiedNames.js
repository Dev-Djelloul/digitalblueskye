/*
 * Noms de fichiers et adresses cités dans une réponse alors qu'ils n'apparaissent
 * nulle part dans ce que le modèle a lu : le défaut d'invention le plus fréquent.
 */
const NAMES = /https?:\/\/[^\s)\]>"'`»]+|(?<![\p{L}\p{N}_/.-])[\p{L}\p{N}_./-]*[\p{L}\p{N}_-]\.(?:md|mjs|js|ts|json|toml|html|css|py|ya?ml|pdf|docx|xlsx|pptx|txt|csv|sh)(?![\p{L}\p{N}_])/giu;
// Noms si courants qu'ils sont cités comme exemples, et bibliothèques en « .js ».
const COMMON = /^(index\.html|package\.json|readme\.md|style\.css|main\.js)$/i;
const LIBRARY = /^[A-Z][\p{L}]*\.js$/u;

export function unverifiedNames(answer, corpus) {
  const read = String(corpus || '').toLowerCase();
  const found = (String(answer || '').match(NAMES) || []).map((name) => name.replace(/[.,;:!?]+$/, ''));
  return [...new Set(found)].filter((name) => {
    if (COMMON.test(name) || LIBRARY.test(name)) return false;
    const lower = name.toLowerCase();
    return !read.includes(lower) && (lower.startsWith('http') || !read.includes(lower.split('/').pop()));
  }).slice(0, 5);
}

export function unverifiedNote(answer, corpus, language) {
  const names = unverifiedNames(answer, corpus);
  if (!names.length) return '';
  const list = names.map((name) => `\`${name}\``).join(', ');
  return language === 'en'
    ? `⚠️ To check: I found ${list} nowhere in what I read.`
    : `⚠️ À vérifier : je n’ai trouvé ${list} nulle part dans ce que j’ai lu.`;
}
