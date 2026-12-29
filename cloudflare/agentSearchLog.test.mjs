import test from 'node:test';
import assert from 'node:assert/strict';
import { searchEvents } from './agentRoute.js';
import { buildRagSearchStats } from './worker-api.js';

test('une recherche de l’agent alimente les sources citées du Studio, une fois par document', () => {
  const events = searchEvents({ query: 'mise en ligne', projectId: 'p1', selected: [
    { documentId: 'd1', documentName: 'README.md' }, { documentId: 'd1', documentName: 'README.md' }
  ] });
  const stats = buildRagSearchStats(events.map((event) => ({ ...event, meta: JSON.stringify(event.meta) })));
  assert.equal(stats.searches_performed, 1);
  assert.deepEqual(stats.top_sources_cited, [{ name: 'README.md', count: 1 }]);
});
