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
        step.found.forEach((label) => {
          const source = /^\[?S(\d{1,3})\]?[ :]+(.*)$/s.exec(label);
          const chip = element('span', '', source ? source[2] : label);
          if (source) chip.prepend(element('b', 'sky-cite', source[1]));
          found.append(chip);
        });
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

  const MAIL_REFS = /\[(M\d{1,3}(?:\s*,\s*M\d{1,3})*)\]/g;
  const hues = ['#5b9dff', '#ff7aa2', '#3ecf8e', '#ffb547', '#b58cff', '#35c5d6', '#ff8a5c', '#c5d84a'];
  const hue = (value) => hues[[...String(value)].reduce((sum, char) => sum + char.charCodeAt(0), 0) % hues.length];
  const mailDate = (at, options) => new Date(at).toLocaleString(english() ? 'en-GB' : 'fr-FR', { timeZone: 'Europe/Paris', ...options });
  // L'année n'est écrite que pour un mail d'une année passée.
  const pastYear = (at) => (new Date(at).getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' });

  const nameMails = (text, mails) => String(text || '').replace(MAIL_REFS, (match, refs) => refs.split(/\s*,\s*/)
    .map((ref) => mails.find((mail) => mail.ref === ref))
    .filter(Boolean)
    .map((mail) => `${mail.name} · « ${mail.subject} » (${mailDate(mail.at, { day: 'numeric', month: 'short', ...pastYear(mail.at), hour: '2-digit', minute: '2-digit' })}) :`)
    .join(' ') || match);

  function mailCard(mail, onAsk, note) {
    const card = element('div', `sky-mail${mail.unread ? ' is-unread' : ''}`);
    const avatar = element('span', 'sky-mail-avatar', (mail.name.match(/[\p{L}\p{N}]/gu) || ['?'])[0].toUpperCase());
    avatar.style.setProperty('--hue', hue(mail.email));
    avatar.setAttribute('aria-hidden', 'true');
    const who = element('div', 'sky-mail-who');
    who.append(element('strong', '', mail.name), element('span', 'sky-mail-email', mail.email));
    const when = element('time', 'sky-mail-when', mailDate(mail.at, { weekday: 'short', day: 'numeric', month: 'short', ...pastYear(mail.at) }));
    when.dateTime = new Date(mail.at).toISOString();
    when.append(element('span', '', mailDate(mail.at, { hour: '2-digit', minute: '2-digit' })));
    const head = element('div', 'sky-mail-head');
    head.append(avatar, who, when);

    const subject = element('p', 'sky-mail-subject', mail.subject);
    if (mail.unread) subject.append(element('span', 'sky-mail-badge', t('Non lu', 'Unread')));
    if (mail.important) subject.append(element('span', 'sky-mail-badge is-important', t('Important', 'Important')));
    card.append(head, subject);
    if (note) card.append(note);
    if (mail.snippet) card.append(element('p', 'sky-mail-snippet', mail.snippet));

    const account = element('span', 'sky-mail-account', mail.account);
    account.style.setProperty('--hue', hue(mail.account));
    const ask = element('button', 'sky-mail-action', t('Demander le détail', 'Ask about it'));
    ask.type = 'button';
    const day = mailDate(mail.at, { day: 'numeric', month: 'long', ...pastYear(mail.at), hour: '2-digit', minute: '2-digit' });
    ask.addEventListener('click', () => onAsk(t(`Détaille le mail « ${mail.subject} » de ${mail.name} (${day}), reçu sur ${mail.account}.`, `Tell me more about the email “${mail.subject}” from ${mail.name} (${day}), received on ${mail.account}.`)));
    const open = element('a', 'sky-mail-action', t('Ouvrir dans Gmail', 'Open in Gmail'));
    open.href = `https://mail.google.com/mail/?authuser=${encodeURIComponent(mail.account)}#all/${encodeURIComponent(mail.threadId)}`;
    open.target = '_blank';
    open.rel = 'noopener noreferrer';
    const foot = element('div', 'sky-mail-foot');
    foot.append(account, ask, open);
    card.append(foot);
    return card;
  }

  // Chaque ligne de la réponse qui désigne un mail devient sa carte ; les autres mails restent repliés.
  function decorateMails(bubble, mails, onAsk) {
    const byRef = new Map(mails.map((mail) => [mail.ref, mail]));
    const shown = new Set();
    const blocks = [...bubble.querySelectorAll('li, p')].filter((node) => node.textContent.match(MAIL_REFS) && !node.querySelector('li, p'));
    blocks.forEach((block) => {
      const found = [...block.textContent.matchAll(MAIL_REFS)].flatMap((match) => match[1].split(/\s*,\s*/))
        .map((ref) => byRef.get(ref)).filter(Boolean);
      const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) walker.currentNode.nodeValue = walker.currentNode.nodeValue.replace(MAIL_REFS, '');
      if (!found.length) return;
      const note = element('p', 'sky-mail-note');
      note.append(...block.childNodes);
      if (note.firstChild?.nodeType === Node.TEXT_NODE) note.firstChild.nodeValue = note.firstChild.nodeValue.replace(/^[\s:—–,-]+/, '');
      const cards = found.map((mail, index) => {
        shown.add(mail.ref);
        return mailCard(mail, onAsk, index === 0 && note.textContent.trim() ? note : null);
      });
      if (block.tagName === 'LI') {
        block.classList.add('sky-mail-item');
        block.append(...cards);
      } else {
        block.replaceWith(...cards);
      }
    });

    const rest = mails.filter((mail) => !shown.has(mail.ref));
    if (!rest.length) return;
    const more = element('details', 'sky-mail-more');
    const one = rest.length === 1;
    more.append(element('summary', '', shown.size
      ? t(one ? 'Voir l’autre mail' : `Voir les ${rest.length} autres mails`, one ? 'Show the other email' : `Show the ${rest.length} other emails`)
      : t(one ? 'Voir le mail' : `Voir les ${rest.length} mails`, one ? 'Show the email' : `Show the ${rest.length} emails`)));
    // Les cartes ne sont construites qu'à l'ouverture.
    more.addEventListener('toggle', () => more.append(...rest.map((mail) => mailCard(mail, onAsk))), { once: true });
    const last = blocks.at(-1)?.closest('ul, ol') || bubble.querySelector('p, ul, ol, h2, h3');
    if (last) last.parentNode.append(more);
    else bubble.prepend(more);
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

  function eventWhen({ date, start, end }) {
    const day = new Intl.DateTimeFormat(english() ? 'en-GB' : 'fr-FR', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${date}T00:00:00Z`));
    return start ? `${day} · ${start} → ${end}` : `${day} · ${t('journée entière', 'all day')}`;
  }

  // Les rendez-vous proposés : rien n'est créé sans le clic sur « Ajouter ».
  // Modifications proposées par l'agent : le document ne change qu'au clic.
  function editCards(edits) {
    const list = element('div', 'sky-events');
    edits.forEach((edit) => {
      const node = element('section', 'sky-approval');
      node.append(element('strong', '', `${t('Modifier', 'Edit')} ${edit.name}`),
        element('span', 'sky-edit-before', edit.before), element('span', 'sky-edit-after', edit.after || t('(passage supprimé)', '(passage removed)')));
      const state = element('p', 'sky-run-budget', t('Rien n’est encore modifié.', 'Nothing is changed yet.'));
      state.setAttribute('role', 'status');
      const row = element('div', 'sky-approval-buttons');
      const apply = element('button', 'sky-run-stop', t('Appliquer', 'Apply'));
      const refuse = element('button', 'sky-run-stop', t('Refuser', 'Reject'));
      apply.type = 'button';
      refuse.type = 'button';
      row.append(apply, refuse);
      node.append(row, state);
      refuse.addEventListener('click', () => { row.remove(); state.textContent = t('Refusé : le document est inchangé.', 'Rejected: the document is unchanged.'); });
      apply.addEventListener('click', async () => {
        apply.disabled = true;
        const result = await window.DBSDocuments.applyEdit(edit).catch(() => 'failed');
        if (result === 'done') {
          const undo = element('button', 'sky-run-stop', t('Annuler', 'Undo'));
          undo.type = 'button';
          undo.addEventListener('click', async () => {
            undo.disabled = true;
            const undone = await window.DBSDocuments.undo(edit.name).catch(() => false);
            if (undone) row.remove();
            else undo.disabled = false;
            state.textContent = undone ? t('Modification annulée.', 'Change undone.') : t('Impossible d’annuler.', 'Cannot undo.');
          });
          row.replaceChildren(undo);
        } else apply.disabled = false;
        state.textContent = ({
          done: t('Document modifié et réindexé.', 'Document updated and reindexed.'),
          missing: t('Document introuvable dans ta bibliothèque sur cet appareil.', 'Document not found in your library on this device.'),
          readonly: t('Ce format ne se modifie pas ici : réimporte le fichier.', 'This format cannot be edited here: import the file again.'),
          passage: t('Le passage n’existe pas, ou plus d’une fois : modifie-le depuis l’aperçu du document.', 'The passage is missing or appears more than once: edit it from the document preview.')
        })[result] || t('La modification a échoué.', 'The edit failed.');
      });
      list.append(node);
    });
    return list;
  }

  // Brouillons proposés : enregistrés dans Gmail au clic, jamais envoyés.
  function draftCards(drafts) {
    const base = () => window.DBSAuth?.API_BASE || window.DBS_API_BASE || 'https://api.digitalblueskye.com';
    const call = async (path, options) => (await fetch(`${base()}${path}`, { credentials: 'include', ...options })).json();
    const accounts = call('/auth/calendar').then((data) => (data.accounts || []).filter((item) => item.draft).map((item) => item.account)).catch(() => []);
    const list = element('div', 'sky-events');
    drafts.forEach((draft) => {
      const node = element('section', 'sky-approval');
      node.append(element('strong', '', draft.subject || t('(sans objet)', '(no subject)')),
        element('span', '', `${t('À', 'To')} : ${draft.to || t('à compléter dans Gmail', 'fill in Gmail')}`),
        element('p', 'sky-approval-text', draft.body));
      const state = element('p', 'sky-run-budget', t('Rien n’est envoyé.', 'Nothing is sent.'));
      state.setAttribute('role', 'status');
      const row = element('div', 'sky-approval-buttons');
      node.append(row, state);
      list.append(node);
      accounts.then((allowed) => {
        if (!allowed.length) {
          const link = element('a', 'sky-run-stop sky-event-allow', t('Autoriser les brouillons dans mon profil', 'Allow drafts in my profile'));
          link.href = '/profile.html#connections';
          row.append(link);
          return;
        }
        const select = element('select', 'sky-event-account');
        select.setAttribute('aria-label', t('Compte', 'Account'));
        allowed.forEach((account) => select.append(new Option(account, account)));
        if (allowed.length > 1) row.append(select);
        const save = element('button', 'sky-run-stop', t('Enregistrer dans mes brouillons', 'Save to my drafts'));
        save.type = 'button';
        save.addEventListener('click', async () => {
          save.disabled = true;
          const result = await call('/auth/calendar/draft', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ account: select.value, draft }) }).catch(() => ({}));
          if (result.ok) row.remove();
          else save.disabled = false;
          state.textContent = result.ok ? t('Brouillon enregistré dans Gmail.', 'Draft saved in Gmail.') : t('L’enregistrement a échoué. Vérifie l’accès dans ton profil.', 'Saving failed. Check the access in your profile.');
        });
        row.append(save);
      });
    });
    return list;
  }

  function eventCards(events) {
    const base = () => window.DBSAuth?.API_BASE || window.DBS_API_BASE || 'https://api.digitalblueskye.com';
    const call = async (path, options) => (await fetch(`${base()}${path}`, { credentials: 'include', ...options })).json();
    const accounts = call('/auth/calendar').then((data) => (data.accounts || []).filter((item) => item.write).map((item) => item.account)).catch(() => []);
    const list = element('div', 'sky-events');
    events.forEach((event) => {
      const node = element('section', 'sky-approval');
      node.append(element('strong', '', event.title), element('span', '', eventWhen(event)));
      if (event.location) node.append(element('span', 'sky-run-url', event.location));
      if (event.notes) node.append(element('p', 'sky-approval-text', event.notes));
      const state = element('p', 'sky-run-budget', t('Pas encore dans ton agenda.', 'Not in your calendar yet.'));
      state.setAttribute('role', 'status');
      const row = element('div', 'sky-approval-buttons');
      node.append(row, state);
      list.append(node);
      accounts.then((writable) => {
        if (!writable.length) {
          const link = element('a', 'sky-run-stop sky-event-allow', t('Autoriser l’ajout dans mon profil', 'Allow adding in my profile'));
          link.href = '/profile.html#security';
          row.append(link);
          return;
        }
        let select = null;
        if (writable.length > 1) {
          select = element('select', 'sky-event-account');
          select.setAttribute('aria-label', t('Agenda', 'Calendar'));
          writable.forEach((account) => select.append(new Option(account, account)));
          row.append(select);
        }
        const add = element('button', 'sky-run-stop', t('Ajouter à mon agenda', 'Add to my calendar'));
        add.type = 'button';
        add.addEventListener('click', async () => {
          add.disabled = true;
          state.textContent = t('Ajout en cours…', 'Adding…');
          const account = select?.value || writable[0];
          const result = await call('/auth/calendar/event', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ account, event })
          }).catch(() => ({}));
          if (!result.ok) {
            add.disabled = false;
            state.textContent = ['write_not_allowed', 'write_refused'].includes(result.error)
              ? t('Google refuse l’ajout : recoche « Créer des rendez-vous » dans ton profil.', 'Google refused: check “Create events” again in your profile.')
              : t('L’ajout a échoué. Réessaie.', 'Adding failed. Try again.');
            return;
          }
          row.remove();
          state.textContent = result.already
            ? t(`Déjà ajouté à l’agenda de ${account}.`, `Already added to ${account}.`)
            : t(`Ajouté à l’agenda de ${account}.`, `Added to ${account}.`);
          if (result.link) {
            const open = element('a', '', t(' Ouvrir', ' Open'));
            open.href = result.link;
            open.target = '_blank';
            open.rel = 'noopener';
            state.append(open);
          }
        });
        row.append(add);
      });
    });
    return list;
  }

  globalThis.DBSMissions = { draftCards, editCards, eventCards, approvalBlock, preview, card, stepList, renderTab, money, calls, decorateMails, nameMails, superscript, exportPlan, extractTasks, renderTasks };
})();
