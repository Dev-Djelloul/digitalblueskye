import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import apiWorker from './worker-api.js';

const sql = (name) => readFileSync(new URL(`./d1/${name}`, import.meta.url), 'utf8');

function makeEnv({ migrated }) {
  const db = new DatabaseSync(':memory:');
  db.exec(sql('schema.sql'));
  if (!migrated) db.exec('DROP TABLE comment_emoji_reactions');
  db.exec(`INSERT INTO article_comments (article_slug, page_url, author_name, author_email, message, ip_address, user_agent)
    VALUES ('a', 'u', 'n', 'e@x.fr', 'm', 'i', 'ua')`);
  const statement = (query, args = []) => ({
    bind: (...next) => statement(query, next),
    all: async () => ({ results: db.prepare(query).all(...args) }),
    first: async () => db.prepare(query).get(...args) ?? null,
    run: async () => ({ success: true, meta: { changes: Number(db.prepare(query).run(...args).changes) } }),
  });
  return { DB: { prepare: (query) => statement(query) } };
}

const url = 'https://api.test/backend/comments.php';
const list = async (env) => (await apiWorker.fetch(new Request(`${url}?article=a`), env)).json();
const react = async (env, reaction, operation = 'add') => {
  const body = JSON.stringify({ action: 'react', article: 'a', comment_id: 1, reaction, operation });
  const response = await apiWorker.fetch(new Request(url, { method: 'POST', body }), env);
  return { status: response.status, ...(await response.json()) };
};

test('free emoji reactions are stored, listed and removed', async () => {
  const env = makeEnv({ migrated: true });
  for (const value of ['🎉', '👨‍👩‍👧‍👦', '🇵🇱', '👍🏽', '✦', 'gif:1f525', '1️⃣']) {
    const added = await react(env, value);
    assert.equal(added.status, 200, value);
    assert.equal(added.reactions[value], 1, value);
  }
  assert.equal((await react(env, '🎉', 'remove')).reactions['🎉'], undefined);
  const data = await list(env);
  assert.equal(data.free_reactions, true);
  assert.equal(data.comments[0].reactions['gif:1f525'], 1);
});

test('KLIPY GIF addresses are accepted', async () => {
  const value = 'https://static.klipy.com/ii/abc/1f/xs.webp';
  assert.equal((await react(makeEnv({ migrated: true }), value)).reactions[value], 1);
});

test('the GIF key comes from the environment only', async () => {
  const config = async (env) =>
    (await apiWorker.fetch(new Request('https://api.test/gifs/config'), env)).json();
  assert.equal((await config({ DB: {} })).key, '');
  assert.equal((await config({ DB: {}, KLIPY_APP_KEY: 'test-key' })).key, 'test-key');
});

test('legacy emojis keep using their columns', async () => {
  const env = makeEnv({ migrated: true });
  const added = await react(env, '👍');
  assert.equal(added.reactions.thumbsup, 1);
  assert.equal(added.likes_count, 1);
});

test('free text is rejected', async () => {
  const env = makeEnv({ migrated: true });
  for (const value of ['bonjour', 'a', '1', '🎉🎉', 'gif:../x', '<b>', 'https://example.com/a.gif', 'https://static.klipy.com.evil.test/a.gif']) {
    assert.equal((await react(env, value)).status, 422, value);
  }
});

test('different emojis per comment are limited', async () => {
  const env = makeEnv({ migrated: true });
  const statuses = [];
  for (let code = 0x1f400; code < 0x1f400 + 31; code += 1) {
    statuses.push((await react(env, String.fromCodePoint(code))).status);
  }
  assert.equal(statuses.filter((status) => status === 200).length, 30);
  assert.equal(statuses.at(-1), 422);
});

test('without the migration the nine reactions still work', async () => {
  const env = makeEnv({ migrated: false });
  assert.equal((await list(env)).free_reactions, false);
  assert.equal((await react(env, 'wink')).reactions.wink, 1);
  assert.equal((await react(env, '🎉')).status, 422);
});
