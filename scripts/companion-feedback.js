/*
 * 👍 👎 sous les réponses : le compagnon actif propose une consigne, ajoutée
 * seulement si la personne la valide.
 */
(() => {
  const en = () => (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const t = (fr, english) => (en() ? english : fr);
  const NAMES = { skye: 'Skye', pilot: 'Pilot', builder: 'Builder', scout: 'Scout', muse: 'Muse', guardian: 'Guardian' };
  const MAX = 4000;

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

  async function rate(button, rating) {
    const note = button.parentElement.querySelector('.sky-rate-note');
    const companion = window.DBSAuth?.getAssistantPreferences?.()?.companion || 'skye';
    const name = NAMES[companion] || 'Skye';
    const reason = await window.DBSDialog?.prompt({
      title: rating === 'up' ? t('Qu’est-ce qui t’a plu ?', 'What did you like?') : t('Qu’est-ce qui a manqué ?', 'What was missing?'),
      label: t(`${name} en tirera une consigne à valider`, `${name} will draft an instruction for you to check`),
      maxLength: 1000,
      confirmLabel: t('Proposer une consigne', 'Draft an instruction')
    });
    if (!reason) return;
    button.setAttribute('aria-pressed', 'true');
    note.textContent = t('Proposition en cours…', 'Drafting…');
    try {
      const answer = button.closest('.ai-assistant-message, [class*="bubble"]')?.querySelector('.ai-assistant-message-content')?.innerText || '';
      const { suggestion } = await request('/ai/companions/suggest', { companion, rating, reason, answer: answer.slice(0, 3000) });
      if (!suggestion) { note.textContent = t('Rien de nouveau à retenir.', 'Nothing new to keep.'); return; }
      // Annuler refuse la consigne ; le texte reste modifiable avant d'accepter.
      const accepted = await window.DBSDialog.prompt({
        title: t(`Nouvelle consigne pour ${name}`, `New instruction for ${name}`),
        label: t('Modifie-la si besoin, ou annule pour la refuser', 'Edit it if needed, or cancel to refuse it'),
        value: suggestion, maxLength: 500, confirmLabel: t('Ajouter', 'Add')
      });
      if (!accepted) { note.textContent = t('Consigne refusée.', 'Instruction refused.'); return; }
      const current = (await request('/ai/companions')).notes?.[companion] || '';
      // Une ligne vide après le texte libre ; les consignes ajoutées restent groupées.
      const gap = /(^|\n)- [^\n]*$/.test(current) ? '\n' : '\n\n';
      const notes = current ? `${current}${gap}- ${accepted}` : `- ${accepted}`;
      if (notes.length > MAX) { note.textContent = t('Consignes pleines : allège-les dans Profil › Compagnon.', 'Instructions are full: trim them in Profile › Companion.'); return; }
      await request('/ai/companions', { companion, notes });
      note.textContent = t(`Ajoutée aux consignes de ${name}.`, `Added to ${name}’s instructions.`);
    } catch (_) {
      note.textContent = t('Proposition impossible.', 'Could not draft it.');
    }
  }

  function decorate(row) {
    if (row.querySelector('.sky-rate') || !window.DBSAuth?.isAuthenticated?.()) return;
    const box = document.createElement('span');
    box.className = 'sky-rate';
    for (const [rating, icon, label] of [['up', '👍', t('Bonne réponse', 'Good answer')], ['down', '👎', t('Réponse à améliorer', 'Needs work')]]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = icon;
      button.title = label;
      button.setAttribute('aria-label', label);
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => rate(button, rating));
      box.append(button);
    }
    const note = document.createElement('span');
    note.className = 'sky-rate-note';
    note.setAttribute('role', 'status');
    box.append(note);
    row.append(box);
  }

  const scan = () => document.querySelectorAll('.ai-assistant-message-bot .ai-assistant-bubble-actions-left').forEach(decorate);
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  scan();
})();
