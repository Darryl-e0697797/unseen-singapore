export type MbsControls = {
  focus: number;
  component: number;
  shifted: boolean;
  roofPart: number;
  workshop: boolean;
  raised: boolean;
  tested: boolean;
  below: boolean;
  low: boolean;
  answerPart: number;
};

export const initialMbs: MbsControls = {
  focus: 0,
  component: 0,
  shifted: false,
  roofPart: 0,
  workshop: false,
  raised: false,
  tested: false,
  below: false,
  low: false,
  answerPart: 0,
};

export const mbsStops = [
  'Read the skyline',
  'Let a support move',
  'Keep water inside',
  'Build and test',
  'Back at the pool',
] as const;

export const mbsParts = [
  {
    id: 1,
    title: 'Hotel tower',
    purpose:
      'Carries its portion of the roof. The openings between the towers frame views through the hotel.',
    stop: 0,
    claims: ['mbs-architecture', 'mbs-plates'],
  },
  {
    id: 2,
    title: 'Steel bridge between towers',
    purpose: 'Carries the shared roof across an open gap, with a tower supporting each end.',
    stop: 0,
    claims: ['mbs-plates'],
  },
  {
    id: 3,
    title: 'North observation cantilever',
    purpose:
      'Carries the viewing deck out beyond the last supporting tower, leaving open air under its tip.',
    stop: 0,
    claims: ['mbs-plates', 'mbs-use'],
  },
  {
    id: 4,
    title: 'Bridge bearing',
    purpose:
      'Passes weight from the bridge to the tower while allowing the tower-top seat to slide beneath the deck.',
    stop: 1,
    claims: ['mbs-bearing'],
  },
  {
    id: 5,
    title: 'Stainless-steel pool shell',
    purpose: 'Forms one of three enclosures that hold the pool water.',
    stop: 2,
    claims: ['mbs-pool'],
  },
  {
    id: 6,
    title: 'Underwater movement joint',
    purpose: 'Joins neighbouring pool shells and keeps the water in as their positions change.',
    stop: 2,
    claims: ['mbs-pool', 'mbs-test'],
  },
  {
    id: 7,
    title: 'Prefabricated steel section',
    purpose:
      'Lets builders assemble part of the roof steel near the ground and lift it into position as one piece.',
    stop: 3,
    claims: ['mbs-construction'],
  },
  {
    id: 8,
    title: 'Full-size local joint mock-up',
    purpose:
      'Lets the team move two sides of a short test sample and examine the water seal at full size.',
    stop: 3,
    claims: ['mbs-test'],
  },
  {
    id: 9,
    title: 'Adjustable pool support',
    purpose:
      'Lets the team restore a horizontal overflow edge if the building settles unevenly over years.',
    stop: 4,
    claims: ['mbs-levelling'],
  },
] as const;

export const mbsRoofParts = [
  [
    'Tower 3 portion',
    'The northern tower carries this portion and the observation deck projects beyond it.',
  ],
  ['Tower 3–2 bridge', 'This steel span crosses the northern gap. A tower supports each end.'],
  ['Tower 2 portion', 'The middle tower carries this portion and the central pool enclosure.'],
  [
    'Tower 2–1 bridge',
    'The southern span connects Towers 2 and 1. The next stop looks at its Tower 2 bearing.',
  ],
  ['Tower 1 portion', 'This roof portion sits above the southern tower.'],
] as const;

export function mbsStop(v: MbsControls, year: number) {
  if (year < 2026) return 0;
  return year === 2050 ? 4 : v.focus;
}

export function mbsVisibleParts(v: MbsControls, year: number): number[] {
  if (year < 2026) return [];
  switch (mbsStop(v, year)) {
    case 0:
      return [1, 2, 3];
    case 1:
      return [2, 4];
    case 2:
      return [5, 6];
    case 3:
      return v.workshop ? [8] : [7];
    case 4:
      if (year !== 2050 && v.answerPart === 4) return [2, 4];
      if (year !== 2050 && v.answerPart === 6) return [5, 6];
      return v.below ? [5, 9] : [5];
    default:
      return [];
  }
}

