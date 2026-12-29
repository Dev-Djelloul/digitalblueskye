import test from 'node:test';
import assert from 'node:assert/strict';
import { checkEvent, createCalendarEvent } from './calendarEvents.js';
import { createProduceTools } from './agentProduce.js';
import { AGENT_EVENT_NOTICE, runAgent } from './agentLoop.js';

test('un rendez-vous est vérifié : date réelle, heures cohérentes, fin par défaut', () => {
  assert.equal(checkEvent({ title: 'Point', date: '2026-12-30', start: '23:30' }).end, '00:30');
  assert.equal(checkEvent({ title: 'Point', date: '2026-12-30' }).start, '');
  assert.equal(checkEvent({ title: 'Point', date: '2026-02-30' }), null);
  assert.equal(checkEvent({ title: '', date: '2026-12-30' }), null);
  assert.equal(checkEvent({ title: 'Point', date: '2026-12-30', start: '14:00', end: '13:00' }), null);
  assert.equal(checkEvent({ title: 'Point', date: '2026-12-30', end: '13:00' }), null);
});

test('la création n’invite personne et un second clic ne fait pas de doublon', async () => {
  const sent = [];
  const fetchImpl = async (url, options) => {
    const body = JSON.parse(options.body);
    const already = sent.some((item) => item.body.id === body.id);
    sent.push({ url, body });
    return new Response(JSON.stringify({ htmlLink: 'https://calendar.google.com/event?eid=1' }), { status: already ? 409 : 200 });
  };
  const event = checkEvent({ title: 'Dentiste', date: '2026-12-31', start: '23:30', attendees: ['x@example.test'] });
  assert.deepEqual(await createCalendarEvent('jeton', event, fetchImpl), { ok: true, link: 'https://calendar.google.com/event?eid=1' });
  assert.deepEqual(await createCalendarEvent('jeton', event, fetchImpl), { ok: true, already: true });
  assert.match(sent[0].url, /sendUpdates=none/);
  assert.match(sent[0].body.id, /^[a-v0-9]{5,}$/);
  assert.equal(sent[0].body.attendees, undefined);
  assert.equal(sent[0].body.end.dateTime, '2027-01-01T00:30:00');
  await createCalendarEvent('jeton', checkEvent({ title: 'Congé', date: '2026-12-31' }), fetchImpl);
  assert.deepEqual(sent.at(-1).body.end, { date: '2027-01-01' });
});

test('l’agent propose seulement : rien n’est créé et la réponse le dit', async () => {
  const tools = createProduceTools({ calendar: true, now: () => new Date('2026-12-29T10:00:00Z') });
  assert.match(tools.find((tool) => tool.name === 'propose_event').description, /29 décembre 2026/);
  assert.equal(createProduceTools({}).some((tool) => tool.name === 'propose_event'), false);
  const turns = [
    { content: '', toolCalls: [{ id: 'a', name: 'propose_event', arguments: '{"title":"Point","date":"2026-12-30","start":"15:00"}' }] },
    { content: 'Voici la proposition.', toolCalls: [] }
  ];
  const result = await runAgent({ objective: 'Ajoute un point demain à 15 h', tools, callModel: async () => ({ ...turns.shift(), usage: {} }) });
  assert.equal(result.produced.events[0].end, '16:00');
  assert.ok(result.answer.includes(AGENT_EVENT_NOTICE));
});
