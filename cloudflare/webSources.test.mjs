// Les « sources » web d'une réponse, côté page : seules les pages citées, renumérotées à la suite.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../scripts/ai-assistant.js', import.meta.url), 'utf8');
const start = page.indexOf('  function keepCitedWebSources(');
const code = page.slice(start, page.indexOf('\n  }\n', start) + 5);
const keep = new Function('outsideCode', `${code}return keepCitedWebSources;`)((text, transform) => transform(String(text || '')));
const web = [1, 2, 3, 4, 5].map((index) => ({ index, title: `Page ${index}` }));
const titles = (result) => result.sources.map((source) => `${source.index}:${source.title}`);

test('une réponse qui ne cite rien n’affiche aucune source', () => {
  const result = keep('Pas de souci, ça arrive.', web);
  assert.deepEqual(result.sources, []);
  assert.equal(result.text, 'Pas de souci, ça arrive.');
});

test('les pages citées sont renumérotées, dans le texte comme dans la liste', () => {
  const result = keep('Dans les clés API [2], voir aussi [5, 2].', web);
  assert.equal(result.text, 'Dans les clés API [1], voir aussi [2][1].');
  assert.deepEqual(titles(result), ['1:Page 2', '2:Page 5']);
});

test('un repère de document, un lien ou un numéro inconnu restent tels quels', () => {
  const result = keep('Voir [S1], [3](https://exemple.test) et [12].', web);
  assert.equal(result.text, 'Voir [S1], [3](https://exemple.test) et [12].');
  assert.deepEqual(result.sources, []);
});
