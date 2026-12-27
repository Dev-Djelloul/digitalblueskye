/**
 * Contrôle des liens internes et des images du site (hors réseau).
 * Usage : node scripts/check-links.mjs [--verbose]
 * Vérifie, dans les pages HTML, les textes injectés par les traductions, le CSS et les données JSON :
 * - la présence du fichier ciblé (a href, img src, link, script, source, url() CSS, image des aperçus) ;
 * - la casse exacte et la normalisation Unicode du nom (sensible sur Netlify / Cloudflare, pas sur macOS) ;
 * - les liens de navigation écrits avec l’adresse du site en ligne (ils quittent le serveur local).
 * Code de sortie 1 s’il reste une erreur.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, posix, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKIP_DIRS = new Set([
  '.git', 'node_modules', 'Digitalblueskye.rag_backups', 'Personal-Data-Users.Digitalblueskye', 'rag-docs',
  'backend', 'cloudflare', 'netlify', 'docs', 'Templates', 'react', 'fullstack', 'db', 'config', 'cloud', 'tests',
]);
const SITE = /^https:\/\/(www\.)?digitalblueskye\.com/i;
const verbose = process.argv.includes('--verbose');

const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name) || name === '.DS_Store') continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
};

const files = walk(ROOT);
const html = files.filter((f) => f.endsWith('.html'));
const css = files.filter((f) => f.endsWith('.css'));
const json = ['translations/fr.json', 'translations/en.json', 'data/link-previews.json'].map((f) => join(ROOT, f)).filter(existsSync);

const exactCache = new Map();
const entriesOf = (dir) => {
  if (!exactCache.has(dir)) exactCache.set(dir, existsSync(dir) ? readdirSync(dir) : []);
  return exactCache.get(dir);
};

/** Retourne 'ok', 'absent', ou le nom réel si la casse / la normalisation diffère. */
const resolveExact = (rel) => {
  const parts = rel.split('/').filter(Boolean);
  let current = ROOT;
  for (const part of parts) {
    const names = entriesOf(current);
    if (names.includes(part)) {
      current = join(current, part);
      continue;
    }
    const loose = names.find((n) => n.normalize('NFC').toLowerCase() === part.normalize('NFC').toLowerCase());
    return loose ? { actual: relative(ROOT, join(current, loose)) } : 'absent';
  }
  return 'ok';
};

const problems = [];
const stats = { checked: 0 };
const IGNORED = /^(#|mailto:|tel:|javascript:|data:|blob:|sms:|\{|\$|%7B|%PUBLIC_URL%|&$)/i;
const FILE_LIKE = /\.(html?|php|css|js|mjs|json|xml|txt|png|jpe?g|webp|gif|svg|ico|avif|mp3|mp4|webm|ogg|wav|woff2?|ttf|pdf)$/i;

const check = (raw, from, kind) => {
  let ref = raw.replace(/\\"/g, '').replace(/&#x27;|&#39;|&quot;/g, '').replace(/&amp;/g, '&').trim();
  if (!ref || IGNORED.test(ref) || ref.startsWith('`') || !/[A-Za-z0-9]/.test(ref)) return;
  if (!ref.includes('/') && !FILE_LIKE.test(ref.split(/[?#]/)[0])) return;
  if (SITE.test(ref)) {
    if (kind === 'a' && !from.startsWith('share/') && !from.startsWith('assets/signature-dbs/')) {
      problems.push({ type: 'adresse en ligne', from, ref });
    }
    ref = ref.replace(SITE, '') || '/';
  } else if (/^(https?:)?\/\//i.test(ref)) {
    return;
  }
  ref = ref.split('#')[0].split('?')[0];
  if (!ref) return;
  try {
    ref = decodeURI(ref);
  } catch (_) {
    problems.push({ type: 'adresse mal encodée', from, ref });
    return;
  }
  const base = ref.startsWith('/') ? ref : posix.normalize(posix.join(posix.dirname(from), ref));
  let target = base.replace(/^\/+/, '');
  if (!target || target.endsWith('/')) target += 'index.html';
  stats.checked += 1;
  let res = resolveExact(target);
  if (res === 'absent' && !/\.[a-z0-9]+$/i.test(target)) res = resolveExact(`${target}/index.html`);
  if (res === 'ok') return;
  if (res === 'absent') problems.push({ type: 'fichier absent', from, ref });
  else problems.push({ type: 'casse ou accents différents', from, ref, actual: res.actual });
};

const ATTRS = /<(a|img|link|script|source|video|audio|iframe|use)\b[^>]*?\s(href|src|srcset|poster|data-src|data-href)\s*=\s*\\?(["'])((?:(?!\\?\3)[^>])+?)\\?\3/gi;
const scan = (text, from) => {
  for (const m of text.matchAll(ATTRS)) {
    const tag = m[1].toLowerCase();
    const attr = m[2].toLowerCase();
    if (tag === 'link' && /rel=\\?["'](canonical|alternate|preconnect|dns-prefetch)/i.test(m[0])) continue;
    const value = m[4];
    if (attr === 'srcset') value.split(',').forEach((part) => check(part.trim().split(/\s+/)[0], from, 'srcset'));
    else check(value, from, tag === 'a' ? 'a' : 'asset');
  }
  for (const m of text.matchAll(/url\(\s*\\?["']?([^"')\s]+?)\\?["']?\s*\)/gi)) check(m[1], from, 'css');
};

for (const file of html) scan(readFileSync(file, 'utf8'), relative(ROOT, file));
for (const file of css) scan(readFileSync(file, 'utf8'), relative(ROOT, file));
for (const file of json) scan(readFileSync(file, 'utf8'), relative(ROOT, file));

const previews = join(ROOT, 'data/link-previews.json');
if (existsSync(previews)) {
  const data = JSON.parse(readFileSync(previews, 'utf8'));
  for (const [path, item] of Object.entries(data.articles || {})) {
    check(path, 'data/link-previews.json', 'asset');
    if (item.image) check(item.image, 'data/link-previews.json', 'asset');
  }
}

const unique = [...new Map(problems.map((p) => [`${p.type}|${p.from}|${p.ref}`, p])).values()];
const byType = unique.reduce((acc, p) => ((acc[p.type] ||= []).push(p), acc), {});
console.log(`${html.length} pages HTML, ${css.length} feuilles CSS, ${json.length} fichiers JSON, ${stats.checked} références vérifiées.`);
if (!unique.length) {
  console.log('Aucun lien ni image cassé.');
} else {
  for (const [type, list] of Object.entries(byType)) {
    console.log(`\n${type} : ${list.length}`);
    const refs = verbose ? list : list.slice(0, 25);
    refs.forEach((p) => console.log(`  ${p.from}  →  ${p.ref}${p.actual ? `  (réel : ${p.actual})` : ''}`));
    if (!verbose && list.length > 25) console.log(`  … ${list.length - 25} autres (--verbose)`);
  }
}
process.exit(unique.length ? 1 : 0);
