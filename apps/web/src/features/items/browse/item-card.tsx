import { RecordCard, Thumbnail } from '@mapletip/component-library';
import { itemIconUrl } from '@mapletip/data/items';
import type { ReactElement, ReactNode } from 'react';

import { recordCardLinkRenderer } from '@/components/RouterLinks';
import { MAPLEKIT_RELEASE, type BuildId } from '@/config/maplekit';
import { buildRecordDetailPath } from '@/features/detail';

import { ITEM_KINDS } from '../kinds';

import type { CategorizedItemRow } from './project';

export const ITEM_CARD_COLUMNS = { base: 2, md: 4, lg: 5 } as const;
const ITEM_KIND_LABELS: ReadonlyMap<string, string> = new Map(
  ITEM_KINDS.map((entry) => [entry.id, entry.label]),
);

export interface RenderItemCardOptions {
  readonly record: CategorizedItemRow;
  readonly buildId: BuildId;
  readonly secondaryLine?: ReactNode | undefined;
  readonly showCategoryLabel?: boolean | undefined;
}

/** Shared item card renderer used by category pages, cross-category results, and group shelves. */
export function renderItemCard({
  record,
  buildId,
  secondaryLine,
  showCategoryLabel = true,
}: RenderItemCardOptions): ReactElement {
  return (
    <RecordCard
      layout="picture"
      title={record.name}
      leadLine={
        showCategoryLabel ? ITEM_KIND_LABELS.get(record.kind) : undefined
      }
      {...(secondaryLine === undefined ? {} : { secondaryLine })}
      media={
        <Thumbnail
          src={
            record.icon === undefined
              ? undefined
              : itemIconUrl(MAPLEKIT_RELEASE.baseUrl, record.icon)
          }
          size={80}
          magnify={2}
        />
      }
      destination={{
        href: buildRecordDetailPath(
          'items',
          record.slug,
          record.publicId,
          buildId,
        ),
      }}
      renderLink={recordCardLinkRenderer}
    />
  );
}
