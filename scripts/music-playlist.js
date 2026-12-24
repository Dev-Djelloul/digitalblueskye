document.addEventListener("DOMContentLoaded", async () => {
  const playlist = document.getElementById("musicPlaylist");
  if (!playlist) return;
  let source = playlist;
  if (playlist.dataset.source) {
    const html = await (await fetch(playlist.dataset.source)).text();
    source = new DOMParser().parseFromString(html, "text/html").getElementById("musicPlaylist");
  }
  const tracks = JSON.parse(source.dataset.tracks || "[]");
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

  // Reprend le morceau et la position transmis par la page d'origine, dès que le saut est possible.
  function resume(time) {
    const events = ["canplay", "progress"];
    const apply = () => {
      const ranges = audio.seekable;
      if (!ranges.length || ranges.end(ranges.length - 1) < time) return;
      events.forEach((name) => audio.removeEventListener(name, apply));
      audio.currentTime = time;
    };
    events.forEach((name) => audio.addEventListener(name, apply));
  }

  const params = new URLSearchParams(window.location.search);
  load(playlist.dataset.source ? Number(params.get("piste")) || 0 : 0);
  if (playlist.dataset.source) {
    const time = Number(params.get("t")) || 0;
    if (time > 0) resume(time);
    audio.preload = "auto";
    if (params.get("lecture") === "1") audio.play().catch(() => {});
  }
  playlist.querySelector("[data-playlist-popout]")?.addEventListener("click", () => {
    const query = new URLSearchParams({
      piste: index,
      t: Math.floor(audio.currentTime),
      lecture: audio.paused && audio.currentTime ? "0" : "1",
    });
    const player = window.open(`/pages/lecteur.html?${query}`, "dbs-lecteur", "width=440,height=640");
    if (player) audio.pause();
  });
  playlist.querySelector("[data-playlist-prev]").addEventListener("click", () => step(-1));
  playlist.querySelector("[data-playlist-next]").addEventListener("click", () => step(1));
  audio.addEventListener("ended", () => {
    if (tracks.length < 2) return;
    load(index + 1);
    audio.play();
  });

  playlist.classList.add("is-visible");
});
