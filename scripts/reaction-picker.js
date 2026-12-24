// Sélecteur complet : tous les emojis (bibliothèque chargée à la première ouverture), emojis animés et symboles.
(() => {
  const PICKER = "https://cdn.jsdelivr.net/npm/emoji-picker-element@1.30.2";
  const DATA = "https://cdn.jsdelivr.net/npm/emoji-picker-element-data@1.9.0";
  const NOTO = "https://fonts.gstatic.com/s/e/notoemoji/latest";
  const BATCH = 16;
  const ANIMATED = (
    "1f49c 2764_fe0f 1f525 1f389 1f600 1f602 1f60d 1f929 1f973 1f60e 1f92f 1f970 1f44d 1f44f 1f64c 1f4aa " +
    "1f91d 1f64f 1f440 1f9e0 1f680 2728 1f31f 2b50 1f308 1f30d 1f338 1f340 1f33f 1f98b 1f54a_fe0f 1f43c " +
    "1f431 1f984 1f419 1f355 1f35c 2615 1f37b 1f942 1f3b6 1f3b8 1f941 2708_fe0f 1f697 26f5 1f4a1 1f916 " +
    "1f4bb 1f4af 1f38a 1f388 1f381 1f3c6 1f4a5 1f4ab 1f30a 2744_fe0f 1f327_fe0f 26a1 1f30b 1f42c 1f422 1f41d"
  ).split(" ");
  const SYMBOLS = "✦ ✧ ✶ ✺ ❋ ❀ ✿ ❁ ☘ ❦ ♡ ♥ ❥ ☾ ☽ ☼ ☀ ☁ ❄ ⚡ ★ ☆ ✩ ✨ ♫ ♪ ♬ ♩ ✈ ⚓ ⛵ ⛰ ♨ ☕ ⚜ ☯ ☮ ∞ ✓ ✔ ➳ ➶ ◈ ◆ ◇ ● ○ ◎ ▲ △ ⬡ ⌘ ⚙ ✎ ✉ ☎ ⌛ ♛ ♞ ♠ ♣".split(" ");

  const isEnglish = () => (document.documentElement.lang || "").toLowerCase().startsWith("en");
  const text = () =>
    isEnglish()
      ? { title: "Choose a reaction", close: "Close", animated: "Animated", symbols: "Symbols", more: "Show more", error: "The emoji list could not be loaded.", remove: "Remove my reaction" }
      : { title: "Choisir une réaction", close: "Fermer", animated: "Animés", symbols: "Symboles", more: "Voir plus", error: "La liste des emojis n'a pas pu être chargée.", remove: "Retirer ma réaction" };

  const element = (tag, className, content) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  };

  // Valeur enregistrée : un emoji ou un symbole, ou « gif:<code> » pour un emoji animé.
  function render(target, value) {
    const code = /^gif:([0-9a-f_]+)$/.exec(value)?.[1];
    if (!code) {
      target.textContent = value;
      return;
    }
    const image = element("img", "reaction-gif");
    image.src = `${NOTO}/${code}/512.webp`;
    image.alt = String.fromCodePoint(...code.split("_").map((part) => parseInt(part, 16)));
    target.replaceChildren(image);
  }

  let dialog = null;
  let tabList = [];
  let panelBox = null;
  let limitedGrid = null;
  let removeButton = null;
  let current = "";
  let onPick = () => {};

  const pick = (value) => {
    dialog.close();
    onPick(value);
  };

  const choice = (value) => {
    const button = element("button", "reaction-dialog-choice");
    button.type = "button";
    render(button, value);
    button.addEventListener("click", () => pick(value));
    return button;
  };

  async function emojiPanel(panel) {
    const lang = isEnglish() ? "en" : "fr";
    try {
      const [{ default: Picker }, { default: i18n }] = await Promise.all([
        import(`${PICKER}/picker.js`),
        import(`${PICKER}/i18n/${lang}.js`),
      ]);
      const picker = new Picker({
        locale: lang,
        i18n,
        dataSource: lang === "en" ? `${DATA}/en/emojibase/data.json` : `${DATA}/fr/cldr/data.json`,
      });
      picker.addEventListener("emoji-click", (event) => pick(event.detail.unicode));
      panel.replaceChildren(picker);
    } catch {
      panel.textContent = text().error;
    }
  }

  function animatedPanel(panel) {
    const grid = element("div", "reaction-dialog-grid is-animated");
    const more = element("button", "reaction-dialog-more", text().more);
    more.type = "button";
    let shown = 0;
    const add = () => {
      ANIMATED.slice(shown, shown + BATCH).forEach((code) => grid.appendChild(choice(`gif:${code}`)));
      shown += BATCH;
      more.hidden = shown >= ANIMATED.length;
    };
    more.addEventListener("click", add);
    const credit = element("a", "reaction-dialog-credit", "Noto Animated Emoji © Google, CC BY 4.0");
    credit.href = "https://googlefonts.github.io/noto-emoji-animation/";
    credit.target = "_blank";
    credit.rel = "noopener noreferrer";
    add();
    panel.replaceChildren(grid, more, credit);
  }

  function symbolPanel(panel) {
    const grid = element("div", "reaction-dialog-grid");
    SYMBOLS.forEach((symbol) => grid.appendChild(choice(symbol)));
    panel.replaceChildren(grid);
  }

  function build() {
    const labels = text();
    dialog = element("dialog", "reaction-dialog");
    dialog.setAttribute("aria-label", labels.title);
    const tabs = element("div", "reaction-dialog-tabs");
    const panels = element("div", "reaction-dialog-panels");
    const entries = [
      ["Emojis", emojiPanel],
      [labels.animated, animatedPanel],
      [labels.symbols, symbolPanel],
    ].map(([label, fill]) => {
      const tab = element("button", "reaction-dialog-tab", label);
      tab.type = "button";
      const panel = element("div", "reaction-dialog-panel", "…");
      let filled = false;
      const show = () => {
        entries.forEach((entry) => {
          entry.panel.hidden = entry.panel !== panel;
          entry.tab.setAttribute("aria-pressed", String(entry.tab === tab));
        });
        if (!filled) fill(panel);
        filled = true;
      };
      tab.addEventListener("click", show);
      tabs.appendChild(tab);
      panels.appendChild(panel);
      return { tab, panel, show };
    });
    const close = element("button", "reaction-dialog-close", "✕");
    close.type = "button";
    close.setAttribute("aria-label", labels.close);
    close.addEventListener("click", () => dialog.close());
    tabs.appendChild(close);
    tabList = entries.map((entry) => entry.tab);
    panelBox = panels;
    limitedGrid = element("div", "reaction-dialog-grid is-limited");
    removeButton = element("button", "reaction-dialog-more", labels.remove);
    removeButton.type = "button";
    removeButton.addEventListener("click", () => pick(current));
    dialog.append(tabs, panels, limitedGrid, removeButton);
    dialog.addEventListener("click", (event) => {
      event.stopPropagation();
      if (event.target === dialog) dialog.close();
    });
    document.body.appendChild(dialog);
    entries[0].show();
  }

  window.ReactionPicker = {
    render,
    // « limited » réduit le choix à une liste { key, emoji } (commentaires enregistrés sur le serveur).
    open(callback, selected = "", limited = null) {
      if (dialog && dialog.dataset.lang !== String(isEnglish())) {
        dialog.remove();
        dialog = null;
      }
      if (!dialog) {
        build();
        dialog.dataset.lang = String(isEnglish());
      }
      onPick = callback;
      current = selected;
      removeButton.hidden = !selected;
      panelBox.hidden = Boolean(limited);
      limitedGrid.hidden = !limited;
      tabList.forEach((tab) => (tab.hidden = Boolean(limited)));
      limitedGrid.replaceChildren(
        ...(limited || []).map(({ key, emoji }) => {
          const button = element("button", "reaction-dialog-choice", emoji);
          button.type = "button";
          button.setAttribute("aria-pressed", String(key === selected));
          button.addEventListener("click", () => pick(key));
          return button;
        }),
      );
      dialog.showModal();
    },
  };
})();
