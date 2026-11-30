import { notFound, redirect } from '@tanstack/react-router';

import {
  DEFAULT_BUILD_ID,
  supportedBuildSlug,
  type BuildId,
} from '@/config/maplekit';
import {
  canonicalBuildParam,
  formatRecordAddress,
  parseRecordAddress,
} from '@/features/detail';
import { loadItemBrowse } from '@/features/items/browse/load';
import type { CategorizedItemRow } from '@/features/items/browse/project';

export async function redirectLegacyItemAlias({
  rawBuildId,
  identifier,
}: {
  readonly rawBuildId?: string | undefined;
  readonly identifier: string;
}): Promise<never> {
  const buildId =
    rawBuildId === undefined || rawBuildId === DEFAULT_BUILD_ID
      ? DEFAULT_BUILD_ID
      : supportedBuildSlug(rawBuildId);
  const { rows } = await loadItemBrowse(buildId);
  const numericId = /^\d+$/u.test(identifier) ? BigInt(identifier) : undefined;
  const record = rows.find(
    (row) =>
      row.publicId === identifier ||
      row.sourceId === identifier ||
      row.key === identifier ||
      (numericId !== undefined &&
        /^\d+$/u.test(row.sourceId) &&
        BigInt(row.sourceId) === numericId),
  );
  return redirectLegacyItem({
    buildId,
    identifier: record?.publicId ?? identifier,
    rows,
  });
}

export function redirectLegacyItem({
  buildId,
  identifier,
  rows,
}: {
  readonly buildId: BuildId;
  readonly identifier: string;
  readonly rows: readonly CategorizedItemRow[];
}): never {
  const publicId = parseRecordAddress(identifier)?.publicId ?? identifier;
  const record = rows.find((row) => row.publicId === publicId);
  if (record === undefined) {
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    throw notFound();
  }
  // eslint-disable-next-line @typescript-eslint/only-throw-error
  throw redirect({
    to: '/maplestory/{-$buildId}/items/$slugId',
    params: {
      buildId: canonicalBuildParam(buildId),
      slugId: formatRecordAddress(record.slug, record.publicId),
    },
    statusCode: 301,
  });
}
