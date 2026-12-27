/* Mode démo local (chat.html?demo) : réponses factices, aucun appel aux serveurs ni crédit IA consommé. */
(function () {
  if (!/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) return;
  if (!new URLSearchParams(window.location.search).has('demo')) return;

  const realFetch = window.fetch.bind(window);
  const reply = [
    'Réponse **factice** du mode démo, pour vérifier la mise en page.',
    '',
    '| Phase | Objectif | Livrable |',
    '|---|---|---|',
    '| 1. Cadrer | Fixer la direction | Maquette validée |',
    '| 2. Construire | Habiller l’interface | Feuille de style |',
    '',
    '### Priorités',
    '- Des réponses lisibles',
    '- Une seule barre latérale',
    '',
    '```css',
    ':root { --accent: #79e6ff; }',
    '```'
  ].join('\n');

  window.fetch = (resource, options) => {
    const url = new URL(resource instanceof Request ? resource.url : resource, window.location.href);
    const isServer = /(\.workers\.dev|^api\.digitalblueskye\.com)$/.test(url.hostname);
    if (!isServer) return realFetch(resource, options);

    const isChat = url.hostname.startsWith('digitalblueskye-ai') && url.pathname === '/' && options?.method === 'POST';
    if (!isChat) {
      return Promise.resolve(new Response('{"ok":false,"error":"demo"}', { status: 503, headers: { 'Content-Type': 'application/json' } }));
    }
    const sources = {
      web_search_requested: true,
      web_search_performed: true,
      web_search_results: [
        { title: 'Source factice : documentation du projet', link: 'https://example.com/documentation', snippet: 'Extrait factice pour vérifier le panneau des sources.' },
        { title: 'Source factice : guide de mise en ligne', link: 'https://example.org/guide', snippet: 'Second extrait factice.' }
      ]
    };
    const events = [{ type: 'meta', ok: true, model: 'demo', ...sources }, { type: 'delta', text: reply }, { type: 'done' }];
    const body = events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join('');
    return Promise.resolve(new Response(body, { headers: { 'Content-Type': 'text/event-stream' } }));
  };
})();
