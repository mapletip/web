import { itemTypeFacet, itemTypeQueryField } from './item-type-facets';
import { textCard } from './text-card';
import type { ItemKind } from './types';

export const otherEtc = {
  id: 'other-etc',
  group: 'etc',
  slug: 'other-etc',
  label: 'Other ETC',
  iconItemId: '04031083',
  matches: (row) => row.itemClass === 'etc',
  descriptions: true,
  card: {
    ...textCard(),
    facets: ({ rows }) => itemTypeFacet({ rows }),
    queryFields: () => [itemTypeQueryField()],
  },
} satisfies ItemKind;
