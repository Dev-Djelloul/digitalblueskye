import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { buildMaturityDashboardPayload, calculateDomainScores } from './maturityEngine.js';

const row = (event_type, meta = {}, at = '2026-12-28T10:00:00Z') => ({ event_type, meta: JSON.stringify(meta), created_at: at });
const domain = (input, name) => calculateDomainScores(input).find((item) => item.domain === name);
const router = (attempts, successes) => ({ model_router: { success_rate_by_model: [{ model: 'm', attempts, successes }] } });
// Une réponse réelle émet ces quatre événements.
const answer = () => ['openrouter_model_attempt', 'openrouter_model_success', 'openrouter_response', 'assistant_response'].map((type) => row(type));

test('une réponse réussie n’est comptée qu’une fois', () => {
  const ia = domain({ events: Array.from({ length: 3 }, answer).flat(), aiState: router(3, 3) }, 'IA');
  assert.equal(ia.metrics.responses, 3);
  assert.equal(ia.metrics.success_rate, 100);
});

test('le taux de succès rapporte les appels réussis aux appels tentés', () => {
  const ia = domain({ events: [], aiState: router(4, 3) }, 'IA');
  assert.equal(ia.metrics.success_rate, 75);
  assert.equal(ia.metrics.responses, 3);
});

test('les filtres cherchent des mots entiers, pas des bouts de mots ni le contenu des réglages', () => {
  const events = [
    row('page_view', { note: 'fast last past', guide: 'build quickly' }),
    row('page_view', { max_tokens: 800, error: null }),
    row('token_usage', { total_tokens: 12 }),
  ];
  const input = { events, runtime: { dbConfigured: true, adminConfigured: true } };
  assert.equal(domain(input, 'Documents').metrics.renderer_ast_events, 0);
  assert.equal(domain(input, 'IA').metrics.interrupted_responses, 0);
  assert.equal(domain(input, 'UX').metrics.ux_events, 0);
  assert.equal(domain(input, 'Sécurité').metrics.failures, 0);
});

test('les vrais événements restent reconnus', () => {
  const events = [row('completion_truncated', { finish_reason: 'length' }), row('export_pdf_failed'), row('renderer_ast_built')];
  assert.equal(domain({ events }, 'IA').metrics.interrupted_responses, 1);
  assert.equal(domain({ events }, 'Documents').metrics.errors, 1);
  assert.equal(domain({ events }, 'Documents').metrics.renderer_ast_events, 1);
});

test('l’évolution ne dépend que des événements de chaque moitié, et la tendance en découle', () => {
  const events = Array.from({ length: 4 }, (_, i) => row('assistant_response', {}, `2026-12-2${i}T10:00:00Z`));
  const evolution = (aiState, runtime) => buildMaturityDashboardPayload({ events, aiState, runtime }).scorecard;
  const seuls = evolution({}, {});
  const avecCumuls = evolution(router(40, 10), { conversationCount: 9, pdfCount: 3 });
  assert.deepEqual(avecCumuls.historical_evolution.points, seuls.historical_evolution.points);
  assert.equal(avecCumuls.delta_since_last_audit, avecCumuls.historical_evolution.delta);
});

test('le test de santé ne remplace pas un temps de réponse non mesuré', () => {
  const ia = domain({ events: [row('assistant_response')], checks: { openrouter: { latency_ms: 561 } } }, 'IA');
  assert.equal(ia.metrics.average_latency_ms, null);
  const api = readFileSync(new URL('./worker-api.js', import.meta.url), 'utf8');
  assert.doesNotMatch(api, /average(ResponseMs|WebSearchMs) \?\? (effectiveOpenRouterCheck|tavilyCheck)\?\.latency_ms/);
});

test('le domaine Agents dit que le mode Agent existe sans encore rien enregistrer', () => {
  const agents = domain({ events: [] }, 'Agents');
  assert.match(agents.explanation, /mode Agent existe/);
  assert.equal(agents.maturity_score, null);
});

test('le Studio n’appelle pas « événements » le nombre de requêtes au modèle', () => {
  const studio = readFileSync(new URL('../admin/index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(studio, /const eventCount = statByKey\("openrouter_request_count"\)/);
});
