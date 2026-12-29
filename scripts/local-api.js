/*
 * Sur ton ordinateur seulement : « ?local » branche la page sur le serveur lancé par
 * cloudflare/local.sh, « ?local=0 » revient à la normale.
 */
(function () {
  if (!/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) return;
  const asked = new URLSearchParams(window.location.search).get('local');
  if (asked === '0') localStorage.removeItem('dbs_local_api');
  else if (asked !== null) localStorage.setItem('dbs_local_api', '1');
  const local = Boolean(localStorage.getItem('dbs_local_api'));
  // Le Studio ouvert en local peut viser le site en ligne : il faut le voir d'un coup d'œil.
  if (window.location.pathname.startsWith('/admin')) {
    document.addEventListener('DOMContentLoaded', () => {
      const badge = document.createElement('p');
      badge.textContent = local ? 'LOCAL : les données de ton ordinateur' : 'PRODUCTION : les données du site en ligne';
      badge.style.cssText = `position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:9999;margin:0;padding:4px 12px;border-radius:999px;font:700 12px system-ui;pointer-events:none;color:#fff;background:${local ? '#15803d' : '#b91c1c'}`;
      document.body.append(badge);
    });
  }
  if (!local) return;
  window.DBS_LOCAL_API = true;
  // La connexion de test n'existe pas pour le serveur : il faut une vraie session locale.
  localStorage.removeItem('dbs_dev_session');
  window.DBS_API_BASE = `http://${window.location.hostname}:8787`;
})();
