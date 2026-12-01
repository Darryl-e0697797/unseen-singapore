import test from 'node:test';
import assert from 'node:assert/strict';
import progress from '../content/workflow/progress.json';
import upgrades from '../content/workflow/upgrades.json';
import { progressSchema } from '../packages/workflow';
import { upgradesSchema, validateUpgrades } from '../packages/workflow/upgrades';
const baseline = progressSchema.parse(progress);
test('approved upgrade preserves original acceptance and validates', () =>
  assert.deepEqual(validateUpgrades(upgrades, baseline), []));
test('upgrade rejects missing or stale approval and concurrent work', () => {
  const missing = structuredClone(upgrades);
  missing.upgrades[0].approval = null as never;
  assert.match(validateUpgrades(missing, baseline).join(), /Gate A/);
  const stale = structuredClone(upgrades);
  stale.upgrades[0].approval.revision = 'old';
  assert.match(validateUpgrades(stale, baseline).join(), /Gate A/);
  const changed = structuredClone(upgrades);
  changed.upgrades[0].brief_sha256 = '0'.repeat(64);
  assert.match(validateUpgrades(changed, baseline).join(), /Gate A/);
  const active = upgradesSchema.parse(upgrades);
  active.upgrades[0].stage = 'awaiting-acceptance';
  active.upgrades[0].acceptance = null;
  delete active.upgrades[0].accepted_build_commit;
  const idle = structuredClone(baseline);
  for (const project of idle.projects) {
    if (project.stage !== 'accepted') project.stage = 'queued';
  }
  assert.deepEqual(validateUpgrades(active, idle), []);
  const parallel = structuredClone(active);
  parallel.upgrades.push({ ...parallel.upgrades[0], revision: 'another' });
  assert.match(validateUpgrades(parallel, idle).join(), /More than one/);
  const competing = structuredClone(idle);
  competing.projects.find((p) => p.project_id === 'newater')!.stage = 'researching';
  assert.match(validateUpgrades(active, competing).join(), /More than one/);
  active.upgrades[0].stage = 'accepted';
  assert.match(validateUpgrades(active, idle).join(), /Gate B/);
  active.upgrades[0].acceptance = upgrades.upgrades[0].acceptance;
  assert.match(validateUpgrades(active, idle).join(), /reviewed build commit/);
});
