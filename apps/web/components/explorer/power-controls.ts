import { projects, type WorldState } from '../../../../packages/world';

export const powerExhibit = projects.find((p) => p.project_id === 'power')!.detailed_exhibit!;
export type PowerLayer = 6 | 7 | 8;
export type PowerMilestone = 'civil' | 'circuits' | 'plan';
export type PowerControls = {
  focus: number;
  component: number;
  low: boolean;
  trench: boolean;
  seated: boolean;
  motion: boolean;
  layer: PowerLayer;
  replacement: boolean;
  milestone: PowerMilestone;
};
export const initialPower: PowerControls = {
  focus: 0,
  component: 0,
  low: false,
  trench: false,
  seated: false,
  motion: true,
  layer: 6,
  replacement: false,
  milestone: 'civil',
};

type Mode = WorldState['mode'];
export type PowerPoint = [number, number, number];

export function powerStop(value: PowerControls, mode: Mode, year = 2026) {
  if (year < 2012) return 0;
  if (year === 2050) return 3;
  return mode === 'construction' ? 1 : value.focus;
}

const street = ['street-common', 'street-context', 'street-furniture', 'street-markings'];
const bay = ['ring', 'bay-shell'];
const fitted = [...bay, 'brackets', 'bay-detail'];
const excavating = ['ground-face', 'shield', 'cutter', 'cutter-tools'];
const detailRoles = new Set(['street-furniture', 'street-markings', 'cutter-tools', 'bay-detail']);

function plateRoles(value: PowerControls, mode: Mode, stage: number, year: number) {
  const focus = powerStop(value, mode, year);
  if (year < 2012) return [...street, 'street-infill', 'uncut-ground'];
  if (focus === 0)
    return value.trench
      ? [...street, 'trench', 'barriers']
      : [...street, 'street-infill', 'street-bank', ...fitted, 'cable-installed'];
  if (focus === 1) {
    if (stage === 0) return ['uncut-ground'];
    if (stage === 1) return excavating;
    if (stage === 2) return [...excavating, 'ring', 'ring-open', 'segment'];
    return [...fitted, 'cable-installed'];
  }
  if (focus === 2) return ['spec-core', 'spec-insulation', 'spec-jacket', 'spec-stands'];
  if (focus === 3) {
    return [
      ...street,
      'street-infill',
      'street-bank',
      ...fitted,
      value.replacement ? 'cable-replacement' : 'cable-installed',
    ];
  }
  // The planning milestone describes the national inventory using an existing civil bay.
  return value.milestone === 'circuits' ? [...fitted, 'cable-installed'] : bay;
}

export function powerRoles(value: PowerControls, mode: Mode, stage: number, year: number) {
  return [
    'plinth',
    ...plateRoles(value, mode, stage, year).filter((r) => !value.low || !detailRoles.has(r)),
  ];
}

// The Blender GLB stores each part in its assembled position, in glTF Y-up space.
export function powerOffset(role: string, mode: Mode, seat: number): PowerPoint {
  if (role === 'segment') {
    const distance = 3.3 * (1 - seat);
    return [0, distance, distance];
  }
  if (mode !== 'exploded') return [0, 0, 0];
  if (role === 'spec-core') return [5, 0, 0];
  if (role === 'spec-insulation') return [2, 0, 0];
  if (role === 'spec-jacket') return [-2, 0, 0];
  if ((role.startsWith('street-') && role !== 'street-bank') || role === 'barriers')
    return [0, 3, 0];
  if (['brackets', 'cable-installed', 'cable-replacement', 'bay-detail'].includes(role))
    return [0, 0, 2.1];
  if (role === 'cutter' || role === 'cutter-tools') return [1.8, 0, 0];
  return [0, 0, 0];
}

const drawing: { id: number; role: string; point: PowerPoint }[] = [
  { id: 1, role: 'street-common', point: [-16, 14, 1.5] },
  { id: 2, role: 'cutter', point: [9, 7.5, 2.4] },
  { id: 3, role: 'segment', point: [-4, 10.25, 4.05] },
  { id: 4, role: 'ring', point: [-10.5, 10.6, 3.25] },
  { id: 5, role: 'brackets', point: [0, 4.5, -1.7] },
  { id: 6, role: 'spec-core', point: [14.8, 6.2, 1] },
  { id: 7, role: 'spec-insulation', point: [5.5, 8.2, 1.2] },
  { id: 8, role: 'spec-jacket', point: [-9, 9.8, 1.8] },
];

export function powerLabels(
  value: PowerControls,
  mode: Mode,
  stage: number,
  year: number,
  seat = Number(value.seated),
) {
  const roles = powerRoles(value, mode, stage, year);
  return drawing
    .filter((part) => roles.includes(part.role))
    .map(({ id, role, point }) => {
      const [x, y, z] = powerOffset(role, mode, seat);
      const position: PowerPoint = [point[0] + x, point[1] + y, point[2] + z];
      return { ...powerExhibit.components[id - 1], id, position };
    });
}

export function selectPowerPart(value: PowerControls, id: number): PowerControls {
  return id === 6 || id === 7 || id === 8
    ? { ...value, component: id, layer: id }
    : { ...value, component: id };
}

export const selectedPowerPart = (value: PowerControls, mode: Mode, year: number) =>
  powerStop(value, mode, year) === 2 ? value.layer : value.component;
