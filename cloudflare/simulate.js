/*
 * Mode simulé, pour les essais en local : OpenRouter et Tavily ne sont pas appelés,
 * aucune dépense. Activé par SIMULATE_AI=1, posé par local.sh seulement.
 */
const MODEL = 'simule/modele-factice';

function reply(messages) {
  const system = String(messages?.[0]?.content || '');
  // La demande, pas le dernier résultat d'outil.
  const last = messages?.filter((message) => message.role === 'user').at(-1)?.content;
  const asked = String(Array.isArray(last) ? last[0]?.text : last || '').replace(/\s+/g, ' ').slice(0, 160);
  if (system.startsWith('Tu prépares la recherche web')) {
    return JSON.stringify({ chercher: true, requete: String(last || '').split('Dernier message :').pop().trim() });
  }
  if (system.startsWith('Tu tries les demandes')) return /document|mail|agenda|plan|point|bilan|veille|projet/i.test(asked) ? 'MISSION' : 'DISCUSSION';
  if (system.startsWith('Tu améliores les consignes')) return 'Termine chaque réponse par une prochaine action datée.';
  if (system.startsWith('Tu diriges'))  return '["Première enquête simulée","Seconde enquête simulée"]';
  if (/JSON/.test(system) && /souvenir|retenir/i.test(system)) {
    const message = String(last || '').split('Message :').pop();
    return JSON.stringify({ souvenirs: [], oublie: /oublie|forget/i.test(message) ? [1] : [], consigne: /sois |réponds|désormais/i.test(message) ? 'Réponds plus brièvement.' : null });
  }
  const cited = messages?.some((message) => message.role === 'tool' && String(message.content).includes('"S1"')) || /\[S1\]/.test(asked) ? ' [S1]' : '';
  return `**Réponse simulée** : aucun modèle n’a été appelé.\n\n- Demande reçue : ${asked}${cited}\n- Cette réponse sert à tester l’affichage, les exports et l’e-mail.\n\n| Élément | État |\n|---|---|\n| Modèle | factice |\n| Coût | 0 $ |`;
}

const json = (data) => new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });
const usage = { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0, cost: 0 };

export function simulateFetch(realFetch) {
  return async function simulated(input, options) {
    const url = String(input?.url || input);
    if (url.startsWith('https://api.tavily.com/')) {
      return json({ results: [{ title: 'Page web simulée', url: 'https://example.com/simulation', content: 'Résultat de recherche factice.' }] });
    }
    if (!url.startsWith('https://openrouter.ai/')) return realFetch(input, options);
    if (!url.endsWith('/chat/completions')) return json({ data: {} });
    const body = JSON.parse(options?.body || '{}');
    const content = reply(body.messages);
    if (!body.stream) return json({ model: MODEL, choices: [{ message: { role: 'assistant', content }, finish_reason: 'stop' }], usage });
    const events = [{ model: MODEL, choices: [{ delta: { content } }] }, { model: MODEL, choices: [{ delta: {}, finish_reason: 'stop' }], usage }];
    return new Response(`${events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join('')}data: [DONE]\n\n`, { headers: { 'Content-Type': 'text/event-stream' } });
  };
}

let installed = false;
export function installSimulation(env) {
  if (installed || env?.SIMULATE_AI !== '1') return;
  installed = true;
  globalThis.fetch = simulateFetch(globalThis.fetch.bind(globalThis));
}
