import type { ItemKind } from './types';

export const pets = {
  id: 'pets',
  group: 'cash',
  slug: 'pets',
  label: 'Pets',
  iconItemId: '5000002',
  matches: (row) => row.itemClass === 'pet',
} satisfies ItemKind;
