import { textCard } from './text-card';
import type { ItemKind } from './types';

export const summoningSacks = {
  id: 'summoning-sacks',
  group: 'use',
  slug: 'summoning-sacks',
  label: 'Summoning Sacks',
  iconItemId: '02100000',
  matches: (row) =>
    row.itemClass === 'consume' && row.functions?.includes('summon') === true,
  descriptions: true,
  card: textCard(),
} satisfies ItemKind;
