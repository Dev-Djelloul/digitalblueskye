// Worker local du banc des actions : jamais déployé. La clé reçue reste en mémoire.
import puppeteer from '@cloudflare/puppeteer';

import { pageFor, preflight, runTrial } from './actionsBench.mjs';

let lastLaunch = 0;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Le vrai navigateur ; les requêtes du site d'essai sont servies ici.
const launch = (state) => async (binding) => {
  // L'offre gratuite accepte un nouveau navigateur toutes les 20 secondes.
  await pause(Math.max(0, lastLaunch + 21000 - Date.now()));
  lastLaunch = Date.now();
  const browser = await puppeteer.launch(binding);
  return {
    close: () => browser.close(),
    newPage: async () => {
      const page = await browser.newPage();
      const on = page.on.bind(page);
      page.on = (event, handler) => on(event, (request) => {
        const served = pageFor(request.url(), state.changed);
        handler({
          url: () => request.url(),
          abort: () => request.abort(),
          continue: () => (served ? request.respond({ status: 200, contentType: 'text/html; charset=utf-8', body: served.html }) : request.abort())
        });
      });
      return page;
    }
  };
};

export default {
  async fetch(request, env) {
    try {
      const { check, mission, apiKey } = await request.json();
      const options = { browser: env.BROWSER, launch, apiKey };
      return Response.json(check ? await preflight(options) : await runTrial(mission, options));
    } catch (error) {
      return Response.json({ failed: String(error?.message || error).slice(0, 300) });
    }
  }
};
