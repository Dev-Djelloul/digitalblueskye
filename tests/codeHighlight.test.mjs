import test from 'node:test';
import assert from 'node:assert/strict';
import '../scripts/code-highlight.js';

const { highlight, label, outside } = globalThis.DBSCode;
const text = (html) => html.replace(/<\/?span[^>]*>/g, '').replace(/&#(\d+);/g, (_, code) => String.fromCharCode(code));
const has = (html, type, value) => assert.ok(html.includes(`ai-token-${type}">${value}</span>`), `${type} ${value} : ${html}`);

const samples = {
  js: 'const url = "https://a.fr"; // note\nif (ok) run(`a ${b}`, 12);',
  python: '@app.get("/")\ndef lire(id):\n    """Doc"""\n    return None  # fin',
  bash: '# build\nnpm run build --silent | grep "$HOME/x" && echo fini',
  json: '{ "nom": "Ciel", "ok": true, "n": -1.5 }',
  css: ':root { --accent: #79e6ff; }\na:hover { color: red; margin: 0 4px; }',
  html: '<!-- x --><a href="/b?c=1&d=2">L\'été d\'ici</a>',
  sql: "SELECT id FROM users WHERE nom = 'L''Oréal' -- fin",
  yaml: 'nom: "Ciel" # note\nactif: true',
  diff: '@@ -1 +1 @@\n-avant\n+après'
};

test('la coloration ne modifie jamais le code, dans aucun langage', () => {
  for (const [language, code] of Object.entries(samples)) assert.equal(text(highlight(code, language)), code, language);
});

test('une adresse dans une chaîne n’est pas prise pour un commentaire', () => {
  const html = highlight(samples.js, 'js');
  has(html, 'string', '&#34;https://a.fr&#34;');
  has(html, 'comment', '// note');
  has(html, 'keyword', 'if');
  has(html, 'function', 'run');
});

test('les éléments clés des autres langages sont reconnus', () => {
  has(highlight(samples.css, 'css'), 'attr', '--accent');
  has(highlight(samples.css, 'css'), 'literal', '#79e6ff');
  has(highlight(samples.json, 'json'), 'attr', '&#34;nom&#34;');
  has(highlight(samples.bash, 'bash'), 'function', 'npm');
  has(highlight(samples.bash, 'bash'), 'literal', '--silent');
  has(highlight(samples.sql, 'sql'), 'keyword', 'SELECT');
  has(highlight(samples.python, 'python'), 'function', 'lire');
});

test('le HTML du code est toujours échappé, même sans langage connu', () => {
  for (const language of ['', 'inconnu', 'html', 'js']) {
    assert.ok(!/<(?!\/?span)/.test(highlight('<img src=x onerror="a()">', language)), language);
  }
  assert.equal(label('ts'), 'TypeScript');
  assert.equal(label('cobol'), 'cobol');
});

test('les nettoyages de texte laissent le code intact', () => {
  const clean = (value) => value.replace(/\[\d\]/g, '').replace(/\n[ \t]+/g, '\n').replace(/[ \t]{2,}/g, ' ').trim();
  const code = '```python\n# note\nif ok:\n    x = liste[1]\n```';
  assert.equal(outside(`Voici  le code [2] :\n\n${code}\n\nFin  [3]`, clean), `Voici le code :\n\n${code}\n\nFin`);
  assert.equal(outside('1. Étape\n   ```js\n   if (a) {\n     b();\n   }\n   ```', clean), '1. Étape\n```js\nif (a) {\n  b();\n}\n```');
  assert.equal(outside('```js\n  a[1]', clean), '```js\n  a[1]');
});
