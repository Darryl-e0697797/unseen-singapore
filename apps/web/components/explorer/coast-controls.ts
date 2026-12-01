import { projects, type WorldState } from '../../../../packages/world';

export const coastExhibit = projects.find((p) => p.project_id === 'coast')!.detailed_exhibit!;
export type CoastOperation = 'gravity' | 'hold' | 'pump';
export type CoastControls = {
  focus: number;
  component: number;
  high: boolean;
  rain: boolean;
  offshore: boolean;
  concept: boolean;
  operation: CoastOperation;
  access: boolean;
  habitat: boolean;
  low: boolean;
  trace: boolean;
};
export const initialCoast: CoastControls = {
  focus: 0,
  component: 0,
  high: false,
  rain: false,
  offshore: false,
  concept: false,
  operation: 'gravity',
  access: false,
  habitat: false,
  low: false,
  trace: false,
};
export type CoastPoint = [number, number, number];
export type CoastTransform = { at: CoastPoint; scale: CoastPoint; tilt: number };
type Mode = WorldState['mode'];
const identity: CoastTransform = { at: [0, 0, 0], scale: [1, 1, 1], tilt: 0 };

export function coastStop(v: CoastControls, mode: Mode, year: number) {
  if (year < 2026) return 0;
  if (year === 2050) return 4;
  return mode === 'construction' ? 3 : v.focus;
}

/** Named transforms are shared by the drawn meshes and their picking anchors. */
export function coastFrame(v: CoastControls, mode: Mode, stage: number, year: number) {
  const stop = coastStop(v, mode, year);
  const parts = new Map<string, CoastTransform>();
  function place(
    role: string,
    at: CoastPoint = [0, 0, 0],
    scale: CoastPoint = [1, 1, 1],
    tilt = 0,
  ) {
    parts.set(role, { at, scale, tilt });
  }
  function fixed(...roles: string[]) {
    for (const role of roles) parts.set(role, identity);
  }
  function water(
    role: string,
    left: number,
    right: number,
    bed: number,
    top: number,
    back = -7.5,
    front = 7.1,
  ) {
    place(
      role,
      [(right + left) / 2, bed, (back + front) / 2],
      [right - left, top - bed, front - back],
    );
  }
  function park(compact = false, withPath = true) {
    const features = ['bank', 'outlet'];
    if (withPath) features.push('path');
    if (!v.low && withPath) features.push('park-detail');
    features.push('trees');
    for (const role of features)
      place(role, compact ? [-18, 0, 0] : [0, 0, 0], [compact ? 0.49 : 1, 1, 1]);
  }
  function controls(open: boolean, x = 9.3) {
    place('gate-frame', [x, 1.8, 0]);
    place('gate', [x, 2.32, 0], [1, 1, 1], open ? -1.46 : 0);
    fixed('pump');
  }
  fixed('plinth');
  if (year === 1958 || year === 1965) return parts;
  if (year === 2000) {
    fixed('investigation-land', 'path', 'trees');
    water('sea-water', 12.6, 32, 0.1, 4.7);
    return parts;
  }
  if (stop === 0 || (stop === 1 && !v.offshore)) {
    park();
    const open = stop === 0;
    const high = !open || v.high;
    water('inland-water', -32, -20.65, 0.15, 5.26);
    water('channel-water', -20.66, 8.25, 3.15, high ? 5.77 : 4.48, -3.14, 6.75);
    water('sea-water', 8.27, 32, 0.15, high ? 6.55 : 3.56);
    if (open) {
      place(v.high ? 'backflow' : 'outflow', [0, v.high ? 5.43 : 4.08, 7.12]);
      if (v.rain) fixed('rain');
      if (v.rain && v.high) place('accumulation', [0, 5.45, 0]);
    } else {
      fixed('wall');
      controls(false, 8.27);
    }
  } else if (stop === 1 || stop === 4) {
    park(true, stop === 1);
    water('inland-water', -32, -28.12, 0.15, 5.33);
    water('channel-water', -28.15, -13.96, 3.15, 4.8, -3.14, 6.75);
    water('reservoir', -13.97, 9, 0.16, 5.18);
    water('sea-water', 9.7, 32, 0.15, 3.66, -7.5, 4.15);
    fixed('raised-land', 'concept-route');
    controls(true);
    if (stop === 4 && v.access) fixed('future-path');
    if (stop === 4 && v.habitat) fixed('habitat');
  } else if (stop === 2) {
    const gravity = v.operation === 'gravity';
    const holding = v.operation === 'hold';
    water(
      v.concept ? 'reservoir' : 'inland-water',
      -32,
      9.15,
      0.13,
      holding ? 6.68 : 5.24,
      -7.5,
      3.9,
    );
    water('sea-water', 9.54, 32, 0.15, gravity ? 3.45 : 7.54, -7.5, 3.9);
    controls(gravity);
    fixed('rain');
    if (v.concept) fixed('raised-land');
    if (gravity) place('gravity-flow', [0, 3.65, 4.08]);
    if (holding) {
      place('prior-level', [0, 5.24, -3.82]);
      place('accumulation', [0, 5.36, -3.15]);
    }
    if (v.operation === 'pump') fixed('pump-flow');
  } else if (stage === 0) {
    fixed('investigation-land', 'trees', 'rig');
    water('sea-water', 12.6, 32, 0.15, 4.6);
  } else {
    fixed('seabed', 'screen', 'marine-datum');
    // The near side of the water is cut away so the submerged structures remain visible.
    water('sea-water', -32, 32, 1.28, 6.97, -8.75, -7.6);
    if (stage === 1) fixed('obstruction', 'grab');
    if (stage >= 2) fixed('bund');
    if (stage === 3) fixed('fill');
  }
  return parts;
}

