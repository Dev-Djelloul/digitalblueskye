import assert from 'node:assert/strict';
import { rankKnowledgeResults, sourceReliability } from './knowledge/ranking.js';

assert.ok(sourceReliability('rag') > sourceReliability('tavily'));
const ranked = rankKnowledgeResults([
  { source: 'tavily', text: 'a', score: 0.2 },
  { source: 'rag', text: 'b', score: 0.9 }
]);
assert.equal(ranked[0].source, 'rag');
