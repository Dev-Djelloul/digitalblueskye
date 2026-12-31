/*
 * Mémoire côté page : enregistrement automatique (ou proposé) après un message,
 * rattrapage des anciennes discussions, et souvenirs de l'onglet « Mémoire » d'un projet.
 */
(function () {
  const en = () => (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const t = (fr, english) => (en() ? english : fr);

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

  function element(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  // 'auto' (défaut) enregistre et le signale, 'ask' fait valider, 'off' ne propose rien.
  function mode() {
    const chosen = localStorage.getItem('dbs_memory_mode');
    if (chosen === 'auto' || chosen === 'ask' || chosen === 'off') return chosen;
    return localStorage.getItem('dbs_memory_proposals') === 'off' ? 'off' : 'auto';
  }
  const setMode = (value) => localStorage.setItem('dbs_memory_mode', value);

  // Portée : un fait sur la personne vaut partout, un remplacement garde la sienne.
  const scopeOf = (proposal, projectId) => (proposal.replaces
    ? proposal.replaces.projectId
    : !proposal.general && projectId) || null;

  const saveProposal = (proposal, content, projectId) => request('/ai/memories', {
    id: proposal.replaces?.id, content, projectId: scopeOf(proposal, projectId)
  });

  // Ne touche pas à une bio écrite à la main : le serveur le refuse aussi.
  async function refreshBio() {
    const current = await request('/ai/memories/bio');
    if (!current.auto) return false;
    const { bio } = await request('/ai/memories/propose', { bio: true });
    if (bio) await request('/ai/memories/bio', { bio, auto: true });
    return Boolean(bio);
  }

  function savedCard(proposal, id, projectId) {
    let content = proposal.content;
    const box = element('div', 'ai-memory-proposal');
    const label = element('p', 'ai-memory-proposal-text');
    const show = () => { label.textContent = `${t('Mémorisé :', 'Saved to memory:')} ${content}`; };
    show();
    const actions = element('div', 'ai-memory-proposal-actions');
    const status = element('p', 'ai-memory-proposal-note');
    status.setAttribute('role', 'status');
    const failed = () => { status.textContent = t('Impossible pour le moment.', 'Not possible for now.'); };
    actions.append(
      control(t('Annuler', 'Undo'), '', async () => {
        try {
          if (proposal.replaces) await request('/ai/memories', { id, content: proposal.replaces.content, projectId: scopeOf(proposal, projectId) });
          else await request('/ai/memories/delete', { id });
          actions.remove();
          label.textContent = t('Annulé : rien n’a été gardé.', 'Undone: nothing was kept.');
        } catch (_) { failed(); }
      }),
      control(t('Modifier', 'Edit'), '', async () => {
        const edited = await window.DBSDialog?.prompt({ title: t('Modifier le souvenir', 'Edit the memory'), label: t('Une phrase', 'One sentence'), value: content, maxLength: 5000 });
        if (!edited) return;
        try {
          await request('/ai/memories', { id, content: edited, projectId: scopeOf(proposal, projectId) });
          content = edited;
          show();
        } catch (_) { failed(); }
      })
    );
    box.append(label, actions, status);
    return box;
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
        await saveProposal(proposal, content, projectId);
        actions.remove();
        status.textContent = t('Retenu. Modifiable dans Profil › Mémoire.', 'Saved. Editable in Profile › Memory.');
      } catch (error) {
        actions.querySelectorAll('button').forEach((node) => { node.disabled = false; });
        status.textContent = error.message === 'secret_refused'
          ? t('La mémoire ne garde jamais de secret.', 'Memory never stores secrets.')
          : t('Enregistrement impossible pour le moment.', 'Could not save for now.');
      }
    });
    button(t('Modifier', 'Edit'), '', async () => {
      const edited = await window.DBSDialog?.prompt({ title: t('Modifier le souvenir', 'Edit the memory'), label: t('Une phrase', 'One sentence'), value: content, maxLength: 5000 });
      if (edited) { content = edited; show(); }
    });
    button(t('Ignorer', 'Dismiss'), '', () => box.remove());
    box.append(actions, status);
    return box;
  }

  // Oublier et changer les consignes demandent toujours un clic, quel que soit le réglage.
  function forgetCard(memory) {
    const box = element('div', 'ai-memory-proposal');
    box.append(element('p', 'ai-memory-proposal-text', `${t('Oublier :', 'Forget:')} ${memory.content}`));
    const actions = element('div', 'ai-memory-proposal-actions');
    const status = element('p', 'ai-memory-proposal-note');
    status.setAttribute('role', 'status');
    actions.append(
      control(t('Oublier', 'Forget'), 'is-primary', async () => {
        try {
          await request('/ai/memories/delete', { id: memory.id });
          actions.remove();
          status.textContent = t('Oublié.', 'Forgotten.');
        } catch (error) { status.textContent = explain(error); }
      }),
      control(t('Garder', 'Keep'), '', () => box.remove())
    );
    box.append(actions, status);
    return box;
  }

  function instructionCard(suggestion, companion) {
    const name = companion.charAt(0).toUpperCase() + companion.slice(1);
    let content = suggestion;
    const box = element('div', 'ai-memory-proposal');
    const label = element('p', 'ai-memory-proposal-text');
    const show = () => { label.textContent = `${t(`Consigne pour ${name} :`, `Instruction for ${name}:`)} ${content}`; };
    show();
    const actions = element('div', 'ai-memory-proposal-actions');
    const status = element('p', 'ai-memory-proposal-note');
    status.setAttribute('role', 'status');
    actions.append(
      control(t('Ajouter', 'Add'), 'is-primary', async () => {
        try {
          const current = (await request('/ai/companions')).notes?.[companion] || '';
          const gap = /(^|\n)- [^\n]*$/.test(current) ? '\n' : '\n\n';
          const notes = current ? `${current}${gap}- ${content}` : `- ${content}`;
          if (notes.length > 4000) { status.textContent = t('Consignes pleines : allège-les dans Profil › Compagnon.', 'Instructions are full: trim them in Profile › Companion.'); return; }
          await request('/ai/companions', { companion, notes });
          actions.remove();
          status.textContent = t('Ajoutée. Modifiable dans Profil › Compagnon.', 'Added. Editable in Profile › Companion.');
        } catch (error) { status.textContent = explain(error); }
      }),
      control(t('Modifier', 'Edit'), '', async () => {
        const edited = await window.DBSDialog?.prompt({ title: t('Modifier la consigne', 'Edit the instruction'), label: t('Consigne', 'Instruction'), value: content, maxLength: 500 });
        if (edited) { content = edited; show(); }
      }),
      control(t('Refuser', 'Refuse'), '', () => box.remove())
    );
    box.append(label, actions, status);
    return box;
  }

  async function offer(message, projectId, bubble) {
    const chosen = mode();
    if (chosen === 'off') return;
    if (!bubble || !window.DBSAuth?.isAuthenticated?.()) return;
    try {
      const companion = window.DBSAuth?.getAssistantPreferences?.()?.companion || 'skye';
      const { proposals = [], forget = [], instruction = '' } = await request('/ai/memories/propose', { message, projectId: projectId || null, companion });
      if (!proposals.length && !forget.length && !instruction) return;
      const cards = [];
      for (const proposal of proposals) {
        if (chosen === 'ask') { cards.push(card(proposal, projectId)); continue; }
        const { id } = await saveProposal(proposal, proposal.content, projectId);
        cards.push(savedCard(proposal, id, projectId));
      }
      if (chosen === 'auto' && proposals.some((proposal) => !scopeOf(proposal, projectId))) refreshBio().catch(() => {});
      cards.push(...forget.map(forgetCard));
      if (instruction) cards.push(instructionCard(instruction, companion));
      if (!bubble.isConnected) return;
      const group = element('div', 'ai-memory-proposals');
      group.append(...cards);
      bubble.after(group);
      group.scrollIntoView({ block: 'nearest' });
    } catch (_) {
      // Facultatif : une panne ici ne doit rien changer à la conversation.
    }
  }

  function control(text, className, run) {
    const node = element('button', `ai-memory-proposal-btn ${className}`, text);
    node.type = run ? 'button' : 'submit';
    if (run) node.addEventListener('click', run);
    return node;
  }

  const explain = (error) => ({
    secret_refused: t('La mémoire ne garde jamais de secret.', 'Memory never stores secrets.'),
    memory_full: t('La mémoire est pleine : efface un souvenir.', 'Memory is full: delete a memory.')
  }[error.message] || t('La mémoire est indisponible pour le moment.', 'Memory is unavailable for now.'));

  // Souvenirs d'un projet ; ceux de tous les projets sont rappelés et gérés depuis le profil.
  function renderProject(container, projectId) {
    const section = element('section', 'ai-project-memories');
    section.append(element('h3', 'ai-project-memories-title', t('Souvenirs', 'Memories')));
    container.append(section);
    if (!window.DBSAuth?.isAuthenticated?.()) {
      section.append(element('p', 'ai-memory-proposal-note', t('Connecte-toi pour retrouver tes souvenirs.', 'Sign in to see your memories.')));
      return;
    }
    const hint = element('p', 'ai-memory-proposal-note', t('Un fait ou un texte par souvenir. Jamais de mot de passe ni de clé.', 'One fact or text per memory. Never a password or a key.'));
    const form = element('form', 'ai-project-memories-form');
    const field = element('textarea', 'ai-project-memories-input');
    field.rows = 2;
    field.maxLength = 5000;
    field.required = true;
    field.setAttribute('aria-label', t('Une chose à retenir pour ce projet', 'Something to remember for this project'));
    field.placeholder = t('Une chose à retenir pour ce projet', 'Something to remember for this project');
    form.append(field, control(t('Ajouter', 'Add'), 'is-primary'));
    const status = element('p', 'ai-memory-proposal-note');
    status.setAttribute('role', 'status');
    const list = element('div', 'ai-project-memories-list');
    const global = element('div', 'ai-project-memories-list');
    section.append(hint, form, status, list, global);

    const save = async (path, body) => {
      status.textContent = '';
      try {
        await request(path, body);
        await load();
        return true;
      } catch (error) {
        status.textContent = explain(error);
        return false;
      }
    };

    function row(memory, editable) {
      const box = element('div', 'ai-memory-proposal');
      box.append(element('p', 'ai-memory-proposal-text', memory.content));
      if (!editable) return box;
      const actions = element('div', 'ai-memory-proposal-actions');
      actions.append(
        control(t('Modifier', 'Edit'), '', async () => {
          const content = await window.DBSDialog?.prompt({ title: t('Modifier le souvenir', 'Edit the memory'), label: t('Une phrase', 'One sentence'), value: memory.content, maxLength: 5000 });
          if (content) save('/ai/memories', { id: memory.id, content, projectId });
        }),
        control(t('Effacer', 'Delete'), '', async () => {
          const confirmed = await window.DBSDialog?.confirm({ title: t('Effacer ce souvenir ?', 'Delete this memory?'), message: memory.content, note: t('La suppression est définitive.', 'This cannot be undone.'), confirmLabel: t('Effacer', 'Delete'), danger: true });
          if (confirmed) save('/ai/memories/delete', { id: memory.id });
        })
      );
      box.append(actions);
      return box;
    }

    async function load() {
      try {
        const { memories = [] } = await request('/ai/memories');
        const own = memories.filter((memory) => memory.projectId === projectId);
        const everywhere = memories.filter((memory) => !memory.projectId);
        list.replaceChildren(...(own.length
          ? own.map((memory) => row(memory, true))
          : [element('p', 'ai-memory-proposal-note', t('Aucun souvenir propre à ce projet.', 'No memory specific to this project.'))]));
        const link = element('a', 'ai-project-memories-link', t('Gérer dans Profil › Mémoire', 'Manage in Profile › Memory'));
        link.href = 'profile.html#memory';
        global.replaceChildren(
          element('h4', 'ai-project-memories-title', `${t('Valables pour tous les projets', 'Apply to all projects')} (${everywhere.length})`),
          ...everywhere.map((memory) => row(memory, false)),
          link
        );
      } catch (error) {
        status.textContent = explain(error);
      }
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (await save('/ai/memories', { content: field.value, projectId })) field.value = '';
    });
    load();
  }

  // Messages de l'utilisateur, regroupés par projet, en lots d'au plus 6000 caractères.
  function batches(sessions) {
    const byProject = new Map();
    [...sessions].sort((a, b) => (a.updatedAt || 0) - (b.updatedAt || 0)).forEach((session) => {
      const projectId = session.projectId || '';
      const lines = (session.history || [])
        .filter((entry) => entry.role === 'user')
        .map((entry) => String(entry.content || '').replace(/\s+/g, ' ').trim().slice(0, 1500))
        .filter((line) => line.length >= 20);
      if (!lines.length) return;
      const list = byProject.get(projectId) || [{ projectId, message: '' }];
      lines.forEach((line) => {
        let last = list[list.length - 1];
        if (last.message && last.message.length + line.length + 1 > 6000) list.push(last = { projectId, message: '' });
        last.message += `${last.message ? '\n' : ''}${line}`;
      });
      byProject.set(projectId, list);
    });
    return [...byProject.values()].flat();
  }

  async function learn(list, progress) {
    let saved = 0;
    for (const [index, batch] of list.entries()) {
      progress?.(index + 1, list.length);
      const { proposals = [] } = await request('/ai/memories/propose', { message: batch.message, projectId: batch.projectId || null, batch: true });
      for (const proposal of proposals) {
        await saveProposal(proposal, proposal.content, batch.projectId);
        saved += 1;
      }
    }
    if (saved) await refreshBio().catch(() => {});
    return saved;
  }

  window.DBSMemory = { offer, renderProject, mode, setMode, batches, learn };
})();
