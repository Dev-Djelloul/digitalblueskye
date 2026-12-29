/* Mode Agent (chat.html) : interrupteur, étapes en direct et arrêt. Réservé à l'administrateur. */
(function start() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
    return;
  }
  const form = document.getElementById('ai-assistant-form');
  const messages = document.getElementById('ai-assistant-messages');
  const missions = window.DBSMissions;
  if (!form || !messages || !missions) return;

  const demo = /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)
    && new URLSearchParams(window.location.search).has('demo');
  // Jeton posé par la connexion à /admin dans le même onglet. Il ne sert qu'à faire
  // reconnaître le compte une fois ; le serveur reste seul juge.
  const adminToken = () => sessionStorage.getItem('dbs_admin_token') || '';

  const en = document.documentElement.lang.startsWith('en');
  const t = (fr, english) => (en ? english : fr);
  const endpoint = (String(window.DBS_AI_ENDPOINT || '').trim() || 'https://api.digitalblueskye.com/ai/chat').replace(/chat$/, 'agent');
  if (!demo && !adminToken() && !start.owner) {
    // Compte déjà reconnu : pas besoin de repasser par /admin.
    const check = async () => {
      const data = await fetch(endpoint.replace(/ai\/agent$/, 'auth/me'), { credentials: 'include' })
        .then((response) => response.json()).catch(() => null);
      if (data?.user?.agent && !window.DBSAgent) { start.owner = true; start(); }
    };
    document.addEventListener('dbs-auth-changed', check);
    check();
    return;
  }
  // Dans l'onglet de /admin, le serveur retient le compte pour les visites suivantes.
  if (!demo && adminToken()) {
    const enroll = () => fetch(endpoint, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken()}` },
      body: JSON.stringify({ enroll: true })
    }).catch(() => {});
    document.addEventListener('dbs-auth-changed', enroll);
    enroll();
  }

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

  const post = (payload, signal) => fetch(endpoint, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken()}` },
    signal,
    body: JSON.stringify(payload)
  });
  const send = async (payload) => (await post(payload)).json();

  // Renvoie { answer, sources, run } ou { error, run } ; la carte des étapes reste dans la discussion.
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
    const record = { objective, answer: clarification?.answer || '', status: 'unavailable', at: startedAt, seconds: 0, costUsd: 0, steps: [] };
    let result = null;
    let step = 0;

    const onEvent = (event) => {
      if (event.type === 'result') { result = event; return; }
      step = event.step || step;
      if (event.type === 'step_start') {
        record.steps.push({ tool: event.tool, query: event.query || '', found: [], ok: true, detail: '', running: true });
      } else {
        record.costUsd = event.costUsd || record.costUsd;
        const current = record.steps.at(-1);
        if (event.kind === 'tool' && current?.running) {
          Object.assign(current, { running: false, ok: event.ok !== false, detail: event.detail || '', found: event.found || [], page: event.page, preview: event.preview });
        }
      }
      list.replaceChildren(...missions.stepList(record.steps).children);
      budget.textContent = `${t('Étape', 'Step')} ${step} ${t('sur', 'of')} 6 · ${missions.calls(record.steps.length)} ${t('sur', 'of')} 8 · ${missions.money(record.costUsd)} ${t('sur', 'of')} 0,03 $`;
      card.scrollIntoView({ block: 'end' });
    };

    let error = '';
    let started = false;
    try {
      const response = await post({ objective, projectId: project.id, projectMemory: project.memory || '', searchWeb: webAllowed(), clarification, stream: true }, controller.signal);
      if (!response.ok || !(response.headers.get('Content-Type') || '').includes('text/event-stream')) {
        error = errors[response.status] || failures.unavailable;
      } else {
        started = true;
        await readEvents(response, onEvent);
        record.status = result?.status || 'unavailable';
        if (!result?.answer) error = failures[result?.status] || failures.unavailable;
      }
    } catch (_) {
      record.status = controller.signal.aborted ? 'stopped' : 'unavailable';
      error = failures[record.status];
    }

    record.steps.forEach((entry) => { if (entry.running) Object.assign(entry, { running: false, ok: false }); });
    record.seconds = Math.round((Date.now() - startedAt) / 1000);
    // Refusée par le serveur (connexion, droits, limite) : aucune mission à garder.
    if (!started && record.status !== 'stopped') {
      card.remove();
      return { error };
    }
    const finished = missions.card(record);
    finished.querySelector('details').open = Boolean(error);
    card.replaceWith(finished);
    if (result?.status === 'approval' && result.approval) {
      // La capture de la page inspectée accompagne la liste, hors du détail replié.
      const block = missions.approvalBlock(result.approval, () => send({ approval: result.approval.token }));
      const shot = missions.preview(record.steps.findLast((entry) => entry.preview)?.preview, t('Capture de la page', 'Screenshot of the page'));
      if (shot) block.querySelector('ol').before(shot);
      finished.append(block);
    }
    if (error) return { error, run: record };
    const truncated = result.status === 'truncated' ? `\n\n_${t('Réponse coupée par la limite de longueur.', 'Answer cut by the length limit.')}_` : '';
    // Une page web s'affiche comme un lien : [S4] devient [1], sa place parmi les sources web.
    const webSources = (result.sources || []).filter((source) => source.url)
      .map((source, index) => ({ id: source.id, index: index + 1, title: source.title, link: source.url, snippet: source.excerpt || '' }));
    const answer = webSources.reduce((text, source) => text.replaceAll(`[${source.id}]`, `[${source.index}]`), result.answer);
    return {
      answer: `${answer}${truncated}`,
      run: record,
      question: result.question ? { objective, ...result.question } : null,
      webSources: webSources.map(({ id, ...source }) => source),
      sources: (result.sources || []).filter((source) => !source.url).map((source) => ({
        id: Number(String(source.id).slice(1)), documentName: source.title, excerpt: source.excerpt || '', locators: []
      }))
    };
  }

  window.DBSAgent = { isActive: () => active, run };
})();
