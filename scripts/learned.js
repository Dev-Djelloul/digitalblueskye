/* « Ce que j'ai appris » (Profil › Mémoire) : souvenirs et consignes ajoutés, datés et annulables. */
(() => {
  const panel = document.querySelector('[data-dbs-profile-panel="memory"]');
  if (!panel) return;
  const en = (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const t = (fr, english) => (en ? english : fr);
  const element = (tag, className, text) => Object.assign(document.createElement(tag), { className, textContent: text || '' });

  const card = element('section', 'pf-card pf-learned');
  const title = element('h2', '', t('Ce que j’ai appris', 'What I have learned'));
  const list = element('ul', 'pf-learned-list');
  const status = element('p', 'pf-hint');
  status.setAttribute('role', 'status');
  card.append(title, status, list);
  panel.append(card);

  async function request(path, body) {
    const base = window.DBSAuth?.API_BASE || 'https://api.digitalblueskye.com';
    const response = await fetch(`${base}${path}`, {
      method: body ? 'POST' : 'GET',
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || 'unavailable');
    return data;
  }

  async function load() {
    const [memory, companions] = await Promise.all([request('/ai/memories'), request('/ai/companions')]);
    const entries = [
      ...memory.memories.map((item) => ({
        at: item.createdAt,
        label: t('Souvenir', 'Memory'),
        text: item.content,
        undo: () => request('/ai/memories/delete', { id: item.id })
      })),
      ...(companions.log || []).map((item) => ({
        at: item.createdAt,
        label: `${t('Consigne', 'Instruction')} · ${item.companion}`,
        text: item.line,
        undo: () => {
          const notes = String(companions.notes[item.companion] || '').split('\n').filter((line) => line.trim() !== item.line);
          return request('/ai/companions', { companion: item.companion, notes: notes.join('\n') });
        }
      }))
    ].sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 50);

    status.textContent = entries.length ? t('Les 50 ajouts les plus récents.', 'The 50 most recent additions.') : t('Rien pour l’instant.', 'Nothing yet.');
    list.replaceChildren(...entries.map((entry) => {
      const node = element('li', '');
      const date = new Date(entry.at).toLocaleString(en ? 'en-GB' : 'fr-FR', { dateStyle: 'medium', timeStyle: 'short' });
      const button = element('button', 'pf-btn', t('Annuler', 'Undo'));
      button.type = 'button';
      button.addEventListener('click', async () => {
        if (!await window.DBSDialog.confirm({ title: t('Retirer cet ajout ?', 'Remove this addition?'), message: entry.text.slice(0, 160), confirmLabel: t('Retirer', 'Remove'), danger: true })) return;
        button.disabled = true;
        try {
          await entry.undo();
          await load();
        } catch (_) {
          button.disabled = false;
          status.textContent = t('Impossible pour le moment.', 'Not possible right now.');
        }
      });
      node.append(element('span', 'pf-hint', `${entry.label} · ${date}`), element('p', '', entry.text.slice(0, 300)), button);
      return node;
    }));
  }

  // Chargé à l'ouverture de l'onglet, pour rester à jour.
  const open = () => { if (!panel.hidden) load().catch(() => { status.textContent = t('Indisponible pour le moment.', 'Unavailable for now.'); }); };
  new MutationObserver(open).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
  open();
})();
