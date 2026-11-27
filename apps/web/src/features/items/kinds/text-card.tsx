import type { ItemRow } from '../browse/project';
import { MesoAmount } from '../shared';

import type { ItemCardDescription } from './types';

export function textCard({
  extraFact,
}: {
  readonly extraFact?: (row: ItemRow) => string | undefined;
} = {}): ItemCardDescription {
  return {
    layout: 'short',
    columns: { base: 1, md: 2, lg: 2 },
    secondaryLineClamp: 2,
    lead: (row, { descriptions }) => {
      const description = descriptions?.[row.sourceId]?.trim();
      if (description) return description;
      return row.sellPrice === undefined ? undefined : (
        <MesoAmount amount={row.sellPrice} />
      );
    },
    ...(extraFact === undefined ? {} : { footer: (row) => extraFact(row) }),
  };
}
