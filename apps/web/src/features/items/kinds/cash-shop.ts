import { numberFormat } from '../browse/number-format';

import type { ItemKind } from './types';

export const cashShop = {
  id: 'cash-shop',
  group: 'cash',
  slug: 'cash-shop',
  label: 'Cash Shop',
  iconItemId: '05680013',
  matches: (row) => row.itemClass === 'cash',
  card: {
    value: (row) =>
      row.nxPrice === undefined
        ? undefined
        : [
            {
              id: 'nx-price',
              text: `${numberFormat.format(row.nxPrice)} NX`,
              tone: 'accent',
            },
          ],
    facets: ({ coverage }) =>
      coverage?.relationships['cash-shop-listing'] === 'complete'
        ? [
            {
              id: 'listing-status',
              field: 'listed',
              label: 'Cash Shop listing',
              kind: 'multi-select',
              options: [
                { value: 'listed', label: 'Listed' },
                { value: 'not-listed', label: 'Not listed' },
              ],
            },
          ]
        : [],
    queryFields: () => [
      {
        id: 'listed',
        accessor: (row) =>
          (row.cashShopListingCount ?? 0) > 0 ? 'listed' : 'not-listed',
        sortable: false,
      },
    ],
  },
} satisfies ItemKind;
