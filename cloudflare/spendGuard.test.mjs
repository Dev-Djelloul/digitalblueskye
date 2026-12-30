import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { reserveSpend } from './spendGuard.js';
import { findCost, handleAiChat } from './auth.js';

export function memoryDb() {
  const db = new DatabaseSync(':memory:');
  return {
    raw: db,
    prepare(sql) {
      let args = [];
      return {
        bind(...values) { args = values; return this; },
        async run() { return { meta: { changes: Number(db.prepare(sql).run(...args).changes) } }; },
        async first() { return db.prepare(sql).get(...args) || null; },
        async all() { return { results: db.prepare(sql).all(...args) }; }
      };
    }
  };
}

const now = new Date('2026-12-30T12:00:00Z');

test('un compte a un nombre de missions par jour, plus large pour le propriétaire', async () => {
  const env = { DB: memoryDb(), AI_MISSIONS_PER_DAY: '2', AI_MISSIONS_PER_DAY_OWNER: '3' };
  const ask = (userId, owner, at = now) => reserveSpend(env, { userId, kind: 'mission', owner, now: at });
  assert.equal((await ask('a', false)).ok, true);
  assert.equal((await ask('a', false)).ok, true);
  assert.equal((await ask('a', false)).error, 'DAILY_QUOTA');
  assert.equal((await ask('b', false)).ok, true);
  assert.equal((await ask('a', true)).ok, true);
  assert.equal((await ask('a', false, new Date('2026-12-30T23:30:00Z'))).ok, true, 'minuit à Paris remet à zéro');
});

test('le plafond de dépense est commun à tous les comptes et suit le coût réel', async () => {
  const env = { DB: memoryDb(), AI_DAILY_BUDGET_USD: '0.3' };
  const first = await reserveSpend(env, { userId: 'a', kind: 'mission', now });
  await first.settle(0.27);
  assert.equal((await reserveSpend(env, { userId: 'b', kind: 'mission', now })).error, 'DAILY_BUDGET');
  assert.equal((await reserveSpend(env, { userId: 'b', kind: 'chat', now })).ok, true);
});

test('base en panne : la dépense est refusée', async () => {
  const env = { DB: { prepare() { throw new Error('panne'); } } };
  assert.equal((await reserveSpend(env, { userId: 'a', kind: 'mission', now })).ok, false);
});

test('le coût d’une mission est lu dans son usage, pas dans une étape', () => {
  assert.equal(findCost('{"steps":[{"costUsd":0.01}],"usage":{"inputTokens":1,"costUsd":0.042},"unknownCitations":[]}'), 0.042);
  assert.ok(Number.isNaN(findCost('{"type":"step","costUsd":0.01}')));
});

test('/ai/chat ne relaie pas une mission d’agent', async () => {
  const session = { session_id: 's', id: 'moi', email: 'a@b.test', expires_at: '2999-01-01' };
  const statement = (sql) => ({ bind() { return this; }, async first() { return sql.includes('FROM user_sessions') ? session : null; }, async run() { return {}; }, async all() { return { results: [] }; } });
  const env = { DB: { prepare: statement, async batch() { return []; }, async exec() {} }, AI_WORKER: { fetch() { throw new Error('relais interdit'); } } };
  const response = await handleAiChat(new Request('https://api.test/ai/chat', { method: 'POST', headers: { Cookie: 'dbs_session=jeton' }, body: '{"mode":"agent","objective":"x"}' }), env);
  assert.equal(response.status, 400);
});
