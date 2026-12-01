import type { ItemKind } from './types';

export const skillBooks = {
  id: 'skill-books',
  group: 'use',
  slug: 'skill-books',
  label: 'Skill Books',
  iconItemId: '02290082',
  matches: (row) =>
    row.itemClass === 'consume' && row.functions?.includes('skill') === true,
} satisfies ItemKind;
