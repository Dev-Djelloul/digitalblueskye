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
  let output = null;
  let info = null;
  let internet = null;
  let online = true;
  let busy = false;

  function print(kind, text) {
    output.append(element('pre', `sky-console-line is-${kind}`, text));
    output.scrollTop = output.scrollHeight;
  }

  function show(state) {
    if (!state?.limit) return;
    online = state.online;
    internet.textContent = online ? t('Couper Internet', 'Turn Internet off') : t('Rétablir Internet', 'Turn Internet on');
    const hours = (seconds) => (seconds / 3600).toFixed(1).replace('.', en ? '.' : ',');
    info.textContent = `${online ? t('Internet actif', 'Internet on') : t('Internet coupé', 'Internet off')} · ${hours(state.seconds)} h / ${hours(state.limit)} h`;
  }

  async function send(body, done) {
    if (busy) return;
    busy = true;
    try {
      const result = await call(body);
      if (!result.ok) print('error', ERRORS[result.error] || t('Le terminal n’a pas répondu.', 'The terminal did not answer.'));
      else { done?.(result); show(result); }
    } catch (_) {
      print('error', t('Le terminal est injoignable.', 'The terminal cannot be reached.'));
    }
    busy = false;
  }

  function run() {
    const command = field.value.trim();
    if (!command || busy) return;
    field.value = '';
    print('input', `$ ${command}`);
    send({ action: 'run', command }, (result) => {
      if (result.output) print('log', result.truncated ? `…\n${result.output}` : result.output);
      if (result.exitCode) print('warn', `${t('Code de sortie', 'Exit code')} ${result.exitCode}`);
    });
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
    output = element('div', 'sky-console-output');
    output.setAttribute('role', 'log');
    field = element('textarea', 'sky-console-input');
    field.rows = 2;
    field.spellcheck = false;
    field.placeholder = t('Une commande, puis Entrée (Maj Entrée pour une ligne).', 'A command, then Enter (Shift Enter for a new line).');
    field.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); run(); }
    });
    dialog.append(bar, output, field);
    document.body.append(dialog);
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
