import { itemTypeFacet, itemTypeQueryField } from './item-type-facets';
import { textCard } from './text-card';
import type { ItemKind } from './types';

export const otherUse = {
  id: 'other-use',
  group: 'use',
  slug: 'other-use',
  label: 'Other Use',
  iconItemId: '02190000',
  matches: (row) => row.itemClass === 'consume',
  descriptions: true,
  card: {
    ...textCard(),
    facets: ({ rows }) => itemTypeFacet({ rows }),
    queryFields: () => [itemTypeQueryField()],
  },
} satisfies ItemKind;
