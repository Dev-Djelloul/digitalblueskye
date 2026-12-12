document.addEventListener("DOMContentLoaded", () => {
  const playlist = document.getElementById("musicPlaylist");
  if (!playlist) return;
  const tracks = JSON.parse(playlist.dataset.tracks || "[]");
  const audio = document.getElementById("musicPlaylistAudio");
  const title = document.getElementById("musicPlaylistTitle");
  let index = 0;

  function load(i) {
    index = (i + tracks.length) % tracks.length;
    audio.src = tracks[index].src;
    title.textContent = tracks[index].title;
  }

  load(0);
  audio.addEventListener("ended", () => {
    load(index + 1);
    audio.play();
  });
  document.getElementById("musicPlaylistPrev").addEventListener("click", () => load(index - 1));
  document.getElementById("musicPlaylistNext").addEventListener("click", () => load(index + 1));

  document.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const show = chip.dataset.filter === "musique";
      playlist.classList.toggle("is-visible", show);
      if (!show) audio.pause();
    });
  });
});