export function inspectMbs(v: MbsControls, part: number, year: number): MbsControls {
  const entry = mbsParts.find((p) => p.id === part);
  if (!entry || year < 2026 || (year === 2050 && part !== 5 && part !== 9)) return v;
  let next = { ...v, component: part };
  if (!mbsVisibleParts(v, year).includes(part)) {
    next = { ...next, focus: year === 2050 ? 4 : entry.stop, answerPart: 0 };
    if (part === 7 || part === 8) next.workshop = part === 8;
    if (part === 9) next.below = true;
  }
  if (next.focus === 0 && next.roofPart > 0) {
    if (part === 3) next.roofPart = 1;
    if (part === 2 && ![2, 4].includes(next.roofPart)) next.roofPart = 2;
    if (part === 1 && [2, 4].includes(next.roofPart)) next.roofPart = 3;
  }
  return next;
}

export function goToMbsStop(v: MbsControls, focus: number): MbsControls {
  if (!Number.isInteger(focus) || focus < 0 || focus >= mbsStops.length) return v;
  return { ...v, focus, component: 0, answerPart: 0 };
}

export function resetMbsMovement(v: MbsControls, year: number): MbsControls {
  const next = { ...v, shifted: false, raised: false, tested: false, answerPart: 0 };
  if (!mbsVisibleParts(next, year).includes(next.component)) next.component = 0;
  return next;
}

export function mbsAnswer(v: MbsControls, chosen: 4 | 6): MbsControls {
  return { ...v, focus: 4, answerPart: chosen, component: chosen };
}

export const mbsHistory = {
  1958: [
    'Singapore’s first Master Plan',
    'Singapore approved its first statutory Master Plan in August 1958. The original hotel came decades later. The present-day bay on the atlas locates the story.',
  ],
  1965: [
    'Before Marina Bay reclamation',
    'Bumboats crowded the Singapore River in 1965. The major Marina Bay reclamation programme began in 1971. The present-day atlas provides geographic orientation.',
  ],
  2000: [
    'Reclaimed Bayfront',
    'The final 38 hectares at Bayfront were reclaimed in 1994. By 2000 the site was in place. The resort was awarded in 2006 and opened in stages from 2010.',
  ],
} as const;

export function mbsHistoryFor(year: number) {
  return year === 1958 || year === 1965 || year === 2000 ? mbsHistory[year] : undefined;
}

export function mbsCaption(v: MbsControls, year: number): string {
  const history = mbsHistoryFor(year);
  if (history) return history[1];
  if (year === 2050)
    return v.below
      ? 'The adjustable supports beneath the shell can restore the horizontal overflow edge as the building settles over years.'
      : 'In this envisioned inspection, follow the original pool’s level overflow lip and choose a part to examine.';
  switch (v.focus) {
    case 0:
      return (
        mbsRoofParts[v.roofPart - 1]?.[1] ??
        'From across the bay, Tower 3 is on the left, Tower 2 in the centre and Tower 1 on the right. Look for the span across a gap and the deck with open air beyond its tip.'
      );
    case 1:
      return v.shifted
        ? 'The tower-top seat has moved right. Its mark separates from the upper mark. The plates still overlap, so the bridge still bears on the tower.'
        : 'The upper bearing mark aligns with the mark on the tower-top seat. The deck’s weight passes through their contact.';
    case 2:
      return v.shifted
        ? 'The right shell has moved sideways. The flexible seal changes shape and stays attached to both shells. The water surface remains continuous.'
        : 'The shell ends meet the two ends of a flexible seal under the water. The upper water surface runs across the joint.';
    case 3:
      return v.workshop
        ? v.tested
          ? 'The sample ends have moved apart. The submerged connector still joins both sides of the workshop sample.'
          : 'The full-size workshop sample starts at rest, with a short pool-shell end on either side of its joint.'
        : v.raised
          ? 'The assembled steel section has reached the roof and meets the neighbouring roof steel.'
          : 'The example steel section rests near the ground, aligned below the gap it will fill in the SkyPark.';
    case 4: {
      if (v.answerPart === 4)
        return 'The bridge bearing is highlighted beneath the deck, where the bridge passes its weight to the tower.';
      if (v.answerPart === 6)
        return 'The underwater joint is highlighted at the boundary that keeps water inside both pool shells.';
      return v.below
        ? 'Below the shell, adjustable supports of different lengths hold the overflow edge level above the supporting structure.'
        : 'Water reaches the horizontal overflow lip and spills over its edge. Look beneath the shell to find what keeps that edge level.';
    }
    default:
      return '';
  }
}
