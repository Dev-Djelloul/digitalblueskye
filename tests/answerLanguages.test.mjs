import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const list = (path, pattern) => read(path).match(pattern)[1].match(/[a-z]+/g);

test('les langues de réponse sont les mêmes partout', () => {
  const server = list('cloudflare/auth.js', /preferredLanguage: \[([^\]]+)\]/);
  assert.deepEqual(list('scripts/dbs-auth.js', /preferredLanguage: \[([^\]]+)\]/), server);
  assert.deepEqual(list('cloudflare/worker-openrouter.js', /ANSWER_LANGUAGES = \[([^\]]+)\]/), server);
  const groups = read('profile.html').match(/LANGUAGE_GROUPS = \[([\s\S]+?)\n        \];/)[1];
  const shown = [...groups.matchAll(/', \[([^\]]+)\]/g)].flatMap((match) => match[1].match(/[a-z]+/g));
  assert.deepEqual([...shown, 'bilingual'].sort(), [...server].sort());
  const greetings = read('profile.html').match(/const GREETINGS = \{([\s\S]+?)\n        \};/)[1];
  assert.deepEqual([...greetings.matchAll(/(\w+): '/g)].map((match) => match[1]).sort(), [...server].sort());
});
