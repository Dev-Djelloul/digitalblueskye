/**
 * Cartes d’aperçu sous les liens des articles du Coin Digital et des carnets d’inspirations.
 * Les données viennent de /data/link-previews.json (généré par scripts/build-link-previews.mjs) :
 * aucune requête vers un site tiers n’est faite depuis le navigateur du visiteur.
 * Les liens du texte deviennent des mentions colorées non cliquables (la carte porte le lien) ;
 * une liste qui ne contient que des liens (« Sources utiles ») est masquée, seules les cartes restent.
 * Dans les carnets, les boutons (Wikipedia, UNESCO…) restent cliquables et les cartes forment une bande sous le héro.
 */
(() => {
  const body = document.querySelector('.article-body');
  const detail = document.querySelector('.inspiration-detail .detail-hero');
  if (!body && !detail) return;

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

  const pageTitle = () => (document.querySelector('.detail-hero h1')?.textContent || '').replace(/\s+/g, ' ').trim();

  const lookup = (node, lang) => {
    const raw = node.dataset.href || node.getAttribute('href') || '';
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
      if (SITE.test(href) || /(^|\.)unsplash\.com$/.test(new URL(href).hostname)) return null;
      const label = node.textContent.replace(/\s+/g, ' ').trim();
      const fallback = detail ? [label, pageTitle()].filter(Boolean).join(' · ') : label;
      const note = data.hostNotes?.[new URL(href).hostname.replace(/^www\./, '')]?.[lang] || '';
      const item = data.external[href] || { title: fallback.slice(0, 110), description: note };
      if (!item.title) return null;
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

  const renderDetail = () => {
    document.querySelectorAll('.link-preview-group').forEach((node) => node.remove());
    const labels = LABELS[document.documentElement.lang === 'en' ? 'en' : 'fr'];
    const lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
    const seen = new Set();
    const group = el('div', 'link-preview-group is-detail');
    detail.querySelectorAll('.detail-links a[href^="http"]').forEach((anchor) => {
      const info = lookup(anchor, lang);
      if (!info || seen.has(info.key)) return;
      seen.add(info.key);
      group.append(card(info, labels));
    });
    if (group.childElementCount) detail.after(group);
  };

  const render = () => {
    if (!data) return;
    if (!body) {
      renderDetail();
      return;
    }
    body.querySelectorAll('.link-preview-group').forEach((node) => node.remove());
    const lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
    const labels = LABELS[lang];
    const seen = new Set();
    const groups = new Map();
    const lists = new Set();
    body.querySelectorAll('a[href], .link-preview-ref[data-href]').forEach((node) => {
      const info = lookup(node, lang);
      if (!info) return;
      const inList = node.closest('li');
      const host = inList ? inList.closest('ul, ol') : node.closest('p, figure');
      if (!host || !body.contains(host)) return;
      if (node.tagName === 'A') {
        const ref = el('span', 'link-preview-ref');
        ref.dataset.href = node.getAttribute('href');
        ref.append(...node.childNodes);
        node.replaceWith(ref);
      }
      if (inList) lists.add(host);
      if (seen.has(info.key)) return;
      seen.add(info.key);
      if (!groups.has(host)) groups.set(host, []);
      groups.get(host).push(info);
    });
    body.querySelectorAll('figure .link-preview-ref').forEach((ref) => ref.parentElement.classList.add('link-preview-source-list'));
    lists.forEach((list) => {
      const onlyLinks = [...list.querySelectorAll(':scope > li')].every((li) => li.querySelector('.link-preview-ref'));
      list.classList.toggle('link-preview-source-list', onlyLinks);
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
