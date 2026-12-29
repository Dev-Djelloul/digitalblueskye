/* Carte « Agenda Google » de l'onglet Sécurité et connexions. */
(function () {
  const card = document.querySelector('[data-calendar-card]');
  if (!card) return;

  const en = (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const t = (fr, english) => (en ? english : fr);
  const base = () => window.DBSAuth?.API_BASE || window.DBS_API_BASE || 'https://api.digitalblueskye.com';
  const text = card.querySelector('[data-calendar-state]');
  const connect = card.querySelector('[data-calendar-connect]');
  const disconnect = card.querySelector('[data-calendar-disconnect]');
  const asked = new URLSearchParams(window.location.search).get('agenda');

  async function call(path, options) {
    const response = await fetch(`${base()}${path}`, { credentials: 'include', ...options });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || 'unavailable');
    return data;
  }

  function show({ available, connected, account, calendars }) {
    const scope = calendars
      ? t(`Agendas lus : ${calendars.join(', ')}.`, `Calendars read: ${calendars.join(', ')}.`)
      : t('Seul l’agenda principal est lu : délie puis relie pour les lire tous.', 'Only the primary calendar is read: disconnect and reconnect to read them all.');
    connect.hidden = connected || !available;
    disconnect.hidden = !connected;
    connect.href = `${base()}/auth/calendar/connect`;
    if (connected) text.textContent = `${t(`Relié${account ? ` à ${account}` : ''}, en lecture seule.`, `Connected${account ? ` to ${account}` : ''}, read-only.`)} ${scope}`;
    else if (!available) text.textContent = t('La liaison n’est pas encore disponible sur ce serveur.', 'Connecting is not available on this server yet.');
    else if (asked === 'erreur') text.textContent = t('La liaison a échoué. Réessaie en acceptant l’accès à l’agenda.', 'Connecting failed. Try again and allow calendar access.');
    else text.textContent = t('Non relié. L’assistant ne voit aucun rendez-vous.', 'Not connected. The assistant cannot see any event.');
  }

  async function refresh() {
    try {
      show(await call('/auth/calendar'));
    } catch (_) {
      text.textContent = t('Connecte-toi pour relier ton agenda.', 'Sign in to connect your calendar.');
      connect.hidden = disconnect.hidden = true;
    }
  }

  disconnect.addEventListener('click', async () => {
    disconnect.disabled = true;
    await call('/auth/calendar/disconnect', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).catch(() => {});
    disconnect.disabled = false;
    refresh();
  });

  refresh();
})();
