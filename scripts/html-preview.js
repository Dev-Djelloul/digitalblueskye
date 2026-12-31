/* Aperçu d'un code HTML dans un cadre isolé : ni cookies, ni accès à la page, ni réseau. */
(() => {
  const en = (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const t = (fr, english) => (en ? english : fr);
  const POLICY = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; img-src data:; font-src data:">';
  const element = (tag, className, text) => Object.assign(document.createElement(tag), { className, textContent: text || '' });
  let dialog = null;
  let field = null;
  let frame = null;

  const render = () => { frame.srcdoc = POLICY + field.value; };

  // Le code tel qu'il est à l'écran, modifications comprises ; le nom vient du <title>.
  function download() {
    if (!field.value) return;
    const title = /<title[^>]*>([^<]*)<\/title>/i.exec(field.value)?.[1] || '';
    const name = title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
    const link = element('a', '');
    link.href = URL.createObjectURL(new Blob([field.value], { type: 'text/html;charset=utf-8' }));
    link.download = `${name || 'apercu'}.html`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  function build() {
    dialog = element('dialog', 'sky-preview');
    dialog.setAttribute('aria-label', t('Aperçu HTML', 'HTML preview'));
    field = element('textarea', 'sky-preview-code');
    field.spellcheck = false;
    field.placeholder = t('Colle ici ton code HTML.', 'Paste your HTML here.');
    frame = element('iframe', 'sky-preview-frame');
    frame.title = t('Aperçu', 'Preview');
    frame.setAttribute('sandbox', 'allow-scripts');
    const bar = element('div', 'sky-preview-bar');
    const button = (label, run) => {
      const node = element('button', 'sky-run-stop', label);
      node.type = 'button';
      node.addEventListener('click', run);
      return node;
    };
    bar.append(element('strong', '', t('Aperçu HTML', 'HTML preview')),
      button(t('Actualiser', 'Refresh'), render),
      button(t('Code', 'Code'), () => dialog.classList.toggle('shows-code')),
      button(t('Télécharger', 'Download'), download),
      button(t('Fermer', 'Close'), () => dialog.close()));
    dialog.append(bar, field, frame);
    document.body.append(dialog);
  }

  function open(code) {
    if (!dialog) build();
    if (typeof code === 'string') field.value = code;
    dialog.classList.toggle('shows-code', !field.value);
    render();
    dialog.showModal();
  }

  const looksLikeHtml = (block) => /^\s*(<!doctype html|<html|<body|<div|<section|<main|<style|<svg)/i.test(block.querySelector('code')?.textContent || '');

  function decorate() {
    document.querySelectorAll('.ai-assistant-code-block').forEach((block) => {
      const caption = block.querySelector('figcaption');
      if (!caption || caption.querySelector('.sky-preview-open') || !looksLikeHtml(block)) return;
      const button = element('button', 'sky-preview-open', t('Aperçu', 'Preview'));
      button.type = 'button';
      button.addEventListener('click', () => open(block.querySelector('code').textContent));
      caption.append(button);
    });
    const menu = document.getElementById('ai-assistant-attach-menu');
    if (menu && !menu.querySelector('.sky-preview-item')) {
      const item = element('button', 'ai-assistant-attach-item sky-preview-item');
      item.type = 'button';
      item.setAttribute('role', 'menuitem');
      item.append(element('b', '', '</>'), element('span', '', t('Aperçu HTML', 'HTML preview')));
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
  window.DBSPreview = { open };
})();
