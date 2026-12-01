import { Group, Paper, Stack, Text, Title } from '@mantine/core';
import { FactSheet, Thumbnail, type Fact } from '@mapletip/component-library';
import { itemIconUrl, type ItemBrowseRecordV2_2 } from '@mapletip/data/items';
import type { ReactElement } from 'react';

import { DetailPageShell } from '@/components/DetailPageShell';
import { MAPLEKIT_RELEASE, type BuildId } from '@/config/maplekit';
import { DetailBreadcrumbs } from '@/features/detail';

import type { CategorizedItemRow } from '../browse/project';
import { ITEM_KINDS } from '../kinds';
import { MesoAmount } from '../shared';

import { ItemRelations } from './ItemRelations';
import type { LoadedItemRelations } from './load';
import { itemDetailBreadcrumbs } from './metadata';

type BuffStat = NonNullable<
  ItemBrowseRecordV2_2['buff']
>['effects'][number]['stat'];

const BUFF_STAT_LABELS: Readonly<Record<BuffStat, string>> = {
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

const numberFormat = new Intl.NumberFormat('en-US');

function formatDuration({ seconds }: { readonly seconds: number }): string {
  if (seconds < 60) return `${seconds} ${seconds === 1 ? 'second' : 'seconds'}`;
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  const minuteText = `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
  return remainder === 0
    ? minuteText
    : `${minuteText} ${remainder} ${remainder === 1 ? 'second' : 'seconds'}`;
}

function formatBuff({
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

function itemFacts({
  record,
}: {
  readonly record: CategorizedItemRow;
}): readonly Fact[] {
  const facts: Fact[] = [];
  const recovery: string[] = [];
  if (record.hp !== undefined) {
    recovery.push(`${numberFormat.format(record.hp)} HP`);
  }
  if (record.hpPercent !== undefined) {
    recovery.push(`${numberFormat.format(record.hpPercent)}% HP`);
  }
  if (record.mp !== undefined) {
    recovery.push(`${numberFormat.format(record.mp)} MP`);
  }
  if (record.mpPercent !== undefined) {
    recovery.push(`${numberFormat.format(record.mpPercent)}% MP`);
  }
  if (recovery.length > 0) {
    facts.push({ label: 'Recovery', value: recovery.join(', ') });
  }
  if (record.buff !== undefined && record.buff.effects.length > 0) {
    facts.push({ label: 'Buff', value: formatBuff({ buff: record.buff }) });
  }
  if (record.attack !== undefined) {
    facts.push({
      label: 'Attack',
      value: `+${numberFormat.format(record.attack)}`,
    });
  }
  if (record.level !== undefined) {
    facts.push({
      label: 'Required level',
      value: numberFormat.format(record.level),
    });
  }
  if (record.maxStack !== undefined) {
    facts.push({
      label: 'Stack size',
      value: numberFormat.format(record.maxStack),
    });
  }
  if (record.sellPrice !== undefined) {
    facts.push({
      label: 'Sell price',
      value: <MesoAmount amount={record.sellPrice} />,
    });
  }
  return facts;
}

export interface ItemDetailProps {
  readonly buildId: BuildId;
  readonly record: CategorizedItemRow;
  readonly relations: LoadedItemRelations;
}

/** Item picture, category and published facts shown on the detail page. */
export function ItemDetail({
  record,
  buildId,
  relations,
}: ItemDetailProps): ReactElement {
  const facts = itemFacts({ record });
  const categoryLabel = ITEM_KINDS.find(
    (kind) => kind.id === record.kind,
  )?.label;
  return (
    <DetailPageShell>
      <Stack gap="lg">
        <DetailBreadcrumbs items={itemDetailBreadcrumbs({ record, buildId })} />
        <Paper
          component="section"
          withBorder
          radius="md"
          p={{ base: 'md', lg: 'xl' }}
        >
          <Stack gap="md">
            <Group align="center" gap="md" wrap="nowrap">
              <Thumbnail
                src={
                  record.icon === undefined
                    ? undefined
                    : itemIconUrl(MAPLEKIT_RELEASE.baseUrl, record.icon)
                }
                size={80}
                magnify={2}
              />
              <Stack gap={0}>
                <Title order={1}>{record.name}</Title>
                {categoryLabel === undefined ? null : (
                  <Text size="sm" c="dimmed">
                    {categoryLabel}
                  </Text>
                )}
              </Stack>
            </Group>
            <FactSheet facts={facts} />
          </Stack>
        </Paper>
        <ItemRelations relations={relations} />
      </Stack>
    </DetailPageShell>
  );
}
