import test from 'node:test';
import assert from 'node:assert/strict';
import { calendarAccessToken, hasCalendarLink, readCalendarEvents, removeCalendarLink, saveCalendarLink } from './googleCalendar.js';
import { createAgentTools } from './agentTools.js';

function fakeDb() {
  const rows = new Map();
  return {
    rows,
    prepare(sql) {
      let values = [];
      const statement = {
        bind: (...args) => { values = args; return statement; },
        run: async () => {
          if (sql.startsWith('INSERT')) rows.set(values[0], { token: values[1] });
          if (sql.startsWith('DELETE')) rows.delete(values[0]);
        },
        first: async () => rows.get(values[0]) || null
      };
      return statement;
    }
  };
}

const reply = (body, ok = true) => async () => ({ ok, status: ok ? 200 : 403, json: async () => body });

test('le jeton est chiffré en base, rendu au besoin et effacé sur demande', async () => {
  const env = { DB: fakeDb(), AUTH_SESSION_SECRET: 'secret' };
  await saveCalendarLink(env, 'u1', 'jeton-long');
  assert.ok(!env.DB.rows.get('u1').token.includes('jeton-long'));
  assert.equal(await hasCalendarLink(env, 'u1'), true);
  assert.equal(await calendarAccessToken(env, 'u1', reply({ access_token: 'court' })), 'court');
  assert.equal(await calendarAccessToken(env, 'u2', reply({ access_token: 'court' })), '');
  await removeCalendarLink(env, 'u1', reply({}));
  assert.equal(await hasCalendarLink(env, 'u1'), false);
});

test('un accord retiré chez Google délie l’agenda', async () => {
  const env = { DB: fakeDb(), AUTH_SESSION_SECRET: 'secret' };
  await saveCalendarLink(env, 'u1', 'jeton-long');
  assert.equal(await calendarAccessToken(env, 'u1', reply({ error: 'invalid_grant' }, false)), '');
  assert.equal(env.DB.rows.size, 0);
});

test('les rendez-vous sont lus à l’heure de Paris, sur 31 jours au plus', async () => {
  let asked = '';
  const found = await readCalendarEvents('court', {
    days: 400, now: new Date('2026-12-29T18:00:00Z'),
    fetchImpl: async (url) => { asked = url; return { ok: true, json: async () => ({ summary: 'essai@example.test', items: [
      { summary: 'Point client', location: 'Visio', start: { dateTime: '2026-12-30T09:00:00Z' }, end: { dateTime: '2026-12-30T10:00:00Z' } },
      { summary: 'Congé', start: { date: '2026-12-31' }, end: { date: '2027-01-01' } },
      { status: 'cancelled' }
    ] }) }; }
  });
  assert.equal(found.days, 31);
  assert.equal(found.calendar, 'essai@example.test');
  assert.equal(found.lines.length, 2);
  assert.match(found.lines[0], /30 décembre.*10:00 → 11:00 : Point client \(Visio\)/);
  assert.match(found.lines[1], /31 décembre, journée entière : Congé/);
  assert.match(asked, /singleEvents=true/);
});

test('l’outil n’existe que si l’agenda est relié, et le web ne peut pas recopier un rendez-vous', async () => {
  const names = (options) => createAgentTools({ env: {}, ...options }).map((tool) => tool.name);
  assert.ok(!names({}).includes('read_calendar'));
  const tools = createAgentTools({
    env: {}, objective: 'mon agenda', searchWeb: async () => ({ results: [] }),
    readCalendar: async () => ({ days: 7, today: 'mardi', lines: ['- mercredi : entretien confidentiel avec la société Exemple Recrutement'] })
  });
  const [agenda, web] = ['read_calendar', 'search_web'].map((name) => tools.find((tool) => tool.name === name));
  const [result] = await agenda.run({});
  assert.match(result.text, /entretien confidentiel/);
  await assert.rejects(web.run({ query: 'entretien confidentiel avec la société Exemple Recrutement' }), { agentError: 'requete_web_bloquee' });
});
