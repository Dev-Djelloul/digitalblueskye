// Habillage Ciel : ambiances, journaux lisibles et graphiques des séries quotidiennes.
(() => {
  const lisible = globalThis.DBSStudio;
  const MOODS = ['Ciel', 'Aurore', 'Calme'];
  const ICONS = {
    ciel: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6-4.5-4.1 6-.7z"/>',
    aurore: '<path d="M3 17c3-9 6-9 9-3s6 6 9-3M3 21c3-5 6-5 9-2s6 3 9-2M6 7V4M12 6V3M18 7V4"/>',
    calme: '<path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z"/>',
    light: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
    dark: '<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/><path d="M17 3v4M15 5h4"/>'
  };
  const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
  const THEME_KEY = 'dbs_admin_theme';
  const KEY = 'dbs_admin_ambiance';
  const COLORS = ['#79e6ff', '#9b5cf6', '#54d6a1', '#ffd166', '#ff7a8a'];

  const setMood = (mood) => {
    const name = MOODS.find((item) => item.toLowerCase() === mood) || MOODS[0];
    document.documentElement.dataset.ambiance = name.toLowerCase();
    localStorage.setItem(KEY, name.toLowerCase());
    document.querySelectorAll('[data-mood]').forEach((button) => button.setAttribute('aria-pressed', button.dataset.mood === name.toLowerCase()));
  };

  const picker = document.getElementById('moodPicker');
  const iconButton = (name, tip, onClick) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = icon(name);
    button.dataset.tip = tip;
    button.setAttribute('aria-label', tip);
    button.addEventListener('click', onClick);
    picker?.append(button);
    return button;
  };
  MOODS.forEach((mood) => {
    iconButton(mood.toLowerCase(), `Ambiance ${mood}`, () => setMood(mood.toLowerCase())).dataset.mood = mood.toLowerCase();
  });
  setMood(localStorage.getItem(KEY));

  // Sur fond clair, les couleurs de texte et de grille des graphiques sont remplacées.
  window.Chart?.register({
    id: 'dbsTheme',
    beforeUpdate: (chart) => {
      const light = document.documentElement.dataset.theme === 'light';
      const text = light ? '#3f3a66' : '#c0b8dd';
      const grid = light ? 'rgba(60,50,130,0.14)' : 'rgba(121,160,230,0.16)';
      const options = chart.config.options || {};
      Object.values(options.scales || {}).forEach((scale) => {
        scale.ticks = { ...scale.ticks, color: text };
        if (scale.grid?.display !== false) scale.grid = { ...scale.grid, color: grid };
        if (scale.angleLines) scale.angleLines = { ...scale.angleLines, color: grid };
        if (scale.pointLabels) scale.pointLabels = { ...scale.pointLabels, color: text };
      });
      const labels = options.plugins?.legend?.labels;
      if (labels) labels.color = text;
    }
  });

  const setTheme = (theme) => {
    const light = theme === 'light';
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, light ? 'light' : 'dark');
    themeButton.innerHTML = icon(light ? 'dark' : 'light');
    themeButton.dataset.tip = light ? 'Passer au thème sombre' : 'Passer au thème clair';
    themeButton.setAttribute('aria-label', themeButton.dataset.tip);
    Object.values(window.Chart?.instances || {}).forEach((chart) => chart.update('none'));
  };
  const themeButton = iconButton('light', 'Passer au thème clair',
    () => setTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'));
  themeButton.classList.add('theme-toggle');
  setTheme(localStorage.getItem(THEME_KEY));

  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  };

  // Le code technique reste visible, en petit, sous la phrase en clair.
  const readable = (root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const parent = node.parentElement;
      if (!parent || parent.closest('.ev, code, pre, option, script, style, textarea')) return;
      const text = node.textContent.trim();
      const id = /^(Projet : )?(p_[a-z0-9-]+_[a-z0-9]+)$/.exec(text);
      if (id) {
        node.textContent = `${id[1] || ''}${lisible.project(id[2])}`;
        parent.title = id[2];
        return;
      }
      const item = lisible.line(text);
      if (item) {
        const box = element('span', `ev ev-${item.tone}`, '');
        box.append(element('span', 'ev-label', item.detail ? `${item.label} : ${item.detail}` : item.label), element('code', 'ev-code', item.code));
        node.replaceWith(box);
      } else if (lisible.value(text)) {
        node.textContent = lisible.value(text);
        parent.title = text;
      }
    });
  };

  const charts = new Map();
  const draw = (holder) => {
    if (!window.Chart || charts.has(holder)) return;
    const { labels, sets, type } = JSON.parse(holder.dataset.series);
    const canvas = document.createElement('canvas');
    holder.prepend(canvas);
    const axis = { grid: { color: 'rgba(121,230,255,0.08)' }, ticks: { color: '#c0b8dd' } };
    charts.set(holder, new window.Chart(canvas, {
      type,
      data: {
        labels,
        datasets: sets.map((set, i) => ({
          label: set.label, data: set.data, borderColor: COLORS[i % COLORS.length],
          backgroundColor: type === 'bar' ? COLORS[i % COLORS.length] : 'rgba(121,230,255,0.12)',
          borderWidth: 2, pointRadius: 3, tension: 0.3, fill: sets.length === 1
        }))
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { display: sets.length > 1, labels: { color: '#f5f0ff', boxWidth: 12 } } },
        scales: { x: axis, y: { ...axis, beginAtZero: true, ticks: { ...axis.ticks, precision: 0 } } }
      }
    }));
  };

  const app = document.getElementById('appView');
  let pending = false;
  const refresh = () => {
    pending = false;
    charts.forEach((chart, holder) => {
      if (!holder.isConnected) { chart.destroy(); charts.delete(holder); }
    });
    readable(app);
    app.querySelectorAll('[data-series]').forEach(draw);
  };
  new MutationObserver(() => {
    if (!pending) { pending = true; requestAnimationFrame(refresh); }
  }).observe(app, { childList: true, subtree: true });
  refresh();
})();

// Calendrier d'activité : le nombre du jour s'affiche dès le survol.
(() => {
  let tip;
  document.addEventListener("mouseover", (event) => {
    const cell = event.target.closest?.(".cal-cell[data-tip]");
    if (!cell) { tip?.remove(); tip = null; return; }
    if (!tip) tip = document.body.appendChild(Object.assign(document.createElement("div"), { className: "cal-tip" }));
    tip.textContent = cell.dataset.tip;
    const box = cell.getBoundingClientRect();
    const half = tip.offsetWidth / 2;
    tip.style.left = `${Math.min(Math.max(box.left + box.width / 2, half + 8), window.innerWidth - half - 8)}px`;
    tip.style.top = `${box.top - 8}px`;
  });
  window.addEventListener("scroll", () => { tip?.remove(); tip = null; }, true);
})();
