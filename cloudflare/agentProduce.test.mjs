import test from 'node:test';
import assert from 'node:assert/strict';
import '../scripts/agent-intent.js';
import { runAgent } from './agentLoop.js';
import { createProduceTools, safeFileName } from './agentProduce.js';

test('les noms de fichiers restent de simples fichiers texte', () => {
  assert.equal(safeFileName('../../etc/passwd'), 'passwd.md');
  assert.equal(safeFileName('page.html'), 'page.html.md');
  assert.equal(safeFileName('Plan d’action.CSV'), 'Plan daction.csv');
  assert.equal(safeFileName(''), 'document.md');
});

test('les tâches ne sont proposées que dans un projet', () => {
  assert.deepEqual(createProduceTools({ projectId: '' }).map((tool) => tool.name), ['create_file', 'propose_document_edit']);
});

test('une mission rend les tâches et le fichier préparés, sans les compter comme sources', async () => {
  const bodies = [];
  const replies = [
    { toolCalls: [
      { id: '1', name: 'create_tasks', arguments: JSON.stringify({ tasks: [{ title: 'Tester en local [S1]', detail: 'J-2 [S7][S8]' }, { title: ' ' }] }) },
      { id: '2', name: 'create_file', arguments: JSON.stringify({ name: 'plan.md', content: '# Plan' }) }
    ] },
    { content: 'C’est prêt : garde `plan.md` avec le bouton.' }
  ];
  const result = await runAgent({ objective: 'Crée les tâches et un fichier', tools: createProduceTools({ projectId: 'p' }),
    callModel: async ({ messages }) => { bodies.push(messages); return { toolCalls: [], content: '', ...replies[bodies.length - 1] }; } });
  assert.deepEqual(result.produced, { tasks: [{ title: 'Tester en local¹', detail: 'J-2⁷,⁸' }], files: [{ name: 'plan.md', content: '# Plan' }] });
  assert.equal(result.answer, 'C’est prêt : garde `plan.md` avec le bouton.');
  assert.equal(result.sources.length, 0);
  assert.match(bodies[0][0].content, /create_tasks/);
  assert.doesNotMatch(bodies[0][0].content, /Tes outils sont en lecture seule/);
});

test('créer des tâches ou un fichier lance une mission', () => {
  const { isMission } = globalThis.DBSAgentIntent;
  for (const demand of ['Crée les tâches de ce plan', 'Génère-moi un fichier avec la liste', 'Add some tasks']) assert.equal(isMission(demand), true, demand);
  assert.equal(isMission('C’est quoi un fichier CSV ?'), false);
});

test('la mention de lecture seule ne suit ni une question ni une demande de tâches', async () => {
  const answer = async (objective, reply) => (await runAgent({ objective, canAsk: true, tools: createProduceTools({ projectId: 'p' }),
    callModel: async () => ({ toolCalls: [], content: '', ...reply }) })).answer;
  assert.equal(await answer('Crée les tâches de ce plan', { toolCalls: [{ id: '1', name: 'ask_user', arguments: '{"question":"Quel plan ?"}' }] }), 'Quel plan ?');
  assert.equal(await answer('Crée les tâches de ce plan', { content: 'Il me manque le plan.' }), 'Il me manque le plan.');
  assert.match(await answer('Déploie le site', { content: 'Voici comment faire.' }), /Je n’ai rien modifié ni mis en ligne\./);
});

test('une modification de document est proposée, jamais écrite par le serveur', async () => {
  const { createProduceTools } = await import('./agentProduce.js');
  const edit = createProduceTools({}).find((tool) => tool.name === 'propose_document_edit');
  assert.equal(edit.produces, 'edits');
  assert.deepEqual(edit.run({ document: 'a.md › extrait 2', old_text: 'un', new_text: 'deux' }), [{ name: 'a.md', before: 'un', after: 'deux' }]);
  assert.deepEqual(edit.run({ document: 'a.md', old_text: ' ', new_text: 'x' }), []);
});

test('un brouillon de mail ne peut pas cacher de destinataire et n’est proposé qu’avec les mails', async () => {
  const { createProduceTools } = await import('./agentProduce.js');
  assert.ok(!createProduceTools({}).some((tool) => tool.name === 'propose_mail_draft'));
  const draft = createProduceTools({ mail: true }).find((tool) => tool.name === 'propose_mail_draft');
  assert.deepEqual(draft.run({ to: 'a@example.test\r\nBcc: b@example.test', subject: 'x', body: 'y' }), []);
  assert.equal(draft.run({ to: 'a@example.test', subject: 'Point\nBcc: z', body: 'Bonjour [S1]' })[0].subject, 'Point Bcc: z');
});
