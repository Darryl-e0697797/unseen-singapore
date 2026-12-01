import test from 'node:test';
import assert from 'node:assert/strict';
import {
  coastCaption,
  coastFrame,
  coastLabels,
  coastPhase,
  coastTracePath,
  initialCoast,
  type CoastTransform,
} from '../apps/web/components/explorer/coast-controls';

const level = (pose: CoastTransform) => pose.at[1] + pose.scale[1];

test('both proposed shore sections draw gravity towards a lower sea through an open gate', () => {
  for (const [focus, year] of [
    [1, 2026],
    [4, 2050],
  ]) {
    const frame = coastFrame({ ...initialCoast, focus, offshore: true }, 'finished', 0, year);
    assert(level(frame.get('reservoir')!) > level(frame.get('sea-water')!));
    assert(frame.get('gate')!.tilt < -1);
    assert(frame.has('concept-route') && !frame.has('pump-flow'));
  }
});

test('holding a closed gate raises the inland level while pumping uses the independent pipe', () => {
  const hold = { ...initialCoast, focus: 2, operation: 'hold' as const };
  const pump = { ...hold, operation: 'pump' as const };
  const held = coastFrame(hold, 'finished', 0, 2026);
  const pumped = coastFrame(pump, 'finished', 0, 2026);
  assert.deepEqual(held.get('gate'), pumped.get('gate'));
  assert.equal(held.get('gate')!.tilt, 0);
  assert(level(held.get('inland-water')!) > level(pumped.get('inland-water')!));
  assert(held.has('prior-level') && held.has('accumulation'));
  assert(!held.has('pump-flow') && pumped.has('pump-flow'));
  assert.equal(coastTracePath(hold, 2).length, 0);
  assert(coastTracePath(pump, 2).length >= 4);
  assert.match(coastPhase(hold, 'finished', 0, 2026), /illustrative hold/);
  assert.match(coastCaption(pump, 2, 0, 2026), /pump lifts/);
});

test('the investigation samples continuous land and the working limits follow each prep stage', () => {
  const investigation = coastFrame(initialCoast, 'construction', 0, 2026);
  assert(investigation.has('investigation-land') && investigation.has('rig'));
  assert(!investigation.has('outlet') && !investigation.has('bund'));
  const clearance = coastFrame(initialCoast, 'construction', 1, 2026);
  assert(clearance.has('obstruction') && clearance.has('screen') && !clearance.has('fill'));
  const bund = coastFrame(initialCoast, 'construction', 2, 2026);
  const fill = coastFrame(initialCoast, 'construction', 3, 2026);
  assert(bund.has('bund') && !bund.has('fill'));
  assert(fill.has('bund') && fill.has('fill') && !fill.has('raised-land'));
});

test('the drawing key follows the gate leaf and the dates filter the model', () => {
  const gravity = { ...initialCoast, focus: 2 };
  const opened = coastFrame(gravity, 'finished', 0, 2026);
  const closed = coastFrame({ ...gravity, operation: 'hold' }, 'finished', 0, 2026);
  const anchor = (parts: Map<string, CoastTransform>) =>
    coastLabels(parts).find((label) => label.id === 4)!.position;
  assert(anchor(opened)[0] > anchor(closed)[0]);
  assert(anchor(opened)[1] < anchor(closed)[1]);
  for (const year of [1958, 1965])
    assert.equal(coastFrame(gravity, 'construction', 3, year).size, 1);
  assert(!coastFrame(gravity, 'construction', 0, 2000).has('rig'));
});
