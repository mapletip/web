import { Paper, Stack, Title } from '@mantine/core';
import { RecordFacts, type RecordFact } from '@mapletip/component-library';

import { recordCardLinkRenderer } from '@/components/RouterLinks';
import type { BuildId } from '@/config/maplekit';
import { buildRecordDetailPath } from '@/features/detail';

import type { CategorizedItemRow } from '../browse/project';

/** Explain published differences without exposing item ids. */
export function versionDetails({
  record,
  versions,
}: {
  readonly record: CategorizedItemRow;
  readonly versions: readonly CategorizedItemRow[];
}): string {
  if (
    versions.some(
      (version) => version.questRewardCount !== record.questRewardCount,
    )
  ) {
    return (record.questRewardCount ?? 0) > 0
      ? 'Quest reward'
      : 'No known quest reward';
  }
  return 'Same in-game stats';
}

export function ItemVersions({
  record,
  buildId,
}: {
  readonly record: CategorizedItemRow;
  readonly buildId: BuildId;
}) {
  const versions = record.versions;
  if (versions === undefined || versions.length < 2) return null;
  const facts: RecordFact[] = versions.map((version, index) => ({
    id: version.sourceId,
    label: `Version ${index + 1}`,
    detail: versionDetails({ record: version, versions }),
    ...(version.sourceId === record.sourceId
      ? { selected: true }
      : {
          destination: {
            href: buildRecordDetailPath(
              'items',
              version.slug,
              version.publicId,
              buildId,
            ),
          },
        }),
  }));
  return (
    <Paper
      component="section"
      aria-label="Versions"
      withBorder
      radius="md"
      p={{ base: 'md', lg: 'xl' }}
    >
      <Stack gap="xs">
        <Title order={2} size="h3">
          Versions
        </Title>
        <RecordFacts facts={facts} linkRenderer={recordCardLinkRenderer} />
      </Stack>
    </Paper>
  );
}
