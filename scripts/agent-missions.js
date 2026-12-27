/* Missions de l'agent : carte des étapes (discussion et onglet « Missions » du projet). */
(function () {
  const english = () => document.documentElement.lang.startsWith('en');
  const t = (fr, en) => (english() ? en : fr);
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  const money = (cost) => `${(Number(cost) || 0).toFixed(4).replace('.', english() ? '.' : ',')} $`;
  const calls = (count) => `${count} ${t('appel', 'call')}${count > 1 ? 's' : ''}`;

  const toolLabel = (tool) => ({
    search_documents: t('Recherche dans les documents', 'Searching documents'),
    read_project_memory: t('Lecture de la mémoire du projet', 'Reading project memory'),
    search_web: t('Recherche sur le web', 'Searching the web')
  })[tool] || tool;

  const statusLabel = (status) => ({
    done: t('Terminée', 'Completed'),
    truncated: t('Réponse coupée', 'Answer cut'),
    question: t('En pause, une question', 'Paused, one question'),
    stopped: t('Arrêtée', 'Stopped')
  })[status] || t('Non terminée', 'Not completed');

  function stepList(steps) {
    const list = element('ol');
    steps.forEach((step) => {
      const item = element('li', step.running ? 'is-running' : '', toolLabel(step.tool));
      if (step.query) item.append(element('em', '', ` « ${step.query} »`));
      if (!step.running) {
        const found = element('div', 'sky-run-found');
        step.found.forEach((label) => found.append(element('span', '', label)));
        if (!step.ok) {
          found.append(element('span', '', step.detail === 'requete_web_bloquee'
            ? t('Requête bloquée : elle n’a pas été envoyée', 'Blocked: the query was not sent')
            : t('Aucun résultat', 'No result')));
        }
        item.append(found);
      }
      list.append(item);
    });
    return list;
  }

  function summary(run) {
    const passages = run.steps.reduce((total, step) => total + step.found.length, 0);
    return [
      statusLabel(run.status),
      calls(run.steps.length),
      `${passages} ${passages > 1 ? t('passages lus', 'passages read') : t('passage lu', 'passage read')}`,
      `${run.seconds} s`,
      money(run.costUsd)
    ].join(' · ');
  }

  function card(run) {
    const node = element('article', 'ai-assistant-message ai-assistant-message-bot sky-run');
    const details = element('details');
    details.append(element('summary', '', summary(run)), stepList(run.steps));
    node.append(details);
    return node;
  }

  // missions : [{ run, sessionId }], de la plus récente à la plus ancienne.
  function renderTab(container, missions) {
    if (!missions.length) {
      container.append(element('p', 'ai-assistant-project-empty', t(
        'Aucune mission dans ce projet. Choisis « Agent » dans la zone de saisie pour en lancer une.',
        'No mission in this project yet. Pick “Agent” in the message box to run one.'
      )));
      return;
    }
    const total = missions.reduce((sum, { run }) => sum + run.costUsd, 0);
    container.append(element('p', 'ai-assistant-project-empty', `${missions.length} mission${missions.length > 1 ? 's' : ''} · ${money(total)}`));
    missions.forEach(({ run, sessionId }) => {
      const node = card(run);
      node.classList.add('sky-mission');
      node.querySelector('summary').replaceChildren(
        element('strong', '', run.objective),
        element('span', '', `${new Date(run.at).toLocaleString(english() ? 'en-US' : 'fr-FR', { dateStyle: 'medium', timeStyle: 'short' })} · ${summary(run)}`)
      );
      const details = node.querySelector('details');
      if (run.answer) details.append(element('p', 'sky-run-budget', `${t('Ta précision', 'Your answer')} : ${run.answer}`));
      const open = element('button', 'sky-run-stop', t('Ouvrir la conversation', 'Open conversation'));
      open.type = 'button';
      open.dataset.sessionId = sessionId;
      details.append(open);
      container.append(node);
    });
  }

  // Plan prêt à transmettre : titre, contexte, réponse, puis les seules sources citées, numérotées dans l'ordre.
  function exportPlan({ run, answer, ragSources = [], webSources = [], projectName }) {
    const numbers = new Map();
    const cited = [];
    const body = String(answer || '').trim().replace(/\[(S?)(\d{1,3})\](?!\()/g, (match, isDocument, id) => {
      const source = isDocument
        ? ragSources.find((item) => String(item.id) === id)
        : webSources.find((item) => String(item.index) === id);
      if (!source) return match;
      if (!numbers.has(match)) {
        cited.push(isDocument ? source.documentName : `${source.title} : ${source.link}`);
        numbers.set(match, cited.length);
      }
      return `[${numbers.get(match)}]`;
    })
      // L'agent écrit souvent ses titres en gras : ils deviennent de vrais titres dans le document.
      .replace(/^\*\*([^*\n]+)\*\*[ \t]*:?[ \t]*$/gm, '\n## $1\n').trim();
    const date = new Date(run.at).toLocaleDateString(english() ? 'en-US' : 'fr-FR', { dateStyle: 'long' });
    return [
      `# ${run.objective.replace(/\s+/g, ' ')}`,
      [projectName && `${t('Projet', 'Project')} : ${projectName}`, date, t('préparé par l’agent Digital Blue Skye', 'prepared by the Digital Blue Skye agent')].filter(Boolean).join(' · '),
      run.answer && `${t('Précision donnée', 'Clarification')} : ${run.answer}`,
      body,
      cited.length && `## Sources\n\n${cited.map((title, index) => `- [${index + 1}] ${title}`).join('\n')}`
    ].filter(Boolean).join('\n\n');
  }

  globalThis.DBSMissions = { card, stepList, renderTab, money, calls, exportPlan };
})();
