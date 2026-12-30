/* Consignes personnelles du compagnon actif (Profil › Compagnon). */
(() => {
  const form = document.querySelector('[data-companion-notes]');
  if (!form) return;
  const en = (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const t = (fr, english) => (en ? english : fr);
  const label = form.querySelector('label');
  const field = form.querySelector('textarea');
  const button = form.querySelector('button');
  const status = form.querySelector('[role="status"]');
  form.querySelector('.pf-hint').textContent = t('Sa méthode, son ton, ce qu’il doit toujours ou jamais faire. 4 000 caractères au plus, sans mot de passe ni clé.', 'Its method, tone, what it must always or never do. 4,000 characters at most, no password or key.');
  button.textContent = t('Enregistrer', 'Save');
  let current = null;
  let notes = null;

  async function request(body) {
    const base = window.DBSAuth?.API_BASE || 'https://api.digitalblueskye.com';
    const response = await fetch(`${base}/ai/companions`, {
      method: body ? 'POST' : 'GET',
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || 'unavailable');
    return data;
  }

  function show() {
    label.textContent = t(`Consignes de ${current.name}`, `Instructions for ${current.name}`);
    field.value = notes[current.key] || '';
    status.textContent = '';
    form.hidden = false;
  }

  let loading = null;
  document.addEventListener('dbs:companion', async (event) => {
    const changed = current?.key !== event.detail.key;
    current = event.detail;
    if (notes) { if (changed) show(); return; }
    try {
      loading ||= request();
      notes = (await loading).notes || {};
      show();
    } catch (_) {
      loading = null;
      form.hidden = true;
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const { key } = current;
    button.disabled = true;
    try {
      notes[key] = (await request({ companion: key, notes: field.value })).notes;
      status.textContent = t('Enregistré.', 'Saved.');
    } catch (error) {
      status.textContent = error.message === 'secret_refused'
        ? t('Retire le mot de passe ou la clé.', 'Remove the password or key.')
        : t('Enregistrement impossible.', 'Could not save.');
    }
    button.disabled = false;
  });
})();
