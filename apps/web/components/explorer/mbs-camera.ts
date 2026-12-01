import { mbsStop, type MbsControls } from './mbs-controls';

export type MbsPoint = [number, number, number];
export type MbsPlate = 'history' | 'skyline' | 'bearing' | 'pool' | 'lift' | 'workshop' | 'edge';
const camera = (camera: MbsPoint, target: MbsPoint) => ({ camera, target });

const views = {
  history: camera([-5, 25, 66], [-2, 15.5, 0]),
  skyline: camera([-20, 57, 67], [2.3, 17, 0]),
  tower: camera([6, 23, 55], [1, 16.8, 0]),
  bridge: camera([-6.8, 29, 46], [-6.5, 24, 0]),
  southBridge: camera([6.3, 29, 46], [7.4, 24, 0]),
  cantilever: camera([-19.5, 33, 49], [-13.3, 26, 0]),
  bearing: camera([5.2, 10.6, 25.0], [-2.5, 5.45, 0]),
  pool: camera([4.8, 9.5, 25.4], [0.4, 3.9, 0]),
  lift: camera([-4, 24, 67], [-1, 16.4, 0]),
  workshop: camera([5.6, 8.5, 20.7], [0, 2.7, 0]),
  edge: camera([6.6, 10.0, 21.8], [0.0, 4.85, 0]),
  below: camera([5.3, 7.15, 23.5], [-0.2, 3.35, 0]),
};

export function mbsPlate(value: MbsControls, year: number): MbsPlate {
  if (year < 2026) return 'history';
  if (year === 2050) return 'edge';
  switch (mbsStop(value, year)) {
    case 0:
      return 'skyline';
    case 1:
      return 'bearing';
    case 2:
      return 'pool';
    case 3:
      return value.workshop ? 'workshop' : 'lift';
    default:
      return value.answerPart === 4 ? 'bearing' : value.answerPart === 6 ? 'pool' : 'edge';
  }
}

// Returning stored objects keeps a learner's camera still throughout each state comparison.
export function mbsCamera(value: MbsControls, year: number) {
  const plate = mbsPlate(value, year);
  if (plate === 'skyline') {
    if (value.component === 1) return views.tower;
    if (value.component === 2) return value.roofPart === 4 ? views.southBridge : views.bridge;
    if (value.component === 3) return views.cantilever;
  }
  if (plate === 'edge' && value.below) return views.below;
  return views[plate];
}
