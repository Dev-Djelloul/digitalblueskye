import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { handleProjectsGet, handleProjectsPush } from './auth.js';

// Vraie base SQLite en mémoire, comme D1 : la requête et ses paramètres sont réellement exécutés.
function sqliteD1() {
  const db = new DatabaseSync(':memory:');
  const prepare = (sql) => {
    let values = [];
    return {
      bind(...args) { values = args; return this; },
      async first() {
        if (sql.includes('FROM user_sessions')) return { session_id: 's', id: 'moi', email: 'a@b.test', expires_at: '2999-01-01' };
        return db.prepare(sql).get(...values) || null;
      },
      async run() { return db.prepare(sql).run(...values); },
      async all() { return { results: db.prepare(sql).all(...values) }; }
    };
  };
  return { prepare, async batch(statements) { return Promise.all(statements.map((statement) => statement.run())); }, async exec(sql) { db.exec(sql); } };
}

test('les tâches d’un projet sont synchronisées, et un ancien client ne les efface pas', async () => {
  const env = { DB: sqliteD1() };
  const headers = { Cookie: 'dbs_session=x', 'Content-Type': 'application/json' };
  const push = (project) => handleProjectsPush(new Request('https://api.test/ai/projects/push', {
    method: 'POST', headers, body: JSON.stringify({ projects: [{ id: 'p', name: 'Refonte', createdAt: 1, ...project }] })
  }), env);
  const read = async () => (await (await handleProjectsGet(new Request('https://api.test/ai/projects', { headers }), env)).json()).projects[0];

  await push({ updatedAt: 1000 });
  assert.equal('tasks' in await read(), false);
  const tasks = [{ title: 'Tester', detail: '', done: true }];
  await push({ updatedAt: 2000, tasks });
  assert.deepEqual((await read()).tasks, tasks);
  await push({ updatedAt: 3000, name: 'Renommé' });
  const project = await read();
  assert.equal(project.name, 'Renommé');
  assert.deepEqual(project.tasks, tasks);
  await push({ updatedAt: 4000, tasks: [] });
  assert.deepEqual((await read()).tasks, []);
});
