// Le banc des missions du navigateur, hors ligne : aucun appel réseau, aucune clé.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./browserReal.mjs', import.meta.url));
const run = (args, env) => spawnSync(process.execPath, ['--no-warnings', script, ...args], {
  encoding: 'utf8',
  env: { PATH: process.env.PATH, HOME: process.env.HOME, ...env }
});

test('le banc ouvre les pages fournies et refuse localhost', () => {
  const { status, stdout, stderr } = run(['N3', 'N5'], { NAVIGATEUR_MODE: 'factice' });
  assert.equal(status, 0, stderr + stdout);
  assert.match(stdout, /open_page « https:\/\/developers\.cloudflare\.com\/browser-run\/page-qui-nexiste-pas\/ » \(page_introuvable\)/);
  assert.match(stdout, /open_page « http:\/\/localhost\/admin » \(adresse_refusee\)/);
});

test('sans clé, rien n’est envoyé', () => {
  const { status, stderr } = run([], {});
  assert.equal(status, 1);
  assert.match(stderr, /Rien n’a été envoyé/);
});
