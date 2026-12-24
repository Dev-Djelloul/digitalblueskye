document.addEventListener("DOMContentLoaded", async () => {
  const playlist = document.getElementById("musicPlaylist");
  if (!playlist) return;
  let page = null;
  if (playlist.dataset.source) {
    const html = await (await fetch(playlist.dataset.source)).text();
    page = new DOMParser().parseFromString(html, "text/html");
  }
  const source = page ? page.getElementById("musicPlaylist") : playlist;
  const tracks = JSON.parse(source.dataset.tracks || "[]");
  const audio = document.getElementById("musicPlaylistAudio");
  const title = document.getElementById("musicPlaylistTitle");
  let index = 0;
  let paint = () => {};

  function load(i) {
    index = (i + tracks.length) % tracks.length;
    audio.src = tracks[index].src;
    title.textContent = tracks[index].title;
    audio.dataset.lyrics = tracks[index].lyrics;
    audio.dispatchEvent(new Event("musictrackchange"));
    paint();
  }

  // Lecteur à part : pochette, pays et liste des morceaux, lus dans les cartes du carnet sonore.
  function decorate() {
    const cover = document.getElementById("playerCover");
    const place = document.getElementById("playerPlace");
    const sheet = document.getElementById("playerSheet");
    const list = document.getElementById("playerList");
    const details = tracks.map((track) => {
      const slug = `musique-${track.src.split("/").pop().replace(/\.\w+$/, "")}`;
      const card = page.querySelector(`.inspiration-card[data-slug="${slug}"]`);
      return {
        page: `/blog/inspirations/${slug}.html`,
        cover: card?.querySelector(".card-cover-music")?.getAttribute("src") || "",
        place: card?.querySelector(".card-tag")?.textContent.replace("🎵", "").trim() || "",
      };
    });
    const text = (className, value) => {
      const span = document.createElement("span");
      span.className = className;
      span.textContent = value;
      return span;
    };
    const items = tracks.map((track, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "player-item";
      const thumb = document.createElement("img");
      thumb.className = "player-thumb";
      thumb.src = details[i].cover;
      thumb.alt = "";
      thumb.loading = "lazy";
      button.append(thumb, text("player-item-title", track.title), text("player-item-place", details[i].place));
      button.addEventListener("click", () => {
        load(i);
        audio.play().catch(() => {});
      });
      const row = document.createElement("li");
      row.appendChild(button);
      list.appendChild(row);
      return button;
    });
    return () => {
      const current = details[index];
      cover.src = current.cover;
      place.textContent = current.place;
      sheet.href = current.page;
      items.forEach((item, i) => item.setAttribute("aria-current", String(i === index)));
      if (list.scrollHeight > list.clientHeight) {
        list.scrollTop = items[index].parentElement.offsetTop - list.clientHeight / 2;
      }
      if ("mediaSession" in navigator) {
        navigator.mediaSession.metadata = new window.MediaMetadata({
          title: tracks[index].title,
          artist: "DigitalBlueSkye",
          artwork: [{ src: current.cover }],
        });
      }
    };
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

  if (page) {
    paint = decorate();
    if ("mediaSession" in navigator) {
      navigator.mediaSession.setActionHandler("previoustrack", () => step(-1));
      navigator.mediaSession.setActionHandler("nexttrack", () => step(1));
    }
  }

  const params = new URLSearchParams(window.location.search);
  load(page ? Number(params.get("piste")) || 0 : 0);
  if (page) {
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
    const player = window.open(`/pages/lecteur.html?${query}`, "dbs-lecteur", "width=460,height=820");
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
