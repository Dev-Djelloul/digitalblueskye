/**
 * Cartes d’aperçu sous les liens des articles du Coin Digital.
 * Les données viennent de /data/link-previews.json (généré par scripts/build-link-previews.mjs) :
 * aucune requête vers un site tiers n’est faite depuis le navigateur du visiteur.
 */
(() => {
  const body = document.querySelector('.article-body');
  if (!body) return;

  const LABELS = {
    fr: { blog: 'Sur ce blog', read: 'Lire l’article', open: 'Ouvrir la source' },
    en: { blog: 'On this blog', read: 'Read the article', open: 'Open the source' },
  };
  const SITE = /^https:\/\/(www\.)?digitalblueskye\.com/;
  let data = null;

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  const lookup = (anchor, lang) => {
    const raw = anchor.getAttribute('href') || '';
    const path = raw.replace(SITE, '').split(/[?#]/)[0];
    if (path.startsWith('/blog/digital/') && data.articles[path]) {
      if (path === location.pathname) return null;
      const item = data.articles[path];
      const text = item[lang] || item.fr;
      return { key: path, href: path, internal: true, image: item.image, title: text.title, description: text.summary };
    }
    if (!/^https?:/.test(raw)) return null;
    try {
      const href = new URL(raw).href;
      const item = data.external[href];
      if (!item) return null;
      return { key: href, href, internal: false, site: new URL(href).hostname.replace(/^www\./, ''), title: item.title, description: item.description };
    } catch (_) {
      return null;
    }
  };

  const card = (info, labels) => {
    const link = el('a', `link-preview ${info.internal ? 'is-internal' : 'is-external'}`);
    link.href = info.href;
    if (!info.internal) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    if (info.image) {
      const thumb = el('span', 'link-preview-thumb');
      const image = el('img', 'link-preview-img');
      image.src = info.image;
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      thumb.append(image);
      link.append(thumb);
    }
    const content = el('span', 'link-preview-body');
    content.append(el('span', 'link-preview-kicker', info.internal ? labels.blog : info.site));
    content.append(el('span', 'link-preview-title', info.title));
    if (info.description) content.append(el('span', 'link-preview-desc', info.description));
    content.append(el('span', 'link-preview-cta', info.internal ? labels.read : labels.open));
    link.append(content);
    return link;
  };

  const render = () => {
    if (!data) return;
    body.querySelectorAll('.link-preview-group').forEach((node) => node.remove());
    const lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
    const labels = LABELS[lang];
    const seen = new Set();
    const groups = new Map();
    body.querySelectorAll('a[href]').forEach((anchor) => {
      const info = lookup(anchor, lang);
      if (!info || seen.has(info.key)) return;
      const host = anchor.closest('li') ? anchor.closest('ul, ol') : anchor.closest('p');
      if (!host || !body.contains(host)) return;
      seen.add(info.key);
      if (!groups.has(host)) groups.set(host, []);
      groups.get(host).push(info);
    });
    groups.forEach((items, host) => {
      const group = el('div', 'link-preview-group');
      items.forEach((info) => group.append(card(info, labels)));
      host.after(group);
    });
  };

  fetch('/data/link-previews.json')
    .then((response) => (response.ok ? response.json() : null))
    .then((json) => {
      if (!json) return;
      data = json;
      render();
    })
    .catch(() => {});

  document.addEventListener('translationCompleted', render);
})();
