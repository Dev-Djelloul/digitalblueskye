import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { handleAuthRoutes } from './auth.js';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('sans choix, aucun format n’est imposé ; un choix est conservé', async () => {
  const db = new DatabaseSync(':memory:');
  const prepare = (sql) => {
    let values = [];
    return {
      bind(...args) { values = args; return this; },
      async first() {
        if (sql.includes('FROM user_sessions')) return { session_id: 's', id: 'moi', email: 'a@b.test', expires_at: '2999-01-01' };
        return db.prepare(sql).get(...values) || null;
      },
      async run() { return db.prepare(sql).run(...values); }
    };
  };
  const env = { DB: { prepare, async batch(list) { return Promise.all(list.map((item) => item.run())); }, async exec(sql) { db.exec(sql); } } };
  const call = async (method, preferences) => {
    const url = new URL('https://api.test/auth/preferences');
    const request = new Request(url, { method, headers: { Cookie: 'dbs_session=x', 'Content-Type': 'application/json' }, body: preferences && JSON.stringify({ preferences }) });
    return (await (await handleAuthRoutes(request, env, url)).json()).preferences.favoriteFormat;
  };
  assert.equal(await call('GET'), 'auto');
  assert.equal(await call('PATCH', { tone: 'direct' }), 'auto');
  assert.equal(await call('PATCH', { favoriteFormat: 'table' }), 'table');
  assert.equal(await call('PATCH', { favoriteFormat: 'auto' }), 'auto');
});

test('le navigateur et la page profil partagent ce défaut', () => {
  const client = read('scripts/dbs-auth.js');
  assert.match(client, /favoriteFormat: 'auto'/);
  assert.match(client, /favoriteFormat: \['auto',/);
  assert.equal(read('profile.html').match(/favoriteFormat: \[\s*\['auto',/g)?.length, 2);
});
