/* Carte « Agenda Google » de l’onglet Connexions. */
(function () {
  const card = document.querySelector('[data-calendar-card]');
  if (!card) return;

  const en = (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const t = (fr, english) => (en ? english : fr);
  const base = () => window.DBSAuth?.API_BASE || window.DBS_API_BASE || 'https://api.digitalblueskye.com';
  const text = card.querySelector('[data-calendar-state]');
  const connect = card.querySelector('[data-calendar-connect]');
  const badge = card.querySelector('[data-calendar-badge]');
  const list = card.querySelector('[data-calendar-accounts]');
  const asked = new URLSearchParams(window.location.search).get('agenda');
  // Une couleur par compte ; ses autres agendas en prennent d'autres, décalées.
  const colors = ['#5b9dff', '#ff7aa2', '#3ecf8e', '#ffb547', '#b58cff', '#35c5d6', '#ff8a5c', '#c5d84a', '#e879f9', '#2dd4a7', '#f87171', '#94a3ff'];

  // Les comptes dépliés le restent après un rafraîchissement ou un aller-retour chez Google.
  const OPEN_KEY = 'dbs_calendar_open';
  const opened = new Set((() => { try { return JSON.parse(sessionStorage.getItem(OPEN_KEY)) || []; } catch (_) { return []; } })());
  function remember(account, open) {
    if (open) opened.add(account);
    else opened.delete(account);
    try { sessionStorage.setItem(OPEN_KEY, JSON.stringify([...opened])); } catch (_) { /* sans stockage, les cartes repartent repliées */ }
  }

  async function call(path, options) {
    const response = await fetch(`${base()}${path}`, { credentials: 'include', ...options });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || 'unavailable');
    return data;
  }

  const post = (path, body) => call(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  }

  function checkbox(label, color, onChange) {
    const item = element('label', 'pf-cal-item');
    item.style.setProperty('--cal', color);
    const input = element('input');
    input.type = 'checkbox';
    input.addEventListener('change', () => onChange(input.checked));
    item.append(input, element('span', '', label));
    return { item, input };
  }

  function accountBlock({ account, calendars = [], limited, mail, write, draft }, index) {
    const color = colors[index % colors.length];
    const block = element('div', 'pf-cal-account');
    block.style.setProperty('--cal', color);
    const rows = [];
    let all;

    const sync = () => {
      const checked = rows.filter((row) => row.input.checked).length;
      all.input.checked = checked === rows.length;
      all.input.indeterminate = checked > 0 && checked < rows.length;
      block.classList.toggle('is-off', checked === 0 && !mail && !write);
    };
    // La case change tout de suite ; elle revient en arrière si l'enregistrement échoue.
    const choose = async (targets, selected) => {
      targets.forEach((row) => { row.input.checked = selected; });
      sync();
      try {
        await post('/auth/calendar/select', { account, ids: targets.map((row) => row.id), selected });
        targets.forEach((row) => { row.saved = selected; });
      } catch (_) {
        targets.forEach((row) => { row.input.checked = row.saved; });
        sync();
        text.textContent = t('Ton choix n’a pas été enregistré. Réessaie.', 'Your choice was not saved. Try again.');
      }
    };

    all = checkbox(t('Tous les agendas', 'All calendars'), color, (selected) => choose(rows, selected));
    all.item.classList.add('pf-cal-owner');
    const unlink = element('button', 'pf-cal-unlink', t('Délier', 'Disconnect'));
    unlink.type = 'button';
    unlink.addEventListener('click', async () => {
      unlink.disabled = true;
      await post('/auth/calendar/disconnect', { account }).catch(() => {});
      refresh();
    });
    const body = element('div', 'pf-cal-body');
    body.id = `pf-cal-body-${index}`;
    const head = element('button', 'pf-cal-account-head');
    head.type = 'button';
    head.setAttribute('aria-controls', body.id);
    head.append(element('span', '', account), element('i', 'pf-cal-chevron'));
    const fold = (open) => {
      body.hidden = !open;
      head.setAttribute('aria-expanded', String(open));
    };
    head.addEventListener('click', () => {
      fold(body.hidden);
      remember(account, !body.hidden);
    });
    fold(opened.has(account));
    const top = element('div', 'pf-cal-body-head');
    top.append(all.item, unlink);

    const items = element('ul', 'pf-cal-list');
    calendars.forEach((calendar, i) => {
      const own = calendar.primary || calendar.id === account;
      const row = checkbox(own ? t('Agenda principal', 'Primary calendar') : calendar.name, colors[(index + i * 5) % colors.length], (selected) => choose([row], selected));
      row.id = calendar.id;
      row.saved = calendar.selected !== false;
      row.input.checked = row.saved;
      rows.push(row);
      const li = element('li');
      li.append(row.item);
      items.append(li);
    });
    body.append(top, items);
    block.append(head, body);

    // Cocher les mails demande un accord à Google ; décocher les retire aussitôt.
    const mails = checkbox(t('Mails Gmail', 'Gmail messages'), color, async (selected) => {
      if (selected) {
        window.location.href = `${base()}/auth/calendar/connect?mail=${encodeURIComponent(account)}`;
        return;
      }
      await post('/auth/calendar/mail-off', { account }).catch(() => {});
      refresh();
    });
    mails.item.classList.add('pf-cal-mail');
    mails.input.checked = mail === true;
    body.append(mails.item);
    // Même principe pour l'écriture : l'agent propose, la personne ajoute d'un clic.
    const writing = checkbox(t('Créer des rendez-vous', 'Create events'), color, async (selected) => {
      if (selected) {
        window.location.href = `${base()}/auth/calendar/connect?write=${encodeURIComponent(account)}`;
        return;
      }
      await post('/auth/calendar/write-off', { account }).catch(() => {});
      refresh();
    });
    writing.item.classList.add('pf-cal-mail');
    writing.input.checked = write === true;
    body.append(writing.item);
    const drafting = checkbox(t('Préparer des brouillons de mail', 'Prepare email drafts'), color, async (selected) => {
      if (selected) {
        window.location.href = `${base()}/auth/calendar/connect?draft=${encodeURIComponent(account)}`;
        return;
      }
      await post('/auth/calendar/draft-off', { account }).catch(() => {});
      refresh();
    });
    drafting.item.classList.add('pf-cal-mail');
    drafting.input.checked = draft === true;
    body.append(drafting.item);
    if (limited) body.append(element('p', 'pf-hint', t('Agenda principal seul : délie puis relie pour les lire tous.', 'Primary calendar only: disconnect and reconnect to read them all.')));
    sync();
    return block;
  }

  function show({ available, accounts = [] }) {
    list.replaceChildren(...accounts.map(accountBlock));
    badge.hidden = !accounts.length;
    const many = accounts.length > 1;
    const writes = accounts.some((item) => item.write);
    badge.textContent = t(`${accounts.length} compte${many ? 's' : ''} relié${many ? 's' : ''}${writes ? '' : ' · lecture seule'}`, `${accounts.length} account${many ? 's' : ''} connected${writes ? '' : ' · read-only'}`);
    connect.hidden = !available;
    connect.textContent = accounts.length ? t('Relier un autre compte', 'Connect another account') : t('Relier mon agenda', 'Connect my calendar');
    connect.href = `${base()}/auth/calendar/connect`;
    if (!available) text.textContent = t('La liaison n’est pas disponible sur ce serveur.', 'Connecting is not available on this server.');
    else if (asked === 'erreur') text.textContent = t('La dernière liaison a échoué. Réessaie en acceptant les accès demandés.', 'The last connection failed. Try again and allow the requested access.');
    else if (accounts.length) text.textContent = t('L’assistant ne lit que ce qui est coché, et n’ajoute un rendez-vous que si tu cliques.', 'The assistant only reads what is checked, and only adds an event when you click.');
    else text.textContent = t('Non relié. L’assistant ne voit aucun rendez-vous.', 'Not connected. The assistant cannot see any event.');
  }

  async function refresh() {
    try {
      show(await call('/auth/calendar'));
    } catch (_) {
      text.textContent = t('Connecte-toi pour relier ton agenda.', 'Sign in to connect your calendar.');
      connect.hidden = true;
      badge.hidden = true;
      list.replaceChildren();
    }
  }

  refresh();
})();
