/* Ambiance (Calme, Ciel, Aurore) et mode de thème de chat.html et profile.html. */
(function () {
  'use strict';

  const root = document.documentElement;
  const AMBIANCES = ['calme', 'ciel', 'aurore'];
  const AMBIANCE_KEY = 'dbs_ambiance';
  const SYSTEM_KEY = 'dbs_theme_system';
  const lightQuery = window.matchMedia('(prefers-color-scheme: light)');

  const read = (key) => {
    try { return localStorage.getItem(key) || ''; } catch (_) { return ''; }
  };

  const write = (key, value) => {
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
    } catch (_) { /* no-op */ }
  };

  const systemTheme = () => (lightQuery.matches ? 'light' : 'dark');

  function ambiance() {
    const value = read(AMBIANCE_KEY);
    return AMBIANCES.includes(value) ? value : 'ciel';
  }

  function setAmbiance(value) {
    write(AMBIANCE_KEY, value);
    root.setAttribute('data-ambiance', ambiance());
  }

  function writeTheme(theme) {
    root.setAttribute('data-theme', theme);
    write('theme', theme);
    document.cookie = `theme=${theme}; max-age=31536000; path=/; samesite=lax`;
  }

  // En mode « Système », le thème résolu est écrit dans `theme` pour le reste du site.
  // Si `theme` a changé entre-temps, c'est un choix manuel : il l'emporte.
  function followSystem() {
    const last = read(SYSTEM_KEY);
    if (!last) return;
    if (read('theme') !== last) {
      write(SYSTEM_KEY, '');
      return;
    }
    write(SYSTEM_KEY, systemTheme());
    writeTheme(systemTheme());
  }

  function themeMode() {
    const last = read(SYSTEM_KEY);
    if (last && read('theme') === last) return 'system';
    return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function setThemeMode(mode) {
    write(SYSTEM_KEY, mode === 'system' ? systemTheme() : '');
    writeTheme(mode === 'system' ? systemTheme() : mode);
  }

  root.setAttribute('data-ambiance', ambiance());
  followSystem();
  lightQuery.addEventListener?.('change', followSystem);

  window.DBSAmbiance = { ambiance, setAmbiance, themeMode, setThemeMode };
})();
