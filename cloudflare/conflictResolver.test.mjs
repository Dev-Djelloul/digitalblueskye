import assert from 'node:assert/strict';
import { detectKnowledgeConflicts } from './knowledge/conflictResolver.js';

const conflicts = detectKnowledgeConflicts([
  { source: 'project_memory', documentId: 'a', text: 'Le connecteur GitHub est activé et disponible.' },
  { source: 'rag', documentId: 'b', text: 'Le connecteur GitHub est désactivé et impossible.' }
]);
assert.equal(conflicts.length, 1);
