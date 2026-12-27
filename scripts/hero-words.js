/** Héro de l’accueil : titre et promesse animés mot par mot. */
(function () {
  const root = document.querySelector('.hero-v');
  if (!root) return;

  const title = root.querySelector('.animated-title');
  const promise = root.querySelector('.hero-promise');
  const directions = ['from-left', 'from-top', 'from-right', 'from-top'];

  function split(node) {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const parts = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part.trim()) {
            parts.append(part);
            return;
          }
          const word = document.createElement('span');
          word.className = 'hv-word';
          word.textContent = part;
          parts.append(word);
        });
        child.replaceWith(parts);
      } else if (child.nodeName === 'BR') {
        child.before(' ');
      } else {
        split(child);
      }
    });
  }

  // Le dégradé reste continu d’un mot à l’autre.
  function paint() {
    [title, promise.querySelector('.hero-accent')].forEach((group) => {
      if (!group) return;
      const words = [...group.querySelectorAll('.hv-word')];
      if (!words.length) return;
      const left = Math.min(...words.map((w) => w.offsetLeft));
      const right = Math.max(...words.map((w) => w.offsetLeft + w.offsetWidth));
      words.forEach((w) => {
        w.style.setProperty('--w', `${right - left}px`);
        w.style.setProperty('--x', `${w.offsetLeft - left}px`);
      });
    });
  }

  function build() {
    [title, promise].forEach((element) => {
      if (!element.querySelector('.hv-word')) split(element);
    });
    title.querySelectorAll('.hv-word').forEach((word, i) => {
      word.classList.add(directions[i % directions.length]);
      word.style.setProperty('--d', `${0.1 + i * 0.22}s`);
    });
    promise.querySelectorAll('.hv-word').forEach((word, i) => word.style.setProperty('--d', `${1 + i * 0.09}s`));
    paint();
  }

  let started = false;
  function start() {
    build();
    if (started) return;
    started = true;
    root.classList.remove('hv-wait');
    root.classList.add('hv-play');
  }

  root.classList.add('hv-wait');
  document.addEventListener('translationCompleted', () => document.fonts.ready.then(start));
  setTimeout(start, 1500);
  window.addEventListener('resize', paint);
  document.addEventListener('hero-layout', paint);
})();
