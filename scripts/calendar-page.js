/* Carte « Agenda Google » de l'onglet Sécurité et connexions. */
(function () {
  const card = document.querySelector('[data-calendar-card]');
  if (!card) return;

  const en = (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const t = (fr, english) => (en ? english : fr);
  const base = () => window.DBSAuth?.API_BASE || window.DBS_API_BASE || 'https://api.digitalblueskye.com';
  const text = card.querySelector('[data-calendar-state]');
  const connect = card.querySelector('[data-calendar-connect]');
  const list = card.querySelector('[data-calendar-accounts]');
  const asked = new URLSearchParams(window.location.search).get('agenda');

  async function call(path, options) {
    const response = await fetch(`${base()}${path}`, { credentials: 'include', ...options });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || 'unavailable');
    return data;
  }

  function accountRow({ account, calendars }) {
    const row = document.createElement('div');
    row.className = 'pf-row pf-row-wrap';
    const about = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = account;
    const hint = document.createElement('p');
    hint.className = 'pf-hint';
    hint.textContent = calendars
      ? t(`Agendas lus : ${calendars.join(', ')}.`, `Calendars read: ${calendars.join(', ')}.`)
      : t('Agenda principal seul : délie puis relie pour les lire tous.', 'Primary calendar only: disconnect and reconnect to read them all.');
    about.append(name, hint);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pf-btn';
    button.textContent = t('Délier', 'Disconnect');
    button.addEventListener('click', async () => {
      button.disabled = true;
      await call('/auth/calendar/disconnect', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ account }) }).catch(() => {});
      refresh();
    });
    row.append(about, button);
    return row;
  }

  function show({ available, accounts = [] }) {
    list.replaceChildren(...accounts.map(accountRow));
    connect.hidden = !available;
    connect.textContent = accounts.length ? t('Relier un autre compte', 'Connect another account') : t('Relier mon agenda', 'Connect my calendar');
    connect.href = `${base()}/auth/calendar/connect`;
    if (!available) text.textContent = t('La liaison n’est pas disponible sur ce serveur.', 'Connecting is not available on this server.');
    else if (asked === 'erreur') text.textContent = t('La dernière liaison a échoué. Réessaie en acceptant les accès demandés.', 'The last connection failed. Try again and allow the requested access.');
    else if (accounts.length) text.textContent = t(`${accounts.length} compte(s) relié(s), en lecture seule.`, `${accounts.length} account(s) connected, read-only.`);
    else text.textContent = t('Non relié. L’assistant ne voit aucun rendez-vous.', 'Not connected. The assistant cannot see any event.');
  }

  async function refresh() {
    try {
      show(await call('/auth/calendar'));
    } catch (_) {
      text.textContent = t('Connecte-toi pour relier ton agenda.', 'Sign in to connect your calendar.');
      connect.hidden = true;
      list.replaceChildren();
    }
  }

  refresh();
})();
