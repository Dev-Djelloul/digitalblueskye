/*
 * Onglet « Missions planifiées » du profil : l'agent les joue seul, à l'heure de Paris.
 */
(function () {
  const panel = document.querySelector('[data-dbs-profile-panel="missions"]');
  if (!panel) return;

  const en = (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const t = (fr, english) => (en ? english : fr);
  const root = panel.querySelector('[data-schedules]');
  const DAYS = en
    ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    : ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const ERRORS = {
    AUTH_REQUIRED: t('Reconnecte-toi pour gérer tes missions.', 'Sign in again to manage your missions.'),
    invalid_schedule: t('Complète la demande, le moment et l’heure.', 'Fill in the request, the day and the time.'),
    too_many_schedules: t('Tu as atteint le nombre maximal de missions planifiées.', 'You reached the maximum number of scheduled missions.'),
    RATE_LIMITED: t('Limite atteinte, réessaie plus tard.', 'Limit reached, try again later.')
  };
  let projects = [];
  let loading = false;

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

  function node(tag, props = {}, ...children) {
    const element = Object.assign(document.createElement(tag), props);
    element.append(...children.filter((child) => child !== null && child !== undefined));
    return element;
  }
  // Markdown simple (gras, titres, listes, repères de source) rendu sans innerHTML.
  // Un chiffre renvoie à sa source : lien réel dans les exports, défilement sur la page
  // (changer l'adresse ferait changer d'onglet).
  const noteLink = (key, n) => {
    const link = node('a', { href: `#src-${key}-${n}`, textContent: n });
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const target = document.getElementById(`src-${key}-${n}`);
      if (!target) return;
      target.scrollIntoView({ block: 'center', behavior: 'smooth' });
      target.classList.add('is-cited');
      setTimeout(() => target.classList.remove('is-cited'), 2000);
    });
    return link;
  };

  const inline = (text, key) => String(text).split(/(\*\*[^*]+\*\*|(?:\[S\d+\])+)/).filter(Boolean).map((part) => {
    if (/^\*\*.+\*\*$/.test(part)) return node('strong', {}, ...inline(part.slice(2, -2), key));
    if (/^(\[S\d+\])+$/.test(part)) return node('sup', {}, ...part.match(/\d+/g).flatMap((n, index) => [index ? ',' : null, noteLink(key, n)]).filter(Boolean));
    return document.createTextNode(part);
  });

  const modelName = (id) => String(id).split('/').pop().replace(/[-:]\d{6,8}$/, '').split('-')
    .map((word) => (word === 'gpt' ? 'GPT' : word.charAt(0).toUpperCase() + word.slice(1))).join(' ');

  const cost = (usd) => (Number(usd) > 0 ? `${Number(usd).toLocaleString(en ? 'en-GB' : 'fr-FR', { maximumFractionDigits: 3, minimumFractionDigits: 3 })} $` : '');

  const readSources = (json) => {
    try { return JSON.parse(json || '[]'); } catch (error) { return []; }
  };
  // Comparaison sans les marques Markdown ni les espaces, que l'extrait ne garde pas tels quels.
  const flat = (text) => String(text || '').replace(/[*#…\s]+/g, '').toLowerCase();

  // Ouvre le document de la source et surligne le passage lu.
  async function showPassage(source) {
    const [name, locator = ''] = source.title.split(' › ');
    const body = node('div', { className: 'pf-sched-doc' }, node('p', { className: 'pf-hint', textContent: t('Ouverture du document…', 'Opening the document…') }));
    const close = node('button', { type: 'button', className: 'pf-btn', textContent: t('Fermer', 'Close') });
    const dialog = node('dialog', { className: 'pf-card pf-sched-dialog' }, node('h2', { textContent: source.title }), body, node('div', { className: 'pf-sched-actions' }, close));
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => dialog.remove());
    (panel.closest('.pf-app') || document.body).append(dialog);
    dialog.showModal();
    let chunks = [];
    try {
      const data = await request('/ai/documents');
      const found = (data.documents || []).find((entry) => entry.name === name);
      chunks = (Array.isArray(found?.chunks) ? found.chunks : []).map((chunk) => String(chunk?.text ?? chunk));
    } catch (error) { /* le document reste introuvable : l'extrait gardé suffit */ }
    const wanted = flat(source.excerpt).slice(10, 90);
    let index = wanted ? chunks.findIndex((chunk) => flat(chunk).includes(wanted)) : -1;
    // Anciens résultats sans extrait : le numéro du passage sert de repère.
    if (index < 0 && !wanted) index = (Number(locator.match(/\d+/)?.[0]) || 0) - 1;
    if (!chunks[index]) {
      body.replaceChildren(node('p', { className: 'pf-hint', textContent: t('Passage introuvable dans le document actuel. Voici l’extrait lu par l’agent :', 'Passage not found in the current document. Here is what the agent read:') }), node('mark', { textContent: source.excerpt || '—' }));
      return;
    }
    body.replaceChildren(...chunks.map((chunk, position) => node(position === index ? 'mark' : 'p', { textContent: chunk })));
    body.children[index].scrollIntoView({ block: 'start' });
  }

  const sourceTitle = (source) => {
    if (/^https?:\/\//i.test(source.url)) return node('a', { href: source.url, target: '_blank', rel: 'noopener noreferrer', textContent: source.title });
    if (!source.title.includes(' › ') && !source.excerpt) return source.title;
    const open = node('button', { type: 'button', className: 'pf-sched-source', textContent: source.title });
    open.addEventListener('click', () => showPassage(source));
    return open;
  };

  const legend = (json, key) => {
    const sources = readSources(json);
    if (!sources.length) return null;
    return node('div', { className: 'pf-hint pf-sched-sources' }, node('strong', { textContent: 'Sources' }),
      ...sources.map((source) => node('div', { id: `src-${key}-${source.n}` }, node('sup', { textContent: source.n }), ' ', sourceTitle(source))));
  };

  const answerBlock = (answer, key) => {
    const root = node('div', { className: 'pf-sched-answer' });
    let list = null;
    let item = null;
    let table = null;
    const cells = (line) => line.trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim());
    String(answer).split('\n').forEach((line) => {
      if (/^\s*\|.*\|\s*$/.test(line)) {
        // La ligne |---|---| sépare les titres : elle ne s'affiche pas.
        if (/^[\s|:-]+$/.test(line)) return;
        const head = !table;
        if (head) {
          table = node('table');
          root.append(node('div', { className: 'pf-sched-table' }, table));
          list = null;
          item = null;
        }
        table.append(node('tr', {}, ...cells(line).map((cell) => node(head ? 'th' : 'td', {}, ...inline(cell, key)))));
        return;
      }
      const entry = line.match(/^(\s*)(?:(\d+)\.|[-*•])\s+(.*)$/);
      if (entry) {
        const [, indent, number, text] = entry;
        table = null;
        const element = node('li', {}, ...inline(text, key));
        if (indent && item) {
          if (item.lastElementChild?.tagName !== 'UL') item.append(node('ul', {}));
          item.lastElementChild.append(element);
          return;
        }
        const tag = number ? 'OL' : 'UL';
        if (list?.tagName !== tag) {
          list = node(tag.toLowerCase(), number ? { start: Number(number) } : {});
          root.append(list);
        }
        list.append(element);
        item = element;
        return;
      }
      if (!line.trim()) return;
      table = null;
      list = null;
      item = null;
      const heading = line.match(/^#{1,6}\s+(.*)$/);
      root.append(node(heading ? 'h3' : 'p', {}, ...inline(heading ? heading[1] : line.trim(), key)));
    });
    return root;
  };

  const labelled = (text, field) => node('label', { className: 'pf-sched-field' }, node('span', { textContent: text }), field);
  const select = (options) => node('select', {}, ...options.map(([value, text]) => new Option(text, value)));
  const check = (text, checked) => {
    const input = node('input', { type: 'checkbox', checked });
    return { input, label: node('label', { className: 'pf-sched-check' }, input, node('span', { textContent: text })) };
  };

  const objective = node('textarea', { rows: 3, maxLength: 2000, required: true, placeholder: t('Ex. : résume mes mails reçus depuis hier et mes rendez-vous du jour.', 'E.g. summarise my emails since yesterday and today’s meetings.') });
  const frequency = select([['daily', t('Chaque jour', 'Every day')], ['weekly', t('Chaque semaine', 'Every week')], ['once', t('Une seule fois', 'Once')]]);
  const hour = select(Array.from({ length: 24 }, (_, h) => [String(h), `${String(h).padStart(2, '0')}:00`]));
  hour.value = '8';
  const weekday = select([1, 2, 3, 4, 5, 6, 0].map((day) => [String(day), DAYS[day]]));
  const date = node('input', { type: 'date' });
  const project = select([['', t('Aucun projet', 'No project')]]);
  const web = check(t('Autoriser la recherche web', 'Allow web search'), false);
  const email = check(t('M’envoyer le résultat par e-mail', 'Email me the result'), true);
  const team = check(t('Travailler en équipe : plus fouillé, mais coûte plusieurs fois plus', 'Work as a team: more thorough, but costs several times more'), false);
  const weekdayField = labelled(t('Jour', 'Day'), weekday);
  const dateField = labelled(t('Date', 'Date'), date);
  const status = node('p', { className: 'pf-hint', hidden: true });
  status.setAttribute('role', 'status');
  const form = node('form', { className: 'pf-card pf-sched-form' },
    labelled(t('Que doit faire l’agent ?', 'What should the agent do?'), objective),
    node('div', { className: 'pf-sched-row' }, labelled(t('Fréquence', 'Frequency'), frequency), weekdayField, dateField, labelled(t('Heure de Paris', 'Paris time'), hour), labelled(t('Projet', 'Project'), project)),
    web.label, team.label, email.label,
    node('p', { className: 'pf-hint', textContent: t('En arrière-plan, l’agent lit et répond : il ne crée rien, ne modifie rien et ne pose pas de question.', 'In the background the agent reads and answers: it creates nothing, changes nothing and asks no question.') }),
    node('div', { className: 'pf-sched-actions' }, node('button', { type: 'submit', className: 'pf-btn pf-btn-main', textContent: t('Planifier', 'Schedule') })),
    status);
  const list = node('div');

  const TEMPLATES = [
    { label: t('Brief du matin', 'Morning brief'), frequency: 'daily', hour: 8, web: false,
      text: t('Fais mon brief du matin : mes rendez-vous du jour, les mails reçus depuis hier qui demandent une réponse, et les trois priorités que tu me conseilles.', 'Give me my morning brief: today’s meetings, emails since yesterday that need a reply, and the three priorities you recommend.') },
    { label: t('Veille web', 'Web watch'), frequency: 'weekly', hour: 9, weekday: 1, web: true,
      text: t('Fais une veille sur les agents IA et le no-code : les nouveautés des sept derniers jours, avec leur date et leur source, et ce qu’elles changent pour mon projet.', 'Watch AI agents and no-code: what is new in the last seven days, with date and source, and what it changes for my project.') },
    { label: t('Bilan de la semaine', 'Weekly review'), frequency: 'weekly', hour: 17, weekday: 5, web: false,
      text: t('Fais le bilan de ma semaine : ce qui a avancé, ce qui bloque et les prochaines actions, d’après mes documents, mes notes de projet, mon agenda et mes mails.', 'Review my week: what moved, what is stuck and the next actions, from my documents, project notes, calendar and emails.') }
  ];
  const templates = node('div', { className: 'pf-sched-actions pf-sched-templates' },
    node('span', { className: 'pf-hint', textContent: t('Partir d’un modèle :', 'Start from a template:') }),
    ...TEMPLATES.map((model) => {
      const button = node('button', { type: 'button', className: 'pf-btn', textContent: model.label });
      button.addEventListener('click', () => {
        objective.value = model.text;
        frequency.value = model.frequency;
        hour.value = String(model.hour);
        if (model.weekday !== undefined) weekday.value = String(model.weekday);
        web.input.checked = model.web;
        frequency.dispatchEvent(new Event('change'));
        objective.focus();
      });
      return button;
    }));
  form.prepend(templates);
  root.append(form, list);

  const say = (message, isError) => {
    status.textContent = message || '';
    status.hidden = !message;
    status.classList.toggle('is-error', Boolean(isError));
  };
  const explain = (error) => ERRORS[error.message] || t('Les missions planifiées sont indisponibles pour le moment.', 'Scheduled missions are unavailable for now.');

  function showFields() {
    weekdayField.hidden = frequency.value !== 'weekly';
    dateField.hidden = frequency.value !== 'once';
    date.required = frequency.value === 'once';
  }
  frequency.addEventListener('change', showFields);
  showFields();

  function when(mission) {
    const time = `${String(mission.hour).padStart(2, '0')}:00`;
    if (mission.frequency === 'weekly') return t(`Chaque ${DAYS[mission.weekday]} à ${time}`, `Every ${DAYS[mission.weekday]} at ${time}`);
    if (mission.frequency === 'once') return t(`Le ${new Date(`${mission.run_date}T12:00:00`).toLocaleDateString('fr-FR')} à ${time}`, `On ${mission.run_date} at ${time}`);
    return t(`Chaque jour à ${time}`, `Every day at ${time}`);
  }

  async function act(button, path, body, done) {
    button.disabled = true;
    try {
      await request(path, body);
      await load();
      say(done);
    } catch (error) {
      say(explain(error), true);
    } finally {
      button.disabled = false;
    }
  }

  function button(text, onClick) {
    const element = node('button', { type: 'button', className: 'pf-btn', textContent: text });
    element.addEventListener('click', () => onClick(element));
    return element;
  }

  // Même habillage que les exports de l'assistant (buildExportHtml dans ai-assistant.js).
  const EXPORT_CSS = `
    :root { color-scheme: dark; --text: #f5f0ff; --muted: #c0b8dd; --line: rgb(121 230 255 / 16%); --soft: rgb(255 255 255 / 6%); --accent: #79e6ff; --violet: #c8a2ff; --panel: rgb(17 20 48 / 74%); --grad: linear-gradient(95deg, #5d7bff, #9b5cf6 55%, #e35fd0); --title: "Cormorant Garamond", Gelasio, Georgia, serif; }
    * { box-sizing: border-box; }
    html { background: #0c0b12; }
    body { margin: 0; min-height: 100vh; padding: clamp(12px, 4vw, 40px); background: linear-gradient(180deg, #0b284c 0, #241049 520px, #17122c 1100px, #0c0b12 100%); color: var(--text); font: 16px/1.75 "Google Sans", Inter, system-ui, sans-serif; -webkit-print-color-adjust: exact; }
    .sheet { max-width: 880px; margin: 0 auto; overflow: hidden; border: 1px solid var(--line); border-radius: 26px; background: var(--panel); box-shadow: 0 30px 90px rgb(0 0 0 / 45%); }
    .hero { position: relative; padding: clamp(24px, 6vw, 50px) clamp(20px, 6vw, 60px) 32px; background: radial-gradient(70% 90% at 88% 0, rgb(227 95 208 / 34%), transparent 70%), radial-gradient(60% 80% at 8% 0, rgb(93 123 255 / 42%), transparent 70%); }
    .hero::after { position: absolute; right: 0; bottom: 0; left: 0; height: 3px; background: var(--grad); content: ""; }
    .brand { margin: 0 0 24px; color: var(--accent); font-size: .76rem; font-weight: 700; letter-spacing: .18em; text-transform: uppercase; }
    h1 { margin: 0 0 14px; font: 700 clamp(1.6rem, 4vw, 2.3rem)/1.15 var(--title); text-wrap: balance; }
    .date { margin: 0; color: var(--muted); font-size: .9rem; }
    main { padding: clamp(24px, 5vw, 44px) clamp(20px, 6vw, 60px); }
    h2 { margin: 2em 0 .7em; font: 700 1.7rem/1.15 var(--title); }
    h3 { display: flex; align-items: center; gap: 12px; margin: 2em 0 .7em; color: var(--accent); font-size: 1.08rem; }
    h3::before { flex: none; width: 4px; height: 1.1em; border-radius: 4px; background: var(--grad); content: ""; }
    p { margin: 0 0 1em; }
    strong { color: #fff; }
    ul, ol { margin: 0 0 1.3em; padding-left: 1.4em; }
    li { margin: .45em 0; }
    li::marker { color: var(--accent); font-weight: 700; }
    a { color: var(--accent); overflow-wrap: anywhere; }
    sup { color: var(--accent); font-weight: 650; }
    sup a { text-decoration: none; }
    .meta:target { color: var(--text); background: rgb(250 204 21 / 22%); border-radius: 8px; }
    .pf-sched-table { margin: 1.5em 0; overflow-x: auto; border: 1px solid var(--line); border-radius: 16px; }
    table { width: 100%; border-collapse: collapse; font-size: .94rem; }
    th, td { padding: 13px 16px; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; }
    tr:last-child td { border-bottom: 0; }
    th { background: rgb(121 230 255 / 14%); font-size: .78rem; letter-spacing: .07em; text-transform: uppercase; }
    .meta { color: var(--muted); font-size: .84rem; margin: 0 0 .4em; }
    footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px; padding: 18px clamp(20px, 6vw, 60px) 24px; border-top: 1px solid var(--line); color: var(--muted); font-size: .82rem; }
    .signature { display: inline-flex; align-items: center; gap: .5em; padding: .25em .35em .25em .6em; border-radius: .5em; background: #0b1224; color: #a5acc2; font-size: .75rem; line-height: 1.2; text-decoration: none; }
    .signature img { width: 2.6em; height: 2em; border-radius: .35em; object-fit: cover; }
    @page { margin: 14mm; size: A4; }
    @media print {
      :root { color-scheme: light; --text: #171a3a; --muted: #5d6487; --line: #dfe2f1; --accent: #4a4fd6; }
      html, body { background: #fff; }
      body { min-height: 0; padding: 0; font-size: 10.5pt; }
      .sheet { max-width: none; overflow: visible; border: 0; border-radius: 0; background: none; box-shadow: none; }
      .hero { padding: 0 0 16px; background: none; }
      main { padding: 22px 0; }
      footer { padding: 12px 0; }
      strong { color: var(--text); }
      th { background: #f1f2fb; }
      tr { break-inside: avoid; }
      h2, h3 { break-after: avoid; }
    }`;
  // Word ignore les fonds et les dégradés : mêmes couleurs de titres, sur page claire.
  const WORD_CSS = 'body{font-family:"Google Sans",Arial,sans-serif;color:#171a3a;line-height:1.6}.brand{color:#4a4fd6;font-weight:bold;letter-spacing:2px;text-transform:uppercase;font-size:9pt}h1{color:#241049;font-family:Georgia,serif;font-size:19pt;border-bottom:3px solid #9b5cf6;padding-bottom:8pt}h2,h3{color:#4a4fd6}table{border-collapse:collapse;width:100%}th,td{border:1px solid #dfe2f1;padding:6pt;text-align:left;vertical-align:top}th{background:#eef0fc}sup{color:#7a3fd1}.date,.meta{color:#5d6487;font-size:9pt}footer{border-top:1px solid #dfe2f1;margin-top:18pt;color:#5d6487;font-size:9pt}';

  async function signatureLogo() {
    try {
      const response = await fetch('/assets/signature-dbs/dbs.jpg');
      const blob = response.ok && await response.blob();
      if (!blob) throw new Error('logo');
      return await new Promise((resolve) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.readAsDataURL(blob); });
    } catch (error) {
      return 'https://digitalblueskye.com/assets/signature-dbs/dbs.jpg';
    }
  }

  async function exportRun(format, mission, run) {
    // Ouverte avant toute attente, sinon le navigateur bloque la fenêtre d'impression.
    const printer = format === 'pdf' ? window.open('', '_blank') : null;
    if (format === 'pdf' && !printer) { say(t('Autorise les fenêtres pour enregistrer en PDF.', 'Allow pop-ups to save as PDF.'), true); return; }
    const date = new Date(run.created_at).toLocaleString(en ? 'en-GB' : 'fr-FR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Paris' });
    const meta = [date, run.model ? modelName(run.model) : '', cost(run.cost_usd)].filter(Boolean).join(' · ');
    const sources = readSources(run.sources);
    const fileName = `mission-${run.created_at.slice(0, 10)}`;
    const save = (content, type, extension) => {
      const url = URL.createObjectURL(new Blob([content], { type }));
      node('a', { href: url, download: `${fileName}.${extension}` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    if (format === 'md') {
      const list = sources.map((source) => `- [S${source.n}] ${source.title}${source.url ? ` : ${source.url}` : ''}`).join('\n');
      save(`# ${mission.objective}\n\n_${meta}_\n\n${run.answer}\n${list ? `\n## Sources\n\n${list}\n` : ''}`, 'text/markdown;charset=utf-8', 'md');
      return;
    }
    // Le document est bâti avec les mêmes nœuds que l'écran : aucun texte n'est interprété comme du HTML.
    const word = format === 'doc';
    const logo = word ? '' : await signatureLogo();
    const main = node('main', {}, answerBlock(run.answer, 'x'),
      sources.length ? node('h2', { textContent: 'Sources' }) : null,
      ...sources.map((source) => node('p', { className: 'meta', id: `src-x-${source.n}` }, node('a', { name: `src-x-${source.n}` }), node('sup', { textContent: source.n }), ' ',
        /^https?:\/\//i.test(source.url) ? node('a', { href: source.url, textContent: source.title }) : source.title)));
    const signature = word ? null : node('a', { className: 'signature', href: 'https://digitalblueskye.com/', target: '_blank', rel: 'noopener author' },
      node('span', { textContent: 'Founded & Designed by' }), node('img', { src: logo, alt: 'Digital Blue Skye' }));
    const sheet = node('div', { className: 'sheet' },
      node('header', { className: 'hero' }, node('p', { className: 'brand', textContent: `Digital Blue Skye · ${t('Assistant IA', 'AI assistant')}` }), node('h1', { textContent: mission.objective }), node('p', { className: 'date', textContent: meta })),
      main,
      node('footer', {}, node('span', { textContent: t('Généré par l’assistant Digital Blue Skye AI', 'Generated by the Digital Blue Skye AI assistant') }), signature));
    const fonts = '<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@700&family=Google+Sans:wght@400..700&display=swap" rel="stylesheet">';
    const html = `<!doctype html><html lang="${en ? 'en' : 'fr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${fileName}</title>${word ? '' : fonts}<style>${word ? WORD_CSS : EXPORT_CSS}</style></head><body>${sheet.outerHTML}</body></html>`;
    if (format === 'html') { save(html, 'text/html;charset=utf-8', 'html'); return; }
    if (word) { save(`\ufeff${html}`, 'application/msword', 'doc'); return; }
    printer.document.write(html);
    printer.document.close();
    printer.focus();
    setTimeout(() => printer.print(), 500);
  }

  const exportBar = (mission, run) => (run.answer ? node('div', { className: 'pf-sched-actions pf-sched-export' },
    node('span', { className: 'pf-hint', textContent: t('Exporter :', 'Export:') }),
    ...[['md', 'Markdown'], ['html', 'HTML'], ['pdf', 'PDF'], ['doc', 'Word']].map(([format, label]) => button(label, () => exportRun(format, mission, run)))) : null);

  function card(mission, runs) {
    const results = runs.map((run) => node('details', {},
      node('summary', { textContent: `${new Date(run.created_at).toLocaleString(en ? 'en-GB' : 'fr-FR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Paris' })}${run.status === 'done' ? '' : t(' · échec', ' · failed')}` }),
      answerBlock(run.answer || t('Aucune réponse.', 'No answer.'), run.id),
      legend(run.sources, run.id),
      run.model ? node('p', { className: 'pf-hint pf-sched-model', title: run.model, textContent: [modelName(run.model), cost(run.cost_usd)].filter(Boolean).join(' · ') }) : null,
      exportBar(mission, run)));
    return node('div', { className: 'pf-card' },
      node('h2', { textContent: mission.objective }),
      node('p', { className: 'pf-hint', textContent: `${when(mission)}${mission.enabled ? '' : t(' · en pause', ' · paused')}` }),
      node('div', { className: 'pf-sched-actions' },
        button(t('Lancer maintenant', 'Run now'), (self) => { say(t('Mission en cours, cela peut prendre quelques minutes…', 'Mission running, this can take a few minutes…')); act(self, '/ai/schedules/run', { id: mission.id }, t('Mission terminée.', 'Mission done.')); }),
        button(mission.enabled ? t('Mettre en pause', 'Pause') : t('Reprendre', 'Resume'), (self) => act(self, '/ai/schedules/toggle', { id: mission.id, enabled: !mission.enabled }, '')),
        button(t('Supprimer', 'Delete'), async (self) => {
          const confirmed = await window.DBSDialog.confirm({
            title: t('Supprimer cette mission ?', 'Delete this mission?'),
            message: mission.objective,
            note: t('Ses résultats sont supprimés aussi.', 'Its results are deleted too.'),
            confirmLabel: t('Supprimer', 'Delete'),
            danger: true
          });
          if (confirmed) act(self, '/ai/schedules/delete', { id: mission.id }, t('Mission supprimée.', 'Mission deleted.'));
        })),
      ...results);
  }

  async function load() {
    if (loading) return;
    loading = true;
    try {
      const [schedules, synced] = await Promise.all([request('/ai/schedules'), request('/ai/projects').catch(() => ({ projects: [] }))]);
      projects = synced.projects || [];
      say('');
      const chosen = project.value;
      project.replaceChildren(new Option(t('Aucun projet', 'No project'), ''), ...projects.map((item) => new Option(item.name, item.id)));
      project.value = chosen;
      list.replaceChildren(...(schedules.missions.length
        ? schedules.missions.map((mission) => card(mission, schedules.runs.filter((run) => run.mission_id === mission.id).slice(0, 5)))
        : [node('p', { className: 'pf-hint', textContent: t('Aucune mission planifiée.', 'No scheduled mission.') })]));
    } catch (error) {
      say(explain(error), true);
    } finally {
      loading = false;
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    try {
      await request('/ai/schedules', { objective: objective.value, frequency: frequency.value, hour: Number(hour.value), weekday: Number(weekday.value), date: date.value, projectId: project.value || null, searchWeb: web.input.checked, team: team.input.checked, sendEmail: email.input.checked });
      objective.value = '';
      await load();
      say(t('Mission planifiée.', 'Mission scheduled.'));
    } catch (error) {
      say(explain(error), true);
    } finally {
      submit.disabled = false;
    }
  });

  new MutationObserver(() => { if (!panel.hidden) load(); }).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
  if (!panel.hidden) load();
})();
