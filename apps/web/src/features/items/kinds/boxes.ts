import type { ItemKind } from './types';

export const boxes = {
  id: 'boxes',
  group: 'use',
  slug: 'boxes',
  label: 'Boxes',
  iconItemId: '02022465',
  matches: (row) =>
    row.itemClass === 'consume' &&
    row.functions?.includes('reward-container') === true,
} satisfies ItemKind;
