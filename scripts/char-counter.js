/*
 * Sous chaque champ long : caractères utilisés et restants, d'après son maxlength.
 */
(() => {
  const en = () => (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const SELECTOR = 'textarea[maxlength], input[maxlength]';

  function attach(field) {
    const max = field.maxLength;
    if (field.dataset.counted || max < 300) return;
    field.dataset.counted = '1';
    const counter = document.createElement('span');
    counter.className = 'char-counter';
    const update = () => {
      const used = field.value.length;
      const format = (n) => n.toLocaleString(en() ? 'en-GB' : 'fr-FR');
      counter.textContent = en()
        ? `${format(used)} / ${format(max)} characters · ${format(Math.max(max - used, 0))} left`
        : `${format(used)} / ${format(max)} caractères · reste ${format(Math.max(max - used, 0))}`;
      counter.classList.toggle('is-low', max - used < max * 0.1);
    };
    // Les pages remplissent aussi les champs par le code : on suit la valeur elle-même.
    const native = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value');
    Object.defineProperty(field, 'value', {
      configurable: true,
      get: () => native.get.call(field),
      set: (value) => { native.set.call(field, value); update(); }
    });
    field.addEventListener('input', update);
    field.form?.addEventListener('reset', () => setTimeout(update));
    field.after(counter);
    update();
  }

  const scan = () => document.querySelectorAll(SELECTOR).forEach(attach);
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  scan();
})();
