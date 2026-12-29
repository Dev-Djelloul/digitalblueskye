// Export CSV et essais du jeton admin : le vrai worker API sur une base SQLite.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import worker from './worker-api.js';

console.log = console.warn = () => {};

const sqlite = new DatabaseSync(':memory:');
sqlite.exec(readFileSync(new URL('./d1/schema.sql', import.meta.url), 'utf8'));
const DB = {
  prepare(sql) {
    let binds = [];
    return {
      bind(...values) { binds = values.map((v) => (v === undefined ? null : v)); return this; },
      async all() { return { results: sqlite.prepare(sql).all(...binds) }; },
      async first() { return sqlite.prepare(sql).get(...binds) ?? null; },
      async run() { return sqlite.prepare(sql).run(...binds); }
    };
  }
};
const env = { DB, ADMIN_TOKEN: 'le-bon-jeton', EXPORT_TOKEN: 'le-jeton-export' };

sqlite.prepare('INSERT INTO contact_messages (first_name, last_name, email, message) VALUES (?, ?, ?, ?)')
  .run('=HYPERLINK("https://pirate.test","clic")', '+33 1', '@moi', '-2+3');
sqlite.prepare('INSERT INTO contact_messages (first_name, last_name, email, message) VALUES (?, ?, ?, ?)')
  .run('Camille', 'Martin', 'camille@exemple.test', 'Bonjour, prix = 10 €');

const call = async (path, { token, ip = '203.0.113.1' } = {}) => {
  const headers = { 'CF-Connecting-IP': ip, ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  const reply = await worker.fetch(new Request(`https://api.test${path}`, { headers }), env, { waitUntil() {} });
  return { status: reply.status, text: await reply.text() };
};
const admin = (token, ip) => call('/admin/comments', { token, ip });

test('une cellule qui commence par une formule est neutralisée à l’export', async () => {
  const { status, text } = await call('/export-csv.php?table=contact_messages&token=le-jeton-export');
  assert.equal(status, 200);
  assert.ok(text.includes(`"'=HYPERLINK(""https://pirate.test"",""clic"")"`), text);
  assert.ok(text.includes(`"'+33 1"`) && text.includes(`"'@moi"`) && text.includes(`"'-2+3"`), text);
  assert.ok(text.includes('"Camille"') && text.includes('"Bonjour, prix = 10 €"'), 'un texte ordinaire reste intact');
  assert.match(text, /\n"2",/, 'les nombres restent des nombres');
});

test('après vingt jetons faux, l’adresse est bloquée, même avec le bon jeton', async () => {
  for (let i = 0; i < 20; i += 1) assert.equal((await admin(`faux-${i}`)).status, 401);
  assert.equal((await admin('faux-21')).status, 429);
  assert.equal((await admin('le-bon-jeton')).status, 429);
});

test('une autre adresse n’est pas touchée et les bons accès ne comptent pas', async () => {
  for (let i = 0; i < 30; i += 1) assert.notEqual((await admin('le-bon-jeton', '198.51.100.7')).status, 429);
  for (let i = 0; i < 30; i += 1) assert.equal((await admin(undefined, '198.51.100.8')).status, 401, 'sans jeton, rien n’est deviné');
});

test('le jeton d’export suit la même limite', async () => {
  const essai = (token) => call(`/export-csv.php?table=contact_messages&token=${token}`, { ip: '192.0.2.5' });
  for (let i = 0; i < 20; i += 1) assert.equal((await essai(`faux-${i}`)).status, 403);
  assert.equal((await essai('le-jeton-export')).status, 429);
});

const toml = readFileSync(new URL('../netlify.toml', import.meta.url), 'utf8');
const studio = readFileSync(new URL('../admin/index.html', import.meta.url), 'utf8');

test('le Studio est servi avec une politique de sécurité et ne peut pas être mis en cadre', () => {
  for (const chemin of ['/admin', '/admin/*']) {
    const bloc = toml.split('[[headers]]').find((b) => b.includes(`for = "${chemin}"\n`));
    assert.ok(bloc, `en-têtes manquants pour ${chemin}`);
    assert.match(bloc, /X-Frame-Options = "DENY"/);
    const csp = bloc.match(/Content-Security-Policy = "([^"]+)"/)[1];
    assert.match(csp, /frame-ancestors 'none'/);
    assert.match(csp, /default-src 'self'/);
    assert.match(csp, /connect-src 'self' https:\/\/api\.digitalblueskye\.com /);
    for (const [, src] of studio.matchAll(/<script[^>]* src="(https:[^"]+)"/g)) {
      assert.ok(csp.includes(src), `script non autorisé : ${src}`);
    }
  }
});

test('tout script externe du Studio est verrouillé par une empreinte', () => {
  const externes = [...studio.matchAll(/<script[^>]* src="https:[^>]*>/g)].map(([balise]) => balise);
  assert.ok(externes.length > 0);
  for (const balise of externes) {
    assert.match(balise, /integrity="sha(256|384|512)-[^"]+"/);
    assert.match(balise, /crossorigin="anonymous"/);
  }
});
