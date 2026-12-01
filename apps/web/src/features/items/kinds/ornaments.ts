import type { ItemKind } from './types';

export const ornaments = {
  id: 'ornaments',
  group: 'setup',
  slug: 'ornaments',
  label: 'Ornaments',
  iconItemId: '03992024',
  matches: (row) =>
    row.itemClass === 'setup' &&
    row.types?.includes('holiday-ornament') === true,
} satisfies ItemKind;
