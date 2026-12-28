import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.document = { documentElement: { lang: 'fr' } };
await import('../scripts/agent-missions.js');
const { exportPlan, extractTasks } = globalThis.DBSMissions;

const run = { objective: 'Prépare le plan', answer: '', at: Date.UTC(2026, 11, 27, 12), status: 'done', steps: [] };

test('le plan exporté a un titre, un contexte et seulement ses sources citées, renumérotées', () => {
  const text = exportPlan({
    run,
    projectName: 'Refonte',
    answer: 'Tester [S7], publier [1], retester [S7]. Voir [2](https://a.test) et [S99].',
    ragSources: [{ id: 3, documentName: 'Non cité' }, { id: 7, documentName: 'AGENTS.md › Tests' }],
    webSources: [{ index: 1, title: 'Tarifs', link: 'https://example.com' }]
  });
  assert.match(text, /^# Prépare le plan\n\nProjet : Refonte · 27 décembre 2026 · préparé/);
  assert.match(text, /Tester \[1\], publier \[2\], retester \[1\]\. Voir \[2\]\(https:\/\/a\.test\) et \[S99\]/);
  assert.ok(text.endsWith('## Sources\n\n- [1] AGENTS.md › Tests\n- [2] Tarifs : https://example.com'));
  assert.doesNotMatch(text, /Non cité/);
});

test('sans source citée, aucun titre « Sources » vide', () => {
  assert.doesNotMatch(exportPlan({ run, answer: 'Rien.' }), /Sources/);
});

test('un titre en gras devient un vrai titre, pas le gras d’une phrase', () => {
  const text = exportPlan({ run, answer: '**Risques**\n- **Coût** : élevé\n**Important** : tester.' });
  assert.match(text, /## Risques\n+- \*\*Coût\*\* : élevé\n\*\*Important\*\* : tester\./);
});

test('seules les actions du plan deviennent des tâches', () => {
  const tasks = extractTasks([
    '**Objectif reformulé**', '- Un objectif',
    '### Actions par priorité', '1. **Tester en local** : avant la fusion. [S2]', '   - un détail', '2. Lancer `npm test` [S1]',
    '**Risques et décisions**', '- Un risque', '**Questions sans réponse**', '1. Laquelle ?'
  ].join('\n'));
  assert.deepEqual(tasks, [
    { title: 'Tester en local', detail: 'avant la fusion.' },
    { title: 'Lancer npm test', detail: '' }
  ]);
});

test('des titres numérotés sont des tâches, leurs points des détails ignorés', () => {
  const tasks = extractTasks('## Actions\n**1. Rédiger**\n- brouillon\n**2. Valider avec une source**\n- relire\n## Risques\n- aucun');
  assert.deepEqual(tasks.map((task) => task.title), ['Rédiger', 'Valider avec une source']);
});
