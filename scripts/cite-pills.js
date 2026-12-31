/*
 * Dans les réponses, les repères « [S1] » deviennent des pastilles. Le texte
 * d'origine est gardé à part pour les exports.
 */
(() => {
  const MARK = /\[S(\d{1,3})\](?!\()/g;
  const ZONE = '.ai-assistant-message-bot .ai-assistant-message-content';

  function decorate(zone) {
    // Un mot en code qui n'est qu'un repère devient une pastille ; les blocs de code restent intacts.
    zone.querySelectorAll('code').forEach((code) => {
      const text = code.textContent.trim();
      if (!code.closest('pre') && /^(\[S\d{1,3}\])+$/.test(text)) code.replaceWith(document.createTextNode(text));
    });
    const walker = document.createTreeWalker(zone, NodeFilter.SHOW_TEXT);
    const found = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (/\[S\d{1,3}\]/.test(node.nodeValue) && !node.parentElement.closest('code, pre')) found.push(node);
    }
    found.forEach((node) => {
      const parts = node.nodeValue.split(MARK);
      if (parts.length < 2) return;
      node.replaceWith(...parts.map((part, index) => {
        if (index % 2 === 0) return document.createTextNode(part);
        const pill = document.createElement('sup');
        pill.className = 'sky-cite';
        pill.textContent = part;
        pill.title = `Source ${part}`;
        return pill;
      }));
    });
  }

  const scan = () => document.querySelectorAll(ZONE).forEach(decorate);
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true, characterData: true });
  scan();
})();
