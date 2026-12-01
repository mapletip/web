import { formatBuffParts } from '../shared/formatBuff';

import type { ItemKind } from './types';

export const monsterCards = {
  id: 'monster-cards',
  group: 'use',
  slug: 'monster-cards',
  label: 'Monster Cards',
  iconItemId: '02383028',
  matches: (row) =>
    row.itemClass === 'consume' &&
    row.functions?.includes('monster-card') === true,
  card: {
    layout: 'short',
    value: (row) =>
      row.buff?.effects.length
        ? formatBuffParts({ buff: row.buff }).effects
        : undefined,
    lead: (row) =>
      row.buff?.effects.length
        ? formatBuffParts({ buff: row.buff }).duration
        : undefined,
  },
} satisfies ItemKind;
