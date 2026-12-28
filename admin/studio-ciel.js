// Habillage Ciel : ambiances, journaux lisibles et graphiques des séries quotidiennes.
(() => {
  const lisible = globalThis.DBSStudio;
  const MOODS = ['Ciel', 'Aurore', 'Calme'];
  const KEY = 'dbs_admin_ambiance';
  const COLORS = ['#79e6ff', '#9b5cf6', '#54d6a1', '#ffd166', '#ff7a8a'];

  const setMood = (mood) => {
    const name = MOODS.find((item) => item.toLowerCase() === mood) || MOODS[0];
    document.documentElement.dataset.ambiance = name.toLowerCase();
    localStorage.setItem(KEY, name.toLowerCase());
    document.querySelectorAll('[data-mood]').forEach((button) => button.setAttribute('aria-pressed', button.dataset.mood === name.toLowerCase()));
  };

  const picker = document.getElementById('moodPicker');
  MOODS.forEach((mood) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.mood = mood.toLowerCase();
    button.textContent = mood;
    button.addEventListener('click', () => setMood(button.dataset.mood));
    picker?.append(button);
  });
  setMood(localStorage.getItem(KEY));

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
