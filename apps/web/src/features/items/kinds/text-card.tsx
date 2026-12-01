import { MesoAmount } from '../shared';
import { formatGameText } from '../shared/game-text';
import { GameText } from '../shared/GameText';

import type { ItemCardDescription } from './types';

export function textCard(): ItemCardDescription {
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
  };
}
