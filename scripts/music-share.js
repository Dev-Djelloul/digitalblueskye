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
      window.prompt("URL", url);
    }
    setTimeout(() => {
      button.textContent = label;
    }, 1500);
  });
});
