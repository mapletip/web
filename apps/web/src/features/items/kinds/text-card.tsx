import { formatGameText } from '../browse/game-text';
import { GameText } from '../browse/GameText';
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
      const description = descriptions?.[row.sourceId];
      if (description !== undefined) {
        const segments = formatGameText({ text: description });
        if (segments.length > 0) return <GameText segments={segments} />;
      }
      return row.sellPrice === undefined ? undefined : (
        <MesoAmount amount={row.sellPrice} />
      );
    },
    ...(extraFact === undefined ? {} : { footer: (row) => extraFact(row) }),
  };
}
