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
    AUTH_REQUIRED: t('Reconnecte-toi pour gérer ta mémoire.', 'Sign in again to manage your memory.'),
    secret_refused: t('Ceci ressemble à un mot de passe ou à une clé : la mémoire ne garde jamais de secret.', 'This looks like a password or a key: memory never stores secrets.'),
    memory_full: t('La mémoire est pleine : efface un souvenir.', 'Memory is full: delete a memory.'),
    content_required: t('Écris une phrase à retenir.', 'Write a sentence to remember.')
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
  const mode = panel.querySelector('[data-memory-mode]');
  mode.value = window.DBSMemory.mode();
  mode.addEventListener('change', () => window.DBSMemory.setMode(mode.value));

  const bioForm = panel.querySelector('[data-bio-form]');
  const bio = bioForm.querySelector('textarea');
  const bioStatus = bioForm.querySelector('[data-bio-status]');
  const tell = (node, message) => { node.textContent = message; node.hidden = !message; };

  // Une saisie non enregistrée n'est jamais remplacée par la version du serveur.
  let dirty = false;
  bio.addEventListener('input', () => { dirty = true; });

  async function loadBio() {
    try {
      const current = await request('/ai/memories/bio');
      if (!dirty) bio.value = current.bio || '';
      tell(bioStatus, '');
    } catch (error) {
      tell(bioStatus, explain(error));
    }
  }

  bioForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      await request('/ai/memories/bio', { bio: bio.value });
      dirty = false;
      tell(bioStatus, t('Bio enregistrée. Elle ne sera plus réécrite automatiquement.', 'Bio saved. It will no longer be rewritten automatically.'));
    } catch (error) {
      tell(bioStatus, explain(error));
    }
  });
  bioForm.querySelector('[data-bio-draft]').addEventListener('click', async (event) => {
    const button = event.currentTarget;
    if (bio.value.trim() && !await window.DBSDialog.confirm({
      title: t('Remplacer le texte de ta bio ?', 'Replace your bio text?'),
      message: t('Le brouillon prendra sa place à l’écran. Rien n’est enregistré tant que tu ne le fais pas.', 'The draft will take its place on screen. Nothing is saved until you do.'),
      confirmLabel: t('Remplacer', 'Replace')
    })) return;
    button.disabled = true;
    tell(bioStatus, t('Rédaction…', 'Writing…'));
    try {
      const draft = await request('/ai/memories/propose', { bio: true });
      if (draft.bio) { bio.value = draft.bio; dirty = true; }
      tell(bioStatus, draft.bio
        ? t('Brouillon prêt : relis-le puis enregistre.', 'Draft ready: review it, then save.')
        : t('Pas encore de souvenir pour rédiger une bio.', 'No memory yet to write a bio from.'));
    } catch (error) {
      tell(bioStatus, explain(error));
    } finally {
      button.disabled = false;
    }
  });

  // Discussions synchronisées du compte et, à défaut, celles gardées dans ce navigateur.
  async function pastSessions() {
    const byId = new Map();
    const user = window.DBSAuth?.getCachedUser?.();
    const scope = String(user?.id || user?.email || '').trim().toLowerCase().replace(/[^a-z0-9@._-]+/g, '_');
    try {
      const local = JSON.parse(localStorage.getItem(`ai_assistant_conversations_v1::${scope}`) || 'null');
      (local?.sessions || []).forEach((session) => byId.set(session.id, session));
    } catch (_) { /* historique local illisible : on garde celui du compte */ }
    const synced = await request('/ai/conversations').catch(() => ({ sessions: [] }));
    (synced.sessions || []).forEach((session) => byId.set(session.id, session));
    return [...byId.values()];
  }

  const learnButton = panel.querySelector('[data-memory-learn]');
  const learnStatus = panel.querySelector('[data-memory-learn-status]');
  learnButton.addEventListener('click', async () => {
    learnButton.disabled = true;
    try {
      const list = window.DBSMemory.batches(await pastSessions());
      if (!list.length) return tell(learnStatus, t('Aucune ancienne discussion à lire.', 'No past conversation to read.'));
      const confirmed = await window.DBSDialog.confirm({
        title: t('Apprendre de mes anciennes discussions ?', 'Learn from my past conversations?'),
        message: t(`Seuls tes messages sont lus, en ${list.length} appel(s) au modèle. Les faits retenus sont enregistrés directement.`, `Only your messages are read, in ${list.length} model call(s). Facts are saved directly.`),
        note: t('Ces appels consomment des crédits IA.', 'These calls use AI credits.'),
        confirmLabel: t('Lancer', 'Start')
      });
      if (!confirmed) return;
      const saved = await window.DBSMemory.learn(list, (step, total) => tell(learnStatus, t(`Lecture ${step} sur ${total}…`, `Reading ${step} of ${total}…`)));
      await Promise.all([load(), loadBio()]);
      tell(learnStatus, t(`${saved} souvenir(s) enregistré(s).`, `${saved} memory(ies) saved.`));
    } catch (error) {
      tell(learnStatus, explain(error));
    } finally {
      learnButton.disabled = false;
    }
  });

  fillScopes();
  // L'onglet devient visible au clic, par l'adresse (#memory) ou après la connexion.
  const loadWhenShown = () => { if (panel.offsetParent !== null) { load(); loadBio(); } };
  new MutationObserver(loadWhenShown).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
  const shell = document.querySelector('[data-dbs-profile-shell]');
  if (shell) new MutationObserver(loadWhenShown).observe(shell, { attributes: true, attributeFilter: ['hidden'] });
  loadWhenShown();
})();
