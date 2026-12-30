import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../scripts/ai-assistant.js', import.meta.url), 'utf8');
const parseInlineRuns = eval(`(${source.match(/function parseInlineRuns\(value\) \{[\s\S]*?\n  \}/)[0]})`);

test('les liens web gardent leur titre à crochets et leur adresse à parenthèses', () => {
  const [run] = parseInlineRuns('[\\[PDF\\] Guide](https://exemple.test/wiki/Ada_(langage))');
  assert.deepEqual(run, { text: '[PDF] Guide', url: 'https://exemple.test/wiki/Ada_(langage)' });
  const inSentence = parseInlineRuns('Voir ([le guide](https://exemple.test/a)).');
  assert.equal(inSentence[1].url, 'https://exemple.test/a');
  assert.equal(inSentence[2].text, ').');
});
