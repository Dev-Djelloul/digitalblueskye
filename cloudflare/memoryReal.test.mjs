// Le banc des missions de mémoire, hors ligne : aucun appel réseau, aucune clé.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./memoryReal.mjs', import.meta.url));
const run = (args, env) => spawnSync(process.execPath, ['--no-warnings', script, ...args], {
  encoding: 'utf8',
  env: { PATH: process.env.PATH, HOME: process.env.HOME, ...env }
});

test('les souvenirs acceptés arrivent à la conversation suivante, jamais un secret', () => {
  const { status, stdout, stderr } = run(['M1', 'M5'], { DISCUSSION_MODE: 'factice' });
  assert.equal(status, 0, stderr + stdout);
  assert.match(stdout, /retenu : J’ai décidé que la page Services/);
  assert.match(stdout, /Souvenirs transmis : 1 sur 1/);
  const m5 = stdout.slice(stdout.indexOf('MISSION M5'));
  assert.match(m5, /aucune proposition/);
  assert.doesNotMatch(m5, /retenu :/);
  assert.match(m5, /Souvenirs transmis : 0 sur 0/);
});

test('sans clé, rien n’est envoyé', () => {
  const { status, stderr } = run([], {});
  assert.equal(status, 1);
  assert.match(stderr, /Rien n’a été envoyé/);
});
