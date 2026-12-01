import test from 'node:test';
import assert from 'node:assert/strict';
import {
  goToMbsStop,
  initialMbs,
  inspectMbs,
  mbsAnswer,
  mbsCaption,
  mbsHistoryFor,
  mbsParts,
  mbsRoofParts,
  mbsStop,
  mbsVisibleParts,
  resetMbsMovement,
} from '../apps/web/components/explorer/mbs-controls';

test('the five roof portions trace from Tower 3 through both spans to Tower 1', () => {
  assert.deepEqual(
    mbsRoofParts.map(([name]) => name),
    [
      'Tower 3 portion',
      'Tower 3–2 bridge',
      'Tower 2 portion',
      'Tower 2–1 bridge',
      'Tower 1 portion',
    ],
  );
  assert.equal(initialMbs.roofPart, 0);
  assert.deepEqual(mbsVisibleParts(initialMbs, 2026), [1, 2, 3]);
  const bay = inspectMbs(initialMbs, 3, 2026);
  assert.equal(bay.roofPart, 0);
  const cantilever = inspectMbs({ ...initialMbs, roofPart: 5 }, 3, 2026);
  assert.equal(cantilever.roofPart, 1);
  assert.equal(inspectMbs(cantilever, 2, 2026).roofPart, 2);
  assert.equal(inspectMbs({ ...cantilever, roofPart: 4 }, 2, 2026).roofPart, 4);
});

test('all nine key entries frame visible parts, including the separate workshop and pool support', () => {
  for (const p of mbsParts) {
    const selection = inspectMbs(initialMbs, p.id, 2026);
    assert.equal(selection.component, p.id);
    assert.equal(selection.focus, p.stop);
    assert.ok(mbsVisibleParts(selection, 2026).includes(p.id));
  }
  const lift = inspectMbs(initialMbs, 7, 2026);
  const workshop = inspectMbs(lift, 8, 2026);
  assert.deepEqual(mbsVisibleParts(workshop, 2026), [8]);
  assert.deepEqual(mbsVisibleParts(inspectMbs(workshop, 7, 2026), 2026), [7]);
  const edge = goToMbsStop(initialMbs, 4);
  assert.deepEqual(mbsVisibleParts(edge, 2026), [5]);
  assert.deepEqual(mbsVisibleParts(inspectMbs(edge, 9, 2026), 2026), [5, 9]);
  assert.equal(inspectMbs(edge, 0, 2026), edge);
  assert.equal(goToMbsStop(edge, 8), edge);
});

test('one relative movement carries from the bearing to the seal, and Reset movement clears the demonstrations', () => {
  const bearing = { ...inspectMbs(initialMbs, 4, 2026), shifted: true, low: true };
  const shell = goToMbsStop(bearing, 2);
  assert.equal(shell.shifted, true);
  assert.equal(shell.component, 0);
  assert.match(mbsCaption(bearing, 2026), /still overlap/);
  assert.match(mbsCaption(shell, 2026), /water surface remains continuous/);
  const reset = resetMbsMovement({ ...shell, component: 6, raised: true, tested: true }, 2026);
  assert.deepEqual([reset.focus, reset.component, reset.low], [2, 6, true]);
  assert.deepEqual([reset.shifted, reset.raised, reset.tested], [false, false, false]);
});

test('each teach-back answer frames the part actually chosen and restoring the edge removes hidden selections', () => {
  const edge = { ...goToMbsStop(initialMbs, 4), below: true };
  for (const [part, visible] of [
    [4, [2, 4]],
    [6, [5, 6]],
  ] as const) {
    const answered = mbsAnswer(edge, part);
    assert.equal(answered.component, part);
    assert.equal(answered.focus, 4);
    assert.deepEqual(mbsVisibleParts(answered, 2026), visible);
    const reset = resetMbsMovement(answered, 2026);
    assert.deepEqual(mbsVisibleParts(reset, 2026), [5, 9]);
    assert.equal(reset.component, 0);
  }
});

test('pre-project years suppress geometry and 2050 reuses only the original pool-edge inspection', () => {
  const active = { ...mbsAnswer(initialMbs, 6), shifted: true };
  for (const year of [1958, 1965, 2000]) {
    assert.ok(mbsHistoryFor(year));
    assert.deepEqual(mbsVisibleParts(active, year), []);
    for (const p of mbsParts) assert.equal(inspectMbs(active, p.id, year), active);
  }
  assert.equal(mbsStop(active, 2050), 4);
  assert.deepEqual(mbsVisibleParts(active, 2050), [5]);
  assert.equal(inspectMbs(active, 4, 2050), active);
  const inspection = inspectMbs(active, 9, 2050);
  assert.equal(inspection.component, 9);
  assert.ok(inspection.below);
  assert.deepEqual(mbsVisibleParts(inspection, 2050), [5, 9]);
  assert.match(mbsCaption(inspection, 2050), /over years/);
});
