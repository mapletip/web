import { Box, Paper, Stack, Title } from '@mantine/core';
import {
  RecordFacts,
  Thumbnail,
  type FacetDefinition,
  type RecordFact,
} from '@mapletip/component-library';
import { itemIconUrl } from '@mapletip/data/items';

import { recordCardLinkRenderer } from '@/components/RouterLinks';
import { MAPLEKIT_RELEASE, type BuildId } from '@/config/maplekit';
import { buildRecordDetailPath } from '@/features/detail/address';

import type { CategorizedItemRow } from '../browse/project';
import {
  equipmentName,
  groupScrollFamilies,
  SCROLL_STAT_LABELS,
  scrollChanges,
} from '../browse/scroll-families';

import type { ItemCardContext, ItemKind } from './types';

function scrollMedia(row: CategorizedItemRow, context: ItemCardContext) {
  const equipmentIcon =
    row.targetLabel === undefined
      ? undefined
      : context.scrollTargetIcons?.[row.targetLabel];
  const scrollIcon = row.icon;
  const mainIcon = equipmentIcon ?? scrollIcon;
  return (
    <Box pos="relative" w={48} h={48}>
      <Thumbnail
        src={
          mainIcon ? itemIconUrl(MAPLEKIT_RELEASE.baseUrl, mainIcon) : undefined
        }
        size={48}
        magnify={1.5}
      />
      {equipmentIcon && scrollIcon ? (
        <Box pos="absolute" right={-4} bottom={-4}>
          <Thumbnail
            src={itemIconUrl(MAPLEKIT_RELEASE.baseUrl, scrollIcon)}
            size={24}
            magnify={1.5}
          />
        </Box>
      ) : null}
    </Box>
  );
}

const collator = new Intl.Collator('en-US');

function sentenceCase({ value }: { readonly value: string }): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function scrollFacets({
  rows,
}: {
  readonly rows: readonly CategorizedItemRow[];
}): readonly FacetDefinition<CategorizedItemRow>[] {
  const equipment = Array.from(
    new Set(
      rows.flatMap((row) =>
        row.targetLabel === undefined ? [] : [row.targetLabel],
      ),
    ),
  ).sort((left, right) =>
    collator.compare(
      equipmentName({ label: left }),
      equipmentName({ label: right }),
    ),
  );
  const stats = Array.from(
    new Set(rows.flatMap((row) => row.scrollStats ?? [])),
  ).sort((left, right) => collator.compare(left, right));

  return [
    ...(equipment.length > 0
      ? [
          {
            id: 'scroll-equipment',
            field: 'scrollEquipment',
            label: 'Equipment',
            kind: 'multi-select' as const,
            options: equipment.map((value) => ({
              value,
              label: equipmentName({ label: value }),
            })),
          },
        ]
      : []),
    ...(stats.length > 0
      ? [
          {
            id: 'scroll-stat',
            field: 'scrollStats',
            label: 'Stat',
            kind: 'multi-select' as const,
            options: stats.map((value) => ({
              value,
              label: sentenceCase({ value: SCROLL_STAT_LABELS[value] }),
            })),
          },
        ]
      : []),
  ];
}

function scrollFacts({
  row,
  buildId,
  selectedSourceId,
}: {
  readonly row: CategorizedItemRow;
  readonly buildId?: BuildId | undefined;
  readonly selectedSourceId?: string | undefined;
}): readonly RecordFact[] {
  return (row.scrollMembers ?? [row]).flatMap((member) => {
    const chance =
      member.success === undefined ? undefined : `${member.success}% success`;
    const risk =
      member.cursed !== undefined && member.cursed > 0
        ? 'can destroy item'
        : undefined;
    const changes = scrollChanges({ stats: member.stats });
    const label =
      member.tier === undefined
        ? (chance ?? risk ?? (changes.length > 0 ? 'Stat changes' : undefined))
        : sentenceCase({ value: member.tier });
    if (label === undefined) return [];
    const detailParts = [
      member.tier === undefined ? undefined : chance,
      member.tier === undefined && chance === undefined ? undefined : risk,
    ].filter((part): part is string => part !== undefined);
    return [
      {
        id: member.sourceId,
        icon: member.icon ? (
          <Thumbnail
            src={itemIconUrl(MAPLEKIT_RELEASE.baseUrl, member.icon)}
            size={20}
          />
        ) : undefined,
        label,
        ...(detailParts.length > 0 ? { detail: detailParts.join(' · ') } : {}),
        ...(changes.length
          ? { values: [changes[0]!, changes[1]] as const }
          : {}),
        ...(member.sourceId === selectedSourceId ? { selected: true } : {}),
        ...(buildId !== undefined && member.sourceId !== selectedSourceId
          ? {
              destination: {
                href: buildRecordDetailPath(
                  'items',
                  member.slug,
                  member.publicId,
                  buildId,
                ),
              },
            }
          : {}),
      },
    ];
  });
}

function scrollDetailContent({
  record,
  buildId,
}: {
  readonly record: CategorizedItemRow;
  readonly buildId: BuildId;
}) {
  const facts = scrollFacts({
    row: record,
    buildId,
    selectedSourceId: record.sourceId,
  });
  if (facts.length < 2) return null;
  return (
    <Paper
      component="section"
      aria-label="Scroll tiers"
      withBorder
      radius="md"
      p={{ base: 'md', lg: 'xl' }}
    >
      <Stack gap="xs">
        <Title order={2} size="h3">
          Scroll tiers
        </Title>
        <RecordFacts facts={facts} linkRenderer={recordCardLinkRenderer} />
      </Stack>
    </Paper>
  );
}

export const scrolls = {
  id: 'scrolls',
  group: 'use',
  slug: 'scrolls',
  label: 'Scrolls',
  iconContentId:
    '3a453e4e40b44d9358f9348abdda896b64ecc046a52e5b07a2388bdbd7dc8601',
  matches: (row) =>
    row.itemClass === 'consume' &&
    row.types?.includes('upgrade-scroll') === true,
  card: {
    layout: 'identity',
    lead: (row) => row.scrollLead,
    media: scrollMedia,
    facts: (row, context) => scrollFacts({ row, buildId: context.buildId }),
    group: ({ rows, coverage }) => groupScrollFamilies({ rows, coverage }),
    groupMembers: ({ record }) => record.scrollMembers ?? [record],
    facets: ({ rows }) => scrollFacets({ rows }),
    detailContent: scrollDetailContent,
    queryFields: () => [
      { id: 'names', accessor: 'names', sortable: false },
      { id: 'scrollSort', accessor: 'scrollSort' },
      {
        id: 'scrollEquipment',
        accessor: (row) =>
          row.targetLabel === undefined ? [] : [row.targetLabel],
        sortable: false,
      },
      {
        id: 'scrollStats',
        accessor: (row) => row.scrollStats ?? [],
        sortable: false,
      },
    ],
    sortOptions: [
      { label: 'Equipment and stat', field: 'scrollSort', direction: 'asc' },
    ],
    defaultSort: {
      label: 'Equipment and stat',
      field: 'scrollSort',
      direction: 'asc',
    },
  },
} satisfies ItemKind;
