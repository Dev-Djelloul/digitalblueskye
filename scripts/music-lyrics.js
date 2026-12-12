document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".music-lyrics-body").forEach((body) => {
    const tabs = body.querySelectorAll("[data-lyrics-view]");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        body.dataset.view = tab.dataset.lyricsView;
        tabs.forEach((other) => {
          const active = other === tab;
          other.classList.toggle("is-active", active);
          other.setAttribute("aria-pressed", String(active));
        });
      });
    });
  });
});
