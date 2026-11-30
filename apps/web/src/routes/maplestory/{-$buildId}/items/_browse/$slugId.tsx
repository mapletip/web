import { createFileRoute, notFound, redirect } from '@tanstack/react-router';

import { BrowseUnavailable } from '@/components/BrowseUnavailable';
import { BUILDS, DEFAULT_BUILD_ID } from '@/config/maplekit';
import {
  RecordNotFound,
  buildCollectionPath,
  canonicalBuildParam,
  formatRecordAddress,
  parseRecordAddress,
  requireBuildId,
  resolveBuildIdParam,
} from '@/features/detail';
import { mergeIdenticalItems } from '@/features/items/browse/identical-items';
import { ItemDetail } from '@/features/items/detail/ItemDetail';
import { loadItemRelations } from '@/features/items/detail/load';
import { itemDetailMetadata } from '@/features/items/detail/metadata';
import { ITEM_KINDS } from '@/features/items/kinds';
import type { ItemKind } from '@/features/items/kinds/types';

export const Route = createFileRoute(
  '/maplestory/{-$buildId}/items/_browse/$slugId',
)({
  beforeLoad: ({ params }) => {
    requireBuildId(params.buildId);
  },
  loader: async ({ params, parentMatchPromise }) => {
    const buildId = requireBuildId(params.buildId);
    const address = parseRecordAddress(params.slugId);
    if (address === null) {
      // eslint-disable-next-line @typescript-eslint/only-throw-error
      throw notFound();
    }
    const { loaderData } = await parentMatchPromise;
    const rows = loaderData?.rows ?? [];
    const matched = rows.find((row) => row.publicId === address.publicId);
    if (matched === undefined) {
      // eslint-disable-next-line @typescript-eslint/only-throw-error
      throw notFound();
    }
    if (address.slug !== matched.slug) {
      // eslint-disable-next-line @typescript-eslint/only-throw-error
      throw redirect({
        to: '/maplestory/{-$buildId}/items/$slugId',
        params: {
          buildId: canonicalBuildParam(buildId),
          slugId: formatRecordAddress(matched.slug, matched.publicId),
        },
        statusCode: 301,
      });
    }
    const kind: ItemKind | undefined = ITEM_KINDS.find(
      (entry) => entry.id === matched.kind,
    );
    const card = kind?.card;
    const record =
      card?.group === undefined
        ? matched
        : (card
            .group({
              rows: rows.filter((row) => row.kind === matched.kind),
              coverage: loaderData?.coverage,
              relations: {},
            })
            .flatMap(
              (grouped) =>
                card.groupMembers?.({ record: grouped }) ?? [grouped],
            )
            .find((member) => member.sourceId === matched.sourceId) ?? matched);
    const versions =
      card?.group === undefined
        ? mergeIdenticalItems({
            rows: rows.filter((row) => row.kind === matched.kind),
          }).find((grouped) =>
            grouped.versions?.some(
              (version) => version.sourceId === matched.sourceId,
            ),
          )?.versions
        : undefined;
    const detailRecord =
      versions === undefined ? record : { ...record, versions };
    const relations = await loadItemRelations({
      record: detailRecord,
      buildId,
    });
    return { record: detailRecord, buildId, relations };
  },
  staleTime: Infinity,
  head: ({ loaderData, match }) => {
    if (loaderData === undefined) {
      return {
        meta: [
          {
            title:
              match.status === 'error'
                ? 'Item unavailable – MapleTip'
                : 'Item not found – MapleTip',
          },
          { name: 'robots', content: 'noindex,follow' },
        ],
      };
    }
    const head = itemDetailMetadata(loaderData);
    return {
      meta: [...head.meta],
      links: [...head.links],
      scripts: [...head.scripts],
    };
  },
  component: ItemDetailPage,
  errorComponent: BrowseUnavailable,
  notFoundComponent: ItemDetailNotFound,
});

function ItemDetailPage() {
  const { record, buildId, relations } = Route.useLoaderData();
  return <ItemDetail record={record} buildId={buildId} relations={relations} />;
}

function ItemDetailNotFound() {
  const { buildId: rawBuildId } = Route.useParams();
  const buildId = resolveBuildIdParam(rawBuildId) ?? DEFAULT_BUILD_ID;
  return (
    <RecordNotFound
      title="Item not found"
      backLabel={`Browse ${BUILDS[buildId].label} Items`}
      backPath={buildCollectionPath('items', buildId)}
      backLinkProps={{
        to: '/maplestory/{-$buildId}/items',
        params: { buildId: canonicalBuildParam(buildId) },
      }}
    />
  );
}
