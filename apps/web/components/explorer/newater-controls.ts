import { projects, type WorldState } from '../../../../packages/world';

export const newaterExhibit = projects.find((p) => p.project_id === 'newater')!.detailed_exhibit!;
export type NewaterControls = {
  focus: number;
  component: number;
  tracer: 'water' | 'particle' | 'salt';
  advanced: boolean;
  motion: boolean;
  destination: 'industry' | 'home';
  deliveryStep: number;
  recovery: boolean;
  roof: 'construction' | 'conventional' | 'integrated';
  low: boolean;
};
export const initialNewater: NewaterControls = {
  focus: 0,
  component: 0,
  tracer: 'water',
  advanced: false,
  motion: true,
  destination: 'industry',
  deliveryStep: 0,
  recovery: false,
  roof: 'construction',
  low: false,
};
type Mode = WorldState['mode'];
export type Point = [number, number, number];
const process = [
  'skids',
  'inlet',
  'feed-path',
  'mf-shell',
  'mf-fibres',
  'ro-shell',
  'ro-leaves',
  'permeate',
  'concentrate',
  'uv-shell',
  'uv-lamps',
];
export const deliverySteps = ['Reservoir blend', 'Waterworks', 'Home'] as const;
export const newaterStop = (v: NewaterControls, mode: Mode) =>
  mode === 'construction' ? 5 : v.focus;

export function newaterRoles(v: NewaterControls, mode: Mode, stage: number, year: number) {
  if (year === 1958 || year === 1965) return ['plinth'];
  if (year === 2000) return ['plinth', 'mf-shell', 'mf-fibres', 'ro-shell', 'ro-leaves'];
  if (year === 2050) return ['plinth', 'ro-shell', 'ro-leaves', 'permeate', 'concentrate'];
  const stop = newaterStop(v, mode);
  if (stop === 1) return ['plinth', 'inlet', 'feed-path', 'mf-shell', 'mf-fibres'];
  if (stop === 2) return ['plinth', 'ro-shell', 'ro-leaves', 'permeate', 'concentrate'];
  if (stop === 3) return ['plinth', 'uv-shell', 'uv-lamps'];
  if (stop === 4) {
    const roles = ['plinth', 'supply'];
    if (v.destination === 'industry')
      return [...roles, 'factory', 'factory-detail', 'industry-line'];
    roles.push('to-reservoir', 'basin', 'raw-water');
    if (v.deliveryStep >= 1) roles.push('to-works', 'works');
    if (v.deliveryStep === 2) roles.push('to-home', 'home');
    return roles;
  }
  if (stop === 5) {
    const roles = ['plinth', 'host', 'host-cells'];
    if (mode !== 'construction' && v.roof !== 'construction')
      return [
        ...roles,
        'roof-frame',
        v.roof === 'integrated' ? 'upstream-mbr' : 'upper-filter',
        'variant-ro',
        'variant-uv',
        ...(mode === 'exploded'
          ? []
          : [v.roof === 'integrated' ? 'integrated-link' : 'conventional-link']),
      ];
    if (stage >= 1) roles.push('roof-frame');
    if (stage === 1) roles.push('fit-sample');
    if (stage >= 2) roles.push('roof-first');
    if (stage >= 3) roles.push('roof-full');
    return roles;
  }
  return ['plinth', ...process.filter((role) => !v.low || role !== 'skids')];
}

export function newaterLift(role: string, mode: Mode) {
  if (mode !== 'exploded') return 0;
  if (['mf-fibres', 'ro-leaves', 'uv-lamps'].includes(role)) return 3.2;
  if (
    [
      'roof-frame',
      'fit-sample',
      'roof-first',
      'roof-full',
      'upper-filter',
      'variant-ro',
      'variant-uv',
    ].includes(role)
  )
    return 4;
  return 0;
}

// Anchors are authored in glTF Y-up space, on the visible part of each teaching plate.
const anchors: { number: number; role: string; at: Point }[] = [
  { number: 1, role: 'inlet', at: [-27, 3.5, 0] },
  { number: 2, role: 'mf-fibres', at: [-15, 7.35, 0] },
  { number: 2, role: 'upper-filter', at: [-12.5, 10.6, 2.9] },
  { number: 2, role: 'upstream-mbr', at: [-12.5, 4.9, 4.3] },
  { number: 3, role: 'ro-leaves', at: [3, 6.6, 3.1] },
  { number: 3, role: 'variant-ro', at: [0.1, 10.6, 2.4] },
  { number: 4, role: 'concentrate', at: [-2.8, 1.7, 9] },
  { number: 5, role: 'uv-lamps', at: [22, 5.2, 0] },
  { number: 5, role: 'variant-uv', at: [12.2, 8.65, 3] },
  { number: 6, role: 'factory', at: [12, 5.8, 0.05] },
  { number: 7, role: 'raw-water', at: [-10, 2.43, 1] },
  { number: 8, role: 'works', at: [5.4, 3.9, -2.7] },
  { number: 9, role: 'host', at: [-7, 3.9, 7.9] },
  { number: 10, role: 'roof-frame', at: [8.7, 12.5, 6.7] },
];
export function newaterLabels(v: NewaterControls, mode: Mode, stage: number, year: number) {
  const roles = newaterRoles(v, mode, stage, year);
  return anchors.flatMap(({ number, role, at }) => {
    if (!roles.includes(role)) return [];
    const position: Point = [at[0], at[1] + newaterLift(role, mode), at[2]];
    return [{ ...newaterExhibit.components[number - 1], id: number, position }];
  });
}
export function tracerPath(stop: number, tracer: NewaterControls['tracer']): Point[] {
  if (stop === 1) {
    const inlet: Point = [-22.3, 4.4, 2.4];
    return tracer === 'particle'
      ? [inlet, [-17.5, 4.8, 2.4]]
      : [inlet, [-15, 4.8, 1], [-9.5, 4.4, 1]];
  }
  if (stop === 2) {
    const inlet: Point = [-0.4, 5.6, 3.7];
    return tracer === 'salt'
      ? [inlet, [-2.8, 4.4, 2.3], [-2.8, 1.8, 6.1], [-2.8, 1.8, 12.7]]
      : [inlet, [3, 4.9, 4.9], [3, 2.7, 5.5], [10, 2.7, 5.5], [12.9, 3, 0]];
  }
  return [
    [15, 4.5, 0.8],
    [21.8, 4.5, 0.8],
    [28.7, 4.3, 0.3],
  ];
}
export function tracerResult(v: NewaterControls, stop: number) {
  if (stop === 1) {
    if (!v.advanced)
      return 'At the inlet. The sample water carries suspended material and dissolved salts.';
    if (v.tracer === 'particle')
      return 'Retained. The suspended particle reaches the feed face and stays there.';
    if (v.tracer === 'salt')
      return 'Passed. Dissolved salt continues with the filtered water towards reverse osmosis.';
    return 'Passed. Water crosses the first membrane and continues towards reverse osmosis.';
  }
  if (stop === 2) {
    if (!v.advanced)
      return 'At the feed side. Find the centre collection tube and the separate concentrate outlet.';
    return v.tracer === 'salt'
      ? 'Concentrate. Most dissolved salt leaves on the feed side, carried by some of the water.'
      : 'Permeate. This water crossed the membrane and leaves through the centre tube towards UV.';
  }
  return v.advanced
    ? 'Inactivated. UV light has acted on the example microorganism. The water continues through the chamber.'
    : 'Active. The symbol represents a remaining microorganism entering the UV chamber.';
}
