document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("inspirationGrid");
  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll(".inspiration-card"));
  const order = new Map(cards.map((card, index) => [card, index]));
  const categoryChips = document.querySelectorAll(".filter-chip[data-filter]");
  const countryPills = document.querySelectorAll("#countryPills [data-country]");
  const yearPills = document.getElementById("yearPills");
  const yearNone = document.getElementById("yearNone");
  const sortSelect = document.getElementById("inspirationSort");
  const favOnly = document.getElementById("favOnly");
  const resetButton = document.getElementById("inspirationReset");
  const countEl = document.getElementById("filterCount");
  const params = new URLSearchParams(window.location.search);

  const store = {
    get(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        /* stockage indisponible */
      }
    },
  };

  const PAGE_SIZE = 12;
  const pager = document.createElement("nav");
  pager.className = "inspiration-pages";
  pager.setAttribute("aria-label", "Pages");
  grid.after(pager);
  let filterKey;

  const validSorts = ["default", "recent", "oldest", "alpha"];
  const favorites = new Set(store.get("inspirationsFavorites", []));
  const state = {
    category: params.get("filtre") || "all",
    country: params.get("pays") || "",
    year: params.get("annee") || "",
    fav: params.get("favoris") === "1",
    sort: params.get("tri") || store.get("inspirationsSort", "default"),
    query: params.get("q") || "",
    page: Math.max(1, parseInt(params.get("page"), 10) || 1),
    list: store.get("inspirationsView", "grid") === "list",
  };
  if (!validSorts.includes(state.sort)) state.sort = "default";

  const yearOf = (card) => (card.dataset.date || "").slice(0, 4);

  const years = Array.from(new Set(cards.map(yearOf).filter(Boolean))).sort().reverse();
  years.forEach((year) => {
    const pill = document.createElement("button");
    pill.className = "filter-pill";
    pill.type = "button";
    pill.dataset.year = year;
    pill.textContent = year;
    yearPills.insertBefore(pill, yearNone);
  });
  if (!cards.some((card) => !card.dataset.date)) yearNone.hidden = true;
  const allYearPills = yearPills.querySelectorAll("[data-year]");

  const searchInput = document.getElementById("inspirationSearch");
  const viewButton = document.getElementById("inspirationView");
  const emptyEl = document.getElementById("inspirationEmpty");
  const normalize = (text) =>
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const words = (text) => normalize(text).split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
  const places = {
    es: "Espagne Spain España Europe",
    se: "Suède Sweden Scandinavie Scandinavia Europe",
    tr: "Turquie Turkey Türkiye Europe Asie Asia",
    ie: "Irlande Ireland Europe",
    gb: "Royaume-Uni United Kingdom UK Angleterre England Europe",
    pl: "Pologne Poland Polska Europe",
    ua: "Ukraine Europe",
    ru: "Russie Russia Europe",
    in: "Inde India Asie Asia",
    jp: "Japon Japan Asie Asia",
    kh: "Cambodge Cambodia Asie Asia",
    th: "Thaïlande Thailand Asie Asia",
    om: "Oman Asie Asia Arabie Arabia Moyen-Orient Middle East",
    world: "Monde World",
  };
  const categories = { voyage: "Travel", musique: "Music", videos: "Vidéos", cuisine: "Food", chanson: "Song", instrumental: "Instrumental" };
  const entries = [];
  const haystack = (card) => {
    const { slug, country = "", date, category = "" } = card.dataset;
    return [
      slug,
      date,
      category,
      card.textContent,
      ...category.split(" ").map((name) => categories[name]),
      ...country.split(" ").flatMap((code) => [code, places[code]]),
      ...entries.flatMap((list) => [list[slug]?.title, list[slug]?.lead, list[slug]?.adventure]),
      ...Array.from(card.querySelectorAll("img"), (img) => img.alt),
    ].join(" ");
  };
  const unspaced = /[\u3040-\u30ff\u3400-\u9fff]/;
  const found = (text) => {
    const list = words(text);
    const joined = list.join(" ");
    return (word) => (unspaced.test(word) ? joined.includes(word) : list.some((item) => item.startsWith(word)));
  };

  function matches(card) {
    if (state.category !== "all" && !(card.dataset.category || "").split(" ").includes(state.category)) return false;
    if (state.country && !(card.dataset.country || "").split(" ").includes(state.country)) return false;
    if (state.year === "none" && card.dataset.date) return false;
    if (state.year && state.year !== "none" && yearOf(card) !== state.year) return false;
    if (state.fav && !favorites.has(card.dataset.slug)) return false;
    if (state.query && !words(state.query).every(found(haystack(card)))) return false;
    return true;
  }

  function compare(a, b) {
    const indexA = order.get(a);
    const indexB = order.get(b);
    if (state.sort === "alpha") {
      return a.dataset.slug.localeCompare(b.dataset.slug) || indexA - indexB;
    }
    if (state.sort === "recent" || state.sort === "oldest") {
      const dateA = a.dataset.date;
      const dateB = b.dataset.date;
      if (!dateA && !dateB) return indexA - indexB;
      if (!dateA) return 1;
      if (!dateB) return -1;
      const diff = dateA.localeCompare(dateB);
      return (state.sort === "recent" ? -diff : diff) || indexA - indexB;
    }
    return indexA - indexB;
  }

  function mark(buttons, isActive) {
    buttons.forEach((button) => {
      const active = isActive(button);
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function updateUrl() {
    const next = new URLSearchParams();
    if (state.category !== "all") next.set("filtre", state.category);
    if (state.country) next.set("pays", state.country);
    if (state.year) next.set("annee", state.year);
    if (state.fav) next.set("favoris", "1");
    if (state.sort !== "default") next.set("tri", state.sort);
    if (state.query) next.set("q", state.query);
    if (state.page > 1) next.set("page", state.page);
    const query = next.toString();
    window.history.replaceState(null, "", window.location.pathname + (query ? `?${query}` : ""));
  }

  function renderPager(total) {
    const button = (label, page, name) => {
      const pill = document.createElement("button");
      pill.className = "filter-pill";
      pill.type = "button";
      pill.textContent = label;
      pill.setAttribute("aria-label", name);
      pill.disabled = page < 1 || page > total;
      if (label === String(state.page)) {
        pill.classList.add("is-active");
        pill.setAttribute("aria-current", "page");
      }
      pill.addEventListener("click", () => {
        state.page = page;
        render();
        grid.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      return pill;
    };
    const numbers = Array.from({ length: total }, (_, i) => button(String(i + 1), i + 1, `Page ${i + 1}`));
    const en = document.documentElement.lang === "en";
    const previous = button("←", state.page - 1, en ? "Previous page" : "Page précédente");
    const following = button("→", state.page + 1, en ? "Next page" : "Page suivante");
    pager.replaceChildren(...(total > 1 ? [previous, ...numbers, following] : []));
  }

  function render() {
    const key = JSON.stringify([state.category, state.country, state.year, state.fav, state.query, state.sort]);
    if (filterKey !== undefined && key !== filterKey) state.page = 1;
    filterKey = key;
    const sorted = cards.slice().sort(compare);
    const shown = sorted.filter(matches);
    const total = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
    state.page = Math.min(state.page, total);
    const current = new Set(shown.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE));
    sorted.forEach((card) => {
      grid.appendChild(card);
      card.classList.toggle("is-hidden", !current.has(card));
    });
    const visible = shown.length;
    renderPager(total);
    countEl.textContent = visible;
    emptyEl.hidden = visible > 0;
    const countLabel = document.getElementById("filterCountLabel");
    const singular = visible === 1;
    countLabel.setAttribute("data-i18n", singular ? "inspirations.countOne" : "inspirations.countLabel");
    countLabel.textContent = singular ? "inspiration" : "inspirations";
    grid.classList.toggle("is-list", state.list);
    viewButton.setAttribute("aria-pressed", String(state.list));
    viewButton.classList.toggle("is-active", state.list);
    viewButton.setAttribute("data-i18n", state.list ? "inspirations.viewGrid" : "inspirations.viewList");
    viewButton.textContent = document.documentElement.lang === "en" ? (state.list ? "Grid view" : "List view") : state.list ? "Vue grille" : "Vue liste";
    mark(categoryChips, (b) => b.dataset.filter === state.category);
    mark(countryPills, (b) => b.dataset.country === state.country);
    mark(allYearPills, (b) => b.dataset.year === state.year);
    favOnly.classList.toggle("is-active", state.fav);
    favOnly.setAttribute("aria-pressed", String(state.fav));
    sortSelect.value = state.sort;
    updateUrl();
    document.dispatchEvent(new CustomEvent("inspirations:filter", { detail: { category: state.category } }));
  }

  categoryChips.forEach((chip) =>
    chip.addEventListener("click", () => {
      state.category = chip.dataset.filter || "all";
      render();
    }),
  );
  countryPills.forEach((pill) =>
    pill.addEventListener("click", () => {
      state.country = pill.dataset.country;
      render();
    }),
  );
  allYearPills.forEach((pill) =>
    pill.addEventListener("click", () => {
      state.year = pill.dataset.year;
      render();
    }),
  );
  sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value;
    store.set("inspirationsSort", state.sort);
    render();
  });
  searchInput.value = state.query;
  searchInput.addEventListener("input", () => {
    state.query = searchInput.value.trim();
    render();
  });
  viewButton.addEventListener("click", () => {
    state.list = !state.list;
    store.set("inspirationsView", state.list ? "list" : "grid");
    render();
  });
  favOnly.addEventListener("click", () => {
    state.fav = !state.fav;
    render();
  });
  resetButton.addEventListener("click", () => {
    state.category = "all";
    state.country = "";
    state.year = "";
    state.fav = false;
    state.sort = "default";
    state.query = "";
    searchInput.value = "";
    store.set("inspirationsSort", state.sort);
    render();
  });

  grid.querySelectorAll("[data-fav]").forEach((star) => {
    const slug = star.dataset.fav;
    star.setAttribute("aria-pressed", String(favorites.has(slug)));
    star.addEventListener("click", () => {
      if (favorites.has(slug)) favorites.delete(slug);
      else favorites.add(slug);
      store.set("inspirationsFavorites", Array.from(favorites));
      star.setAttribute("aria-pressed", String(favorites.has(slug)));
      render();
    });
  });

  render();

  Promise.all(["fr", "en"].map((lang) => fetch(`/translations/${lang}.json`).then((response) => response.json())))
    .then((data) => {
      entries.push(...data.map((translations) => translations.inspirationPages.entries));
      if (state.query) render();
    })
    .catch(() => {});
});
