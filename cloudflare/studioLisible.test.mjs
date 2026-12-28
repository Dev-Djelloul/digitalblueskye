import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { buildMaturityDashboardPayload } from './maturityEngine.js';
import '../admin/studio-lisible.js';

const { line, project, dailyCounts, spark } = globalThis.DBSStudio;
const studio = readFileSync(new URL('../admin/index.html', import.meta.url), 'utf8');

test('un code de journal devient une phrase, le code reste disponible', () => {
  assert.deepEqual(line('web_search_skipped — not_needed'), { code: 'web_search_skipped', label: 'Recherche web jugée inutile', tone: 'info', detail: 'pas nécessaire' });
  assert.equal(line('document_indexed — Plan.pdf').detail, 'Plan.pdf');
  assert.equal(line('note_de_frais.pdf'), null);
  assert.equal(line('code_inconnu'), null);
  assert.equal(project('p_refonte-digital-blue-skye_1vhmg'), 'refonte digital blue skye');
});

test('chaque événement enregistré par les workers a une phrase en clair', () => {
  const codes = new Set();
  for (const file of ['worker-openrouter.js', 'worker-api.js', 'modelRouter.js', 'completionGuard.js']) {
    const source = readFileSync(new URL(file, import.meta.url), 'utf8');
    for (const match of source.matchAll(/event_type: ?'([a-z]+(?:_[a-z]+)+)'/g)) codes.add(match[1]);
    for (const match of source.matchAll(/^\s+[A-Z_]+: '((?:completion|openrouter|cloudflare_ai|provider)_[a-z_]+)'/gm)) codes.add(match[1]);
  }
  assert.ok(codes.size > 20, `codes relevés : ${codes.size}`);
  assert.deepEqual([...codes].filter((code) => !line(code)), []);
});

test('les courbes suivent les données au lieu d’un dessin figé', () => {
  const counts = dailyCounts(['2026-12-26T10:00:00Z', '2026-12-28T09:00:00Z', '2026-12-28T11:00:00Z'], 3);
  assert.deepEqual(counts, [1, 0, 2]);
  assert.notEqual(spark(counts), spark([2, 0, 1]));
  assert.equal(spark([0, 0, 0]), '');
  assert.doesNotMatch(studio, /points="2,18 |Tendance stable/);
});

test('l’évolution du score a un point par jour suffisamment mesuré', () => {
  const at = (day, type) => ({ event_type: type, meta: '{}', created_at: `2026-12-${day}T10:00:00Z` });
  const events = ['20', '21', '22'].flatMap((day) => Array.from({ length: 6 }, () => at(day, 'assistant_response')));
  events.push(at('23', 'assistant_response'));
  const { scorecard } = buildMaturityDashboardPayload({ events });
  assert.deepEqual(scorecard.mini_charts.maturity_daily.map((p) => p.label), ['12-20', '12-21', '12-22']);
});
