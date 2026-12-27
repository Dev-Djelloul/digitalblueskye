#!/usr/bin/env node
/**
 * Génère data/link-previews.json : les données des cartes d’aperçu de liens du blog.
 *
 *   node scripts/build-link-previews.mjs            # recalcule tout
 *   node scripts/build-link-previews.mjs --missing  # ne relit que les liens externes sans aperçu
 *   node scripts/build-link-previews.mjs --offline  # liens entre articles seulement (aucun accès réseau)
 *
 * - Liens entre articles : lus dans blog/digital/blogArticles.html et translations/*.json (image, titre, résumé FR/EN).
 * - Liens externes : titre, description et nom du site lus UNE FOIS ici (jamais dans le navigateur du visiteur).
 *   Aucune image ni aucun logo externe n’est copié. En cas d’échec, l’entrée précédente est conservée.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outFile = join(root, 'data', 'link-previews.json');
const offline = process.argv.includes('--offline');
const missingOnly = process.argv.includes('--missing');
const SITE_HOSTS = new Set(['digitalblueskye.com', 'www.digitalblueskye.com']);
const SKIP_HOSTS = new Set(['unsplash.com', 'www.unsplash.com', 'flowmusic.app', 'www.flowmusic.app']);
/* Titres corrigés à la main quand la page source affiche une erreur. */
const TITLE_OVERRIDES = {
  'https://www.nist.gov/itl/ai-risk-management-framework': 'AI Risk Management Framework',
};
/* Descriptions écrites à la main pour les sites qui refusent la lecture automatique (carte simplifiée). */
const HOST_NOTES = {
  'whc.unesco.org': {
    fr: 'Fiche officielle du site sur la Liste du patrimoine mondial de l’UNESCO.',
    en: 'Official entry on the UNESCO World Heritage List.',
  },
};
const USER_AGENT = 'LinkPreviewBuilder/1.0 (build script of a personal portfolio; metadata only)';

const ENTITIES = { rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', ndash: '–', mdash: '—', laquo: '«', raquo: '»', eacute: 'é', egrave: 'è', ecirc: 'ê', euml: 'ë', agrave: 'à', acirc: 'â', icirc: 'î', iuml: 'ï', ocirc: 'ô', ucirc: 'û', ugrave: 'ù', uuml: 'ü', ouml: 'ö', auml: 'ä', oelig: 'œ', ccedil: 'ç', times: '×', middot: '·' };
const read = (p) => readFileSync(join(root, p), 'utf8');
const clean = (value, max) => {
  const text = String(value || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(?:amp|#38);/g, '&').replace(/&(?:quot|#34);/g, '"').replace(/&(?:#39|apos|#x27);/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&([a-z]+);/gi, (all, name) => ENTITIES[name.toLowerCase()] ?? all)
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ').trim();
  return text.length > max ? `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…` : text;
};

const previous = existsSync(outFile) ? JSON.parse(read('data/link-previews.json')) : {};
const result = { generated: new Date().toISOString().slice(0, 10), hostNotes: HOST_NOTES, articles: {}, external: {} };

/* ---------- Liens entre articles ---------- */
const translations = { fr: JSON.parse(read('translations/fr.json')), en: JSON.parse(read('translations/en.json')) };
const listing = read('blog/digital/blogArticles.html');
for (const block of listing.split('<article class="blog-card"').slice(1)) {
  const href = block.match(/href="(?:https:\/\/digitalblueskye\.com)?(\/blog\/digital\/article-[^"]+)"/)?.[1];
  const image = block.match(/<img\s+src="([^"]+)"/)?.[1];
  const key = block.match(/data-i18n="news\.(article\d+)\.title"/)?.[1];
  if (!href || !image || !key) continue;
  const entry = { image };
  for (const lang of ['fr', 'en']) {
    const item = translations[lang].news?.[key] || {};
    entry[lang] = { title: clean(item.title, 120), summary: clean(item.summary, 180), dateline: clean(item.dateline, 60) };
  }
  result.articles[href] = entry;
}

/* ---------- Liens externes ---------- */
const urls = new Set();
const addUrl = (raw) => {
  try {
    const url = new URL(raw);
    if (!/^https?:$/.test(url.protocol) || SITE_HOSTS.has(url.hostname) || SKIP_HOSTS.has(url.hostname)) return;
    urls.add(url.href);
  } catch (_) { /* adresse invalide */ }
};
for (const dir of ['blog/digital', 'blog/inspirations']) {
  for (const file of readdirSync(join(root, dir)).filter((f) => f.endsWith('.html'))) {
    const html = read(`${dir}/${file}`);
    for (const group of html.matchAll(/<div class="detail-links">([\s\S]*?)<\/div>/g)) {
      for (const link of group[1].matchAll(/<a\s[^>]*href="(https?:\/\/[^"]+)"/g)) addUrl(link[1]);
    }
  }
}
for (const lang of ['fr', 'en']) {
  for (const [key, item] of Object.entries(translations[lang].news || {})) {
    if (typeof item?.fullContent !== 'string') continue;
    for (const link of item.fullContent.matchAll(/<a\s[^>]*href=["'](https?:\/\/[^"']+)["']/g)) addUrl(link[1]);
  }
}

const meta = (html, names) => {
  for (const name of names) {
    const tag = html.match(new RegExp(`<meta\\s[^>]*(?:property|name)=["']${name}["'][^>]*>`, 'i'))?.[0];
    const value = tag?.match(/content=["']([^"']*)["']/i)?.[1];
    if (value) return value;
  }
  return '';
};

async function fetchText(url, accept) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT, Accept: accept, 'Accept-Language': 'fr,en;q=0.8' }, redirect: 'follow', signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const bytes = new Uint8Array(await response.arrayBuffer()).slice(0, 400000);
    return new TextDecoder('utf-8').decode(bytes);
  } finally {
    clearTimeout(timer);
  }
}

