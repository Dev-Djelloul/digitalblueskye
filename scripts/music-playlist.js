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
    audio.dataset.lyrics = tracks[index].lyrics;
    audio.dispatchEvent(new Event("musictrackchange"));
  }

  function step(offset) {
    const playing = !audio.paused;
    load(index + offset);
    if (playing) audio.play();
  }

  load(0);
  playlist.querySelector("[data-playlist-prev]").addEventListener("click", () => step(-1));
  playlist.querySelector("[data-playlist-next]").addEventListener("click", () => step(1));
  audio.addEventListener("ended", () => {
    if (tracks.length < 2) return;
    load(index + 1);
    audio.play();
  });

  playlist.classList.add("is-visible");
});
