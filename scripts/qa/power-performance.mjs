// Run against the production server from the repository root.
import { measureExhibit } from './measure-exhibit.mjs';
import { measurePowerOrbit } from './power-orbit.mjs';

const variants = [
  [0, 'continuous street and retained tunnel', []],
  [0, 'open trench', ['Open trench']],
  [1, 'undisturbed ground', ['Undisturbed ground']],
  [1, 'excavation face', ['Excavate']],
  [1, 'loose lining segment', ['Assemble a ring']],
  [1, 'seated lining segment', ['Assemble a ring', 'Seat the segment']],
  [1, 'fitted bay', ['Fit out the tunnel']],
  [2, 'conductor', ['Conductor']],
  [2, 'insulation', ['Electrical insulation']],
  [2, 'jacket', ['Outer jacket']],
  [3, 'original cable', ['Installed cable']],
  [3, 'replacement cable', ['Replacement cable']],
  [4, 'civil completion', ['2019 · Tunnel completion']],
  [4, 'circuit commissioning', ['FY2019/20 · Circuit commissioning']],
  [4, 'national planning', ['October 2026 · National planning']],
];

await measureExhibit({
  project: 'power',
  title: 'Transmission cable tunnels',
  variants,
  measureRenderSubmissions: true,
});
await measurePowerOrbit();