async function preview(href) {
  const url = new URL(href);
  const wiki = url.hostname.match(/^([a-z]{2,3})\.wikipedia\.org$/);
  if (wiki && url.pathname.startsWith('/wiki/')) {
    const data = JSON.parse(await fetchText(`https://${url.hostname}/api/rest_v1/page/summary/${url.pathname.slice(6)}`, 'application/json'));
    return { site: 'Wikipedia', title: clean(data.title, 110), description: clean(data.extract, 200), lang: wiki[1] };
  }
  const html = await fetchText(href, 'text/html');
  const title = meta(html, ['og:title', 'twitter:title']) || html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1];
  const description = meta(html, ['og:description', 'description', 'twitter:description']);
  const site = meta(html, ['og:site_name']) || url.hostname.replace(/^www\./, '');
  const lang = html.match(/<html[^>]*\slang=["']([a-zA-Z-]+)["']/i)?.[1]?.slice(0, 2).toLowerCase() || '';
  if (!clean(title, 110)) throw new Error('titre introuvable');
  const text = clean(description, 200);
  return { site: clean(site, 60), title: clean(title, 110), description: text.length < 25 ? '' : text, lang };
}

if (!offline) {
  const list = [...urls].sort();
  const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
  console.log(`${list.length} liens externes à lire…`);
  const lastCall = new Map();
  for (const href of list) {
    if (missingOnly && previous.external?.[href]) {
      result.external[href] = previous.external[href];
      continue;
    }
    const host = new URL(href).hostname;
    const wait = (lastCall.get(host) || 0) + 700 - Date.now();
    if (wait > 0) await sleep(wait);
    try {
      result.external[href] = await preview(href);
      console.log('  OK    ', href);
    } catch (error) {
      if (previous.external?.[href]) result.external[href] = previous.external[href];
      console.log('  échec ', href, '-', error.message);
    }
    lastCall.set(host, Date.now());
  }
} else {
  result.external = previous.external || {};
}

/* Retire du titre le nom du site répété en fin (« … - IEA - IEA »), car le site est déjà affiché à part. */
const names = (href, site) => [site, new URL(href).hostname.replace(/^www\./, ''), new URL(href).hostname.split('.').slice(-2, -1)[0]].filter(Boolean).map((n) => n.toLowerCase());
for (const [href, item] of Object.entries(result.external)) {
  let title = item.title;
  for (let again = true; again;) {
    again = false;
    const match = title.match(/^(.{12,}?)\s+[-–—|·:]\s+([^-–—|·:]{2,60})$/);
    if (match && names(href, item.site).some((n) => match[2].toLowerCase().includes(n) || n.includes(match[2].toLowerCase()))) {
      title = match[1];
      again = true;
    }
  }
  item.title = TITLE_OVERRIDES[href] || clean(title, 110);
  item.description = clean(item.description, 200);
}

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, `${JSON.stringify(result, null, 2)}\n`);
console.log(`Écrit : data/link-previews.json (${Object.keys(result.articles).length} articles, ${Object.keys(result.external).length} liens externes).`);