const anchors: { id: number; role: string; point: CoastPoint }[] = [
  { id: 1, role: 'outlet', point: [-9, 6.87, 6.96] },
  { id: 2, role: 'path', point: [-5.1, 9.56, 2.32] },
  { id: 2, role: 'future-path', point: [14.2, 10.46, 1.75] },
  { id: 3, role: 'reservoir', point: [-0.15, 1, 0.31] },
  { id: 4, role: 'gate', point: [0, 5.83, 3.9] },
  { id: 5, role: 'pump', point: [-10.5, 7.15, 6.83] },
  { id: 6, role: 'raised-land', point: [14.6, 10.16, -0.35] },
  { id: 7, role: 'wall', point: [8.25, 12.95, 5.75] },
  { id: 8, role: 'rig', point: [-7.4, 17.1, 1.02] },
  { id: 9, role: 'bund', point: [-13.8, 7.94, 5.4] },
  { id: 10, role: 'screen', point: [23.15, 4.95, 3.65] },
];
export function coastLabels(parts: ReadonlyMap<string, CoastTransform>) {
  return anchors.flatMap(({ id, role, point }) => {
    const pose = parts.get(role);
    if (!pose) return [];
    const [x, y, z] = point.map((n, i) => n * pose.scale[i]);
    const cs = Math.cos(pose.tilt),
      sn = Math.sin(pose.tilt);
    const position: CoastPoint = [
      pose.at[0] + x * cs - y * sn,
      pose.at[1] + x * sn + y * cs,
      pose.at[2] + z,
    ];
    return [{ ...coastExhibit.components[id - 1], id, position }];
  });
}

export function coastTracePath(v: CoastControls, stop: number): CoastPoint[] {
  if (stop === 0) {
    const y = v.high ? 5.49 : 4.17;
    const ends: CoastPoint[] = [
      [-18, y, 7.49],
      [7, y, 7.49],
    ];
    return v.high ? ends.reverse() : ends;
  }
  if (stop === 2 && v.operation === 'gravity')
    return [
      [-23, 3.75, 4.43],
      [28, 3.75, 4.43],
    ];
  if (stop === 2 && v.operation === 'pump')
    return [
      [-10.5, 3.3, 6.18],
      [-10.5, 12.05, 6.18],
      [20.9, 12.05, 6.18],
      [20.9, 8.1, 6.18],
    ];
  return [];
}

export function coastCaption(v: CoastControls, stop: number, stage: number, year: number): string {
  if (year === 1958)
    return '1958 · Singapore approved its first statutory Master Plan. The current map gives geographic context for the earlier coast.';
  if (year === 1965)
    return '1965 · Parliament discussed Bedok–Tanjong Rhu reclamation. That earlier project helped create the land occupied by today’s East Coast Park.';
  if (year === 2000)
    return '2000 · Marine Parade and East Coast Park stood on reclaimed land. The 1991 Concept Plan had already introduced an offshore land idea. The park section is schematic.';
  if (stop === 0)
    return (
      (v.high
        ? 'Sea higher. Seawater can flow back through this open drain.'
        : 'Sea lower. Inland water can flow out through the open drain by gravity.') +
      (v.rain
        ? v.high
          ? ' Rain adds runoff where discharge is impeded.'
          : ' Rain adds runoff on the inland side.'
        : ' Rain is off.')
    );
  if (stop === 1)
    return v.offshore
      ? 'The 12 outlets would feed a proposed reservoir with two centralised control sites. This cut shows gravity discharge through an open gate at a lower sea level. Marine works also affect sea sports and habitats.'
      : 'A wall along the park would need gates and pumping provision at each of the 12 existing outlets. The sites would take park space and construction would disrupt visitors.';
  if (stop === 2)
    return (
      (v.concept
        ? 'Long Island concept. '
        : v.operation === 'hold'
          ? 'Marina principle · what if the pump stayed idle? '
          : 'Operating reference · Marina Barrage. ') +
      {
        gravity: 'When inland water is higher, the open gate lets stormwater flow out by gravity.',
        hold: 'At high sea, the gate is closed and the pump is idle. Rain accumulates inland. The dashes mark the earlier level.',
        pump: 'At high sea, the gate stays closed. The pump lifts excess inland water along a separate route to sea.',
      }[v.operation]
    );
  if (stop === 3) return coastExhibit.stages[stage].body;
  return (
    'Envisioned · 2050. ' +
    (v.access && v.habitat
      ? 'The public path and intertidal edge share this section.'
      : v.access
        ? 'The access lens adds a path along the raised edge.'
        : v.habitat
          ? 'The habitat lens adds terraces at the water’s edge.'
          : 'The section shows the drainage route before either waterfront choice.') +
    ' The lower sea and open gate illustrate a gravity route. The final shore is still under study.'
  );
}

export function coastPhase(v: CoastControls, mode: Mode, stage: number, year: number) {
  const stop = coastStop(v, mode, year);
  if (year < 2026) return 'Historical context · present-day basemap';
  if (stop === 4) return 'Envisioned waterfront · 2050';
  if (stop === 3)
    return stage === 0 ? 'Documented land investigation · 2026' : 'Planned marine preparation';
  if (stop === 2)
    return v.concept
      ? 'Long Island · proposed controls'
      : v.operation === 'hold'
        ? 'Marina Barrage · illustrative hold'
        : 'Operating reference · Marina Barrage';
  return stop === 1 ? 'Studied coastal protection options' : 'East Coast Park · present-day drain';
}
