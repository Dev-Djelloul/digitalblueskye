document.addEventListener("DOMContentLoaded", () => {
  const button = document.querySelector("[data-music-share]");
  if (!button) return;
  const label = button.textContent;
  button.addEventListener("click", async () => {
    const url = window.location.origin + window.location.pathname;
    try {
      await navigator.clipboard.writeText(url);
      button.textContent = "✓";
    } catch {
      // Copie refusée par le navigateur : le lien s'affiche, prêt à être copié.
      let field = button.parentElement.querySelector(".music-share-url");
      if (!field) {
        field = document.createElement("input");
        field.className = "music-share-url";
        field.readOnly = true;
        field.setAttribute("aria-label", "URL");
        button.after(field);
      }
      field.value = url;
      field.focus();
      field.select();
    }
    setTimeout(() => {
      button.textContent = label;
    }, 1500);
  });
});
