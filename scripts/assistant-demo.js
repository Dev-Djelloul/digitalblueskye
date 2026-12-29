/* Mode démo local (chat.html?demo) : réponses factices, aucun appel aux serveurs ni crédit IA consommé. */
(function () {
  if (!/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) return;
  if (!new URLSearchParams(window.location.search).has('demo')) return;

  const realFetch = window.fetch.bind(window);
  const reply = [
    'Réponse **factice** du mode démo, pour vérifier la mise en page.',
    '',
    '| Phase | Objectif | Livrable | Coût |',
    '|---|---|---|---|',
    '| 1. Cadrer | Fixer la direction | Maquette validée | 120 € |',
    '| 2. Construire | Habiller l’interface | Feuille de style | 1 450 € |',
    '',
    '### Priorités',
    '- Des réponses lisibles',
    '- Une seule barre latérale',
    '',
    '```css',
    ':root { --accent: #79e6ff; }',
    '```',
    '',
    '```python',
    '# Additionne le coût des missions terminées',
    'def cout_total(missions):',
    '    total = 0',
    '    for mission in missions:',
    '        if mission["statut"] == "terminée":',
    '            total += mission["cout"]',
    '    return round(total, 4)',
    '```'
  ].join('\n');

  // Mission factice : les étapes arrivent une à une, et l'arrêt coupe le flux.
  const agentReply = (signal, { searchWeb: web, objective = '', clarification }) => {
    const query = 'règles fusion master';
    // « Supprime… » déclenche la question factice.
    const question = { question: 'Quels documents faut-il considérer comme anciens ?', options: ['Ceux d’août', 'Les doublons'] };
    // « Cherche… » déclenche la proposition d'actions factice.
    const actionShot = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="640"><rect width="1024" height="640" fill="#f4f4f8"/><text x="512" y="330" font-size="44" text-anchor="middle" fill="#333">Page de recherche factice</text></svg>')}`;
    const events = /cherche/i.test(objective) ? [
      { type: 'step_start', step: 1, tool: 'inspect_page', query: 'https://example.com/recherche' },
      { type: 'step', kind: 'tool', step: 1, ok: true, found: ['S1 Recherche (page factice)'], costUsd: 0.0004, page: { url: 'https://example.com/recherche', title: 'Recherche' }, preview: actionShot },
      { type: 'step_start', step: 2, tool: 'propose_actions' },
      { type: 'step', kind: 'tool', step: 2, ok: true, found: [], costUsd: 0.0008 },
      {
        type: 'result', ok: true, status: 'approval', sources: [],
        answer: 'Je propose 2 actions sur https://example.com/recherche.\n\nRien n’a été saisi ni cliqué : la liste attend ton accord.',
        approval: { url: 'https://example.com/recherche', token: 'demo', actions: [{ type: 'fill', label: 'Mot à chercher', value: 'Workers' }, { type: 'click', label: 'Chercher' }] }
      }
    ] : /supprime/i.test(objective) && !clarification ? [
      { type: 'step_start', step: 1, tool: 'search_documents', query: objective },
      { type: 'step', kind: 'tool', step: 1, ok: true, found: ['S1 AGENTS.md › Sécurité'], costUsd: 0.0003 },
      { type: 'step', kind: 'question', step: 1, costUsd: 0.0004 },
      {
        type: 'result', ok: true, status: 'question', question,
        answer: `${question.question}\n\nAgent en lecture seule : rien n’a été modifié, supprimé ni déployé.`,
        sources: [{ id: 'S1', title: 'AGENTS.md › Sécurité', excerpt: 'Extrait factice.' }]
      }
    ] : [
      { type: 'step_start', step: 1, tool: 'read_project_memory' },
      { type: 'step', kind: 'tool', step: 1, ok: true, found: ['S1 Mémoire du projet'], costUsd: 0.0002 },
      { type: 'step_start', step: 2, tool: 'search_documents', query },
      { type: 'step', kind: 'tool', step: 2, ok: true, found: ['S2 AGENTS.md › Git', 'S3 AGENTS.md › Déploiement'], costUsd: 0.0006 },
      ...(web ? [
        { type: 'step_start', step: 3, tool: 'search_web', query: 'contact client secret' },
        { type: 'step', kind: 'tool', step: 3, ok: false, detail: 'requete_web_bloquee', costUsd: 0.0008 },
        { type: 'step_start', step: 3, tool: 'search_web', query: 'tarif hébergement Netlify' },
        { type: 'step', kind: 'tool', step: 3, ok: true, found: ['S4 Tarifs (page factice)'], costUsd: 0.0009 },
        { type: 'step_start', step: 3, tool: 'open_page', query: 'https://example.com/tarifs' },
        {
          type: 'step', kind: 'tool', step: 3, ok: true, found: ['S4 Tarifs (page factice)'], costUsd: 0.0009,
          page: { url: 'https://example.com/tarifs', title: 'Tarifs (page factice)' },
          preview: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="640"><rect width="1024" height="640" fill="#f4f4f8"/><text x="512" y="330" font-size="44" text-anchor="middle" fill="#333">Capture factice</text></svg>')}`
        }
      ] : []),
      { type: 'step', kind: 'answer', step: web ? 4 : 3, costUsd: 0.001 },
      {
        type: 'result', ok: true, status: 'done',
        answer: 'Réponse **factice** de l’agent.' + (clarification ? ` Ta précision : ${clarification.answer}.` : '') + '\n\n**Actions par priorité**\n\n1. **Tester en local** : avant toute fusion [S2]\n2. **Vérifier le solde Netlify** : déploiement payant [S3]\n3. **Demander la fusion** : sur accord explicite [S2]\n\n**Risques**\n\n- Dépense de crédits [S3]\n' + (web ? '- Tarif public, page consultée aujourd’hui [S4]\n' : '') + '\nAgent en lecture seule : rien n’a été modifié, supprimé ni déployé.',
        sources: [
          { id: 'S1', title: 'Mémoire du projet', excerpt: 'Extrait factice.' },
          { id: 'S2', title: 'AGENTS.md › Git', excerpt: 'Extrait factice sur la fusion.' },
          { id: 'S3', title: 'AGENTS.md › Déploiement', excerpt: 'Extrait factice sur le coût.' },
          ...(web ? [{ id: 'S4', title: 'Tarifs (page factice)', url: 'https://example.com/tarifs', excerpt: 'Extrait factice d’une page web.' }] : [])
        ]
      }
    ];
    // La réponse finale s'écrit par morceaux, comme en ligne.
    const last = events.at(-1);
    if (last.status === 'done') events.splice(-1, 0, ...last.answer.match(/[\s\S]{1,60}/g).map((text) => ({ type: 'delta', text })));
    const encoder = new TextEncoder();
    let timer;
    const stream = new ReadableStream({
      start(controller) {
        const next = () => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(events.shift())}\n\n`));
          if (events.length) timer = setTimeout(next, events[0].type === 'delta' ? 250 : 900);
          else controller.close();
        };
        timer = setTimeout(next, 300);
        signal?.addEventListener('abort', () => { clearTimeout(timer); controller.error(new DOMException('Aborted', 'AbortError')); });
      }
    });
    return new Response(stream, { headers: { 'Content-Type': 'text/event-stream' } });
  };

  // Souvenirs factices, gardés le temps de la page.
  let memories = [{ id: 'global', projectId: null, content: 'Souvenir factice valable partout.' }];
  const memoryReply = (path, body) => {
    const data = body ? JSON.parse(body) : null;
    if (data) {
      memories = memories.filter((memory) => memory.id !== data.id);
      if (!path.endsWith('/delete')) memories.unshift({ id: data.id || `demo-${Date.now()}`, projectId: data.projectId, content: data.content });
    }
    return Response.json({ ok: true, memories });
  };

  window.fetch = (resource, options) => {
    const url = new URL(resource instanceof Request ? resource.url : resource, window.location.href);
    const isServer = /(\.workers\.dev|^api\.digitalblueskye\.com)$/.test(url.hostname);
    // Clé publique du sélecteur d'icônes (stickers et GIF) : lecture seule, sans coût.
    if (!isServer || url.pathname === '/gifs/config') return realFetch(resource, options);

    if (url.pathname === '/ai/agent') {
      const body = JSON.parse(options?.body || '{}');
      if (body.route) return Promise.resolve(Response.json({ ok: true, mission: /plan|point|v[ée]rifie|organise/i.test(body.objective) }));
      if (body.approval) return Promise.resolve(Response.json({ ok: true, status: 'executed', done: 2, url: 'https://example.com/resultats', title: 'Résultats (page factice)', text: '3 pages trouvées pour « Workers ».' }));
      return Promise.resolve(agentReply(options?.signal, body));
    }

    if (url.pathname === '/ai/memories/propose') {
      return Promise.resolve(Response.json({ ok: true, proposals: [
        { content: 'Proposition factice : la page Services présentera trois offres.', replaces: null }
      ] }));
    }
    if (url.pathname.startsWith('/ai/memories')) return Promise.resolve(memoryReply(url.pathname, options?.body));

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
