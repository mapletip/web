import { numberFormat } from '../browse/number-format';

import type { ItemKind } from './types';

const projectileCard = {
  layout: 'short',
  value: (row) =>
    row.attack === undefined
      ? undefined
      : [
          {
            id: 'attack',
            text: `+${numberFormat.format(row.attack)} attack`,
            tone: 'accent',
          },
        ],
  lead: (row) =>
    row.maxStack === undefined
      ? undefined
      : `${numberFormat.format(row.maxStack)} per stack`,
  queryFields: () => [{ id: 'attack', accessor: 'attack' }],
  sortOptions: [
    { label: 'Attack (high to low)', field: 'attack', direction: 'desc' },
    { label: 'Attack (low to high)', field: 'attack', direction: 'asc' },
  ],
} satisfies NonNullable<ItemKind['card']>;

export const throwingStars = {
  id: 'throwing-star',
  group: 'use',
  slug: 'throwing-stars',
  label: 'Throwing Stars',
  description: 'Used by Thieves with a claw.',
  iconItemId: '02070000',
  matches: (row) =>
    row.itemClass === 'consume' &&
    row.types?.includes('throwing-star') === true,
  card: projectileCard,
} satisfies ItemKind;

export const arrows = {
  id: 'arrow',
  group: 'use',
  slug: 'arrows',
  label: 'Arrows',
  description: 'Used by Bowmen. Bows and crossbows each take their own arrows.',
  iconItemId: '02060000',
  matches: (row) =>
    row.itemClass === 'consume' && row.types?.includes('arrow') === true,
  card: projectileCard,
} satisfies ItemKind;

export const bullets = {
  id: 'bullet',
  group: 'use',
  slug: 'bullets',
  label: 'Bullets',
  description: 'Used by Pirates with a gun.',
  iconItemId: '02330000',
  matches: (row) =>
    row.itemClass === 'consume' && row.types?.includes('bullet') === true,
  card: projectileCard,
} satisfies ItemKind;
