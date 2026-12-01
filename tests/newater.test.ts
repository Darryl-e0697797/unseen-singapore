import test from 'node:test';
import assert from 'node:assert/strict';
import {
  initialNewater,
  newaterExhibit,
  newaterLabels,
  newaterRoles,
  tracerPath,
  tracerResult,
} from '../apps/web/components/explorer/newater-controls';

test('the first membrane stops the particle and RO has two distinct liquid exits', () => {
  const particle = tracerPath(1, 'particle').at(-1)!,
    water = tracerPath(1, 'water').at(-1)!;
  assert(particle[0] < -15 && water[0] > -15);
  assert.deepEqual(water, tracerPath(1, 'salt').at(-1));
  assert.notDeepEqual(tracerPath(2, 'salt').at(-1), tracerPath(2, 'water').at(-1));
  assert.match(
    tracerResult({ ...initialNewater, tracer: 'salt', advanced: true }, 2),
    /Concentrate/,
  );
  assert.match(tracerResult({ ...initialNewater, advanced: true }, 3), /Inactivated/);
});
test('the home route requires a reservoir and waterworks, and Changi uses one first filter per variant', () => {
  const route = { ...initialNewater, focus: 4, destination: 'home' as const };
  assert.deepEqual(
    newaterLabels(route, 'finished', 0, 2026).map((p) => p.id),
    [7],
  );
  assert(!newaterRoles(route, 'finished', 0, 2026).includes('home'));
  assert.deepEqual(
    newaterLabels({ ...route, deliveryStep: 2 }, 'finished', 0, 2026).map((p) => p.id),
    [7, 8],
  );
  const compare = { ...initialNewater, focus: 5, roof: 'integrated' as const };
  assert(newaterRoles(compare, 'finished', 3, 2026).includes('upstream-mbr'));
  assert(!newaterRoles(compare, 'finished', 3, 2026).includes('upper-filter'));
  const conventional = newaterLabels({ ...compare, roof: 'conventional' }, 'finished', 3, 2026);
  const integrated = newaterLabels(compare, 'finished', 3, 2026);
  assert(
    conventional.find((p) => p.id === 2)!.position[1] >
      integrated.find((p) => p.id === 2)!.position[1],
  );
  assert(!newaterRoles(compare, 'construction', 2, 2026).includes('roof-full'));
  assert(newaterRoles(compare, 'construction', 3, 2026).includes('roof-full'));
  assert.deepEqual(newaterRoles(compare, 'finished', 3, 1958), ['plinth']);
  assert(!newaterRoles(compare, 'finished', 3, 2000).includes('host'));
  assert(!newaterRoles(compare, 'finished', 3, 2050).includes('roof-full'));
  assert.equal(newaterExhibit.components.length, 10);
});
