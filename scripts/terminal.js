/* Terminal dans le cloud : visible seulement pour le compte propriétaire, quand il est disponible. */
(() => {
  const endpoint = (String(window.DBS_AI_ENDPOINT || '').trim() || 'https://api.digitalblueskye.com/ai/chat').replace(/chat$/, 'terminal');
  const element = (tag, className, text) => Object.assign(document.createElement(tag), { className, textContent: text || '' });
  const ERRORS = {
    MONTHLY_LIMIT: 'Monthly limit reached.',
    RATE_LIMITED: 'Too many commands, try later.',
    INVALID_COMMAND: 'Empty or too long command.'
  };

  const call = async (body) => {
    const reply = await fetch(endpoint, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return reply.json();
  };

  // Fonds inspirés des profils du Terminal de macOS : [fond, texte, fond clair].
  const SKINS = {
    'Ciel': [],
    'Basic': ['#ffffff', '#111111', true],
    'Pro': ['#000000', '#f2f2f2'],
    'Homebrew': ['#000000', '#28fe14'],
    'Ocean': ['#224fbc', '#ffffff'],
    'Grass': ['#13773d', '#fff0a5'],
    'Red Sands': ['#7a251e', '#d7c9a7'],
    'Man Page': ['#fef49c', '#111111', true],
    'Novel': ['#dfdbc3', '#3b2322', true],
    'Silver Aerogel': ['#c9c9c9', '#111111', true]
  };
  const SKIN_KEY = 'dbs_terminal_skin';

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
  let meter = null;
  let hours = null;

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
    close.setAttribute('aria-label', `Close tab ${id}`);
    close.title = `Close tab ${id}`;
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
    internet.textContent = online ? 'Couper Internet' : 'Rétablir Internet';
    const badge = element('span', online ? 'sky-term-online' : 'sky-term-offline', online ? 'Online' : 'Offline');
    hours = element('span', '');
    info.replaceChildren(badge, ' · ', hours);
    meter = { seconds: state.seconds, awake: state.awake || 0, limit: state.limit };
    draw();
  }

  // « 4 min 12 s », puis « 1 h 05 min ».
  function time(seconds) {
    const pad = (value) => String(value).padStart(2, '0');
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return seconds % 60 || !minutes ? `${minutes} min ${pad(seconds % 60)} s` : `${minutes} min`;
    return `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${pad(minutes % 60)} min` : ''}`;
  }

  function draw() {
    const used = meter.seconds / meter.limit;
    hours.className = `sky-term-hours is-${used >= 0.8 ? 'high' : used >= 0.5 ? 'mid' : 'low'}`;
    hours.textContent = `${time(meter.seconds)} / ${time(meter.limit).replace(' 00 s', '')}`;
  }

  // Le compteur avance pendant une commande, puis jusqu'à la mise en veille.
  setInterval(() => {
    if (!meter || !dialog?.open) return;
    const busy = Boolean(tabs.querySelector('.is-busy'));
    if (!busy && meter.awake <= 0) return;
    meter.seconds += 1;
    if (!busy) meter.awake -= 1;
    draw();
  }, 1000);

  async function send(body, done, tab = current) {
    try {
      const result = await call(body);
      if (!result.ok) print('error', ERRORS[result.error] || 'The terminal did not answer.', tab);
      else { done?.(result); show(result); }
    } catch (_) {
      print('error', 'The terminal cannot be reached.', tab);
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
    const waiting = print('wait', 'Running… (3 minutes at most)', tab);
    const began = Date.now();
    await send({ action: 'run', command, tab: tab.id }, (result) => {
      if (result.output) print('log', result.truncated ? `…\n${result.output}` : result.output, tab);
      const seconds = Math.max(1, Math.round((Date.now() - began) / 1000));
      if (result.exitCode === 124) print('error', `Stopped after ${seconds} s: time limit.`, tab);
      else if (result.exitCode) print('error', `✗ ${'Failed, code'} ${result.exitCode} (${seconds} s)`, tab);
      else print('done', `✓ ${'Done'} (${seconds} s)`, tab);
    }, tab);
    waiting.remove();
    tab.busy = false;
    tab.button.classList.remove('is-busy');
  }

  // La machine efface tout : on demande avant. Sans la fenêtre de confirmation, rien n'est fait.
  async function reset() {
    const yes = await window.DBSDialog?.confirm({
      title: 'Réinitialiser la machine ?',
      message: 'Les fichiers, les paquets installés et les projets clonés seront effacés.',
      confirmLabel: 'Réinitialiser',
      cancelLabel: 'Annuler',
      danger: true
    });
    if (yes) send({ action: 'destroy' }, () => print('warn', 'Machine reset: its files are gone.'));
  }

  function paint(name) {
    const [background = '', color = '', light = false] = SKINS[name] || [];
    dialog.style.backgroundColor = background;
    dialog.style.color = color;
    dialog.classList.toggle('is-skinned', Boolean(background));
    dialog.classList.toggle('is-light', light);
  }

  function skinPicker() {
    const picker = element('select', 'sky-run-stop sky-term-skin');
    picker.title = 'Fond du terminal';
    picker.setAttribute('aria-label', picker.title);
    for (const name of Object.keys(SKINS)) picker.append(element('option', '', name));
    let saved = null;
    try { saved = localStorage.getItem(SKIN_KEY); } catch (_) { saved = null; }
    picker.value = SKINS[saved] ? saved : 'Ciel';
    paint(picker.value);
    picker.addEventListener('change', () => {
      paint(picker.value);
      try { localStorage.setItem(SKIN_KEY, picker.value); } catch (_) { /* choix gardé le temps de la page */ }
    });
    return picker;
  }

  function build() {
    dialog = element('dialog', 'sky-preview sky-console sky-term');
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
    internet = button('Couper Internet', () => send({ action: 'online', online: !online }));
    bar.append(title, info, skinPicker(), internet,
      button('Sites contactés', () => send({ action: 'status' }, (state) => {
        print('log', state.hosts.map((item) => `${item.allowed ? '✓' : '✗'} ${item.host}`).join('\n') || 'No site contacted.');
      })),
      button('Réinitialiser', reset),
      button('Fermer', () => dialog.close()));
    tabs = element('div', 'sky-term-tabs');
    tabs.setAttribute('role', 'tablist');
    const more = button('+', addTab);
    more.title = 'Nouvel onglet';
    more.setAttribute('aria-label', 'Nouvel onglet');
    tabs.append(more);
    screens = element('div', 'sky-term-screens');
    field = element('textarea', 'sky-console-input');
    field.rows = 2;
    field.spellcheck = false;
    field.placeholder = 'A command, then Enter (Shift Enter for a new line).';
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
