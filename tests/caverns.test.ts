import assert from 'node:assert/strict';
import test from 'node:test';
import {
  cavernLabels,
  cavernLift,
  cavernRoles,
  cavernsExhibit,
  initialCaverns,
} from '../apps/web/components/explorer/caverns-controls';
test('the land comparison, wall mechanism and historic states use distinct geometry', () => {
  const v = initialCaverns;
  const roles = (patch: Partial<typeof v>, year = 2026) =>
    cavernRoles({ ...v, ...patch }, 'finished', 5, year);
  assert(roles({}).includes('workshop') && roles({}).includes('product'));
  assert(
    roles({ surface: true }).includes('plug') && !roles({ surface: true }).includes('chamber'),
  );
  assert(roles({ focus: 3 }).includes('support') && !roles({ focus: 3 }).includes('product'));
  assert(roles({ focus: 3, groundwater: true }).includes('seepage'));
  assert(!roles({ focus: 3, groundwater: true, arrows: false }).includes('direction'));
  for (const year of [1958, 1965, 2000, 2050]) {
    assert.deepEqual(roles({ focus: 3, groundwater: true }, year), ['plinth', 'beds', 'plug']);
    assert.deepEqual(cavernLabels(v, 'finished', 5, year), []);
  }
  assert(
    roles({ focus: 1, matched: true }).includes('sample-match') &&
      roles({ focus: 1, matched: true }).includes('face-match'),
  );
  assert.deepEqual(roles({ focus: 5 }), ['plinth', 'chip', 'aggregate', 'concrete', 'inclusions']);
});
test('construction hides temporary access at handover and keys follow visible stages and separated parts', () => {
  const v = initialCaverns;
  const stageRoles = Array.from({ length: 6 }, (_, i) => cavernRoles(v, 'construction', i, 2026));
  assert.deepEqual(
    stageRoles.map((r) => r.includes('access')),
    [false, true, true, true, false, false],
  );
  assert.deepEqual(
    stageRoles.map((r) => r.includes('product')),
    [false, false, false, false, false, true],
  );
  assert.deepEqual(
    stageRoles.map((r) => r.includes('plug')),
    [true, true, false, false, false, false],
  );
  assert(!cavernLabels(v, 'construction', 4, 2026).some((p) => p.id === 4));
  const all = new Set<number>();
  for (const [i] of cavernsExhibit.stops.entries()) {
    for (const state of [v, { ...v, groundwater: true }])
      for (let stage = 0; stage < 6; stage++)
        for (const p of cavernLabels({ ...state, focus: i }, 'finished', stage, 2026))
          all.add(p.id);
  }
  assert.equal(all.size, 10);
  const labelY = (mode: 'finished' | 'exploded') =>
    cavernLabels(v, mode, 5, 2026).find((p) => p.id === 1)!.position[1];
  assert.equal(labelY('exploded') - labelY('finished'), cavernLift('land', 'exploded'));
});
