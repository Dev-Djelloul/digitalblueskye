// Sélecteur complet : tous les emojis (bibliothèque chargée à la première ouverture), emojis animés, GIF KLIPY et symboles.
// Sert aux réactions du blog et, avec l'option « icon », aux icônes de projet de l'assistant (stickers en plus, sans publicité).
(() => {
  const PICKER = "https://cdn.jsdelivr.net/npm/emoji-picker-element@1.30.2";
  const DATA = "https://cdn.jsdelivr.net/npm/emoji-picker-element-data@1.9.0";
  const NOTO = "https://fonts.gstatic.com/s/e/notoemoji/latest";
  const BATCH = 16;
  const KLIPY = "https://api.klipy.com/api/v1";
  // Seules ces adresses sont affichées comme images (même règle que l'API des commentaires).
  const KLIPY_MEDIA = /^https:\/\/static\d?\.klipy\.com?\/[^\s"'<>\\]+$/;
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
      ? { title: "Choose a reaction", iconTitle: "Choose an icon", noSticker: "No sticker found.", close: "Close", animated: "Animated", symbols: "Symbols", more: "Show more", error: "The emoji list could not be loaded.", remove: "Remove my reaction", noGif: "No GIF found.", ad: "Advertisement", gifError: "GIFs could not be loaded." }
      : { title: "Choisir une réaction", iconTitle: "Choisir une icône", noSticker: "Aucun sticker trouvé.", close: "Fermer", animated: "Animés", symbols: "Symboles", more: "Voir plus", error: "La liste des emojis n'a pas pu être chargée.", remove: "Retirer ma réaction", noGif: "Aucun GIF trouvé.", ad: "Publicité", gifError: "Les GIF n'ont pas pu être chargés." };

  const element = (tag, className, content) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  };

  const gifImage = (src, alt) => {
    const image = element("img", "reaction-gif");
    image.src = src;
    image.alt = alt;
    return image;
  };

  // Valeur enregistrée : un emoji ou un symbole, « gif:<code> » pour un emoji animé, ou l'adresse d'un GIF KLIPY.
  function render(target, value) {
    if (KLIPY_MEDIA.test(value)) {
      target.replaceChildren(gifImage(value, "GIF"));
      return;
    }
    const code = /^gif:([0-9a-f_]+)$/.exec(value)?.[1];
    if (!code) {
      target.textContent = value;
      return;
    }
    const alt = String.fromCodePoint(...code.split("_").map((part) => parseInt(part, 16)));
    target.replaceChildren(gifImage(`${NOTO}/${code}/512.webp`, alt));
  }

  let dialog = null;
  let tabList = [];
  let panelBox = null;
  let limitedGrid = null;
  let removeButton = null;
  let current = "";
  let onPick = () => {};
  let isLimited = false;
  let isIcon = false;
  let gifTab = null;
  let stickerTab = null;
  let gifKey = "";
  let gifKeyRequest = null;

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

  // La clé KLIPY n'est pas dans le code : l'API du site la transmet quand elle est configurée.
  function loadGifKey() {
    const base =
      String(window.DBS_API_BASE || "").trim() ||
      (window.location.hostname.startsWith("www.")
        ? `${window.location.protocol}//api.${window.location.hostname.slice(4)}`
        : "https://api.digitalblueskye.com");
    gifKeyRequest ||= fetch(`${base.replace(/\/+$/, "")}/gifs/config`)
      .then((response) => response.json())
      .then((data) => (gifKey = data.key || ""))
      .catch(() => "");
    return gifKeyRequest;
  }

  const showGifTab = () => {
    if (gifTab) gifTab.hidden = isLimited || !gifKey;
    if (stickerTab) stickerTab.hidden = !isIcon || !gifKey;
  };

  // Identifiant anonyme demandé par KLIPY, propre à ce navigateur.
  function customerId() {
    let id = localStorage.getItem("klipy:customer");
    if (!id) {
      id = crypto.randomUUID?.() || String(Math.random()).slice(2);
      localStorage.setItem("klipy:customer", id);
    }
    return id;
  }

  function gifChoice(item) {
    const file = (size) => item.file?.[size]?.webp?.url || item.file?.[size]?.gif?.url || "";
    const value = (isIcon && file("sm")) || file("xs") || file("sm");
    if (!KLIPY_MEDIA.test(value)) return null;
    const button = element("button", "reaction-dialog-choice");
    button.type = "button";
    const image = gifImage(file("sm") || value, item.title || "GIF");
    image.loading = "lazy";
    button.appendChild(image);
    button.addEventListener("click", () => pick(value));
    return button;
  }

  // Publicités KLIPY : demandées et affichées seulement si « Marketing et publicité » est accepté.
  function adsAllowed() {
    try {
      return Boolean(JSON.parse(localStorage.getItem("dbs_consent_v1"))?.marketing);
    } catch {
      return false;
    }
  }

  function adFrame(item) {
    if (!item.content) return null;
    const box = element("div", "reaction-dialog-ad");
    const frame = element("iframe");
    // Sans « allow-same-origin », l'annonce n'a accès ni au site ni à son stockage.
    frame.setAttribute("sandbox", "allow-scripts allow-popups allow-popups-to-escape-sandbox");
    frame.title = text().ad;
    frame.width = item.width;
    frame.height = item.height;
    frame.srcdoc = `<body style="margin:0">${item.content}</body>`;
    box.append(element("span", "", text().ad), frame);
    return box;
  }

  // KLIPY impose que la recherche parte du navigateur et que le champ affiche « Search KLIPY ».
  function gifPanel(panel, kind = "gifs") {
    const search = element("input", "reaction-dialog-search");
    search.type = "search";
    search.placeholder = "Search KLIPY";
    search.setAttribute("aria-label", "Search KLIPY");
    const grid = element("div", "reaction-dialog-grid is-gifs");
    const status = element("p", "reaction-dialog-status");
    const more = element("button", "reaction-dialog-more", text().more);
    more.type = "button";
    more.hidden = true;
    const credit = element("a", "reaction-dialog-credit", "Powered by KLIPY");
    credit.href = "https://klipy.com";
    credit.target = "_blank";
    credit.rel = "noopener noreferrer";
    let page = 1;
    let latest = 0;
    let timer = 0;

    const load = async (next) => {
      const request = ++latest;
      page = next ? page + 1 : 1;
      const query = search.value.trim();
      const params = new URLSearchParams({
        page,
        per_page: 24,
        customer_id: customerId(),
        locale: isEnglish() ? "uk" : "fr",
        content_filter: "high",
      });
      if (query) params.set("q", query);
      const ads = !isIcon && adsAllowed();
      if (ads) {
        // Tailles seules : aucune information sur l'appareil n'est ajoutée.
        params.set("ad-min-width", 50);
        params.set("ad-max-width", grid.clientWidth || 320);
        params.set("ad-min-height", 50);
        params.set("ad-max-height", 250);
      }
      try {
        const response = await fetch(`${KLIPY}/${encodeURIComponent(gifKey)}/${kind}/${query ? "search" : "trending"}?${params}`);
        const data = await response.json();
        if (request !== latest) return;
        if (!data.result) throw new Error("KLIPY");
        const items = (data.data?.data || [])
          .map((item) => (item.type !== "ad" ? gifChoice(item) : ads ? adFrame(item) : null))
          .filter(Boolean);
        if (next) grid.append(...items);
        else grid.replaceChildren(...items);
        more.hidden = !data.data?.has_next;
        status.textContent = grid.childElementCount ? "" : kind === "gifs" ? text().noGif : text().noSticker;
      } catch {
        if (request !== latest) return;
        more.hidden = true;
        status.textContent = text().gifError;
      }
    };

    search.addEventListener("input", () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => load(false), 500);
    });
    more.addEventListener("click", () => load(true));
    panel.replaceChildren(search, grid, status, more, credit);
    load(false);
  }

  function symbolPanel(panel) {
    const grid = element("div", "reaction-dialog-grid");
    SYMBOLS.forEach((symbol) => grid.appendChild(choice(symbol)));
    panel.replaceChildren(grid);
  }

  function build() {
    const labels = text();
    dialog = element("dialog", "reaction-dialog");
    dialog.setAttribute("aria-label", isIcon ? labels.iconTitle : labels.title);
    dialog.classList.toggle("is-icon", isIcon);
    const tabs = element("div", "reaction-dialog-tabs");
    const panels = element("div", "reaction-dialog-panels");
    const entries = [
      ["Emojis", emojiPanel],
      [labels.animated, animatedPanel],
      ["GIF", gifPanel],
      ["Stickers", (panel) => gifPanel(panel, "stickers")],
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
    [, , gifTab, stickerTab] = tabList;
    panelBox = panels;
    limitedGrid = element("div", "reaction-dialog-grid is-limited");
    removeButton = element("button", "reaction-dialog-more", labels.remove);
    removeButton.type = "button";
    removeButton.addEventListener("click", () => pick(current));
    dialog.append(tabs, panels, limitedGrid, removeButton);
    // Échap ne ferme que le sélecteur, pas ce qui se trouve derrière.
    dialog.addEventListener("keydown", (event) => event.stopPropagation());
    dialog.addEventListener("click", (event) => {
      event.stopPropagation();
      if (event.target === dialog) dialog.close();
    });
    document.body.appendChild(dialog);
    entries[0].show();
  }

  window.ReactionPicker = {
    render,
    // Adresse de l'image d'une valeur animée (emoji animé, GIF ou sticker), sinon « ».
    imageUrl(value) {
      if (KLIPY_MEDIA.test(value)) return value;
      const code = /^gif:([0-9a-f_]+)$/.exec(value)?.[1];
      return code ? `${NOTO}/${code}/512.webp` : "";
    },
    // « limited » réduit le choix à une liste { key, emoji } (commentaires enregistrés sur le serveur).
    // « icon » : choix d'une icône de projet.
    open(callback, selected = "", limited = null, { icon = false } = {}) {
      isIcon = icon;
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
      isLimited = Boolean(limited);
      tabList.forEach((tab) => (tab.hidden = isLimited));
      showGifTab();
      if (!isLimited) loadGifKey().then(showGifTab);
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
