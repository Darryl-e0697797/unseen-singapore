import { projects, type WorldState } from '../../../../packages/world';

export const cavernsExhibit = projects.find((p) => p.project_id === 'caverns')!.detailed_exhibit!;
export type CavernsControls = {
  focus: number;
  component: number;
  surface: boolean;
  matched: boolean;
  groundwater: boolean;
  arrows: boolean;
  handover: 2014 | 2017;
  material: 'chip' | 'aggregate' | 'concrete';
  explain: boolean;
  low: boolean;
};
export const initialCaverns: CavernsControls = {
  focus: 0,
  component: 0,
  surface: false,
  matched: false,
  groundwater: false,
  arrows: true,
  handover: 2014,
  material: 'chip',
  explain: false,
  low: false,
};
type Mode = WorldState['mode'];
export const cavernStop = (v: CavernsControls, mode: Mode) =>
  mode === 'construction' ? 2 : v.focus;

// Each returned role corresponds to named, evidence-linked geometry in the original GLB.
export function cavernRoles(v: CavernsControls, mode: Mode, stage: number, year: number) {
  if (year !== 2026) return ['plinth', 'beds', 'plug'];
  const focus = cavernStop(v, mode);
  if (focus === 5) return ['plinth', 'chip', 'aggregate', 'concrete', 'inclusions'];
  const roles = ['plinth', 'beds'];
  if (focus === 2) {
    if (stage < 2) roles.push('plug');
    if (stage === 0) roles.push('sample');
    if (stage >= 1 && stage <= 3) roles.push('access');
    if (stage >= 2) roles.push('chamber');
    if (stage === 2 || stage === 3) roles.push('spoil');
    if (stage >= 3) roles.push('support');
    if (stage >= 4) roles.push('fitout');
    if (stage === 5) roles.push('product');
  } else if (focus === 1) {
    roles.push('plug', 'sample');
    if (v.matched) roles.push('face-match', 'sample-match');
  } else if (focus === 3) {
    roles.push('chamber');
    if (v.groundwater) {
      roles.push('wet-rock', 'seepage', 'product');
      if (v.arrows) roles.push('direction');
    } else roles.push('support');
  } else if (focus === 4) {
    roles.push('chamber', 'product');
  } else {
    roles.push('land');
    if (v.surface) roles.push('surface-storage', 'plug');
    else roles.push('workshop', 'chamber', 'product');
  }
  return roles;
}
type Point = [number, number, number];
const anchors: [string, Point][] = [
  ['land', [17, 18.35, 3]],
  ['beds', [20, 10, 6.6]],
  ['sample', [-14, 5, 16]],
  ['access', [-16, 2.1, 15]],
  ['chamber', [-3.5, 7.7, 4.6]],
  ['support', [-1, 11.8, 6.7]],
  ['wet-rock', [17, 7.1, 6.8]],
  ['product', [4.9, 4.44, 2]],
  ['seepage', [-6.9, 1.95, 7]],
  ['aggregate', [1, 2, 1]],
];
// Separate the teaching plates vertically while keeping a label attached to its part.
export function cavernLift(role: string, mode: Mode) {
  if (mode !== 'exploded') return 0;
  if (['land', 'surface-storage', 'workshop'].includes(role)) return 5;
  if (
    [
      'support',
      'direction',
      'wet-rock',
      'sample',
      'sample-match',
      'aggregate',
      'chip',
      'concrete',
      'inclusions',
    ].includes(role)
  )
    return 2;
  return 0;
}
export function cavernLabels(v: CavernsControls, mode: Mode, stage: number, year: number) {
  if (year !== 2026) return [];
  const visible = cavernRoles(v, mode, stage, year);
  const stop = cavernsExhibit.stops[cavernStop(v, mode)];
  return anchors.flatMap(([role, at], i) => {
    const c = cavernsExhibit.components[i];
    if (!visible.includes(role) || !stop.component_ids.includes(c.id)) return [];
    const position: Point = [at[0], at[1] + cavernLift(role, mode), at[2]];
    return [{ ...c, id: i + 1, position }];
  });
}
