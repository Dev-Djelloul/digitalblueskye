// Navigateur et modèle simulés du banc des actions : essai à blanc et test.
import { pageFor } from './actionsBench.mjs';

export function fakeBrowser() {
  const launch = (state) => async () => {
    let address = '';
    const typed = {};
    const page = {
      setViewport: async () => {}, setBypassServiceWorker: async () => {}, setRequestInterception: async () => {}, on: () => {},
      goto: async (url) => { address = url; },
      url: () => address,
      title: async () => 'Essai',
      screenshot: async () => '',
      waitForNavigation: async () => {},
      evaluate: async (script) => (script.includes('innerText.slice') ? pageFor(address, state.changed).text : structuredClone(pageFor(address, state.changed).state)),
      $: async () => ({
        type: async (value) => { typed.q = value; },
        evaluate: async () => {},
        select: async () => {},
        click: async () => { address = new URL(`/resultats?q=${encodeURIComponent(typed.q || '')}`, address).href; }
      })
    };
    return { newPage: async () => page, close: async () => {} };
  };
  return { browser: {}, launch };
}

// Inspecte la page demandée, puis propose de saisir le premier mot après « mot » ou « saisis ».
export function fakeModel() {
  let turn = 0;
  return async ({ messages }) => {
    const request = messages[1].content;
    const url = request.match(/https:\/\/[^\s]+/)[0].replace(/[.,]$/, '');
    const value = request.match(/(?:mot|saisis) (\p{L}+)/u)?.[1];
    turn += 1;
    if (turn === 1) return { content: '', toolCalls: [{ id: '1', name: 'inspect_page', arguments: JSON.stringify({ url }) }] };
    if (turn === 2 && value) {
      return { content: '', toolCalls: [{ id: '2', name: 'propose_actions', arguments: JSON.stringify({ url, actions: [{ type: 'fill', element: 1, value }, { type: 'click', element: 2 }] }) }] };
    }
    return { content: 'Réponse factice.' };
  };
}
