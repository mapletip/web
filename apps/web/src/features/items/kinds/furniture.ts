import type { ItemKind } from './types';

export const furniture = {
  id: 'furniture',
  group: 'setup',
  slug: 'furniture',
  label: 'Furniture',
  iconItemId: '03000005',
  matches: (row) =>
    row.itemClass === 'setup' &&
    (row.types?.includes('furniture') === true ||
      row.types?.includes('crafting-station') === true),
} satisfies ItemKind;
