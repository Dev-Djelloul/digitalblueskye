/*
 * Fenêtres de l'assistant et du profil (confirmation, saisie, icône de projet).
 * Remplacent alert(), confirm() et prompt() du navigateur. Styles : styles/sky-dialog.css.
 */
(function () {
  const PROJECT_EMOJIS = ['🚀', '💡', '🎯', '📚', '🧪', '🎨', '💼', '📈', '🌍', '🎵', '📷', '✈️', '🏠', '🍀', '⭐', '🤖'];
  let cancelCurrent = null;
  let pickerRequest = null;

  // Sélecteur du blog (emojis, stickers et GIF), chargé à la première demande.
  function loadPicker() {
    pickerRequest ||= new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '/scripts/reaction-picker.js?v=icon-1';
      script.onload = () => resolve(window.ReactionPicker);
      script.onerror = () => { pickerRequest = null; script.remove(); reject(new Error('picker')); };
      document.head.append(script);
    });
    return pickerRequest;
  }

  const t = (fr, en) => ((document.documentElement.lang || '').toLowerCase().startsWith('en') ? en : fr);

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    // Espaces insécables : pas de « ? » ou de « » » seul en début de ligne.
    if (text) node.textContent = text.replace(/ (?=[?!:;»])|(?<=«) /g, '\u00a0');
    return node;
  }

  function button(className, label, type = 'button') {
    const node = element('button', `sky-dialog-btn ${className}`, label);
    node.type = type;
    return node;
  }

  // Résout avec la valeur de readValue(), ou null si la personne annule.
  function open({ title, message, note, content, confirmLabel, cancelLabel, danger = false, focus, readValue = () => true, canConfirm }) {
    cancelCurrent?.();
    return new Promise((resolve) => {
      const dialog = element('dialog', 'sky-dialog');
      const form = element('form', 'sky-dialog-panel');
      const heading = element('h2', 'sky-dialog-title', title);
      heading.id = 'sky-dialog-title';
      dialog.setAttribute('aria-labelledby', heading.id);
      form.append(heading);
      if (message) {
        const text = element('p', 'sky-dialog-message', message);
        text.id = 'sky-dialog-message';
        dialog.setAttribute('aria-describedby', text.id);
        form.append(text);
      }
      if (content) form.append(content);
      if (note) form.append(element('p', 'sky-dialog-note', note));

      const cancel = button('', cancelLabel || t('Annuler', 'Cancel'));
      const confirm = button(danger ? 'is-danger' : 'is-primary', confirmLabel || t('Confirmer', 'Confirm'), 'submit');
      const actions = element('div', 'sky-dialog-actions');
      actions.append(cancel, confirm);
      form.append(actions);
      dialog.append(form);

      const finish = (value) => {
        if (!dialog.isConnected) return;
        cancelCurrent = null;
        dialog.close();
        dialog.remove();
        resolve(value);
      };
      cancelCurrent = () => finish(null);
      const refresh = () => { confirm.disabled = canConfirm ? !canConfirm() : false; };

      cancel.addEventListener('click', () => finish(null));
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!confirm.disabled) finish(readValue());
      });
      form.addEventListener('input', refresh);
      form.addEventListener('sky-dialog-finish', (event) => finish(event.detail));
      dialog.addEventListener('cancel', (event) => { event.preventDefault(); finish(null); });
      dialog.addEventListener('mousedown', (event) => { if (event.target === dialog) finish(null); });
      // Échap ne doit fermer que cette fenêtre, pas les panneaux situés derrière.
      dialog.addEventListener('keydown', (event) => event.stopPropagation());

      document.body.append(dialog);
      refresh();
      dialog.showModal();
      (focus || (danger ? cancel : confirm)).focus();
      focus?.select?.();
    });
  }

  async function confirm(options) {
    return (await open(options)) === true;
  }

  function field(label, value, maxLength) {
    const wrapper = element('label', 'sky-dialog-field');
    // Au-delà de 300 caractères, une zone de plusieurs lignes.
    const long = maxLength > 300;
    const input = element(long ? 'textarea' : 'input');
    if (long) {
      input.rows = 8;
      input.style.width = '100%';
      input.style.resize = 'vertical';
    } else input.type = 'text';
    input.autocomplete = 'off';
    input.value = value;
    if (maxLength) input.maxLength = maxLength;
    wrapper.append(element('span', '', label), input);
    return { wrapper, input };
  }

  function prompt({ title, label, value = '', maxLength = 120, confirmLabel }) {
    const { wrapper, input } = field(label, value, maxLength);
    const clean = () => maxLength > 300 ? input.value.trim() : input.value.replace(/\s+/g, ' ').trim();
    return open({
      title,
      content: wrapper,
      confirmLabel: confirmLabel || t('Enregistrer', 'Save'),
      focus: input,
      readValue: clean,
      canConfirm: () => Boolean(clean())
    });
  }

  // Résout avec { icon }, { icon, image }, { importImage: true }, ou null si rien ne change.
  function projectIcon({ icon, image, cleanIcon }) {
    const content = element('div', 'sky-dialog-icon');
    const preview = element('div', 'sky-dialog-icon-preview');
    preview.setAttribute('aria-hidden', 'true');
    const { wrapper, input } = field(t('Lettre ou emoji', 'Letter or emoji'), icon);
    const choices = element('div', 'sky-dialog-emojis');
    let touched = false;
    let currentImage = image;

    const show = () => {
      if (currentImage) {
        const picture = element('img');
        picture.src = currentImage;
        picture.alt = '';
        preview.replaceChildren(picture);
      } else {
        preview.textContent = cleanIcon(input.value);
      }
      choices.querySelectorAll('button').forEach((choice) => {
        choice.setAttribute('aria-pressed', String(!currentImage && choice.textContent === input.value));
      });
    };

    PROJECT_EMOJIS.forEach((emoji) => {
      const choice = element('button', '', emoji);
      choice.type = 'button';
      choice.addEventListener('click', () => {
        input.value = emoji;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
      choices.append(choice);
    });
    input.addEventListener('input', () => { touched = true; currentImage = ''; show(); });

    const browse = button('sky-dialog-upload', t('Tous les emojis, stickers et GIF', 'All emojis, stickers and GIFs'));
    const status = element('p', 'sky-dialog-note');
    status.setAttribute('role', 'status');
    browse.addEventListener('click', async () => {
      try {
        const picker = await loadPicker();
        status.textContent = '';
        if (!browse.isConnected) return;
        picker.open((value) => {
          const url = picker.imageUrl(value);
          if (!url) input.value = value;
          input.dispatchEvent(new Event('input', { bubbles: true }));
          currentImage = url;
          show();
        }, '', null, { icon: true });
      } catch {
        status.textContent = t("Le sélecteur n'a pas pu être chargé. Réessayez.", 'The picker could not be loaded. Please try again.');
      }
    });

    const upload = button('sky-dialog-upload', t('Importer une image', 'Upload an image'));
    upload.addEventListener('click', () => {
      upload.dispatchEvent(new CustomEvent('sky-dialog-finish', { bubbles: true, detail: { importImage: true } }));
    });

    const row = element('div', 'sky-dialog-icon-row');
    row.append(preview, wrapper);
    content.append(row, choices, browse, upload, status);
    show();
    return open({
      title: t('Icône du projet', 'Project icon'),
      content,
      confirmLabel: t('Enregistrer', 'Save'),
      focus: input,
      readValue: () => (touched ? { icon: cleanIcon(input.value), image: currentImage } : null),
      canConfirm: () => Boolean(input.value.trim())
    });
  }

  window.DBSDialog = { confirm, prompt, projectIcon };
})();
