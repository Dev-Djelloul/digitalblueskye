import assert from 'node:assert/strict';
import test from 'node:test';
import { MONTHLY_SECONDS, createTerminal, isBlocked } from './terminalSession.js';

function setup() {
  const calls = [];
  const saved = new Map();
  const container = {
    running: false,
    images: { sandbox: 'image-essai' },
    start(options) { this.running = true; calls.push(['start', options]); },
    async exec(argv) {
      calls.push(['exec', argv]);
      return { exitCode: 0, output: async () => ({ exitCode: 0, stdout: new TextEncoder().encode('ok\n') }) };
    },
    async setInactivityTimeout() {},
    async destroy() { this.running = false; }
  };
  const store = { get: (key) => saved.get(key), put: (key, value) => saved.set(key, value) };
  let time = Date.parse('2027-01-01T18:00:00Z');
  const terminal = createTerminal({ container, store, intercept: async () => calls.push(['intercept']), now: () => time });
  return { terminal, calls, store, container, wait: (ms) => { time += ms; } };
}

test('le conteneur démarre sans sortie directe, interception posée avant la commande', async () => {
  const { terminal, calls } = setup();
  const result = await terminal.run('uname');
  assert.equal(result.output, 'ok\n');
  assert.equal(calls[0][1].enableInternet, false);
  assert.deepEqual(calls.map(([name]) => name), ['start', 'intercept', 'exec']);
  assert.match(calls.at(-1)[1].at(-1), /uname$/);
});

test('le trafic est noté, bloqué pour les sites refusés et quand Internet est coupé', () => {
  const { terminal } = setup();
  assert.equal(terminal.allow('github.com'), true);
  assert.equal(terminal.allow('abc.webhook.site'), false);
  terminal.setOnline(false);
  assert.equal(terminal.allow('github.com'), false);
  assert.equal(terminal.state().hosts.length, 3);
  assert.equal(isBlocked('notpastebin.com'), false);
});

test('commande vide refusée, et plafond mensuel', async () => {
  const { terminal, store, calls } = setup();
  assert.equal((await terminal.run('  ')).error, 'INVALID_COMMAND');
  store.put('usage', { month: '2027-01', seconds: MONTHLY_SECONDS, last: 0 });
  assert.equal((await terminal.run('ls')).error, 'MONTHLY_LIMIT');
  assert.equal(calls.length, 0);
});

test('le temps allumé compte l’attente jusqu’à la mise en veille', async () => {
  const { terminal, wait } = setup();
  await terminal.run('ls');
  wait(60 * 60 * 1000);
  await terminal.run('ls');
  assert.equal(terminal.state().seconds, 120);
});

test('la route du terminal envoie le cookie de session depuis le navigateur', async () => {
  const { isAuthOrAiPath } = await import('./auth.js');
  assert.equal(isAuthOrAiPath('/ai/terminal'), true);
});

test('la durée d’une commande n’est comptée qu’une fois, et l’attente avance jusqu’à la veille', async () => {
  const { terminal, container, wait } = setup();
  const exec = container.exec.bind(container);
  container.exec = async (argv) => { wait(30000); return exec(argv); };
  await terminal.run('sleep 30');
  assert.equal(terminal.state().seconds, 30);
  assert.equal(terminal.state().awake, 120);
  wait(50000);
  assert.equal(terminal.state().seconds, 80);
  assert.equal(terminal.state().awake, 70);
});
