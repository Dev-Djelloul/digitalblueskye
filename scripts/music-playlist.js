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

  function sync(category) {
    const show = category === "musique";
    playlist.classList.toggle("is-visible", show);
    if (!show) audio.pause();
  }

  load(0);
  audio.addEventListener("ended", () => {
    if (tracks.length < 2) return;
    load(index + 1);
    audio.play();
  });

  const active = document.querySelector(".filter-chip.is-active");
  sync(active ? active.dataset.filter : "all");
  document.addEventListener("inspirations:filter", (event) => sync(event.detail.category));
});
