/* Terminal dans le cloud : visible seulement pour le compte propriétaire, quand il est disponible. */
(() => {
  const en = (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const t = (fr, english) => (en ? english : fr);
  const endpoint = (String(window.DBS_AI_ENDPOINT || '').trim() || 'https://api.digitalblueskye.com/ai/chat').replace(/chat$/, 'terminal');
  const element = (tag, className, text) => Object.assign(document.createElement(tag), { className, textContent: text || '' });
  const ERRORS = {
    MONTHLY_LIMIT: t('Plafond mensuel atteint.', 'Monthly limit reached.'),
    RATE_LIMITED: t('Trop de commandes, réessaie plus tard.', 'Too many commands, try later.'),
    INVALID_COMMAND: t('Commande vide ou trop longue.', 'Empty or too long command.')
  };

  const call = async (body) => {
    const reply = await fetch(endpoint, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return reply.json();
  };

  let available = false;
  let dialog = null;
  let field = null;
  let tabs = null;
  let screens = null;
  let current = null;
  let count = 0;
  let info = null;
  let internet = null;
  let online = true;

  function print(kind, text, tab = current) {
    const line = element('pre', `sky-console-line is-${kind}`, text);
    tab.screen.append(line);
    tab.screen.scrollTop = tab.screen.scrollHeight;
    return line;
  }

  function select(tab) {
    current = tab;
    for (const node of tabs.querySelectorAll('[role="tab"]')) node.setAttribute('aria-selected', String(node === tab.button));
    for (const node of screens.children) node.hidden = node !== tab.screen;
    field.focus();
  }

  // Un onglet : son écran et son dossier courant, dans la même machine.
  function addTab() {
    const id = ++count;
    const tab = { id, busy: false, screen: element('div', 'sky-console-output'), button: element('button', 'sky-term-tab', `Shell ${id}`) };
    tab.screen.setAttribute('role', 'log');
    tab.button.type = 'button';
    tab.button.setAttribute('role', 'tab');
    tab.button.addEventListener('click', () => select(tab));
    const close = element('button', 'sky-term-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', t(`Fermer l’onglet ${id}`, `Close tab ${id}`));
    const item = element('span', 'sky-term-item');
    item.append(tab.button, close);
    close.addEventListener('click', () => {
      item.remove();
      tab.screen.remove();
      const last = tabs.querySelector('.sky-term-item:last-of-type [role="tab"]');
      if (!last) addTab();
      else if (current === tab) last.click();
    });
    tabs.insertBefore(item, tabs.lastElementChild);
    screens.append(tab.screen);
    select(tab);
  }

  function show(state) {
    if (!state?.limit) return;
    online = state.online;
    internet.textContent = online ? t('Couper Internet', 'Turn Internet off') : t('Rétablir Internet', 'Turn Internet on');
    // « 6 min », « 1 h 05 min » : plus parlant qu'une fraction d'heure.
    const time = (seconds) => {
      const minutes = Math.round(seconds / 60);
      if (minutes < 60) return `${minutes} min`;
      const rest = minutes % 60;
      return `${Math.floor(minutes / 60)} h${rest ? ` ${String(rest).padStart(2, '0')} min` : ''}`;
    };
    const used = state.seconds / state.limit;
    const level = used >= 0.8 ? 'high' : used >= 0.5 ? 'mid' : 'low';
    info.replaceChildren(
      element('span', online ? 'sky-term-online' : 'sky-term-offline', online ? t('Internet actif', 'Internet on') : t('Internet coupé', 'Internet off')),
      ' · ',
      element('span', `sky-term-hours is-${level}`, `${time(state.seconds)} / ${time(state.limit)}`));
  }

  async function send(body, done, tab = current) {
    try {
      const result = await call(body);
      if (!result.ok) print('error', ERRORS[result.error] || t('Le terminal n’a pas répondu.', 'The terminal did not answer.'), tab);
      else { done?.(result); show(result); }
    } catch (_) {
      print('error', t('Le terminal est injoignable.', 'The terminal cannot be reached.'), tab);
    }
  }

  async function run() {
    const command = field.value.trim();
    const tab = current;
    if (!command || tab.busy) return;
    field.value = '';
    tab.busy = true;
    tab.button.classList.add('is-busy');
    print('input', `$ ${command}`, tab);
    const waiting = print('wait', t('En cours… (3 minutes au maximum)', 'Running… (3 minutes at most)'), tab);
    const began = Date.now();
    await send({ action: 'run', command, tab: tab.id }, (result) => {
      if (result.output) print('log', result.truncated ? `…\n${result.output}` : result.output, tab);
      const seconds = Math.max(1, Math.round((Date.now() - began) / 1000));
      if (result.exitCode === 124) print('error', t(`Arrêtée après ${seconds} s : délai dépassé.`, `Stopped after ${seconds} s: time limit.`), tab);
      else if (result.exitCode) print('error', `✗ ${t('Échec, code', 'Failed, code')} ${result.exitCode} (${seconds} s)`, tab);
      else print('done', `✓ ${t('Terminé', 'Done')} (${seconds} s)`, tab);
    }, tab);
    waiting.remove();
    tab.busy = false;
    tab.button.classList.remove('is-busy');
  }

  function build() {
    dialog = element('dialog', 'sky-preview sky-console');
    dialog.setAttribute('aria-label', 'Terminal');
    const bar = element('div', 'sky-preview-bar');
    const button = (label, action) => {
      const node = element('button', 'sky-run-stop', label);
      node.type = 'button';
      node.addEventListener('click', action);
      return node;
    };
    const title = element('strong', '', 'Terminal');
    info = element('small', '');
    internet = button(t('Couper Internet', 'Turn Internet off'), () => send({ action: 'online', online: !online }));
    bar.append(title, info, internet,
      button(t('Sites contactés', 'Contacted sites'), () => send({ action: 'status' }, (state) => {
        print('log', state.hosts.map((item) => `${item.allowed ? '✓' : '✗'} ${item.host}`).join('\n') || t('Aucun site contacté.', 'No site contacted.'));
      })),
      button(t('Détruire la séance', 'Destroy session'), () => send({ action: 'destroy' }, () => print('warn', t('Séance détruite : ses fichiers sont effacés.', 'Session destroyed: its files are gone.')))),
      button(t('Fermer', 'Close'), () => dialog.close()));
    tabs = element('div', 'sky-term-tabs');
    tabs.setAttribute('role', 'tablist');
    const more = button('+', addTab);
    more.setAttribute('aria-label', t('Nouvel onglet', 'New tab'));
    tabs.append(more);
    screens = element('div', 'sky-term-screens');
    field = element('textarea', 'sky-console-input');
    field.rows = 2;
    field.spellcheck = false;
    field.placeholder = t('Une commande, puis Entrée (Maj Entrée pour une ligne).', 'A command, then Enter (Shift Enter for a new line).');
    field.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); run(); }
    });
    dialog.append(bar, tabs, screens, field);
    document.body.append(dialog);
    addTab();
  }

  function open() {
    if (!dialog) build();
    dialog.showModal();
    field.focus();
    send({ action: 'status' });
  }

  function addItem() {
    const menu = document.getElementById('ai-assistant-attach-menu');
    if (!available || !menu || menu.querySelector('.sky-terminal-item')) return;
    const item = element('button', 'ai-assistant-attach-item sky-terminal-item');
    item.type = 'button';
    item.setAttribute('role', 'menuitem');
    item.append(element('b', '', '$_'), element('span', '', 'Terminal'));
    item.addEventListener('click', open);
    menu.append(item);
  }

  async function check() {
    try { available = (await call({ action: 'status' })).ok === true; } catch (_) { available = false; }
    if (!available) document.querySelector('.sky-terminal-item')?.remove();
    addItem();
  }

  new MutationObserver(addItem).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('dbs-auth-changed', check);
  document.addEventListener('dbs-agent-enrolled', check);
  check();
})();
