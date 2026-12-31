/*
 * Console JavaScript dans un cadre isolé : ni cookies, ni accès à la page, ni réseau.
 * Le site interdit eval : le code est placé tel quel dans un script du cadre.
 */
(() => {
  const en = (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const t = (fr, english) => (en ? english : fr);
  const element = (tag, className, text) => Object.assign(document.createElement(tag), { className, textContent: text || '' });

  function frameDocument(code) {
    const safe = String(code).replace(/<\/(script)/gi, '<\\/$1');
    const tag = (body) => `<script>${body}<\/script>`;
    return '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'">'
      + tag(`var __ran=false, __tried=false;
        const __send=(kind,values)=>parent.postMessage({sky:'console',kind,text:values.map((v)=>{try{return typeof v==='string'?v:v instanceof Error?String(v):typeof v==='function'?String(v):JSON.stringify(v,null,2)??String(v)}catch(e){return String(v)}}).join(' ').slice(0,5000)},'*');
        for (const kind of ['log','info','warn','error']) console[kind]=(...values)=>__send(kind,values);
        onerror=(message)=>{ if(__ran||__tried) __send('error',[message]); };
        onunhandledrejection=(event)=>__send('error',[event.reason]);`)
      // D'abord comme une expression, pour afficher sa valeur ; sinon comme des instructions.
      + tag(`__ran=true; __send('result',[(\n${safe}\n)]);`)
      + tag('__tried=true;')
      + tag(`if(!__ran){\n${safe}\n}`)
      + tag("__send('done',[]);");
  }

  let dialog = null;
  let field = null;
  let output = null;
  let frame = null;

  const stop = () => { frame?.remove(); frame = null; };

  function print(kind, text) {
    const line = element('pre', `sky-console-line is-${kind}`, kind === 'result' ? `← ${text}` : text);
    output.append(line);
    output.scrollTop = output.scrollHeight;
  }

  function run() {
    const code = field.value.trim();
    if (!code) return;
    stop();
    print('input', `› ${code}`);
    frame = element('iframe', '');
    frame.hidden = true;
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.srcdoc = frameDocument(code);
    dialog.append(frame);
  }

  window.addEventListener('message', (event) => {
    if (!frame || event.source !== frame.contentWindow || event.data?.sky !== 'console') return;
    const { kind, text } = event.data;
    if (kind !== 'done' && output.childElementCount < 500) print(kind, String(text));
  });

  function build() {
    dialog = element('dialog', 'sky-preview sky-console');
    dialog.setAttribute('aria-label', t('Console JavaScript', 'JavaScript console'));
    const bar = element('div', 'sky-preview-bar');
    const button = (label, action) => {
      const node = element('button', 'sky-run-stop', label);
      node.type = 'button';
      node.addEventListener('click', action);
      return node;
    };
    bar.append(element('strong', '', t('Console JavaScript', 'JavaScript console')),
      button(t('Exécuter', 'Run'), run),
      button(t('Arrêter', 'Stop'), stop),
      button(t('Effacer', 'Clear'), () => output.replaceChildren()),
      button(t('Fermer', 'Close'), () => dialog.close()));
    output = element('div', 'sky-console-output');
    output.setAttribute('role', 'log');
    field = element('textarea', 'sky-console-input');
    field.spellcheck = false;
    field.rows = 5;
    field.placeholder = t('Du JavaScript, puis ⌘ Entrée (ou Ctrl Entrée).', 'JavaScript, then ⌘ Enter (or Ctrl Enter).');
    field.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) { event.preventDefault(); run(); }
    });
    dialog.addEventListener('close', stop);
    dialog.append(bar, output, field);
    document.body.append(dialog);
  }

  function open(code) {
    if (!dialog) build();
    if (typeof code === 'string') field.value = code;
    dialog.showModal();
    field.focus();
  }

  function decorate() {
    document.querySelectorAll('.ai-assistant-code-block').forEach((block) => {
      const caption = block.querySelector('figcaption');
      if (!caption || caption.querySelector('.sky-console-open') || !/^\s*(js|javascript)\b/i.test(caption.textContent)) return;
      const button = element('button', 'sky-preview-open sky-console-open', t('Console', 'Console'));
      button.type = 'button';
      button.addEventListener('click', () => open(block.querySelector('code')?.textContent || ''));
      caption.append(button);
    });
    const menu = document.getElementById('ai-assistant-attach-menu');
    if (menu && !menu.querySelector('.sky-console-item')) {
      const item = element('button', 'ai-assistant-attach-item sky-console-item');
      item.type = 'button';
      item.setAttribute('role', 'menuitem');
      item.append(element('b', '', '>_'), element('span', '', t('Console JavaScript', 'JavaScript console')));
      item.addEventListener('click', () => open());
      menu.append(item);
    }
  }

  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; decorate(); });
  }).observe(document.body, { childList: true, subtree: true });
  decorate();
  window.DBSConsole = { open };
})();
