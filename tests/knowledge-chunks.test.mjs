import test from 'node:test';
import assert from 'node:assert/strict';
import { readChunker } from '../cloudflare/senseSearch.mjs';
import { contextualTexts } from '../cloudflare/ragPipeline.js';

const chunk = await readChunker();
const words = (count) => Array.from({ length: count }, (_, i) => `mot${i}`).join(' ');

test('une section par passage, les sections courtes réunies', () => {
  const chunks = chunk(`# Guide\n\nIntro.\n\n## Un\n\n${words(120)}\n\n## Deux\n\n${words(120)}`);
  assert.equal(chunks.length, 2);
  assert.match(chunks[0], /^# Guide[\s\S]*## Un/);
  assert.match(chunks[1], /^## Deux/);
});

test('une longue section est coupée entre deux mots', () => {
  const source = words(1200);
  const chunks = chunk(source);
  assert.ok(chunks.length > 1);
  for (const item of chunks) {
    assert.ok(item.length <= 2200);
    assert.ok(` ${source} `.includes(` ${item} `), item.slice(0, 40));
  }
});

test('un commentaire dans un bloc de code n’est pas un titre', () => {
  assert.equal(chunk(`## A\n\n${words(120)}\n\n\`\`\`\n# commentaire\n\`\`\``).length, 1);
});

test('beaucoup de courtes sections restent sous la limite de passages', () => {
  const source = Array.from({ length: 300 }, (_, i) => `## S${i}\n\n${words(100)}`).join('\n\n');
  const chunks = chunk(source);
  assert.ok(chunks.length <= 140);
  assert.match(chunks.at(-1), /## S/);
});

test('le vecteur reçoit le nom du document et les titres parents', () => {
  const [first, second, third] = contextualTexts('guide.md', ['# Guide\n\n## Un\n\ntexte', 'suite du un', '## Deux\n\nautre']);
  assert.ok(first.startsWith('Document : guide.md\n# Guide'));
  assert.ok(second.startsWith('Document : guide.md > Guide > Un\nsuite'));
  assert.ok(third.startsWith('Document : guide.md > Guide\n## Deux'));
});
