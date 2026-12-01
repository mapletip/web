import { BUILDS, type BuildId } from '@/config/maplekit';
import {
  buildCollectionPath,
  buildDetailHead,
  buildRecordDetailPath,
  canonicalBuildParam,
  type DetailBreadcrumb,
} from '@/features/detail';

import { ITEM_GROUPS, itemPath } from '../browse/page';
import type { CategorizedItemRow } from '../browse/project';
import { ITEM_KINDS } from '../kinds';

export function itemDetailBreadcrumbs({
  record,
  buildId,
}: {
  readonly record: CategorizedItemRow;
  readonly buildId: BuildId;
}): readonly DetailBreadcrumb[] {
  const kind = ITEM_KINDS.find((entry) => entry.id === record.kind);
  const group = kind?.group;
  const groupLabel = ITEM_GROUPS.find((entry) => entry.id === group)?.label;
  return [
    { label: 'Home', path: '/', linkProps: { to: '/' } },
    {
      label: 'Items',
      path: buildCollectionPath('items', buildId),
      linkProps: {
        to: '/maplestory/{-$buildId}/items',
        params: { buildId: canonicalBuildParam(buildId) },
      },
    },
    ...(group === undefined || groupLabel === undefined
      ? []
      : [{ label: groupLabel, path: itemPath({ buildId, group }) }]),
    ...(kind === undefined
      ? []
      : [
          {
            label: kind.label,
            path: itemPath({ buildId, group: kind.group, kind: kind.slug }),
          },
        ]),
    {
      label: record.name ?? 'Item',
      path: buildRecordDetailPath(
        'items',
        record.slug,
        record.publicId,
        buildId,
      ),
    },
  ];
}

export function itemDetailMetadata({
  record,
  buildId,
}: {
  readonly record: CategorizedItemRow;
  readonly buildId: BuildId;
}) {
  return buildDetailHead({
    title: `${record.name} – MapleStory ${BUILDS[buildId].label} Item – MapleTip`,
    description: `${record.name} in MapleStory ${BUILDS[buildId].label}. View item details on MapleTip.`,
    canonicalPath: buildRecordDetailPath(
      'items',
      record.slug,
      record.publicId,
      buildId,
    ),
    ogType: 'website',
    breadcrumbs: itemDetailBreadcrumbs({ record, buildId }),
  });
}
