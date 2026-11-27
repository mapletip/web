import { RecordCard, Thumbnail } from '@mapletip/component-library';
import { itemIconUrl } from '@mapletip/data/items';
import type { ReactElement, ReactNode } from 'react';

import { recordCardLinkRenderer } from '@/components/RouterLinks';
import { MAPLEKIT_RELEASE, type BuildId } from '@/config/maplekit';
import { buildRecordDetailPath } from '@/features/detail';

import { ITEM_KINDS_BY_ID } from '../kinds';
import type { ItemCardContext, ItemKind } from '../kinds/types';

import type { CategorizedItemRow } from './project';

const PICTURE_CARD_COLUMNS = { base: 2, md: 4, lg: 5 } as const;
// Cards with the picture beside the text: 1 phone, 2 tablet; short value cards fit 4 wide,
// identity cards with fact or tier rows need 3 (shelf CSS in ItemsGroupPage.module.css follows).
const SHORT_CARD_COLUMNS = { base: 1, sm: 2, lg: 4 } as const;
const IDENTITY_CARD_COLUMNS = { base: 1, sm: 2, lg: 3 } as const;

/** Picture cards show the icon across the top; every other layout puts it beside the name. */
export function isPictureLayout(kind: ItemKind | undefined): boolean {
  return (kind?.card?.layout ?? 'picture') === 'picture';
}

/** Grid columns for a category's cards; cross-category results use picture cards. */
export function itemCardColumns({
  kind,
}: {
  readonly kind: ItemKind | undefined;
}): {
  readonly base: number;
  readonly sm?: number;
  readonly md?: number;
  readonly lg: number;
} {
  if (kind?.card?.columns !== undefined) return kind.card.columns;
  if (isPictureLayout(kind)) return PICTURE_CARD_COLUMNS;
  return kind?.card?.layout === 'short'
    ? SHORT_CARD_COLUMNS
    : IDENTITY_CARD_COLUMNS;
}
const ITEM_KIND_LABELS: ReadonlyMap<string, string> = new Map(
  [...ITEM_KINDS_BY_ID].map(([id, kind]) => [id, kind.label]),
);

interface RenderItemCardOptions {
  readonly record: CategorizedItemRow;
  readonly buildId: BuildId;
  readonly secondaryLine?: ReactNode | undefined;
  /** Cross-category results: a plain picture card labelled with the item's category. */
  readonly crossCategory?: boolean | undefined;
  readonly context?: ItemCardContext | undefined;
}

// 32px item icons, magnified to fill each layout's media slot (52-56px beside the name).
const PICTURE_THUMBNAIL = { size: 80, magnify: 2 } as const;
const ASIDE_THUMBNAIL = { size: 48, magnify: 1.5 } as const;

/** Shared item card renderer used by category pages, cross-category results, and group shelves. */
export function renderItemCard({
  record,
  buildId,
  secondaryLine,
  crossCategory = false,
  context = { coverage: undefined, relations: {} },
}: RenderItemCardOptions): ReactElement {
  const kind: ItemKind | undefined = ITEM_KINDS_BY_ID.get(record.kind);
  // Category cards only on their own category page and shelf.
  const card = crossCategory ? undefined : kind?.card;
  const layout = card?.layout ?? 'picture';
  const value = card?.value?.(record, context);
  const fact = secondaryLine ?? card?.lead?.(record, context);
  const footer = card?.footer?.(record, context);
  const media = card?.media?.(record, context) ?? (
    <Thumbnail
      src={
        record.icon === undefined
          ? undefined
          : itemIconUrl(MAPLEKIT_RELEASE.baseUrl, record.icon)
      }
      {...(layout === 'picture' ? PICTURE_THUMBNAIL : ASIDE_THUMBNAIL)}
    />
  );
  const shared = {
    title: record.name,
    media,
    destination: {
      href: buildRecordDetailPath(
        'items',
        record.slug,
        record.publicId,
        buildId,
      ),
    },
    renderLink: recordCardLinkRenderer,
  };
  if (layout === 'quietIdentity') {
    return (
      <RecordCard
        layout="quietIdentity"
        {...(fact === undefined ? {} : { leadLine: fact })}
        {...(card?.inlineLabels === undefined
          ? {}
          : { inlineLabels: card.inlineLabels(record, context) })}
        {...(card?.detailLine === undefined
          ? {}
          : { detailLine: card.detailLine(record, context) })}
        {...(card?.detailFirst === undefined
          ? {}
          : { detailFirst: card.detailFirst })}
        {...shared}
      />
    );
  }
  if (layout === 'identity') {
    const facts = card?.facts?.(record, { ...context, buildId });
    return (
      <RecordCard
        layout="identity"
        {...(fact === undefined ? {} : { leadLine: fact })}
        {...(facts === undefined ? {} : { facts })}
        {...shared}
      />
    );
  }
  return layout === 'short' ? (
    <RecordCard
      layout="compactMediaAside"
      {...(value === undefined ? {} : { value })}
      {...(fact === undefined ? {} : { secondaryLine: fact })}
      {...(card?.secondaryLineClamp === undefined
        ? {}
        : { secondaryLineClamp: card.secondaryLineClamp })}
      {...(footer === undefined ? {} : { footer })}
      {...shared}
    />
  ) : (
    <RecordCard
      layout="picture"
      {...(value === undefined ? {} : { value })}
      leadLine={crossCategory ? ITEM_KIND_LABELS.get(record.kind) : undefined}
      {...(fact === undefined ? {} : { secondaryLine: fact })}
      {...shared}
    />
  );
}
