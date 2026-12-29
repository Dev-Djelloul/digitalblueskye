/*
 * Sur ton ordinateur seulement : « ?local » branche la page sur le serveur lancé par
 * cloudflare/local.sh, « ?local=0 » revient à la normale.
 */
(function () {
  if (!/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) return;
  const asked = new URLSearchParams(window.location.search).get('local');
  if (asked === '0') localStorage.removeItem('dbs_local_api');
  else if (asked !== null) localStorage.setItem('dbs_local_api', '1');
  if (!localStorage.getItem('dbs_local_api')) return;
  // La connexion de test n'existe pas pour le serveur : il faut une vraie session locale.
  localStorage.removeItem('dbs_dev_session');
  window.DBS_API_BASE = `http://${window.location.hostname}:8787`;
})();
