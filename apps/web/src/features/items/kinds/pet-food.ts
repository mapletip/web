import { formatFullness } from '../browse/fullness';

import { textCard } from './text-card';
import type { ItemKind } from './types';

export const petFood = {
  id: 'pet-food',
  group: 'cash',
  slug: 'pet-food',
  label: 'Pet Food',
  iconItemId: '02120000',
  matches: (row) => row.types?.includes('pet-food') === true,
  descriptions: true,
  card: {
    ...textCard(),
    value: (row) => {
      const text = formatFullness({ fullness: row.fullness });
      return text === undefined
        ? undefined
        : [{ id: 'fullness', text, tone: 'accent' }];
    },
  },
} satisfies ItemKind;
