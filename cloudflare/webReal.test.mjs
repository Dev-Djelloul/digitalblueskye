// L'essai de la recherche web, hors ligne : aucun appel réseau, aucune clé.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./webReal.mjs', import.meta.url));
const run = (env) => spawnSync(process.execPath, ['--no-warnings', script], { encoding: 'utf8', env: { PATH: process.env.PATH, HOME: process.env.HOME, ...env } });

test('en mode factice, les six tours sont rejoués avec leur verdict', () => {
  const { status, stdout, stderr } = run({ WEB_MODE: 'factice' });
  assert.equal(status, 0, stderr);
  assert.match(stdout, /Décisions conformes : 6\/6/);
  assert.match(stdout, /Réponses qui citent une source : 4\/4/);
  assert.match(stdout, /Recherches Tavily : 4 /);
});

test('sans les deux clés, rien n’est envoyé', () => {
  const { status, stderr } = run({ OPENROUTER_API_KEY: 'sk-or-factice' });
  assert.equal(status, 1);
  assert.match(stderr, /Tavily.*Rien n’a été envoyé/);
});
