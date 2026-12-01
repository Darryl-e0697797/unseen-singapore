import test from 'node:test';
import assert from 'node:assert/strict';
import {
  initialPower,
  powerLabels,
  powerOffset,
  powerRoles,
  powerStop,
  selectedPowerPart,
  selectPowerPart,
} from '../apps/web/components/explorer/power-controls';

test('the compared streets share their context and change the actual road and civil works', () => {
  const tunnel = powerRoles(initialPower, 'finished', 0, 2026);
  const trench = powerRoles({ ...initialPower, trench: true }, 'finished', 0, 2026);
  for (const r of ['street-common', 'street-context'])
    assert(tunnel.includes(r) && trench.includes(r));
  assert(
    tunnel.includes('street-infill') &&
      tunnel.includes('ring') &&
      tunnel.includes('cable-installed'),
  );
  assert(trench.includes('barriers') && trench.includes('trench'));
  assert(!trench.includes('ring') && !trench.includes('street-infill'));
  for (const year of [1958, 1965, 2000]) {
    const labels = powerLabels(initialPower, 'construction', 2, year);
    assert.deepEqual(
      labels.map((l) => l.id),
      [1],
    );
  }
});

test('individual segment occupies its matching gap while the completed ring stays fixed', () => {
  const build = { ...initialPower, focus: 1 };
  assert.deepEqual(powerLabels(build, 'construction', 0, 2026), []);
  const key = (stage: number, seat: number) =>
    powerLabels(build, 'construction', stage, 2026, seat);
  assert.deepEqual(
    key(1, 0).map((l) => l.id),
    [2],
  );
  assert.deepEqual(
    key(2, 0).map((l) => l.id),
    [2, 3, 4],
  );
  assert.deepEqual(
    key(3, 1).map((l) => l.id),
    [4, 5],
  );
  const segment = (seat: number) => key(2, seat).find((l) => l.id === 3)!.position;
  assert.notDeepEqual(segment(0), segment(0.5));
  assert.deepEqual(segment(1), [-4, 10.25, 4.05]);
  assert.deepEqual(powerOffset('segment', 'construction', 0), [0, 3.3, 3.3]);
  assert.deepEqual(
    key(2, 0).find((l) => l.id === 4)!.position,
    key(2, 1).find((l) => l.id === 4)!.position,
  );
  assert(!powerRoles(build, 'construction', 3, 2026).includes('cutter'));
});
test('the exploded teaching cable separates all three numbered layers along the same axis', () => {
  const sample = { ...initialPower, focus: 2 };
  const normal = powerLabels(sample, 'finished', 0, 2026),
    exploded = powerLabels(sample, 'exploded', 0, 2026);
  assert.deepEqual(
    normal.map((l) => l.id),
    [6, 7, 8],
  );
  for (const [i, delta] of [5, 2, -2].entries()) {
    assert.equal(exploded[i].position[0], normal[i].position[0] + delta);
    assert.deepEqual(exploded[i].position.slice(1), normal[i].position.slice(1));
    assert.equal(
      selectedPowerPart(selectPowerPart(sample, normal[i].id), 'finished', 2026),
      normal[i].id,
    );
  }
  const low = powerLabels({ ...sample, low: true }, 'exploded', 0, 2026);
  assert.deepEqual(low, exploded);
});
test('a renewal exchanges the cable and the commissioning milestone introduces it', () => {
  const renewal = { ...initialPower, focus: 3 };
  for (const year of [2026, 2050]) {
    const old = powerRoles(renewal, 'finished', 0, year);
    const next = powerRoles({ ...renewal, replacement: true }, 'finished', 0, year);
    assert.deepEqual(
      old.filter((x) => x !== 'cable-installed'),
      next.filter((x) => x !== 'cable-replacement'),
    );
    assert(old.includes('brackets') && old.includes('ring') && old.includes('street-common'));
    assert(!next.includes('cable-installed') && next.includes('cable-replacement'));
  }
  const dates = { ...initialPower, focus: 4 };
  for (const milestone of ['civil', 'plan'] as const) {
    assert.deepEqual(
      powerLabels({ ...dates, milestone }, 'finished', 0, 2026).map((l) => l.id),
      [4],
    );
    assert(!powerRoles({ ...dates, milestone }, 'finished', 0, 2026).includes('cable-installed'));
  }
  assert(
    powerRoles({ ...dates, milestone: 'circuits' }, 'finished', 0, 2026).includes(
      'cable-installed',
    ),
  );
  assert.equal(powerStop(dates, 'construction', 2050), 3);
});
