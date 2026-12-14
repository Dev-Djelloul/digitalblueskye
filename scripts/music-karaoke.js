(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LINE_MAX = 6;
  const MODE_KEY = "musicClockMode";
  const readMode = () => {
    try {
      return window.localStorage.getItem(MODE_KEY) === "remaining" ? "remaining" : "elapsed";
    } catch {
      return "elapsed";
    }
  };

  function clockText(audio, data, time, mode) {
    const mm = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
    if (mode !== "remaining") return mm(time);
    const total = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : data.duration;
    return `-${mm(Math.max(0, Math.ceil(total - time)))}`;
  }

  function lineProgress(lines, index, time) {
    const start = lines[index].t;
    const next = lines[index + 1] ? lines[index + 1].t : start + LINE_MAX;
    const end = Math.min(next, start + LINE_MAX);
    return Math.max(0, Math.min(1, (time - start) / (end - start)));
  }

  function activeIndex(lines, time) {
    let found = -1;
    for (let i = 0; i < lines.length && lines[i].t <= time; i += 1) found = i;
    return found;
  }

  const metadata = (audio) =>
    new Promise((resolve) => audio.addEventListener("loadedmetadata", resolve, { once: true }));

  function canSeek(audio, time) {
    const ranges = audio.seekable;
    for (let i = 0; i < ranges.length; i += 1) {
      if (time >= ranges.start(i) && time <= ranges.end(i)) return true;
    }
    return false;
  }

  const swaps = new WeakMap();

  // Sans requêtes partielles côté serveur, seul un fichier chargé en entier permet de sauter à un passage.
  function ensureSeekable(audio) {
    const url = audio.src;
    if (swaps.get(audio)?.url === url) return swaps.get(audio).done;
    if (url.startsWith("blob:") || canSeek(audio, audio.duration - 1)) return Promise.resolve();
    const done = fetch(url)
      .then((response) => response.blob())
      .then(async (blob) => {
        if (audio.src !== url) return;
        const time = audio.currentTime;
        const playing = !audio.paused;
        audio.src = URL.createObjectURL(blob);
        await metadata(audio);
        audio.currentTime = time;
        if (playing) await audio.play();
      });
    swaps.set(audio, { url, done });
    done.catch(() => swaps.delete(audio));
    return done;
  }

  async function playFrom(audio, time) {
    audio.play().catch(() => {});
    if (!audio.readyState) await metadata(audio);
    await ensureSeekable(audio);
    audio.currentTime = time;
    await audio.play();
  }

  function follow(audio, update) {
    let frame = 0;
    const loop = () => {
      update(audio.currentTime);
      frame = audio.paused ? 0 : window.requestAnimationFrame(loop);
    };
    const start = () => {
      if (!frame) frame = window.requestAnimationFrame(loop);
    };
    audio.addEventListener("play", start);
    audio.addEventListener("playing", start);
    ["seeked", "pause", "ended", "loadedmetadata"].forEach((name) =>
      audio.addEventListener(name, () => update(audio.currentTime)),
    );
    update(audio.currentTime);
    if (!audio.paused) start();
  }

  function bindLyrics(data) {
    const audio = document.querySelector(".music-audio");
    const details = document.querySelector(".music-lyrics");
    if (!audio || !details) return null;
    const lines = data.lines;
    const views = [];

    details.querySelectorAll(".music-lyrics-fr, .music-lyrics-original").forEach((view) => {
      const spans = [];
      view.querySelectorAll(".music-lyrics-text").forEach((paragraph) => {
        const rows = paragraph.innerHTML.split(/<br\s*\/?>/i);
        paragraph.textContent = "";
        rows.forEach((row) => {
          const span = document.createElement("span");
          span.className = "lyric-line";
          span.innerHTML = row;
          paragraph.appendChild(span);
          spans.push(span);
        });
      });
      if (spans.length !== lines.length) return;
      spans.forEach((span, i) => {
        span.dataset.kind = lines[i].kind;
        span.dataset.index = i;
        span.tabIndex = 0;
        span.setAttribute("role", "button");
        const seek = () => playFrom(audio, lines[i].t).catch(() => {});
        span.addEventListener("click", seek);
        span.addEventListener("keydown", (event) => {
          if (event.key === "Enter") seek();
        });
      });
      views.push(spans);
    });

    const body = details.querySelector(".music-lyrics-body");
    const stage = document.createElement("div");
    stage.className = "music-lyrics-stage";
    const clock = document.createElement("div");
    clock.className = "music-lyrics-clock";
    clock.setAttribute("aria-hidden", "true");
    clock.textContent = "0:00";
    body.parentNode.insertBefore(stage, body);
    stage.append(clock, body);
    let shownSecond = -1;
    let mode = readMode();

    const overlay = details.querySelector(".music-lyrics-overlay");
    if (overlay) stage.appendChild(overlay);
    const tools = details.querySelector(".music-lyrics-tools");
    const fullscreenButton = details.querySelector("[data-lyrics-fullscreen]");
    const modeButton = details.querySelector("[data-lyrics-clock-mode]");
    const lang = () => (document.documentElement.lang === "en" ? "en" : "fr");
    const modeLabels = {
      fr: { elapsed: "Afficher le temps restant", remaining: "Afficher le temps écoulé" },
      en: { elapsed: "Show remaining time", remaining: "Show elapsed time" },
    };
    const paintMode = () => {
      if (!modeButton) return;
      modeButton.textContent = modeLabels[lang()][mode];
      modeButton.removeAttribute("data-i18n");
    };
    if (modeButton) {
      paintMode();
      new MutationObserver(paintMode).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
      modeButton.addEventListener("click", () => {
        mode = mode === "remaining" ? "elapsed" : "remaining";
        try {
          window.localStorage.setItem(MODE_KEY, mode);
        } catch {
          /* stockage indisponible */
        }
        paintMode();
        shownSecond = -1;
        update(audio.currentTime);
      });
    }
    const canFullscreen = Boolean(stage.requestFullscreen);
    if (fullscreenButton && !canFullscreen) fullscreenButton.hidden = true;
    if (tools && tools.querySelectorAll("button:not([hidden])").length === 0) tools.hidden = true;
    if (fullscreenButton && canFullscreen) {
      fullscreenButton.addEventListener("click", () => stage.requestFullscreen().catch(() => {}));
    }
    if (overlay) {
      overlay.querySelector("[data-lyrics-exit]")?.addEventListener("click", () => document.exitFullscreen());
      overlay.querySelector("[data-lyrics-playpause]")?.addEventListener("click", () => {
        if (audio.paused) audio.play();
        else audio.pause();
      });
    }

    let current = -2;
    function update(time) {
      const index = activeIndex(lines, time);
      const second = Math.floor(time);
      if (second !== shownSecond) {
        shownSecond = second;
        clock.textContent = clockText(audio, data, time, mode);
      }
      stage.dataset.kind = index >= 0 ? lines[index].kind : "";
      views.forEach((spans) => {
        if (index !== current) {
          spans.forEach((span, i) => {
            span.classList.toggle("is-past", i < index);
            span.classList.toggle("is-active", i === index);
          });
        }
        if (index >= 0) {
          const progress = reduceMotion ? 1 : lineProgress(lines, index, time);
          spans[index].style.setProperty("--p", `${(progress * 100).toFixed(1)}%`);
        }
      });
      if (index !== current) {
        current = index;
        const visible = views.map((spans) => spans[index]).find((span) => span && span.offsetParent);
        if (details.open && visible && body && !audio.paused) {
          body.scrollTo({
            top: visible.offsetTop - body.clientHeight / 2 + visible.clientHeight / 2,
            behavior: reduceMotion ? "auto" : "smooth",
          });
        }
      }
    }
    follow(audio, update);
    return { audio, lines, update, reset: () => (current = -2) };
  }

  function bindPlaylistLine(load) {
    const audio = document.getElementById("musicPlaylistAudio");
    const line = document.getElementById("musicPlaylistLine");
    const stage = document.getElementById("musicPlaylistStage");
    const clock = document.getElementById("musicPlaylistClock");
    if (!audio || !line) return;
    let data = null;
    let url = "";
    let shownSecond = -1;
    function update(time) {
      if (!data) return;
      const lines = data.lines;
      const second = Math.floor(time);
      if (second !== shownSecond) {
        shownSecond = second;
        clock.textContent = clockText(audio, data, time, readMode());
      }
      const index = activeIndex(lines, time);
      const lang = document.documentElement.lang === "en" ? "en" : "fr";
      stage.dataset.kind = index >= 0 ? lines[index].kind : "";
      if (index < 0) {
        line.textContent = lines.length ? "" : "Instrumental";
        delete line.dataset.kind;
        line.style.removeProperty("--p");
        return;
      }
      line.textContent = lines[index][lang];
      line.dataset.kind = lines[index].kind;
      line.style.setProperty("--p", `${(reduceMotion ? 100 : lineProgress(lines, index, time) * 100).toFixed(1)}%`);
    }
    function change() {
      const next = audio.dataset.lyrics;
      if (!next || next === url) return;
      url = next;
      data = null;
      shownSecond = -1;
      line.textContent = "";
      stage.dataset.kind = "";
      clock.textContent = "0:00";
      load(next)
        .then((result) => {
          if (next !== url) return;
          data = result;
          update(audio.currentTime);
        })
        .catch(() => {});
    }
    audio.addEventListener("musictrackchange", change);
    change();
    follow(audio, update);
  }

  function bindInstrumental() {
    const stage = document.querySelector(".music-instrumental");
    const audio = document.querySelector(".music-audio");
    if (!stage || !audio) return;
    const clock = stage.querySelector(".music-lyrics-clock");
    follow(audio, (time) => {
      clock.textContent = clockText(audio, { duration: 0 }, time, "elapsed");
    });
    const button = document.querySelector("[data-instrumental-fullscreen]");
    if (!button) return;
    if (!stage.requestFullscreen) {
      button.parentElement.hidden = true;
      return;
    }
    button.addEventListener("click", () => stage.requestFullscreen().catch(() => {}));
    stage.querySelector("[data-lyrics-exit]").addEventListener("click", () => document.exitFullscreen());
    stage.querySelector("[data-lyrics-playpause]").addEventListener("click", () => {
      if (audio.paused) audio.play();
      else audio.pause();
    });
  }

  function bindSync(ctx) {
    if (!ctx || new URLSearchParams(window.location.search).get("sync") !== "1") return;
    const { audio, lines } = ctx;
    const panel = document.createElement("div");
    panel.className = "music-sync-panel";
    panel.innerHTML =
      '<p class="music-sync-time" aria-live="off">0:00</p><p class="music-sync-info"></p><div class="music-sync-actions"><button type="button" class="music-sync-tap" data-sync-tap>Marquer</button><button type="button" class="music-sync-undo" data-sync-undo>Annuler</button></div><textarea class="music-sync-output" readonly rows="3" hidden></textarea>';
    document.body.appendChild(panel);
    const info = panel.querySelector(".music-sync-info");
    const clock = panel.querySelector(".music-sync-time");
    const formatClock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
    audio.addEventListener("timeupdate", () => (clock.textContent = formatClock(audio.currentTime)));
    const out = panel.querySelector("textarea");
    const times = [];
    const show = () => {
      info.textContent =
        times.length < lines.length
          ? `${times.length + 1}/${lines.length} : touche « Marquer » (ou Espace) quand tu entends « ${lines[times.length].en} »`
          : "Calage terminé : copie le texte ci-dessous.";
    };
    function tap() {
      if (times.length >= lines.length) return;
      if (audio.paused) {
        info.textContent = "Lance d'abord la lecture du morceau, puis marque chaque ligne.";
        return;
      }
      times.push(Math.round(audio.currentTime * 10) / 10);
      show();
      if (times.length === lines.length) {
        times.forEach((t, i) => (lines[i].t = t));
        out.value = JSON.stringify(times);
        out.hidden = false;
        out.select();
        ctx.reset();
        ctx.update(audio.currentTime);
      }
    }
    panel.querySelector("[data-sync-tap]").addEventListener("pointerdown", (event) => {
      event.preventDefault();
      tap();
    });
    panel.querySelector("[data-sync-undo]").addEventListener("click", () => {
      times.pop();
      out.hidden = true;
      show();
    });
    document.addEventListener("keydown", (event) => {
      if (event.code === "Space" && !(event.target instanceof HTMLButtonElement)) {
        event.preventDefault();
        tap();
      }
    });
    show();
  }

  document.addEventListener("DOMContentLoaded", () => {
    const load = (url) => fetch(url).then((response) => response.json());
    document.querySelectorAll(".music-audio, #musicPlaylistAudio").forEach((audio) =>
      audio.addEventListener("loadedmetadata", () => ensureSeekable(audio).catch(() => {})),
    );
    bindPlaylistLine(load);
    bindInstrumental();
    const url = document.querySelector(".music-audio")?.dataset.lyrics;
    if (!url) return;
    load(url)
      .then((data) => bindSync(bindLyrics(data)))
      .catch(() => {});
  });
})();
