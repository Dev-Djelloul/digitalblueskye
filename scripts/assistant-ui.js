/* Accueil, marque et icônes de l'habillage « Ciel » (chat.html uniquement). */
(function start() {
  // L'assistant construit son interface au DOMContentLoaded : on passe après lui.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
    return;
  }
  const panel = document.getElementById('ai-assistant-panel');
  const messages = document.getElementById('ai-assistant-messages');
  const form = document.getElementById('ai-assistant-form');
  const input = document.getElementById('ai-assistant-input');
  if (!panel || !messages || !form || !input) return;

  const en = document.documentElement.lang.startsWith('en');
  const t = (fr, english) => (en ? english : fr);

  const paths = {
    plus: 'M12 5v14M5 12h14',
    redo: 'M20 11a8 8 0 1 0-2.300 6.700M20 4v7h-7',
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-3.600-3.600',
    folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
    chat: 'M21 12a8 8 0 0 1-11.600 7.100L4 20l1-4.800A8 8 0 1 1 21 12z',
    book: 'M5 19.5A2.5 2.5 0 0 1 7.5 17H20V3H7.5A2.5 2.5 0 0 0 5 5.5zm0 0A2.5 2.5 0 0 0 7.5 22H20v-5',
    side: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 4v16',
    globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c5 5.5 5 12.500 0 18-5-5.5-5-12.500 0-18z',
    mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
    sound: 'M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11',
    up: 'M12 19V5M6 11l6-6 6 6',
    down: 'M12 4v11m-5-5 5 5 5-5M5 20h14',
    target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
    file: 'M6 3h8l5 5v13H6zM14 3v5h5M9 13h6M9 17h6',
    scale: 'M12 4v16M5 7h14M7 7l-3 7h6zm10 0-3 7h6zM8 20h8'
  };
  const icon = (name) => `<svg class="sky-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  const element = (html) => {
    const template = document.createElement('template');
    template.innerHTML = html.trim();
    return template.content.firstElementChild;
  };
  const click = (id) => document.getElementById(id)?.click();

  const swaps = {
    '#ai-assistant-session-new': 'plus',
    '.ai-assistant-session-search-wrap': 'search',
    '#ai-assistant-projects-toggle': 'folder',
    '#ai-assistant-recent-toggle': 'chat',
    '#ai-assistant-session-library': 'book',
    '#ai-assistant-history-toggle': 'side',
    '#ai-assistant-web-search': 'globe',
    '#ai-assistant-mic': 'mic',
    '#ai-assistant-tts': 'sound',
    '.ai-assistant-send-btn': 'up'
  };
  Object.entries(swaps).forEach(([selector, name]) => {
    panel.querySelector(`${selector} img`)?.replaceWith(element(icon(name)));
  });
  panel.querySelector('.ai-assistant-send-btn')?.setAttribute('aria-label', t('Envoyer', 'Send'));

  const brand = element(`
    <div class="sky-brand">
      <button class="sky-icon-btn" type="button">${icon('side')}</button>
      <a href="/index.html" title="${t('Retour à l’accueil du site', 'Back to the website')}">
        <img src="/assets/images/logo/Robot-icon.webp" alt="" width="30" height="30">Digital Blue Skye
      </a>
    </div>`);
  const labelBrandButton = (isPeek) => brand.querySelector('button').setAttribute('aria-label', isPeek
    ? t('Garder la barre latérale ouverte', 'Keep sidebar open')
    : t('Masquer la barre latérale', 'Hide sidebar'));
  labelBrandButton(false);
  brand.querySelector('button').addEventListener('click', () => click('ai-assistant-history-toggle'));
  panel.querySelector('.ai-assistant-sidebar-scroll')?.prepend(brand);

  // Barre latérale fermée : le survol du symbole ou du bord gauche la montre, un clic l'épingle.
  const history = document.getElementById('ai-assistant-history-panel');
  const historyToggle = document.getElementById('ai-assistant-history-toggle');
  const canHover = window.matchMedia('(hover: hover) and (width > 768px)');
  let peekTimer = 0;
  const isPinned = () => panel.classList.contains('has-history-open');
  const isPeeking = () => panel.classList.contains('is-peek');
  const setPeek = (open) => {
    clearTimeout(peekTimer);
    peekTimer = 0;
    if (open === isPeeking()) return;
    panel.classList.toggle('is-peek', open);
    labelBrandButton(open);
    history?.setAttribute('aria-hidden', String(!open && !isPinned()));
  };
  const schedulePeek = (open, delay) => {
    if (!peekTimer) peekTimer = setTimeout(() => setPeek(open), delay);
  };
  // La barre reste ouverte tant qu'on s'en sert (menu ⋯, recherche en cours).
  const isPeekBusy = () => Boolean(document.querySelector('.ai-assistant-session-context-menu[aria-hidden="false"], .ai-assistant-project-context-menu[aria-hidden="false"]'))
    || (history?.contains(document.activeElement) && document.activeElement.matches('input'));
  document.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || !canHover.matches || isPinned()) return;
    const isOnToggle = Boolean(historyToggle?.contains(event.target));
    if (isPeeking()) {
      const isNear = isOnToggle || event.clientX <= history.getBoundingClientRect().right + 16;
      if (isNear) {
        clearTimeout(peekTimer);
        peekTimer = 0;
      } else if (!isPeekBusy()) schedulePeek(false, 250);
      return;
    }
    const isAccountOpen = document.querySelector('#dbs-account-popover:not([hidden])');
    if (!isAccountOpen && !event.buttons && (isOnToggle || event.clientX <= 6)) schedulePeek(true, 120);
    else {
      clearTimeout(peekTimer);
      peekTimer = 0;
    }
  });
  historyToggle?.addEventListener('click', () => setPeek(false));
  panel.addEventListener('click', (event) => {
    if (event.target.closest('.dbs-profile-rail-avatar')) setPeek(false);
  }, true);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isPeeking()) setPeek(false);
  });

  const header = panel.querySelector('.ai-assistant-header');
  const title = element('<div class="sky-title"></div>');
  const newButton = element(`<button class="sky-icon-btn" type="button" title="${t('Nouvelle discussion', 'New chat')}" aria-label="${t('Nouvelle discussion', 'New chat')}">${icon('plus')}</button>`);
  newButton.addEventListener('click', () => click('ai-assistant-session-new'));
  header?.append(title, newButton);

  const hero = element(`
    <div class="sky-hero">
      <img src="/assets/images/logo/Robot.png" alt="" width="77" height="104">
      <h1>${t('Qu’est-ce qu’on <em>construit</em> aujourd’hui ?', 'What are we <em>building</em> today?')}</h1>
      <p>${t('Posez une question, déposez un document ou partez d’une idée.', 'Ask a question, drop a document or start from an idea.')}</p>
    </div>`);

  const cards = [
    ['target', t('Cadrer un projet', 'Scope a project'), t('Objectifs, périmètre, planning', 'Goals, scope, timeline'), t('Aide-moi à cadrer un projet : objectifs, périmètre, planning.', 'Help me scope a project: goals, scope, timeline.')],
    ['file', t('Analyser un document', 'Analyze a document'), t('PDF, Word, Excel ou image', 'PDF, Word, Excel or image'), t('Analyse ce document et résume les points clés.', 'Analyze this document and summarize the key points.')],
    ['globe', t('Chercher sur le web', 'Search the web'), t('Avec les sources citées', 'With cited sources'), t('Cherche les actualités récentes sur ce sujet et cite tes sources : ', 'Search recent news on this topic and cite your sources: ')],
    ['scale', t('Comparer des options', 'Compare options'), t('Tableau, atouts et limites', 'Table, pros and limits'), t('Compare ces options dans un tableau, avec leurs limites : ', 'Compare these options in a table, with their limits: ')]
  ];
  const suggestions = element('<div class="sky-suggestions"></div>');
  cards.forEach(([name, label, detail, prompt]) => {
    const card = element(`<button class="sky-card" type="button">${icon(name)}<strong>${label}</strong><small>${detail}</small></button>`);
    card.addEventListener('click', () => {
      input.value = prompt;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
    });
    suggestions.append(card);
  });
  form.before(hero);
  form.after(suggestions);

  function groupExports(bubble) {
    bubble.querySelector('.ai-assistant-regenerate-btn img')?.replaceWith(element(icon('redo')));
    const actions = bubble.querySelector('.ai-assistant-export-actions');
    if (!actions || actions.previousElementSibling?.classList.contains('sky-export-toggle')) return;
    const toggle = element(`<button class="sky-export-toggle" type="button" aria-expanded="false">${icon('down')}${t('Exporter', 'Export')}</button>`);
    toggle.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
    });
    actions.before(toggle);
  }

  function refresh() {
    const isChat = !/is-(library|project|settings)-view/.test(panel.className);
    const isHome = isChat && !messages.querySelector('.ai-assistant-message-user') && messages.children.length <= 1;
    panel.classList.toggle('is-home', isHome);
    const current = panel.querySelector('.ai-assistant-session-list [aria-selected="true"], .ai-assistant-session-list .is-active');
    const label = current?.querySelector('strong, .ai-assistant-session-item-title')?.textContent || '';
    const next = isHome || !isChat ? '' : label.trim();
    if (title.textContent !== next) title.textContent = next;
    newButton.hidden = isHome;
    messages.querySelectorAll('.ai-assistant-message-bot').forEach(groupExports);
  }

  new MutationObserver(refresh).observe(messages, { childList: true, subtree: true });
  new MutationObserver(refresh).observe(panel, { attributes: true, attributeFilter: ['class'] });
  refresh();
})();
