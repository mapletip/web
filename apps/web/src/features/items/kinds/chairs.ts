import { recoveryParts } from '../browse/recovery-format';

import type { ItemKind } from './types';

export const chairs = {
  id: 'chairs',
  group: 'setup',
  slug: 'chairs',
  label: 'Chairs',
  iconItemId: '03010007',
  matches: (row) =>
    row.itemClass === 'setup' && row.types?.includes('chair') === true,
  card: {
    value: (row) => {
      const parts = recoveryParts({ hp: row.seatHp, mp: row.seatMp });
      return parts.length > 0 ? parts : undefined;
    },
    facets: () => [
      {
        id: 'recovery-type',
        field: 'recoveryTypes',
        label: 'Recovery',
        kind: 'multi-select',
        options: [
          { value: 'hp', label: 'Recovers HP' },
          { value: 'mp', label: 'Recovers MP' },
        ],
      },
    ],
    queryFields: () => [
      {
        id: 'recoveryTypes',
        accessor: (row) => [
          ...(row.seatHp !== undefined ? ['hp'] : []),
          ...(row.seatMp !== undefined ? ['mp'] : []),
        ],
        sortable: false,
      },
      {
        id: 'recovery',
        accessor: (row) => (row.seatHp ?? 0) + (row.seatMp ?? 0),
        firstSortDirection: 'desc',
      },
    ],
    sortOptions: [{ label: 'Recovery', field: 'recovery', direction: 'desc' }],
  },
} satisfies ItemKind;
