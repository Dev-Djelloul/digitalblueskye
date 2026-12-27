/** Carte de visite de l’accueil : réductible en bulle avatar, déplaçable partout dans la page. */
(function () {
  const root = document.querySelector('.hero-v');
  const card = document.getElementById('hero-card');
  const bubble = document.getElementById('hero-bubble');
  if (!root || !card || !bubble) return;

  const left = root.querySelector('.hero-left');
  const STORAGE_KEY = 'hero-card-state';
  const SIZE = 60;
  const MARGIN = 8;
  const GAP = 12;
  const THRESHOLD = 8;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const anchor = document.createComment('hero-card');
  card.before(anchor);
  card.querySelectorAll('a, img').forEach((el) => {
    el.draggable = false;
  });

  let collapsed = false;
  let isOpen = false;
  let position = { left: MARGIN, top: MARGIN };
  let ratio = null;
  let drag = null;
  let press = null;
  let suppressClick = false;

  const bounds = () => ({
    w: document.documentElement.clientWidth,
    h: Math.min(document.documentElement.clientHeight, window.innerHeight),
  });
  const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));

  function place(x, y) {
    const { w, h } = bounds();
    position = { left: clamp(x, MARGIN, w - SIZE - MARGIN), top: clamp(y, MARGIN, h - SIZE - MARGIN) };
    bubble.style.left = `${position.left}px`;
    bubble.style.top = `${position.top}px`;
  }

  function placeFromRatio() {
    const { w, h } = bounds();
    place(MARGIN + ratio.x * (w - SIZE - 2 * MARGIN), MARGIN + ratio.y * (h - SIZE - 2 * MARGIN));
  }

  function save() {
    const { w, h } = bounds();
    ratio = {
      x: clamp((position.left - MARGIN) / Math.max(1, w - SIZE - 2 * MARGIN), 0, 1),
      y: clamp((position.top - MARGIN) / Math.max(1, h - SIZE - 2 * MARGIN), 0, 1),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ collapsed, ...ratio }));
    } catch (_) {
      /* stockage indisponible : la position ne sera pas retenue */
    }
  }

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (data && Number.isFinite(data.x) && Number.isFinite(data.y)) {
        return { collapsed: data.collapsed === true, x: clamp(data.x, 0, 1), y: clamp(data.y, 0, 1) };
      }
    } catch (_) {
      /* valeur absente ou illisible */
    }
    return null;
  }

  // Anime un élément depuis son ancienne position, quand un changement de mise en page le déplace.
  function flip(el, change) {
    const before = el.getBoundingClientRect();
    change();
    const after = el.getBoundingClientRect();
    const dx = before.left - after.left;
    const dy = before.top - after.top;
    if (reduceMotion.matches || (!dx && !dy) || !el.animate) return;
    el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], {
      duration: 520,
      easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
    });
  }

  function collapse({ pointer, restore } = {}) {
    if (collapsed) return;
    const avatar = card.querySelector('.hero-card-avatar').getBoundingClientRect();
    const swap = () => {
      collapsed = true;
      card.classList.add('is-floating');
      document.body.append(card);
      root.classList.add('hero-card-collapsed');
      bubble.hidden = false;
    };
    if (restore) swap();
    else flip(left, swap);

    if (pointer) {
      place(pointer.x - SIZE / 2, pointer.y - SIZE / 2);
      window.getSelection()?.removeAllRanges();
    } else if (ratio) {
      placeFromRatio();
    } else {
      place(16, bounds().h - SIZE - 24);
    }

    if (restore) {
      bubble.classList.add('is-entering');
    } else if (!reduceMotion.matches && bubble.animate) {
      const fromAvatar = !pointer;
      const dx = avatar.left + avatar.width / 2 - (position.left + SIZE / 2);
      const dy = avatar.top + avatar.height / 2 - (position.top + SIZE / 2);
      bubble.animate(
        [
          { opacity: fromAvatar ? 0.2 : 0, transform: fromAvatar ? `translate(${dx}px, ${dy}px) scale(${avatar.width / SIZE})` : 'scale(0.4)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: fromAvatar ? 650 : 220, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      );
    }
    save();
    document.dispatchEvent(new Event('hero-layout'));
  }

  function dock() {
    if (!collapsed) return;
    closePop(false);
    flip(left, () => {
      collapsed = false;
      home();
    });
    save();
    document.dispatchEvent(new Event('hero-layout'));
    const rect = card.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > bounds().h) {
      card.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
    }
  }

  function home() {
    anchor.after(card);
    card.classList.remove('is-floating', 'is-open');
    card.removeAttribute('role');
    card.removeAttribute('aria-label');
    card.removeAttribute('tabindex');
    card.style.setProperty('--d', '0s');
    root.classList.remove('hero-card-collapsed');
    bubble.hidden = true;
    bubble.classList.remove('is-entering');
  }

  function positionPop() {
    const { w, h } = bounds();
    const pw = card.offsetWidth;
    const ph = card.offsetHeight;
    const centerY = position.top + SIZE / 2;
    let x;
    let y;
    if (w - (position.left + SIZE + GAP) - MARGIN >= pw) {
      x = position.left + SIZE + GAP;
      y = centerY - ph / 2;
    } else if (position.left - GAP - MARGIN >= pw) {
      x = position.left - GAP - pw;
      y = centerY - ph / 2;
    } else {
      x = (w - pw) / 2;
      y = centerY > h / 2 ? position.top - GAP - ph : position.top + SIZE + GAP;
    }
    card.style.setProperty('--hc-left', `${clamp(x, MARGIN, w - pw - MARGIN)}px`);
    card.style.setProperty('--hc-top', `${clamp(y, MARGIN, h - ph - MARGIN)}px`);
  }

  function onOutside(event) {
    if (!card.contains(event.target) && !bubble.contains(event.target)) closePop(false);
  }

  function onKey(event) {
    if (event.key === 'Escape') closePop(true);
  }

  function openPop() {
    if (!collapsed || isOpen) return;
    isOpen = true;
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', bubble.getAttribute('aria-label') || '');
    card.tabIndex = -1;
    card.classList.add('is-open');
    bubble.setAttribute('aria-expanded', 'true');
    positionPop();
    card.focus({ preventScroll: true });
    document.addEventListener('pointerdown', onOutside, true);
    document.addEventListener('keydown', onKey);
  }

  function closePop(refocus) {
    if (!isOpen) return;
    isOpen = false;
    card.classList.remove('is-open');
    bubble.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', onOutside, true);
    document.removeEventListener('keydown', onKey);
    if (refocus) bubble.focus({ preventScroll: true });
  }

  // Déplacement de la bulle (souris, doigt, stylet) ; un simple appui ouvre ou ferme la fiche.
  function beginMove() {
    closePop(false);
    bubble.classList.add('is-dragging');
    document.body.classList.add('hero-dragging');
  }

  function onMove(event) {
    if (!drag || event.pointerId !== drag.id) return;
    if (!drag.moved) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < THRESHOLD) return;
      drag.moved = true;
      beginMove();
    }
    place(event.clientX - drag.dx, event.clientY - drag.dy);
  }

  function onEnd(event) {
    if (!drag || event.pointerId !== drag.id) return;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onEnd);
    window.removeEventListener('pointercancel', onEnd);
    bubble.classList.remove('is-dragging');
    document.body.classList.remove('hero-dragging');
    if (drag.moved) {
      save();
      suppressClick = true;
      setTimeout(() => {
        suppressClick = false;
      }, 400);
    }
    drag = null;
  }

  function startDrag(id, x, y, dx, dy, moved) {
    drag = { id, x, y, dx, dy, moved };
    if (moved) beginMove();
    try {
      bubble.setPointerCapture(id);
    } catch (_) {
      /* capture indisponible : les écouteurs de la fenêtre suffisent */
    }
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
  }

  bubble.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    const rect = bubble.getBoundingClientRect();
    startDrag(event.pointerId, event.clientX, event.clientY, event.clientX - rect.left, event.clientY - rect.top, false);
  });

  bubble.addEventListener('click', () => (isOpen ? closePop(false) : openPop()));

  // Alternative au glisser : les flèches déplacent la bulle (Maj pour aller plus vite).
  bubble.addEventListener('keydown', (event) => {
    const step = event.shiftKey ? 64 : 16;
    const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
    if (!move) return;
    event.preventDefault();
    closePop(false);
    place(position.left + move[0], position.top + move[1]);
    save();
  });

  // Glisser la carte elle-même la réduit en bulle sous le pointeur, sans lâcher le geste.
  function endPress() {
    press = null;
    window.removeEventListener('pointermove', onPressMove);
    window.removeEventListener('pointerup', endPress);
    window.removeEventListener('pointercancel', endPress);
  }

  function onPressMove(event) {
    if (!press || event.pointerId !== press.id) return;
    if (Math.hypot(event.clientX - press.x, event.clientY - press.y) < THRESHOLD) return;
    endPress();
    collapse({ pointer: { x: event.clientX, y: event.clientY } });
    startDrag(event.pointerId, event.clientX, event.clientY, SIZE / 2, SIZE / 2, true);
  }

  card.addEventListener('pointerdown', (event) => {
    if (collapsed || event.button !== 0 || event.target.closest('.hero-card-collapse')) return;
    if (event.pointerType === 'touch' && !event.target.closest('.hero-card-avatar')) return;
    press = { id: event.pointerId, x: event.clientX, y: event.clientY };
    window.addEventListener('pointermove', onPressMove);
    window.addEventListener('pointerup', endPress);
    window.addEventListener('pointercancel', endPress);
  });

  document.addEventListener(
    'click',
    (event) => {
      if (!suppressClick) return;
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    },
    true,
  );

  card.querySelector('.hero-card-collapse').addEventListener('click', () => collapse());
  card.querySelector('.hero-card-dock').addEventListener('click', dock);

  window.addEventListener('resize', () => {
    if (!collapsed || drag || !ratio) return;
    placeFromRatio();
    if (isOpen) positionPop();
  });

  const stored = load();
  if (stored) ratio = { x: stored.x, y: stored.y };
  if (stored && stored.collapsed) collapse({ restore: true });
})();
