document.addEventListener("DOMContentLoaded", () => {
  const audio = document.querySelector(".music-audio");
  const video = document.querySelector(".music-video");
  if (!audio || !video) return;
  video.loop = true;

  function align() {
    if (video.duration) video.currentTime = audio.currentTime % video.duration;
  }

  audio.addEventListener("play", () => {
    video.muted = true;
    align();
    video.play().catch(() => {});
  });
  ["pause", "ended"].forEach((name) => audio.addEventListener(name, () => video.pause()));
  audio.addEventListener("seeked", align);
  video.addEventListener("loadedmetadata", () => {
    if (!audio.paused) align();
  });
  video.addEventListener("play", () => {
    video.muted = !audio.paused;
  });
  video.addEventListener("volumechange", () => {
    if (!audio.paused && !video.muted) video.muted = true;
  });
});
