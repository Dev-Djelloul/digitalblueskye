import test from 'node:test';
import assert from 'node:assert/strict';
import { dayKey, parisParts } from './localDay.js';
import { buildAnalyticsActivitySeries } from './worker-api.js';
import '../admin/studio-lisible.js';

test('une activité après minuit à Paris compte sur le nouveau jour', () => {
  assert.equal(dayKey('2026-12-29 23:30:00'), '2026-12-30');
  assert.equal(dayKey('2026-07-01T22:30:00Z'), '2026-07-02');
  assert.equal(parisParts('2026-12-29 23:30:00').hour, 0);
  assert.equal(dayKey(''), '');
  const series = buildAnalyticsActivitySeries([{ created_at: '2026-12-29 23:30:00', event_type: 'user_message' }]);
  assert.equal(series[0].date, '2026-12-30');
});

test('le calendrier du Studio va jusqu’au jour de Paris', () => {
  const calendar = globalThis.DBSStudio.calendar([{ date: '2026-12-30', total: 2 }], new Date('2026-12-29T23:30:00Z'));
  assert.equal(calendar.weeks.at(-1).at(-1).date, '2026-12-30');
  assert.equal(calendar.total, 2);
});
