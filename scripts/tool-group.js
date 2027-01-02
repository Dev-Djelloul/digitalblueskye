/*
 * Menu « + » : l'aperçu HTML, la console et le terminal sous une seule entrée « Développeur »,
 * ouverte au survol (ou au clic sur écran tactile). Styles : styles/sky-dialog.css.
 */
(function () {
  const ITEMS = ['.sky-preview-item', '.sky-console-item', '.sky-terminal-item'];
  const t = (fr, en) => ((document.documentElement.lang || '').toLowerCase().startsWith('en') ? en : fr);

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function group() {
    const menu = document.getElementById('ai-assistant-attach-menu');
    if (!menu) return;
    const loose = ITEMS.map((selector) => menu.querySelector(`:scope > ${selector}`)).filter(Boolean);
    if (!loose.length) return;
    let list = menu.querySelector('.sky-tools-list');
    if (!list) {
      const wrapper = element('div', 'sky-tools');
      const toggle = element('button', 'ai-assistant-attach-item sky-tools-toggle');
      toggle.type = 'button';
      toggle.setAttribute('role', 'menuitem');
      toggle.setAttribute('aria-haspopup', 'true');
      toggle.append(element('b', '', '</>'), element('span', '', t('Développeur', 'Developer')), element('i', '', '›'));
      toggle.addEventListener('click', () => wrapper.classList.toggle('is-open'));
      list = element('div', 'sky-tools-list');
      list.setAttribute('role', 'menu');
      wrapper.append(toggle, list);
      menu.append(wrapper);
    }
    // Réordonner n'a lieu qu'à l'arrivée d'une entrée, sinon l'observateur tournerait en boucle.
    list.append(...loose);
    list.append(...ITEMS.map((selector) => list.querySelector(`:scope > ${selector}`)).filter(Boolean));
  }

  new MutationObserver(group).observe(document.body, { childList: true, subtree: true });
  group();
})();
