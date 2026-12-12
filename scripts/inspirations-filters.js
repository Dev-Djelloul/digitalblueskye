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

  const validSorts = ["default", "recent", "oldest", "alpha"];
  const favorites = new Set(store.get("inspirationsFavorites", []));
  const state = {
    category: params.get("filtre") || "all",
    country: params.get("pays") || "",
    year: params.get("annee") || "",
    fav: params.get("favoris") === "1",
    sort: params.get("tri") || store.get("inspirationsSort", "default"),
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

  const seasons = {
    fr: { winter: "Hiver", autumn: "Automne" },
    en: { winter: "Winter", autumn: "Autumn" },
  };

  function formatDates() {
    const lang = document.documentElement.lang === "en" ? "en" : "fr";
    const formatter = new Intl.DateTimeFormat(lang, { month: "long", year: "numeric" });
    grid.querySelectorAll(".card-date").forEach((time) => {
      const value = time.getAttribute("datetime");
      const season = time.closest(".inspiration-card").dataset.season;
      if (season) {
        time.textContent = `${seasons[lang][season]} ${value.slice(0, 4)}`;
      } else if (value.length === 4) {
        time.textContent = value;
      } else {
        const date = new Date(`${value.length === 7 ? `${value}-01` : value}T12:00:00`);
        if (!Number.isNaN(date.getTime())) time.textContent = formatter.format(date);
      }
    });
  }

  function matches(card) {
    const categories = (card.dataset.category || "").split(" ");
    if (state.category !== "all" && !categories.includes(state.category)) return false;
    if (state.country && card.dataset.country !== state.country) return false;
    if (state.year === "none" && card.dataset.date) return false;
    if (state.year && state.year !== "none" && yearOf(card) !== state.year) return false;
    if (state.fav && !favorites.has(card.dataset.slug)) return false;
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
    const query = next.toString();
    window.history.replaceState(null, "", window.location.pathname + (query ? `?${query}` : ""));
  }

  function render() {
    let visible = 0;
    cards.slice().sort(compare).forEach((card) => {
      grid.appendChild(card);
      const show = matches(card);
      card.classList.toggle("is-hidden", !show);
      if (show) visible += 1;
    });
    countEl.textContent = visible;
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

  new MutationObserver(formatDates).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  formatDates();
  render();
});
