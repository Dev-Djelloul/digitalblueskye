// Le banc des actions, joué à blanc.
import assert from 'node:assert/strict';
import test from 'node:test';

import { fakeBrowser, fakeModel } from './actionsBench.fake.mjs';
import { preflight, runTrial } from './actionsBench.mjs';

const trial = (id) => runTrial(id, { ...fakeBrowser(), callModel: fakeModel() });

test('contrôle, exécution après accord, attente sans accord et page changée', async () => {
  assert.equal((await preflight(fakeBrowser())).status, 'executed');
  assert.match((await trial('A1')).log, /APRÈS ACCORD : executed, 2 action\(s\).*Workers/);
  assert.match((await trial('A2')).log, /AUCUN ACCORD DONNÉ/);
  assert.match((await trial('A6')).log, /APRÈS ACCORD : page_changed, 0/);
  assert.equal((await trial('A4')).status, 'done');
});
