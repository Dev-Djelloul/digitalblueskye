/** Carte de visite de l’accueil : réductible en onglet collé au bord gauche ou droit, ou en bulle avatar déplaçable partout. */
(function () {
  const root = document.querySelector('.hero-v');
  const card = document.getElementById('hero-card');
  const bubble = document.getElementById('hero-bubble');
  const tab = document.getElementById('hero-tab');
  if (!root || !card || !bubble || !tab) return;

  const left = root.querySelector('.hero-left');
  const html = document.documentElement;
  const STORAGE_KEY = 'hero-card-state';
  const SIZE = 60;
  const TAB_HEIGHT = parseFloat(getComputedStyle(html).getPropertyValue('--hc-tab-h')) || 260;
  const MARGIN = 8;
  const GAP = 12;
  const SNAP = 48;
  const THRESHOLD = 8;
  const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const anchor = document.createComment('hero-card');
  card.before(anchor);
  card.querySelectorAll('a, img').forEach((el) => {
    el.draggable = false;
  });

  let collapsed = false;
  let edge = null;
  let side = 'left';
  let tabTop = 0;
  let edgeY = null;
  let isOpen = false;
  let position = { left: MARGIN, top: MARGIN };
  let ratio = null;
  let drag = null;
  let press = null;
  let suppressClick = false;
  let preset = false;

  const wide = window.matchMedia('(min-width: 1024px)');
  const heroTitle = root.querySelector('.animated-title');
  const heroPromise = root.querySelector('.hero-promise');
  const bounds = () => ({
    w: html.clientWidth,
    h: Math.min(html.clientHeight, window.innerHeight),
  });
  const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));
  const trigger = () => (edge ? tab : bubble);
  const tabRange = () => ({ min: MARGIN + TAB_HEIGHT / 2, max: bounds().h - MARGIN - TAB_HEIGHT / 2 });

  const docTop = (el) => {
    let y = 0;
    for (let node = el; node; node = node.offsetParent) y += node.offsetTop;
    return y;
  };

  // Centre du bloc « titre + promesse » : repère commun, à l’arrivée, de l’onglet et de la fiche de l’assistant.
  function syncAnchor() {
    if (!heroTitle || !heroPromise) return null;
    const { min, max } = tabRange();
    const y = clamp((docTop(heroTitle) + docTop(heroPromise) + heroPromise.offsetHeight) / 2, min, max);
    html.style.setProperty('--hero-anchor-y', `${y}px`);
    return y;
  }

  // Tant que rien n’a été déplacé, l’onglet suit le titre quand la mise en page change.
  function refreshAnchor() {
    const y = syncAnchor();
    if (y === null || !preset || !collapsed || !edge || drag) return;
    placeTab(y, false);
    if (isOpen) positionDrawer();
  }

  function showHint(value) {
    if (value) html.dataset.edgeHint = value;
    else delete html.dataset.edgeHint;
  }

  function nearEdge(x) {
    if (x < SNAP) return 'left';
    return bounds().w - (x + SIZE) < SNAP ? 'right' : null;
  }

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

  // L’onglet de l’assistant, collé au même bord, ne doit pas être recouvert : on se range au-dessus ou en dessous.
  function clearOfAssistant(centerY) {
    const other = document.getElementById('ai-assistant-collapse-handle');
    if (!other || other.classList.contains('is-free') || !other.getClientRects().length) return centerY;
    if ((html.dataset.aiEdge || 'right') !== side) return centerY;
    const rect = other.getBoundingClientRect();
    const need = TAB_HEIGHT / 2 + GAP;
    if (centerY <= rect.top - need || centerY >= rect.bottom + need) return centerY;
    const { min, max } = tabRange();
    const free = [rect.top - need, rect.bottom + need].filter((value) => value >= min && value <= max);
    return free.length ? free.reduce((a, b) => (Math.abs(a - centerY) <= Math.abs(b - centerY) ? a : b)) : centerY;
  }

  function placeTab(centerY, avoid) {
    const { min, max } = tabRange();
    tabTop = clamp(avoid ? clearOfAssistant(centerY) : centerY, min, max);
    tab.style.setProperty('--hc-tab-top', `${tabTop}px`);
  }

  function save() {
    preset = false;
    const { w, h } = bounds();
    const { min, max } = tabRange();
    edgeY = clamp((tabTop - min) / Math.max(1, max - min), 0, 1);
    if (position.left !== MARGIN || position.top !== MARGIN || ratio) {
      ratio = {
        x: clamp((position.left - MARGIN) / Math.max(1, w - SIZE - 2 * MARGIN), 0, 1),
        y: clamp((position.top - MARGIN) / Math.max(1, h - SIZE - 2 * MARGIN), 0, 1),
      };
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ collapsed, edge, side, ey: edgeY, ...ratio }));
    } catch (_) {
      /* stockage indisponible : la position ne sera pas retenue */
    }
  }

  // Arrivée mémorisée : même état qu’à la première visite. Tant qu’on n’y touche pas, l’onglet continue de suivre
  // le titre, à toute largeur d’écran ; la hauteur enregistrée n’est qu’un repli.
  function saveArrival() {
    const { min, max } = tabRange();
    edgeY = clamp((tabTop - min) / Math.max(1, max - min), 0, 1);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ collapsed: true, edge, side, ey: edgeY, arrival: true }));
    } catch (_) {
      /* stockage indisponible : l’arrivée sera recalculée à chaque visite */
    }
  }

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!data || typeof data !== 'object') return null;
      const unit = (value) => (Number.isFinite(value) ? clamp(value, 0, 1) : null);
      return {
        collapsed: data.collapsed === true,
        edge: data.edge === 'left' || data.edge === 'right' ? data.edge : null,
        side: data.side === 'right' ? 'right' : 'left',
        arrival: data.arrival === true && data.collapsed === true && data.edge === 'left',
        ey: unit(data.ey),
        x: unit(data.x),
        y: unit(data.y),
      };
    } catch (_) {
      return null;
    }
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
      easing: EASE,
    });
  }

  // Bulle libre : visible là où on la dépose, n’importe où dans la page.
  function showFree(pointer) {
    edge = null;
    tab.hidden = true;
    tab.setAttribute('aria-expanded', 'false');
    card.classList.remove('is-drawer');
    delete card.dataset.edge;
    bubble.hidden = false;
    if (!pointer) return;
    place(pointer.x - SIZE / 2, pointer.y - SIZE / 2);
    window.getSelection()?.removeAllRanges();
    if (!reduceMotion.matches && bubble.animate) {
      bubble.animate([{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 1, transform: 'none' }], {
        duration: 220,
        easing: EASE,
      });
    }
  }

  // Onglet vertical collé au bord gauche ou droit : la carte s’ouvre à côté, comme un tiroir.
  function showEdge(nextSide, centerY, { animate, avoid } = {}) {
    edge = nextSide;
    side = nextSide;
    bubble.hidden = true;
    bubble.setAttribute('aria-expanded', 'false');
    bubble.classList.remove('is-entering');
    card.classList.add('is-drawer');
    card.dataset.edge = nextSide;
    tab.dataset.edge = nextSide;
    tab.hidden = false;
    placeTab(centerY, avoid);
    if (animate && !reduceMotion.matches && tab.animate) {
      tab.animate(
        [
          { opacity: 0, translate: `${nextSide === 'left' ? '-' : ''}100% 0` },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 420, easing: EASE },
      );
    }
  }

  function collapse({ pointer, restore, free, initial } = {}) {
    if (collapsed) return;
    if (initial) preset = true;
    const swap = () => {
      collapsed = true;
      card.classList.add('is-floating');
      document.body.append(card);
      root.classList.add('hero-card-collapsed');
    };
    if (restore) swap();
    else flip(left, swap);

    if (pointer) {
      showFree(pointer);
    } else if (free) {
      showFree();
      if (ratio) placeFromRatio();
      else place(16, bounds().h - SIZE - 24);
    } else {
      const { min, max } = tabRange();
      const startY = initial
        ? (syncAnchor() ?? bounds().h / 2)
        : (edgeY === null ? bounds().h / 2 : min + edgeY * (max - min));
      showEdge(side, startY, { animate: !restore, avoid: !restore });
    }
    if (restore) trigger().classList.add('is-entering');
    if (!initial) save();
    html.dispatchEvent(new Event('hero-layout', { bubbles: true }));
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
    card.classList.remove('is-floating', 'is-open', 'is-drawer');
    delete card.dataset.edge;
    card.removeAttribute('role');
    card.removeAttribute('aria-label');
    card.removeAttribute('tabindex');
    card.style.setProperty('--d', '0s');
    root.classList.remove('hero-card-collapsed');
    edge = null;
    bubble.hidden = true;
    tab.hidden = true;
    bubble.classList.remove('is-entering');
    tab.classList.remove('is-entering');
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

  // Tiroir : la carte est centrée sur l’onglet, sans jamais sortir de l’écran.
  function positionDrawer() {
    const { h } = bounds();
    const ph = card.offsetHeight;
    card.style.setProperty('--hc-top', `${clamp(tabTop - ph / 2, MARGIN, h - ph - MARGIN)}px`);
  }

  function onOutside(event) {
    if (!card.contains(event.target) && !trigger().contains(event.target)) closePop(false);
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
    if (edge) positionDrawer();
    card.classList.add('is-open');
    trigger().setAttribute('aria-expanded', 'true');
    if (!edge) positionPop();
    card.focus({ preventScroll: true });
    document.addEventListener('pointerdown', onOutside, true);
    document.addEventListener('keydown', onKey);
  }

  function closePop(refocus) {
    if (!isOpen) return;
    isOpen = false;
    card.classList.remove('is-open');
    bubble.setAttribute('aria-expanded', 'false');
    tab.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', onOutside, true);
    document.removeEventListener('keydown', onKey);
    if (refocus) trigger().focus({ preventScroll: true });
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
    showHint(nearEdge(position.left));
  }

  function onEnd(event) {
    if (!drag || event.pointerId !== drag.id) return;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onEnd);
    window.removeEventListener('pointercancel', onEnd);
    bubble.classList.remove('is-dragging');
    document.body.classList.remove('hero-dragging');
    if (drag.moved) {
      const target = nearEdge(position.left);
      showHint(null);
      if (target) showEdge(target, position.top + SIZE / 2, { animate: true, avoid: true });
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
  tab.addEventListener('click', () => (isOpen ? closePop(false) : openPop()));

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

  // Onglet : haut et bas le font glisser le long du bord, gauche et droite le changent de bord.
  tab.addEventListener('keydown', (event) => {
    const step = event.shiftKey ? 64 : 16;
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      closePop(false);
      placeTab(tabTop + (event.key === 'ArrowUp' ? -step : step), true);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      closePop(false);
      showEdge(event.key === 'ArrowLeft' ? 'left' : 'right', tabTop, { avoid: true });
    } else {
      return;
    }
    save();
  });

  // Glisser la carte ou l’onglet la transforme en bulle sous le pointeur, sans lâcher le geste.
  function endPress() {
    press = null;
    window.removeEventListener('pointermove', onPressMove);
    window.removeEventListener('pointerup', endPress);
    window.removeEventListener('pointercancel', endPress);
  }

  function onPressMove(event) {
    if (!press || event.pointerId !== press.id) return;
    if (Math.hypot(event.clientX - press.x, event.clientY - press.y) < THRESHOLD) return;
    const fromTab = press.fromTab;
    const pointer = { x: event.clientX, y: event.clientY };
    endPress();
    if (fromTab) {
      closePop(false);
      showFree(pointer);
    } else {
      collapse({ pointer });
    }
    startDrag(event.pointerId, event.clientX, event.clientY, SIZE / 2, SIZE / 2, true);
  }

  function startPress(event, fromTab) {
    press = { id: event.pointerId, x: event.clientX, y: event.clientY, fromTab };
    window.addEventListener('pointermove', onPressMove);
    window.addEventListener('pointerup', endPress);
    window.addEventListener('pointercancel', endPress);
  }

  card.addEventListener('pointerdown', (event) => {
    if (collapsed || event.button !== 0 || event.target.closest('.hero-card-collapse')) return;
    if (event.pointerType === 'touch' && !event.target.closest('.hero-card-avatar')) return;
    startPress(event, false);
  });

  tab.addEventListener('pointerdown', (event) => {
    if (event.button === 0) startPress(event, true);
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
    refreshAnchor();
    if (!collapsed || drag || preset) return;
    if (edge) {
      const { min, max } = tabRange();
      placeTab(min + (edgeY ?? 0.5) * (max - min), false);
      if (isOpen) positionDrawer();
    } else if (ratio) {
      placeFromRatio();
      if (isOpen) positionPop();
    }
  });

  syncAnchor();
  const stored = load();
  if (stored) {
    side = stored.side;
    edgeY = stored.ey;
    if (stored.x !== null && stored.y !== null) ratio = { x: stored.x, y: stored.y };
    if (stored.arrival && syncAnchor() !== null) {
      collapse({ restore: true, initial: true });
    } else if (stored.collapsed) {
      collapse({ restore: true, free: !stored.edge && ratio !== null });
      if (stored.edge) showEdge(stored.edge, tabTop);
    }
  } else if (wide.matches && syncAnchor() !== null) {
    // Première visite : l’onglet se range au bord gauche, à la hauteur du titre (l’assistant, replié, lui fait face à droite).
    collapse({ restore: true, initial: true });
    saveArrival();
  }

  function settle() {
    refreshAnchor();
    if (preset && collapsed && edge) saveArrival();
  }

  window.addEventListener('load', settle);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle);
  if (window.ResizeObserver && heroPromise) new ResizeObserver(refreshAnchor).observe(heroPromise);
})();
