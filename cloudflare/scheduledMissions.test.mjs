import { test } from 'node:test';
import assert from 'node:assert/strict';
import { memoryDb } from './spendGuard.test.mjs';
import { citedSources, emailHtml, mailSubject, handleScheduleRequest, isDue, readSchedule, runDueSchedules } from './scheduledMissions.js';
import { handleAgentRequest } from './agentRoute.js';

const morning = new Date('2026-12-30T06:00:00Z'); // 7 h à Paris, un mercredi
const context = async () => ({ owner: false, projectMemory: '', calendarTokens: [], mailTokens: [], userMemories: [], userBio: '' });

function setup(answer = 'Voici ton point du matin.') {
  const db = memoryDb();
  db.raw.exec("CREATE TABLE users (id TEXT, email TEXT); INSERT INTO users VALUES ('moi', 'moi@example.test')");
  const sent = [];
  const asked = [];
  const env = {
    DB: db,
    EMAIL: { async send(mail) { sent.push(mail); } },
    AI_WORKER: { async fetch(request) { asked.push({ body: await request.json(), headers: request.headers }); return new Response(JSON.stringify({ answer, usage: { costUsd: 0.04 } })); } }
  };
  const call = (action, body, method = 'POST', at = morning) => handleScheduleRequest(env, { userId: 'moi', method, action, body, context, now: at });
  return { env, sent, asked, call };
}

test('une demande incomplète est refusée', () => {
  assert.equal(readSchedule({ objective: 'x', frequency: 'daily', hour: 25 }), null);
  assert.equal(readSchedule({ objective: 'x', frequency: 'weekly', hour: 8 }), null);
  assert.equal(readSchedule({ objective: '', frequency: 'daily', hour: 8 }), null);
});

test('l’échéance suit l’heure de Paris, le jour et la fréquence', () => {
  const row = { enabled: 1, frequency: 'daily', hour: 8 };
  assert.equal(isDue(row, morning), false);
  assert.equal(isDue(row, new Date('2026-12-30T07:00:00Z')), true);
  assert.equal(isDue({ ...row, last_day: '2026-12-30' }, new Date('2026-12-30T12:00:00Z')), false);
  assert.equal(isDue({ ...row, frequency: 'weekly', weekday: 1 }, new Date('2026-12-30T09:00:00Z')), false);
});

test('une mission due est jouée une fois, sans droits d’administrateur, et envoyée par e-mail', async () => {
  const { env, sent, asked, call } = setup();
  await call('', { objective: 'Fais mon point du matin', frequency: 'daily', hour: 8 });
  const later = new Date('2026-12-30T07:00:00Z');
  assert.equal(await runDueSchedules(env, { context, now: morning }), 0);
  assert.equal(await runDueSchedules(env, { context, now: later }), 1);
  assert.equal(await runDueSchedules(env, { context, now: later }), 0);
  assert.equal(asked[0].body.background, true);
  assert.equal(asked[0].headers.get('Authorization'), null);
  assert.equal(sent[0].to, 'moi@example.test');
  const { body } = await call('', null, 'GET');
  assert.equal(body.runs[0].status, 'done');
  assert.equal(env.DB.raw.prepare('SELECT cost_usd FROM ai_spend').get().cost_usd, 0.04);
});

test('une heure déjà passée attend le lendemain', async () => {
  const { env, call } = setup();
  await call('', { objective: 'x', frequency: 'daily', hour: 6 });
  assert.equal(await runDueSchedules(env, { context, now: morning }), 0);
});

test('au plafond de dépense, la mission n’appelle pas l’agent', async () => {
  const { env, asked, call } = setup();
  env.AI_DAILY_BUDGET_USD = '0';
  const { body } = await call('', { objective: 'x', frequency: 'daily', hour: 8 });
  const run = await call('run', { id: body.id });
  assert.equal(run.body.run.status, 'DAILY_BUDGET');
  assert.equal(asked.length, 0);
});

test('en arrière-plan, l’agent n’a ni question ni production', async () => {
  let offered = [];
  const fetchImpl = async (_, options) => {
    offered = (JSON.parse(options.body).tools || []).map((tool) => tool.function.name);
    return new Response(JSON.stringify({ choices: [{ message: { content: 'ok' } }] }));
  };
  await handleAgentRequest({ objective: 'Crée les tâches', projectId: 'p', background: true }, { RAG_OWNER_ID: 'moi' }, { apiKey: 'sk-or-test', fetchImpl, searchDocuments: async () => ({ ok: true, selected: [] }) });
  assert.ok(offered.includes('search_documents'));
  for (const name of ['create_tasks', 'create_file', 'propose_event', 'ask_user']) assert.ok(!offered.includes(name), name);
});

test('l’e-mail est mis en forme et échappe le contenu', () => {
  const html = emailHtml('Bilan <b>', 'Voici :\n\n1. **Cadrage** à valider [S4][S3]\n - <script>', 'https://example.test/m');
  assert.match(html, /<li[^>]*><strong>Cadrage<\/strong> à valider <sup[^>]*>4,3<\/sup>/);
  assert.ok(!html.includes('<script>') && !html.includes('<b>') && !html.includes('**'));
});

test('le modèle qui a répondu est nommé dans l’e-mail', () => {
  assert.match(emailHtml('Bilan', 'Fait.', 'https://example.test/m', 'anthropic/claude-sonnet-5.6', 0.0421), /générée par Claude Sonnet 5\.6 · 0,042 \$/);
});

test('les sources citées donnent la légende des petits chiffres', () => {
  const sources = citedSources('Fait [S3][S1].', [{ id: 'S1', title: 'Fiche' }, { id: 'S2', title: 'Ignorée' }, { id: 'S3', title: '<Audit>', url: 'javascript:alert(1)' }]);
  assert.deepEqual(sources.map((source) => [source.n, source.url]), [[1, ''], [3, '']]);
  const html = emailHtml('Bilan', 'Fait [S3][S1].', 'https://example.test/m', '', 0, sources);
  assert.match(html, /Sources<\/strong>/);
  assert.ok(html.includes('&lt;Audit&gt;') && !html.includes('Ignorée'));
});

test('un tableau de la réponse devient un vrai tableau dans l’e-mail', () => {
  const html = emailHtml('Bilan', '| A | B |\n|---|---|\n| un | deux |\n\nFin.', 'https://example.test/m');
  assert.match(html, /<th [^>]*>A<\/th>.*<td [^>]*>un<\/td>/s);
  assert.ok(!html.includes('---'));
});

test('l’objet de l’e-mail est court et ne coupe pas un mot', () => {
  assert.equal(mailSubject('Fais le bilan de ma semaine : ce qui a avancé, ce qui bloque.'), 'Ta mission : Fais le bilan de ma semaine');
  assert.equal(mailSubject('Résume mes mails.'), 'Ta mission : Résume mes mails');
  assert.match(mailSubject('Prépare le plan détaillé de mise en ligne de la refonte complète du site et de son assistant'), /^Ta mission : .{40,60}…$/);
});
