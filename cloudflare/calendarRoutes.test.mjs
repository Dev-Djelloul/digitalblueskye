import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { handleAuthRoutes } from './auth.js';

// D1 imité par SQLite, avec le schéma réel.
function d1() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('./d1/auth-schema.sql', import.meta.url), 'utf8'));
  const prepare = (sql) => {
    let values = [];
    const statement = {
      bind: (...args) => { values = args.map((value) => value ?? null); return statement; },
      run: async () => ({ meta: db.prepare(sql).run(...values) }),
      first: async () => db.prepare(sql).get(...values) || null,
      all: async () => ({ results: db.prepare(sql).all(...values) })
    };
    return statement;
  };
  return { db, prepare, batch: async (list) => Promise.all(list.map((item) => item.run())) };
}

test('relier l’agenda : lecture seule demandée, jeton gardé, puis délié', async () => {
  const env = {
    DB: d1(), AUTH_SESSION_SECRET: 'secret', GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'sec',
    AUTH_BASE_URL: 'http://localhost:8787', FRONTEND_ORIGIN: 'http://localhost:8099'
  };
  const now = new Date().toISOString();
  env.DB.db.prepare('INSERT INTO users (id, email, created_at, updated_at) VALUES (?, ?, ?, ?)').run('u1', 'essai@example.test', now, now);
  env.DB.db.prepare('INSERT INTO user_sessions (id, user_id, session_hash, created_at, expires_at) VALUES (?, ?, ?, ?, ?)')
    .run('s1', 'u1', createHash('sha256').update('jeton').digest('hex'), now, new Date(Date.now() + 3600000).toISOString());

  const call = async (path, { cookie = 'dbs_session=jeton', ...options } = {}) => {
    const url = new URL(`http://localhost:8787${path}`);
    return handleAuthRoutes(new Request(url, { ...options, headers: { Cookie: cookie, ...options.headers } }), env, url);
  };

  assert.equal((await call('/auth/calendar', { cookie: '' })).status, 401);
  const accounts = async () => (await (await call('/auth/calendar')).json()).accounts.map((item) => item.account);
  assert.deepEqual(await accounts(), []);

  const start = await call('/auth/calendar/connect');
  const asked = new URL(start.headers.get('Location'));
  assert.equal(asked.searchParams.get('scope'), 'https://www.googleapis.com/auth/calendar.events.readonly https://www.googleapis.com/auth/calendar.calendarlist.readonly');
  assert.equal(asked.searchParams.get('access_type'), 'offline');
  assert.equal(asked.searchParams.get('redirect_uri'), 'http://localhost:8787/auth/callback/google');

  const oauth = start.headers.get('Set-Cookie').split(';')[0];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url) => new Response(JSON.stringify(String(url).includes('calendarList')
    ? { items: [{ id: 'essai@example.test', summary: 'essai@example.test', primary: true }] }
    : { access_token: 'court', refresh_token: 'long', scope: asked.searchParams.get('scope') }));
  try {
    const back = await call(`/auth/callback/google?code=abc&state=${asked.searchParams.get('state')}`, { cookie: `dbs_session=jeton; ${oauth}` });
    assert.equal(back.headers.get('Location'), 'http://localhost:8099/profile.html?agenda=ok#connections');
    assert.deepEqual(await accounts(), ['essai@example.test']);
    const ticked = async () => (await (await call('/auth/calendar')).json()).accounts[0].calendars.map((item) => item.selected);
    assert.deepEqual(await ticked(), [true]);
    await call('/auth/calendar/select', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ account: 'essai@example.test', ids: ['essai@example.test'], selected: false }) });
    assert.deepEqual(await ticked(), [false]);

    // Les mails : un second accord, pour ce compte seulement.
    const mail = await call('/auth/calendar/connect?mail=essai%40example.test');
    const wanted = new URL(mail.headers.get('Location'));
    assert.equal(wanted.searchParams.get('scope'), 'https://www.googleapis.com/auth/gmail.readonly');
    assert.equal(wanted.searchParams.get('login_hint'), 'essai@example.test');

    // L'écriture : un accord à part ; sans lui, aucun rendez-vous n'est créé.
    const json = { 'Content-Type': 'application/json' };
    const add = (body) => call('/auth/calendar/event', { method: 'POST', headers: json, body: JSON.stringify(body) });
    const event = { title: 'Point', date: '2026-12-30', start: '15:00' };
    assert.equal((await add({ account: 'essai@example.test', event })).status, 403);
    assert.equal((await add({ account: 'essai@example.test', event: { title: 'Point' } })).status, 400);
    const write = await call('/auth/calendar/connect?write=essai%40example.test');
    const asking = new URL(write.headers.get('Location'));
    assert.equal(asking.searchParams.get('scope'), 'https://www.googleapis.com/auth/calendar.events');
    const reading = globalThis.fetch;
    globalThis.fetch = async (url) => new Response(JSON.stringify(String(url).includes('calendarList')
      ? { items: [{ id: 'essai@example.test', primary: true }] }
      : String(url).includes('/events') ? { htmlLink: 'https://calendar.google.com/event?eid=1' }
        : { access_token: 'court', refresh_token: 'long', scope: asking.searchParams.get('scope') }));
    await call(`/auth/callback/google?code=abc&state=${asking.searchParams.get('state')}`, { cookie: `dbs_session=jeton; ${write.headers.get('Set-Cookie').split(';')[0]}` });
    assert.equal((await (await call('/auth/calendar')).json()).accounts[0].write, true);
    assert.equal((await (await add({ account: 'essai@example.test', event })).json()).ok, true);
    await call('/auth/calendar/write-off', { method: 'POST', headers: json, body: JSON.stringify({ account: 'essai@example.test' }) });
    assert.equal((await add({ account: 'essai@example.test', event })).status, 403);
    globalThis.fetch = reading;

    // Sans la session du compte qui a demandé, rien n'est enregistré.
    const stolen = await call(`/auth/callback/google?code=abc&state=${asked.searchParams.get('state')}`, { cookie: oauth });
    assert.match(stolen.headers.get('Location'), /agenda=erreur/);

    assert.equal((await call('/auth/calendar/disconnect', { method: 'POST' })).status, 404);
    await call('/auth/calendar/disconnect', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ account: 'essai@example.test' }) });
    assert.deepEqual(await accounts(), []);
  } finally {
    globalThis.fetch = realFetch;
  }
});
