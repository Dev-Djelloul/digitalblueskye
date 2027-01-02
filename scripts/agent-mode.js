/* Agent (chat.html) : étapes en direct et arrêt. L'assistant le lance lui-même (agent-intent.js). */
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
  // Jeton posé par la connexion à /admin dans le même onglet : il ouvre les actions sur les sites.
  // En local, le Studio range son jeton à part de celui du site en ligne.
  const adminToken = () => sessionStorage.getItem(window.DBS_LOCAL_API ? 'dbs_admin_token_local' : 'dbs_admin_token') || '';

  const en = document.documentElement.lang.startsWith('en');
  const t = (fr, english) => (en ? english : fr);
  const endpoint = (String(window.DBS_AI_ENDPOINT || '').trim() || 'https://api.digitalblueskye.com/ai/chat').replace(/chat$/, 'agent');
  // Le serveur retient le compte pour les visites suivantes.
  if (!demo && adminToken()) {
    const enroll = () => fetch(endpoint, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken()}` },
      body: JSON.stringify({ enroll: true })
    }).then(() => document.dispatchEvent(new Event('dbs-agent-enrolled'))).catch(() => {});
    document.addEventListener('dbs-auth-changed', enroll);
    enroll();
  }

  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  const bar = element('div', 'sky-agent-bar');
  const chip = element('span', 'sky-agent-chip');
  // Le globe de la discussion sert aussi à l'agent : éteint, aucune recherche web n'est possible.
  const globe = document.getElementById('ai-assistant-web-search');
  const webAllowed = () => globe?.getAttribute('aria-pressed') === 'true';
  // Réponses proposées par l'agent ; la réponse libre passe par la zone de saisie.
  const replies = element('div', 'sky-agent-replies');
  bar.append(chip, replies);
  form.append(bar);

  let shownQuestion = null;
  function showReplies(question) {
    if (question === shownQuestion) return;
    shownQuestion = question;
    replies.replaceChildren(...(question ? [...question.options, t('Continue sans cette information', 'Continue without this information')] : []).map((label) => {
      const button = element('button', '', label);
      button.type = 'button';
      button.addEventListener('click', () => {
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
    bar.hidden = !question;
    chip.textContent = question ? t('J’attends ta réponse', 'I am waiting for your answer') : '';
  }
  new MutationObserver(refresh).observe(messages, { childList: true });
  refresh();

  const errors = {
    401: t('Connecte-toi à ton compte pour lancer une mission.', 'Sign in to run a mission.'),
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

  // true ou false selon le sens de la demande ; null si le tri n'a pas répondu.
  async function classify(objective, { projectId = '', hasFile = false, previous, signal } = {}) {
    try {
      const timeout = AbortSignal.timeout(5000);
      const response = await post({ route: true, objective, projectId, hasFile, previous }, signal ? AbortSignal.any([signal, timeout]) : timeout);
      const data = await response.json();
      return data?.ok && typeof data.mission === 'boolean' ? data.mission : null;
    } catch (_) {
      return null;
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
  async function run({ objective, clarification, project, attachedText, images, history, previous, conversationSummary, controller }) {
    const card = element('article', 'ai-assistant-message ai-assistant-message-bot sky-run');
    const details = element('details');
    details.open = true;
    const summary = element('summary', '', t('Je travaille dessus…', 'Working on it…'));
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
    let written = '';
    const live = element('div', 'sky-run-live');
    card.append(live);

    const onEvent = (event) => {
      if (event.type === 'result') { result = event; return; }
      // La réponse s'écrit sous les étapes ; un nouvel appel d'outil efface ce début.
      if (event.type === 'delta') {
        written += event.text;
        if (window.DBSRenderMarkdown) live.innerHTML = window.DBSRenderMarkdown(written);
        else live.textContent = written;
        live.scrollIntoView({ block: 'end' });
        return;
      }
      if (event.type === 'step_start') { written = ''; live.textContent = ''; }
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
      budget.textContent = `${t('Étape', 'Step')} ${step} ${t('sur', 'of')} 8 · ${missions.calls(record.steps.length)} ${t('sur', 'of')} 12 · ${missions.money(record.costUsd)} ${t('sur', 'of')} 0,25 $`;
      card.scrollIntoView({ block: 'end' });
    };

    let error = '';
    let started = false;
    try {
      const response = await post({ objective, projectId: project?.id || '', projectMemory: project?.memory || '', attachedText, images, history, previous, searchWeb: webAllowed(), clarification, stream: true,
        documents: project ? { enabled: project.ragEnabled !== false, maxPassages: Number(project.ragMaxPassages) || 5, globalLibrary: project.ragUseGlobalLibrary === true } : undefined,
        conversationSummary: conversationSummary || undefined, language: en ? 'en' : 'fr', preferences: window.DBSAuth?.getAssistantPreferences?.() || undefined }, controller.signal);
      if (!response.ok || !(response.headers.get('Content-Type') || '').includes('text/event-stream')) {
        // Une limite du jour vient avec sa propre explication.
        const refused = response.status === 429 ? await response.json().catch(() => null) : null;
        error = (refused?.reason && refused.message) || errors[response.status] || failures.unavailable;
      } else {
        started = true;
        await readEvents(response, onEvent);
        record.status = result?.status || 'unavailable';
        if (result?.produced) record.produced = result.produced;
        if (result?.mails) record.mails = result.mails;
        if (result?.model) record.model = result.model;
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
    // [S1, S4] devient [S1][S4] ; seules les pages citées dans la réponse sont des sources.
    const cited = String(result.answer || '').replace(/\[(S\d+(?:\s*,\s*S\d+)+)\]/g, (_, list) => list.split(',').map((id) => `[${id.trim()}]`).join(''));
    const webSources = (result.sources || []).filter((source) => source.url && cited.includes(`[${source.id}]`))
      .map((source, index) => ({ id: source.id, index: index + 1, title: source.title, link: source.url, snippet: source.excerpt || '', image: source.image || record.steps.find((entry) => entry.page?.url === source.url)?.preview || '' }));
    const answer = webSources.reduce((text, source) => text.replaceAll(`[${source.id}]`, `[${source.index}]`), cited);
    return {
      answer: `${answer}${truncated}`,
      run: record,
      question: result.question ? { objective, ...result.question } : null,
      webSources: webSources.map(({ id, ...source }) => source),
      sources: (result.sources || []).filter((source) => !source.url).map((source) => ({
        id: Number(String(source.id).slice(1)), documentName: source.title, excerpt: source.excerpt || '', locators: [], images: source.images || []
      }))
    };
  }

  window.DBSAgent = { run, classify };
})();
