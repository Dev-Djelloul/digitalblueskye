import test from 'node:test';
import assert from 'node:assert/strict';
import { calendarAccessTokens, readAllCalendars, readCalendarEvents, removeCalendarLink, saveCalendarLink, selectCalendars } from './googleCalendar.js';
import { createAgentTools } from './agentTools.js';
import { calendarOnly } from './agentLoop.js';

function fakeDb() {
  const tables = { calendar_accounts: new Map(), calendar_hidden: new Map() };
  return {
    rows: tables.calendar_accounts,
    prepare(sql) {
      const name = sql.match(/calendar_(accounts|hidden)/)[0];
      const rows = tables[name];
      let values = [];
      const statement = {
        bind: (...args) => { values = args; return statement; },
        run: async () => {
          const column = name === 'calendar_accounts' ? 'token' : 'ids';
          if (sql.startsWith('INSERT')) rows.set(`${values[0]} ${values[1]}`, { account: values[1], [column]: values[2] });
          if (sql.startsWith('DELETE')) rows.delete(`${values[0]} ${values[1]}`);
        },
        all: async () => ({ results: [...rows].filter(([id]) => id.startsWith(`${values[0]} `)).map(([, row]) => row) })
      };
      return statement;
    }
  };
}

const reply = (body, ok = true) => async () => ({ ok, status: ok ? 200 : 403, json: async () => body });

test('chaque compte garde son jeton chiffré, rendu au besoin et effacé sur demande', async () => {
  const env = { DB: fakeDb(), AUTH_SESSION_SECRET: 'secret' };
  await saveCalendarLink(env, 'u1', 'a@example.test', 'jeton-a');
  await saveCalendarLink(env, 'u1', 'b@example.test', 'jeton-b');
  assert.ok(![...env.DB.rows.values()].some((row) => row.token.includes('jeton')));
  assert.deepEqual((await calendarAccessTokens(env, 'u1', reply({ access_token: 'court' }))).map((item) => item.account), ['a@example.test', 'b@example.test']);
  assert.deepEqual(await calendarAccessTokens(env, 'u2', reply({ access_token: 'court' })), []);
  await removeCalendarLink(env, 'u1', 'a@example.test', reply({}));
  assert.equal(env.DB.rows.size, 1);
});

test('un accord retiré chez Google délie ce compte', async () => {
  const env = { DB: fakeDb(), AUTH_SESSION_SECRET: 'secret' };
  await saveCalendarLink(env, 'u1', 'a@example.test', 'jeton-a');
  assert.deepEqual(await calendarAccessTokens(env, 'u1', reply({ error: 'invalid_grant' }, false)), []);
  assert.equal(env.DB.rows.size, 0);
});

test('plusieurs comptes sont fusionnés, sans doublon', async () => {
  const found = await readAllCalendars([{ account: 'a@example.test', token: 'ta' }, { account: 'b@example.test', token: 'tb' }], {
    now: new Date('2026-12-29T18:00:00Z'),
    fetchImpl: async (url, { headers }) => {
      if (url.includes('calendarList')) return { ok: false, status: 403 };
      const start = (hour, summary) => ({ summary, start: { dateTime: `2026-12-30T${hour}:00:00Z` }, end: { dateTime: `2026-12-30T${hour}:30:00Z` } });
      const own = headers.Authorization.endsWith('ta') ? start('10', 'Dentiste') : start('08', 'Revue');
      return { ok: true, json: async () => ({ items: [own, start('12', 'Déjeuner partagé')] }) };
    }
  });
  assert.equal(found.lines.length, 3);
  assert.match(found.lines[0], /Revue \(compte b@example\.test\)/);
  assert.match(found.lines[1], /Dentiste \(compte a@example\.test\)/);
});

test('les rendez-vous sont lus à l’heure de Paris, sur 31 jours au plus', async () => {
  let asked = '';
  const found = await readCalendarEvents('court', {
    days: 400, now: new Date('2026-12-29T18:00:00Z'),
    fetchImpl: async (url) => { if (url.includes('calendarList')) return { ok: false, status: 403 }; asked = url; return { ok: true, json: async () => ({ summary: 'essai@example.test', items: [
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

test('tous les agendas du compte sont lus et fusionnés dans l’ordre', async () => {
  const day = (hour, summary) => ({ summary, start: { dateTime: `2026-12-30T${hour}:00:00Z` }, end: { dateTime: `2026-12-30T${hour}:30:00Z` } });
  const answers = {
    calendarList: { items: [{ id: 'pro@group', summary: 'Travail' }, { id: 'essai@example.test', summary: 'essai@example.test', primary: true }, { id: 'ko', summary: 'Fermé' }] },
    'pro%40group': { summary: 'Travail', items: [day('08', 'Revue')] },
    'essai%40example.test': { summary: 'essai@example.test', items: [day('10', 'Dentiste')] }
  };
  const found = await readCalendarEvents('court', {
    now: new Date('2026-12-29T18:00:00Z'),
    fetchImpl: async (url) => {
      const key = Object.keys(answers).find((name) => url.includes(name));
      return { ok: Boolean(key), status: 404, json: async () => answers[key] };
    }
  });
  assert.equal(found.calendar, 'essai@example.test');
  assert.deepEqual(found.calendars, ['essai@example.test', 'Travail']);
  assert.deepEqual(found.unread, ['Fermé']);
  assert.match(found.lines[0], /Revue \[agenda « Travail »\]/);
  assert.match(found.lines[1], /Dentiste$/);
});

test('une question sur l’agenda ne fouille pas les documents', () => {
  assert.equal(calendarOnly('Qu’est-ce que j’ai cette semaine ?'), true);
  assert.equal(calendarOnly('Mes rendez-vous de demain ?'), true);
  assert.equal(calendarOnly('Prépare un plan du projet selon mon agenda'), false);
  assert.equal(calendarOnly('Résume les règles de mise en ligne'), false);
});

test('un agenda décoché n’est plus lu, et revient quand on le recoche', async () => {
  const env = { DB: fakeDb(), AUTH_SESSION_SECRET: 'secret' };
  await saveCalendarLink(env, 'u1', 'a@example.test', 'jeton-a');
  await selectCalendars(env, 'u1', 'a@example.test', ['a@example.test', 'pro'], false);
  await selectCalendars(env, 'u1', 'a@example.test', ['a@example.test'], true);
  const [link] = await calendarAccessTokens(env, 'u1', reply({ access_token: 'court' }));
  assert.deepEqual(link.hidden, ['pro']);
  const asked = [];
  const fetchImpl = async (url) => {
    asked.push(url);
    return url.includes('calendarList')
      ? { ok: true, json: async () => ({ items: [{ id: 'a@example.test', primary: true }, { id: 'pro', summary: 'Travail' }] }) }
      : { ok: true, json: async () => ({ items: [] }) };
  };
  await readAllCalendars([link], { fetchImpl });
  assert.equal(asked.filter((url) => url.includes('/events')).length, 1);
  assert.ok(!asked.some((url) => url.includes('/calendars/pro/')));
  // Tout décoché : aucune lecture, et pas d'erreur.
  const none = await readAllCalendars([{ ...link, hidden: ['a@example.test', 'pro'] }], { fetchImpl });
  assert.deepEqual([none.lines, none.accounts[0].calendars, none.unread], [[], [], []]);
});
