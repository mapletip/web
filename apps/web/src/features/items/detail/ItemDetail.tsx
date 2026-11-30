import { Group, Paper, Stack, Text, Title } from '@mantine/core';
import { FactSheet, Thumbnail, type Fact } from '@mapletip/component-library';
import { itemIconUrl } from '@mapletip/data/items';
import type { ReactElement } from 'react';

import { DetailPageShell } from '@/components/DetailPageShell';
import { MAPLEKIT_RELEASE, type BuildId } from '@/config/maplekit';
import { DetailBreadcrumbs } from '@/features/detail';

import { numberFormat } from '../browse/number-format';
import type { CategorizedItemRow } from '../browse/project';
import { ITEM_KINDS_BY_ID } from '../kinds';
import type { ItemKind } from '../kinds/types';
import { formatBuff, MesoAmount } from '../shared';

import { ItemRelations } from './ItemRelations';
import { ItemVersions } from './ItemVersions';
import type { LoadedItemRelations } from './load';
import { itemDetailBreadcrumbs } from './metadata';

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

interface ItemDetailProps {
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
  const kind: ItemKind | undefined = ITEM_KINDS_BY_ID.get(record.kind);
  const categoryLabel = kind?.label;
  const detailContent = kind?.card?.detailContent?.({ record, buildId });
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
        {detailContent}
        <ItemVersions record={record} buildId={buildId} />
        <ItemRelations relations={relations} />
      </Stack>
    </DetailPageShell>
  );
}
