import type { ItemBrowseRecordV2_2 } from '@mapletip/data/items';

import { numberFormat } from '../browse/number-format';
import type { CategorizedItemRow } from '../browse/project';

type BuffStat = NonNullable<
  ItemBrowseRecordV2_2['buff']
>['effects'][number]['stat'];

export const BUFF_STAT_LABELS: Readonly<Record<BuffStat, string>> = {
  weaponAttack: 'weapon attack',
  magicAttack: 'magic attack',
  weaponDefense: 'weapon defense',
  magicDefense: 'magic defense',
  accuracy: 'accuracy',
  avoidability: 'avoidability',
  speed: 'speed',
  jump: 'jump',
  criticalRate: 'critical rate',
  criticalDamage: 'critical damage',
  maxHp: 'max HP',
  maxMp: 'max MP',
  itemDropRate: 'item drop rate',
  mesoDropRate: 'meso drop rate',
};

function formatDuration({ seconds }: { readonly seconds: number }): string {
  if (seconds < 60) return `${seconds} ${seconds === 1 ? 'second' : 'seconds'}`;
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  const minuteText = `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
  return remainder === 0
    ? minuteText
    : `${minuteText} ${remainder} ${remainder === 1 ? 'second' : 'seconds'}`;
}

/** Plain US English summary of an item's buff effects and duration. */
export function formatBuff({
  buff,
}: {
  readonly buff: NonNullable<CategorizedItemRow['buff']>;
}): string {
  const effects = buff.effects
    .map(({ stat, unit, value }) => {
      const sign = value >= 0 ? '+' : '';
      const suffix = unit === 'percent' ? '%' : '';
      return `${sign}${numberFormat.format(value)}${suffix} ${BUFF_STAT_LABELS[stat]}`;
    })
    .join(', ');
  if (buff.durationSeconds != null && buff.durationSeconds > 0) {
    return `${effects} · Lasts ${formatDuration({ seconds: buff.durationSeconds })}`;
  }
  return effects;
}
