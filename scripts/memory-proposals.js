/*
 * « Retenir : … » sous une réponse. Rien n'est enregistré sans un clic.
 */
(function () {
  const en = () => (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const t = (fr, english) => (en() ? english : fr);

  async function post(path, body) {
    const base = window.DBSAuth?.API_BASE || 'https://api.digitalblueskye.com';
    const response = await fetch(`${base}${path}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || 'unavailable');
    return data;
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function card(proposal, projectId) {
    let content = proposal.content;
    const box = element('div', 'ai-memory-proposal');
    const label = element('p', 'ai-memory-proposal-text');
    const show = () => { label.textContent = `${t('Retenir :', 'Remember:')} ${content}`; };
    show();
    box.append(label);
    if (proposal.replaces) {
      box.append(element('p', 'ai-memory-proposal-note', `${t('Remplace :', 'Replaces:')} ${proposal.replaces.content}`));
    }
    const actions = element('div', 'ai-memory-proposal-actions');
    const status = element('p', 'ai-memory-proposal-note');
    status.setAttribute('role', 'status');

    const button = (text, className, run) => {
      const node = element('button', `ai-memory-proposal-btn ${className}`, text);
      node.type = 'button';
      node.addEventListener('click', run);
      actions.append(node);
    };
    button(t('Retenir', 'Remember'), 'is-primary', async () => {
      actions.querySelectorAll('button').forEach((node) => { node.disabled = true; });
      try {
        await post('/ai/memories', { id: proposal.replaces?.id, content, projectId: projectId || null });
        actions.remove();
        status.textContent = t('Retenu. Modifiable dans Profil › Mémoire.', 'Saved. You can edit it in Profile › Memory.');
      } catch (error) {
        actions.querySelectorAll('button').forEach((node) => { node.disabled = false; });
        status.textContent = error.message === 'secret_refused'
          ? t('La mémoire ne garde jamais de secret.', 'Memory never stores secrets.')
          : t('Enregistrement impossible pour le moment.', 'Could not save for now.');
      }
    });
    button(t('Modifier', 'Edit'), '', async () => {
      const edited = await window.DBSDialog?.prompt({ title: t('Modifier le souvenir', 'Edit the memory'), label: t('Une phrase', 'One sentence'), value: content, maxLength: 300 });
      if (edited) { content = edited; show(); }
    });
    button(t('Ignorer', 'Dismiss'), '', () => box.remove());
    box.append(actions, status);
    return box;
  }

  async function offer(message, projectId, bubble) {
    if (localStorage.getItem('dbs_memory_proposals') === 'off') return;
    if (!bubble || !window.DBSAuth?.isAuthenticated?.()) return;
    try {
      const { proposals = [] } = await post('/ai/memories/propose', { message, projectId: projectId || null });
      if (!proposals.length || !bubble.isConnected) return;
      const group = element('div', 'ai-memory-proposals');
      group.append(...proposals.map((proposal) => card(proposal, projectId)));
      bubble.after(group);
      group.scrollIntoView({ block: 'nearest' });
    } catch (_) {
      // Facultatif : une panne ici ne doit rien changer à la conversation.
    }
  }

  window.DBSMemory = { offer };
})();
