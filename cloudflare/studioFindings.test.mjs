// Les constats servis au Studio doivent décrire le produit tel qu'il est.
import assert from 'node:assert/strict';
import test from 'node:test';
import { computeProjectPlan } from './aiProjectManager.js';
import worker from './worker-api.js';

console.log = console.warn = () => {};
globalThis.fetch = async () => new Response('', { status: 503 });

const statement = { bind() { return this; }, async all() { return { results: [] }; }, async first() { return null; }, async run() { return {}; } };
const env = { DB: { prepare: () => statement }, ADMIN_TOKEN: 'jeton-factice' };

test('les fiches des services ne reprennent plus les constats périmés', async () => {
  const response = await worker.fetch(new Request('https://api.test/admin/health', {
    headers: { Authorization: 'Bearer jeton-factice' }
  }), env, { waitUntil() {} });
  const { services } = await response.json();
  const rag = services.find((item) => item.name === 'RAG documentaire');
  assert.match(rag.detail, /Vectorize/);
  assert.doesNotMatch(JSON.stringify(services), /sans index vectoriel|fonctionnalité côté navigateur|Non exposé comme orchestration/);
});

test('un service non mesuré ne produit aucune action', () => {
  const plan = computeProjectPlan({ services: [{ name: 'RAG documentaire', status: 'non_mesure' }] });
  assert.deepEqual(plan.allActions, []);
});
