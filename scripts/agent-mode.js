/* Mode Agent (chat.html) : interrupteur, étapes en direct et arrêt. Réservé à l'administrateur. */
(function start() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
    return;
  }
  const form = document.getElementById('ai-assistant-form');
  const messages = document.getElementById('ai-assistant-messages');
  if (!form || !messages) return;

  const demo = /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)
    && new URLSearchParams(window.location.search).has('demo');
  // Jeton posé par la connexion à /admin dans le même onglet ; le serveur reste seul juge.
  const adminToken = () => sessionStorage.getItem('dbs_admin_token') || '';
  if (!demo && !adminToken()) return;

  const en = document.documentElement.lang.startsWith('en');
  const t = (fr, english) => (en ? english : fr);
  const endpoint = (String(window.DBS_AI_ENDPOINT || '').trim() || 'https://api.digitalblueskye.com/ai/chat').replace(/chat$/, 'agent');
  const plural = (count) => `${t('appel', 'call')}${count > 1 ? 's' : ''}`;
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  let active = false;
  const bar = element('div', 'sky-agent-bar');
  const modes = element('div', 'sky-agent-modes');
  const chip = element('span', 'sky-agent-chip');
  // Le globe de la discussion sert aussi à l'agent : éteint, aucune recherche web n'est possible.
  const globe = document.getElementById('ai-assistant-web-search');
  const webAllowed = () => globe?.getAttribute('aria-pressed') === 'true';
  const buttons = [t('Discussion', 'Chat'), 'Agent'].map((label, index) => {
    const button = element('button', '', label);
    button.type = 'button';
    button.addEventListener('click', () => { active = index === 1; refresh(); });
    modes.append(button);
    return button;
  });
  // Réponses proposées par l'agent ; la réponse libre passe par la zone de saisie.
  const replies = element('div', 'sky-agent-replies');
  bar.append(modes, chip, replies);
  form.append(bar);

  let shownQuestion = null;
  function showReplies(question) {
    if (question === shownQuestion) return;
    shownQuestion = question;
    if (question) active = true;
    replies.replaceChildren(...(question ? [...question.options, t('Continue sans cette information', 'Continue without this information')] : []).map((label) => {
      const button = element('button', '', label);
      button.type = 'button';
      button.addEventListener('click', () => {
        active = true;
        const input = document.getElementById('ai-assistant-input');
        input.value = label;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        form.requestSubmit();
      });
      return button;
    }));
  }

  function refresh() {
    const question = window.DBSAgentQuestion?.() || null;
    showReplies(question);
    replies.hidden = !active || !question;
    buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(active === (index === 1))));
    const project = window.DBSAssistantProject?.();
    chip.hidden = !active;
    chip.textContent = question ? t('L’agent attend ta réponse', 'The agent is waiting for your answer') : [
      project ? `${t('Projet', 'Project')} : ${project.name}` : t('Aucun projet', 'No project'),
      webAllowed() ? t('web autorisé', 'web allowed') : t('sans web', 'no web')
    ].join(' · ');
  }
  new MutationObserver(refresh).observe(messages, { childList: true });
  if (globe) new MutationObserver(refresh).observe(globe, { attributeFilter: ['aria-pressed'] });
  refresh();

  const errors = {
    401: t('Connecte-toi à ton compte pour lancer une mission.', 'Sign in to run a mission.'),
    403: t('Accès administrateur refusé : reconnecte-toi sur /admin dans cet onglet.', 'Admin access denied: sign in again on /admin in this tab.'),
    429: t('Limite de missions atteinte, réessaie plus tard.', 'Mission limit reached, try again later.')
  };
  const failures = {
    stopped: t('Mission arrêtée.', 'Mission stopped.'),
    timeout: t('Mission interrompue : délai dépassé.', 'Mission interrupted: time limit reached.'),
    step_limit: t('Mission interrompue : nombre d’étapes dépassé.', 'Mission interrupted: step limit reached.'),
    unavailable: t('L’agent est indisponible pour le moment.', 'The agent is unavailable right now.')
  };
  const toolLabels = {
    search_documents: t('Recherche dans les documents', 'Searching documents'),
    read_project_memory: t('Lecture de la mémoire du projet', 'Reading project memory'),
    search_web: t('Recherche sur le web', 'Searching the web')
  };

  async function readEvents(response, onEvent) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    for (;;) {
      const { value, done } = await reader.read();
      if (done) return;
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split('\n\n');
      buffer = parts.pop();
      parts.filter((part) => part.startsWith('data: ')).forEach((part) => onEvent(JSON.parse(part.slice(6))));
    }
  }

  // Renvoie { answer, sources } ou { error } ; la carte des étapes reste dans la discussion.
  async function run({ objective, clarification, project, controller }) {
    const card = element('article', 'ai-assistant-message ai-assistant-message-bot sky-run');
    const details = element('details');
    details.open = true;
    const summary = element('summary', '', t('L’agent travaille…', 'The agent is working…'));
    const list = element('ol');
    const budget = element('p', 'sky-run-budget');
    const stop = element('button', 'sky-run-stop', t('Arrêter la mission', 'Stop mission'));
    stop.type = 'button';
    stop.addEventListener('click', () => controller.abort());
    details.append(summary, list, budget);
    card.append(details, stop);
    messages.append(card);
    card.scrollIntoView({ block: 'end' });

    const startedAt = Date.now();
    let current = null;
    let result = null;
    let calls = 0;
    let passages = 0;
    let cost = 0;
    let step = 0;
    const money = () => `${cost.toFixed(4).replace('.', en ? '.' : ',')} $`;

    const onEvent = (event) => {
      if (event.type === 'result') { result = event; return; }
      step = event.step || step;
      if (event.type === 'step_start') {
        calls += 1;
        current = element('li', 'is-running', toolLabels[event.tool] || event.tool);
        if (event.query) current.append(element('em', '', ` « ${event.query} »`));
        list.append(current);
      } else {
        cost = event.costUsd || cost;
        if (event.kind === 'tool' && current) {
          current.classList.remove('is-running');
          const found = element('div', 'sky-run-found');
          (event.found || []).forEach((label) => found.append(element('span', '', label)));
          if (!event.ok) {
            found.append(element('span', '', event.detail === 'requete_web_bloquee'
              ? t('Requête bloquée : elle n’a pas été envoyée', 'Blocked: the query was not sent')
              : t('Aucun résultat', 'No result')));
          }
          passages += (event.found || []).length;
          current.append(found);
          current = null;
        }
      }
      budget.textContent = `${t('Étape', 'Step')} ${step} ${t('sur', 'of')} 6 · ${calls} ${plural(calls)} ${t('sur', 'of')} 8 · ${money()} ${t('sur', 'of')} 0,03 $`;
      card.scrollIntoView({ block: 'end' });
    };

    let error = '';
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken()}` },
        signal: controller.signal,
        body: JSON.stringify({ objective, projectId: project.id, projectMemory: project.memory || '', searchWeb: webAllowed(), clarification, stream: true })
      });
      if (!response.ok || !(response.headers.get('Content-Type') || '').includes('text/event-stream')) {
        error = errors[response.status] || failures.unavailable;
      } else {
        await readEvents(response, onEvent);
        if (!result?.answer) error = failures[result?.status] || failures.unavailable;
      }
    } catch (_) {
      error = controller.signal.aborted ? failures.stopped : failures.unavailable;
    }

    stop.remove();
    current?.classList.remove('is-running');
    details.open = Boolean(error);
    const seconds = Math.round((Date.now() - startedAt) / 1000);
    summary.textContent = error
      ? t('Mission non terminée', 'Mission not completed')
      : `${result.question ? t('En pause, une question · ', 'Paused, one question · ') : ''}${calls} ${plural(calls)} · ${passages} ${t('passages lus', 'passages read')} · ${seconds} s · ${money()}`;
    budget.hidden = !list.children.length;
    if (error) return { error };
    const truncated = result.status === 'truncated' ? `\n\n_${t('Réponse coupée par la limite de longueur.', 'Answer cut by the length limit.')}_` : '';
    // Une page web s'affiche comme un lien : [S4] devient [1], sa place parmi les sources web.
    const webSources = (result.sources || []).filter((source) => source.url)
      .map((source, index) => ({ id: source.id, index: index + 1, title: source.title, link: source.url, snippet: source.excerpt || '' }));
    const answer = webSources.reduce((text, source) => text.replaceAll(`[${source.id}]`, `[${source.index}]`), result.answer);
    return {
      answer: `${answer}${truncated}`,
      question: result.question ? { objective, ...result.question } : null,
      webSources: webSources.map(({ id, ...source }) => source),
      sources: (result.sources || []).filter((source) => !source.url).map((source) => ({
        id: Number(String(source.id).slice(1)), documentName: source.title, excerpt: source.excerpt || '', locators: []
      }))
    };
  }

  window.DBSAgent = { isActive: () => active, run };
})();
