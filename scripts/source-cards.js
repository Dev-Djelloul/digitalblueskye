/*
 * Panneau Sources : des cartes courtes (origine, titre, deux lignes, image) puis, au clic,
 * le détail d'une source dans le même panneau. Styles : styles/assistant.css.
 * Chaque source arrive sous la forme
 * { number, site, icon, title, text, date, picture(), badge, about, excerpt, extra(), actions }.
 */
(function () {
  const t = (fr, en) => ((document.documentElement.lang || '').toLowerCase().startsWith('en') ? en : fr);

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  // L'extrait sans les signes de mise en forme (titres, puces, gras, liens).
  const plain = (text) => String(text || '')
    .replace(/^\s*(Publié : [^.]*\. )?Consulté le \d{4}-\d{2}-\d{2}\.\s*/, '')
    .replace(/(^|\s)#{1,6}\s+/g, '$1')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s*(#{1,6}|>|[-*+])\s+/gm, '')
    .replace(/[*_`|]+/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();

  function head(source) {
    const line = element('span', 'sky-src-head');
    if (source.number) line.append(element('span', 'ai-source-number-badge', String(source.number)));
    if (source.icon) line.append(source.icon());
    line.append(element('span', 'ai-source-domain', source.site));
    return line;
  }

  function card(source) {
    const node = element('button', 'ai-source-card sky-src-card');
    node.type = 'button';
    const text = element('span', 'sky-src-text');
    text.append(head(source), element('strong', 'ai-source-title', source.title));
    const summary = [source.date, plain(source.text)].filter(Boolean).join(' — ');
    if (summary) text.append(element('span', 'ai-source-snippet', summary));
    const picture = element('span', 'sky-src-shot');
    picture.append(source.picture());
    node.append(text, picture);
    node.addEventListener('click', () => open(node, source));
    return node;
  }

  function action({ label, href, run, done, failed }) {
    const node = element(href ? 'a' : 'button', 'sky-src-action', label);
    if (href) {
      node.href = href;
      node.target = '_blank';
      node.rel = 'noopener noreferrer';
      return node;
    }
    node.type = 'button';
    node.addEventListener('click', async () => {
      const result = await run();
      // null : l'utilisateur a renoncé ; une chaîne : le message à afficher.
      if (result === null) return;
      const text = result === false ? failed : (typeof result === 'string' ? result : done);
      if (!text) return;
      node.textContent = text;
      window.setTimeout(() => { node.textContent = label; }, 2200);
    });
    return node;
  }

  function detail(source, back) {
    const node = element('article', 'sky-src-detail');
    const close = element('button', 'sky-src-back', t('← Toutes les sources', '← All sources'));
    close.type = 'button';
    // Sans cela, le bouton disparu passe pour un clic hors du panneau, qui se ferme.
    close.addEventListener('click', (event) => { event.stopPropagation(); back(); });
    const picture = element('div', 'sky-src-hero');
    picture.append(source.picture());
    const actions = element('div', 'sky-src-actions');
    actions.append(...(source.actions || []).map(action));
    node.append(close, head(source), element('h4', 'sky-src-heading', source.title), actions, picture);
    if (source.excerpt) {
      node.append(element('h5', 'sky-src-label', t('Passage utilisé', 'Quoted passage')));
      node.append(element('p', 'sky-src-excerpt', plain(source.excerpt)));
    }
    if (source.extra) node.append(source.extra());
    if (source.about?.length) {
      node.append(element('h5', 'sky-src-label', t('À propos de la source', 'About this source')));
      source.about.forEach((line) => node.append(element('p', 'sky-src-about', line)));
    }
    return node;
  }

  function open(opener, source) {
    const body = opener.closest('.ai-sources-panel-body');
    const hidden = [...body.children];
    const view = detail(source, () => {
      view.remove();
      hidden.forEach((child) => { child.hidden = false; });
      opener.focus({ preventScroll: true });
    });
    hidden.forEach((child) => { child.hidden = true; });
    body.append(view);
    body.scrollTop = 0;
    view.querySelector('.sky-src-back').focus({ preventScroll: true });
  }

  // Vignettes des pages web : réduites, gardées dans ce navigateur, les 60 dernières.
  const THUMBS = 'dbs_source_thumbs';
  const thumbs = () => {
    try { return JSON.parse(localStorage.getItem(THUMBS)) || {}; } catch (_) { return {}; }
  };

  function keep(link, data) {
    if (!link || !String(data || '').startsWith('data:image/')) return;
    const image = new Image();
    image.onload = () => {
      const canvas = element('canvas');
      canvas.width = Math.min(320, image.width);
      canvas.height = Math.round(image.height * canvas.width / image.width);
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      const all = thumbs();
      delete all[link];
      all[link] = canvas.toDataURL('image/jpeg', 0.7);
      try {
        localStorage.setItem(THUMBS, JSON.stringify(Object.fromEntries(Object.entries(all).slice(-60))));
      } catch (_) { /* stockage plein : le logo du site reste */ }
    };
    image.src = data;
  }

  const kept = (link) => thumbs()[link] || '';

  const KINDS = {
    web: ['<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', 'Web', 'Web'],
    local: ['<path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6"/>', 'Sources locales', 'Local sources']
  };

  // Logo et nombre : en tête du panneau et devant chaque sous-titre.
  function count(kind, number, label) {
    const [shape, fr, en] = KINDS[kind];
    const node = element('span', 'sky-src-count');
    node.title = `${t(fr, en)} : ${number}`;
    node.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shape}</svg>`;
    node.append(label ? `${label} ${number}` : String(number));
    return node;
  }

  // Copie dans le presse-papiers ; l'ancienne méthode prend le relais si le navigateur refuse.
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (_) { /* suite */ }
    const field = element('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.append(field);
    field.select();
    const done = document.execCommand('copy');
    field.remove();
    return done;
  }

  // Partage du système quand le navigateur le propose, sinon copie.
  async function share(data) {
    if (navigator.share) {
      try {
        await navigator.share(data);
        return t('Partagé ✓', 'Shared ✓');
      } catch (error) {
        if (error.name === 'AbortError') return null;
      }
    }
    const copied = await copy([data.title, data.text, data.url].filter(Boolean).join('\n'));
    return copied ? t('Copié ✓', 'Copied ✓') : false;
  }

  window.DBSSources = { card, keep, kept, count, copy, share };
})();
