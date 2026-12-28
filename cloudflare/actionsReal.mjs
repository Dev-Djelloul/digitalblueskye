// Usage : OPENROUTER_API_KEY=… node cloudflare/actionsReal.mjs [A1 …]
// ACTIONS_MODE=factice : sans clé, réseau ni crédits.
import { MISSIONS } from './actionsBench.mjs';

const fake = process.env.ACTIONS_MODE === 'factice';
const apiKey = fake ? 'sk-or-factice' : process.env.OPENROUTER_API_KEY?.trim();
if (!apiKey) throw new Error('OPENROUTER_API_KEY manquante');
const asked = process.argv.slice(2);
const ids = Object.keys(MISSIONS).filter((id) => !asked.length || asked.includes(id));

let worker;
let call;
if (fake) {
  const { fakeBrowser, fakeModel } = await import('./actionsBench.fake.mjs');
  const { preflight, runTrial } = await import('./actionsBench.mjs');
  call = ({ check, mission }) => (check ? preflight(fakeBrowser()) : runTrial(mission, { ...fakeBrowser(), callModel: fakeModel() }));
} else {
  const { unstable_dev } = await import('wrangler');
  worker = await unstable_dev('cloudflare/actionsBenchWorker.js', {
    config: 'cloudflare/actionsBench.toml',
    logLevel: 'error',
    experimental: { disableExperimentalWarning: true, disableDevRegistry: true }
  });
  call = async (body) => (await worker.fetch('http://banc/', { method: 'POST', body: JSON.stringify(body) })).json();
}

let total = 0;
let failures = 0;
try {
  const check = await call({ check: true, apiKey });
  console.log(`Contrôle du navigateur : ${JSON.stringify(check)}`);
  if (check.status !== 'executed') throw new Error('le pilotage du navigateur a échoué : aucun appel au modèle n’a été fait.');
  for (const id of ids) {
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      console.log(`\n########## MISSION ${id} - ESSAI ${attempt}/3\nDemande : ${MISSIONS[id].objective}`);
      const result = await call({ mission: id, apiKey });
      console.log(result.log || '');
      if (result.failed || result.error) {
        failures += 1;
        console.log(`Échec technique : ${result.failed || result.error}`);
        if (/openrouter_40[123]/.test(result.failed || result.error)) throw new Error('clé refusée : arrêt.');
        continue;
      }
      total += result.cost;
      console.log(`Statut : ${result.status} · Coût : ${result.cost.toFixed(5)} $`);
    }
  }
  console.log(`\n########## TERMINÉ · essais en échec technique : ${failures} · coût du modèle : ${total.toFixed(4)} $`);
} catch (error) {
  console.log(`\n########## ARRÊT : ${error.message}`);
  process.exitCode = 1;
} finally {
  await worker?.stop();
}
