(() => {
  const seasons = {
    fr: { winter: "Hiver", autumn: "Automne", spring: "Printemps", summer: "Été" },
    en: { winter: "Winter", autumn: "Autumn", spring: "Spring", summer: "Summer" },
  };

  function formatInspirationDates(scope) {
    const lang = document.documentElement.lang === "en" ? "en" : "fr";
    const formatter = new Intl.DateTimeFormat(lang, { month: "long", year: "numeric" });
    scope.querySelectorAll("time[data-date-format]").forEach((time) => {
      const value = time.getAttribute("datetime");
      const season = time.dataset.season;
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

  window.formatInspirationDates = formatInspirationDates;
  document.addEventListener("DOMContentLoaded", () => {
    formatInspirationDates(document);
    new MutationObserver(() => formatInspirationDates(document)).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"],
    });
  });
})();
