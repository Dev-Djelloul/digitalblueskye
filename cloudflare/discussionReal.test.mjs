// Le banc d'essai du mode Discussion, hors ligne : aucun appel réseau, aucune clé.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./discussionReal.mjs', import.meta.url));
const run = (message, env) => spawnSync(process.execPath, ['--no-warnings', script, message], {
  encoding: 'utf8',
  env: { PATH: process.env.PATH, HOME: process.env.HOME, ...env }
});

test('en mode factice, documents, web et mémoire arrivent au modèle', () => {
  const { status, stdout, stderr } = run('Fais une recherche web sur le cookie de session', { DISCUSSION_MODE: 'factice', DISCUSSION_MEMORY: 'Ton sobre.' });
  assert.equal(status, 0, stderr);
  assert.match(stdout, /transmis :\n {4}\S+\.md — extrait \d+/);
  assert.match(stdout, /Mémoire transmise : 1 fois/);
  assert.match(stdout, /\[web 1\] Page factice/);
  assert.match(stdout, /Citations inconnues : aucune/);
});

test('sans clé OpenRouter, rien n’est envoyé', () => {
  const { status, stderr } = run('Bonjour', { OPENROUTER_API_KEY: 'autre-secret' });
  assert.equal(status, 1);
  assert.match(stderr, /Rien n’a été envoyé/);
  assert.doesNotMatch(stderr, /autre-secret/);
});

test('un modèle rapide choisi d’emblée n’est pas annoncé comme un secours', () => {
  const { status, stdout, stderr } = run('Quel fichier envoie la newsletter du site ?', { DISCUSSION_MODE: 'factice' });
  assert.equal(status, 0, stderr);
  assert.match(stdout, /Modèle : openai\/gpt-6-luna \(choisi d’emblée par le routeur : essai valable\) · appels : 1/);
});
