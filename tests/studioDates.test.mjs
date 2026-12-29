import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('le Studio lit les heures sans fuseau comme des heures universelles', () => {
  const page = readFileSync(new URL('../admin/index.html', import.meta.url), 'utf8');
  const source = page.slice(page.indexOf('function parseDate('), page.indexOf('function formatConfigured('));
  const { formatTime, formatDate } = new Function(`${source}; return { formatTime, formatDate };`)();
  assert.equal(formatTime('2026-12-29 17:02:11'), formatTime('2026-12-29T17:02:11Z'));
  assert.equal(formatDate('2026-12-29 17:02'), formatDate('2026-12-29T17:02:00Z'));
});
