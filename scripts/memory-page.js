/*
 * Onglet « Mémoire » du profil : les souvenirs que l'assistant reçoit.
 * Le serveur est la seule source de vérité ; aucun souvenir n'est gardé dans le navigateur.
 */
(function () {
  const panel = document.querySelector('[data-dbs-profile-panel="memory"]');
  if (!panel) return;

  const en = (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const t = (fr, english) => (en ? english : fr);
  const form = panel.querySelector('[data-memory-form]');
  const field = form.querySelector('textarea');
  const scope = form.querySelector('select');
  const submit = form.querySelector('[type="submit"]');
  const cancel = form.querySelector('[data-memory-cancel]');
  const status = panel.querySelector('[data-memory-status]');
  const list = panel.querySelector('[data-memory-list]');
  const count = panel.querySelector('[data-memory-count]');

  let memories = [];
  let projects = [];
  let editing = '';
  let loading = false;

  const ERRORS = {
    AUTH_REQUIRED: t('Reconnectez-vous pour gérer votre mémoire.', 'Sign in again to manage your memory.'),
    secret_refused: t('Ceci ressemble à un mot de passe ou à une clé : la mémoire ne garde jamais de secret.', 'This looks like a password or a key: memory never stores secrets.'),
    memory_full: t('La mémoire est pleine : effacez un souvenir.', 'Memory is full: delete a memory.'),
    content_required: t('Écrivez une phrase à retenir.', 'Write a sentence to remember.')
  };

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

  function say(message, isError) {
    status.textContent = message || '';
    status.hidden = !message;
    status.classList.toggle('is-error', Boolean(isError));
  }

  const explain = (error) => ERRORS[error.message]
    || t('La mémoire est indisponible pour le moment.', 'Memory is unavailable for now.');

  function scopeName(projectId) {
    if (!projectId) return t('Tous les projets', 'All projects');
    return projects.find((project) => project.id === projectId)?.name || t('Projet supprimé', 'Deleted project');
  }

  function fillScopes(selected) {
    const ids = [...projects.map((project) => project.id)];
    if (selected && !ids.includes(selected)) ids.push(selected);
    scope.replaceChildren(...['', ...ids].map((id) => new Option(scopeName(id || null), id)));
    scope.value = selected || '';
  }

  function startEditing(memory) {
    editing = memory?.id || '';
    field.value = memory?.content || '';
    fillScopes(memory?.projectId);
    submit.textContent = editing ? t('Enregistrer', 'Save') : t('Ajouter', 'Add');
    cancel.hidden = !editing;
    say('');
    if (memory) field.focus();
  }

  function action(label, className, run) {
    const node = document.createElement('button');
    node.type = 'button';
    node.className = `pf-btn ${className}`;
    node.textContent = label;
    node.addEventListener('click', run);
    return node;
  }

  function render() {
    count.textContent = String(memories.length);
    if (!memories.length) {
      const empty = document.createElement('p');
      empty.className = 'pf-hint';
      empty.textContent = t('Rien n’est retenu pour le moment.', 'Nothing is remembered yet.');
      list.replaceChildren(empty);
      return;
    }
    list.replaceChildren(...memories.map((memory) => {
      const row = document.createElement('div');
      row.className = 'pf-row pf-row-wrap pf-memory';
      const text = document.createElement('div');
      const content = document.createElement('strong');
      content.textContent = memory.content;
      const details = document.createElement('p');
      details.className = 'pf-hint';
      const date = new Date(memory.updatedAt).toLocaleDateString(en ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
      details.textContent = `${scopeName(memory.projectId)} · ${date}`;
      text.append(content, details);
      row.append(
        text,
        action(t('Modifier', 'Edit'), '', () => startEditing(memory)),
        action(t('Effacer', 'Delete'), 'pf-btn-danger', () => remove(memory))
      );
      return row;
    }));
  }

  async function load() {
    if (loading) return;
    loading = true;
    try {
      const [remembered, synced] = await Promise.all([
        request('/ai/memories'),
        request('/ai/projects').catch(() => ({ projects: [] }))
      ]);
      memories = remembered.memories || [];
      projects = synced.projects || [];
      fillScopes(scope.value);
      render();
    } catch (error) {
      say(explain(error), true);
    } finally {
      loading = false;
    }
  }

  async function remove(memory) {
    const confirmed = await window.DBSDialog.confirm({
      title: t('Effacer ce souvenir ?', 'Delete this memory?'),
      message: memory.content,
      note: t('La suppression est définitive.', 'This cannot be undone.'),
      confirmLabel: t('Effacer', 'Delete'),
      danger: true
    });
    if (!confirmed) return;
    try {
      await request('/ai/memories/delete', { id: memory.id });
      if (editing === memory.id) startEditing();
      await load();
      say(t('Souvenir effacé.', 'Memory deleted.'));
    } catch (error) {
      say(explain(error), true);
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    submit.disabled = true;
    try {
      await request('/ai/memories', { id: editing || undefined, content: field.value, projectId: scope.value || null });
      startEditing();
      await load();
      say(t('Souvenir enregistré.', 'Memory saved.'));
    } catch (error) {
      say(explain(error), true);
    } finally {
      submit.disabled = false;
    }
  });
  cancel.addEventListener('click', () => startEditing());

  // Seul réglage gardé dans le navigateur (lu par scripts/memory-proposals.js).
  const proposals = panel.querySelector('[data-memory-proposals]');
  proposals.checked = localStorage.getItem('dbs_memory_proposals') !== 'off';
  proposals.addEventListener('change', () => localStorage.setItem('dbs_memory_proposals', proposals.checked ? 'on' : 'off'));

  fillScopes();
  // L'onglet devient visible au clic, par l'adresse (#memory) ou après la connexion.
  const loadWhenShown = () => { if (panel.offsetParent !== null) load(); };
  new MutationObserver(loadWhenShown).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
  const shell = document.querySelector('[data-dbs-profile-shell]');
  if (shell) new MutationObserver(loadWhenShown).observe(shell, { attributes: true, attributeFilter: ['hidden'] });
  loadWhenShown();
})();
