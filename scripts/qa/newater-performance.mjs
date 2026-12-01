import { measureExhibit } from './measure-exhibit.mjs';

const variants = [
  [0, 'treatment train', []],
  [1, 'retained particle', ['Suspended particle', 'Step through the membrane']],
  [2, 'product water', ['Water', 'Follow the split']],
  [2, 'concentrate', ['Dissolved salt', 'Follow the split']],
  [3, 'UV exposure', ['Pass through UV light']],
  [4, 'industrial customer', ['Chipmaker']],
  [4, 'household via waterworks', ['Home via reservoir', '2 Waterworks', '3 Home']],
  [5, 'roof fit-out', []],
  [5, 'full opening', []],
  [5, 'conventional feed', ['Conventional feed']],
  [5, 'integrated feed', ['CNF3 design']],
  [6, 'teach-back', []],
];

await measureExhibit({
  project: 'newater',
  title: 'NEWater',
  variants,
  async prepareView(tour, variant) {
    if (variant === 'roof fit-out' || variant === 'full opening')
      await tour
        .getByRole('group', { name: 'Changi construction states' })
        .getByRole('button')
        .nth(variant === 'roof fit-out' ? 1 : 3)
        .click();
  },
});
