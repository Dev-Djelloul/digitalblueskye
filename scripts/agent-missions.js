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
    read_attached_files: t('Lecture des fichiers joints', 'Reading attached files'),
    read_project_memory: t('Lecture de la mémoire du projet', 'Reading project memory'),
    read_calendar: t('Lecture de ton agenda', 'Reading your calendar'),
    read_mail: t('Lecture de tes mails', 'Reading your mail'),
    search_web: t('Recherche sur le web', 'Searching the web'),
    open_page: t('Lecture d’une page', 'Reading a page'),
    inspect_page: t('Relevé des champs et boutons', 'Listing fields and buttons'),
    propose_actions: t('Proposition d’actions', 'Proposing actions'),
    create_tasks: t('Préparation des tâches', 'Preparing tasks'),
    create_file: t('Préparation d’un fichier', 'Preparing a file')
  })[tool] || tool;

  const statusLabel = (status) => ({
    done: t('Terminée', 'Completed'),
    truncated: t('Réponse coupée', 'Answer cut'),
    question: t('En pause, une question', 'Paused, one question'),
    approval: t('Actions proposées', 'Actions proposed'),
    stopped: t('Arrêtée', 'Stopped')
  })[status] || t('Non terminée', 'Not completed');

  // Page visitée : son lien, et sa capture tant que la mission reste à l'écran.
  function visitedPage({ page, preview }) {
    const link = element('a', 'sky-run-page');
    link.href = page.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    if (/^data:image\/(jpeg|svg\+xml)[;,]/.test(preview || '')) {
      const image = element('img', 'sky-run-shot');
      image.src = preview;
      image.alt = `${t('Capture de la page', 'Screenshot of the page')} ${page.title}`;
      link.append(image);
    }
    link.append(element('span', 'sky-run-url', page.url));
    return link;
  }

  function preview(source, label) {
    if (!/^data:image\/(jpeg|svg\+xml)[;,]/.test(source || '')) return null;
    const image = element('img', 'sky-run-shot');
    image.src = source;
    image.alt = label;
    return image;
  }

  // Liste proposée par l'agent : rien ne part avant « Accepter et exécuter ». `execute` envoie l'accord.
  function approvalBlock(approval, execute) {
    const node = element('section', 'sky-approval');
    node.append(element('strong', '', t('Actions en attente de ton accord', 'Actions waiting for your approval')));
    node.append(element('span', 'sky-run-url', approval.url));
    const list = element('ol');
    approval.actions.forEach((action) => list.append(element('li', '', action.type === 'fill'
      ? t(`Saisir « ${action.value} » dans « ${action.label} »`, `Type “${action.value}” into “${action.label}”`)
      : t(`Cliquer sur « ${action.label} »`, `Click “${action.label}”`))));
    const state = element('p', 'sky-run-budget', t('Rien n’a encore été saisi ni cliqué.', 'Nothing has been typed or clicked yet.'));
    state.setAttribute('role', 'status');
    const accept = element('button', 'sky-run-stop', t('Accepter et exécuter', 'Approve and run'));
    const refuse = element('button', 'sky-run-stop', t('Refuser', 'Reject'));
    const buttons = element('div', 'sky-approval-buttons');
    accept.type = 'button';
    refuse.type = 'button';
    buttons.append(accept, refuse);
    node.append(list, buttons, state);
    refuse.addEventListener('click', () => {
      buttons.remove();
      state.textContent = t('Refusé : rien n’a été exécuté.', 'Rejected: nothing was run.');
    });
    accept.addEventListener('click', async () => {
      buttons.remove();
      state.textContent = t('Exécution en cours…', 'Running…');
      const result = await execute().catch(() => ({ status: 'unknown' }));
      const done = Number(result.done) || 0;
      state.textContent = ({
        executed: t(`Exécuté : ${done} action${done > 1 ? 's' : ''}.`, `Done: ${done} action${done > 1 ? 's' : ''}.`),
        page_changed: t('La page a changé depuis ta validation : rien n’a été exécuté.', 'The page changed: nothing was run.'),
        approval_invalid: t('Accord expiré : rien n’a été exécuté. Relance la mission.', 'Approval expired: nothing was run.'),
        already_used: t('Cet accord a déjà servi.', 'This approval was already used.'),
        site_refused: t('Ce site n’est plus autorisé : rien n’a été exécuté.', 'This site is no longer allowed: nothing was run.')
      })[result.status] || t(`Échec après ${done} action(s). Vérifie le site avant de recommencer.`, `Failed after ${done} action(s). Check the site before retrying.`);
      const shot = preview(result.preview, t('Capture après exécution', 'Screenshot after running'));
      if (shot) node.append(shot);
      if (result.text) {
        const page = element('details');
        page.append(element('summary', '', `${t('Texte de la page', 'Page text')} : ${result.title || result.url}`), element('p', 'sky-approval-text', result.text));
        node.append(page);
      }
    });
    return node;
  }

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
        if (step.page?.url?.startsWith('https://')) item.append(visitedPage(step));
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
    // Un repère sans source connue reste tel quel, pour ne pas passer pour une vraie note.
    const marked = superscript(body, '');
    const date = new Date(run.at).toLocaleDateString(english() ? 'en-US' : 'fr-FR', { dateStyle: 'long' });
    return [
      `# ${run.objective.replace(/\s+/g, ' ')}`,
      [projectName && `${t('Projet', 'Project')} : ${projectName}`, date, t('préparé par l’agent Digital Blue Skye', 'prepared by the Digital Blue Skye agent')].filter(Boolean).join(' · '),
      run.answer && `${t('Précision donnée', 'Clarification')} : ${run.answer}`,
      marked,
      cited.length && `## Sources\n\n${cited.map((title, index) => `${index + 1}. ${title}`).join('\n')}`
    ].filter(Boolean).join('\n\n');
  }

  // Repères de source en exposant : [S1][S7] devient ¹,⁷.
  const superscript = (value, mark = 'S?') => String(value || '').replace(new RegExp(`((?<![-*\\n \\t])[ \\t]+)?((?:\\[${mark}\\d{1,3}\\](?!\\())+)`, 'g'),
    (match, space, marks) => marks.match(/\d+/g).map((number) => [...number].map((digit) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[digit]).join('')).join(','));
  const cleanText = (value) => superscript(value)
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*|`/g, '')
    .replace(/\s+/g, ' ')
    .replace(/ +([.,])/g, '$1')
    .trim();

  // Actions du plan : les points de premier niveau de ses sections « Actions », jamais les risques ni les questions.
  function extractTasks(answer) {
    const tasks = [];
    let inActions = false;
    let underTask = false;
    const add = (text) => {
      const bold = text.match(/^\*\*(.+?)\*\*\s*(.*)$/);
      const title = cleanText(bold ? bold[1] : text).replace(/[\s:.]+$/, '');
      const detail = bold ? cleanText(bold[2]).replace(/^[\s:—–.,;-]+/, '') : '';
      if (title) tasks.push({ title: title.slice(0, 200), detail: detail.slice(0, 500) });
    };
    for (const line of String(answer || '').split('\n')) {
      const heading = line.match(/^#{1,6}\s+(.+)$/)?.[1] || line.match(/^\*\*([^*]+)\*\*\s*:?\s*$/)?.[1];
      if (heading) {
        const numbered = heading.match(/^\d+[.)]\s+(.+)$/);
        if (numbered && inActions) {
          add(numbered[1]);
          underTask = true;
          continue;
        }
        underTask = false;
        if (/risque|décision|question|objectif|source|constat|règle|contrainte|limite|périmètre|éviter|estimation|\brisk|decision|goal|objective|scope/i.test(heading)) inActions = false;
        else if (/\bactions?\b|\bplan\b|étapes|priorité|^P\d|\bsteps\b|priorit/i.test(heading)) inActions = true;
        continue;
      }
      const item = inActions && !underTask && line.match(/^ ?(?:\d+[.)]|[-*•])\s+(.+)$/);
      if (item) add(item[1]);
    }
    return tasks.slice(0, 30);
  }

  // onChange reçoit la nouvelle liste ; l'appelant l'enregistre et redessine l'onglet.
  function renderTasks(container, tasks, onChange) {
    const done = tasks.filter((task) => task.done).length;
    container.append(element('p', 'ai-assistant-project-empty', tasks.length
      ? `${done} ${t('sur', 'of')} ${tasks.length} ${done > 1 ? t('faites', 'done') : t('faite', 'done')}`
      : t('Aucune tâche. Sous un plan de l’agent, choisis « Ajouter aux tâches », ou écris-en une ici.', 'No task yet. Pick “Add to tasks” under an agent plan, or write one here.')));
    if (tasks.length) {
      const progress = element('progress', 'sky-tasks-progress');
      progress.max = tasks.length;
      progress.value = done;
      progress.setAttribute('aria-label', t('Avancement', 'Progress'));
      container.append(progress);
    }
    const list = element('ul', 'sky-tasks');
    tasks.forEach((task) => {
      const item = element('li', task.done ? 'is-done' : '');
      const label = element('label');
      const box = element('input');
      box.type = 'checkbox';
      box.checked = task.done;
      box.addEventListener('change', () => onChange(tasks.map((other) => (other === task ? { ...task, done: box.checked } : other))));
      const text = element('span');
      text.append(element('strong', '', superscript(task.title)));
      if (task.detail) text.append(element('small', '', superscript(task.detail)));
      label.append(box, text);
      const remove = element('button', 'sky-tasks-remove', '×');
      remove.type = 'button';
      remove.setAttribute('aria-label', `${t('Retirer', 'Remove')} : ${task.title}`);
      remove.addEventListener('click', () => onChange(tasks.filter((other) => other !== task)));
      item.append(label, remove);
      list.append(item);
    });
    const form = element('form', 'sky-tasks-add');
    const input = element('input');
    input.type = 'text';
    input.maxLength = 200;
    input.placeholder = t('Nouvelle tâche', 'New task');
    input.setAttribute('aria-label', input.placeholder);
    const submit = element('button', 'sky-tasks-submit', t('Ajouter', 'Add'));
    form.append(input, submit);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const title = input.value.trim();
      if (title) onChange([...tasks, { title, detail: '', done: false }]);
    });
    container.append(list, form);
  }

  globalThis.DBSMissions = { approvalBlock, preview, card, stepList, renderTab, money, calls, superscript, exportPlan, extractTasks, renderTasks };
})();
