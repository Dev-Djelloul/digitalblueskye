document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-music-embed]").forEach((player) => {
    const button = player.querySelector(".music-player-load");
    if (!button) return;
    button.addEventListener("click", () => {
      const frame = document.createElement("iframe");
      frame.className = "music-player-frame";
      frame.src = player.dataset.musicEmbed;
      frame.title = "Flow Music";
      frame.allow = "autoplay";
      frame.loading = "lazy";
      player.replaceChildren(frame);
    });
  });
});
