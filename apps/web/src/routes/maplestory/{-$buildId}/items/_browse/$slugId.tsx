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
import { ItemDetail } from '@/features/items/detail/ItemDetail';
import { loadItemRelations } from '@/features/items/detail/load';
import { itemDetailMetadata } from '@/features/items/detail/metadata';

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
    const record = rows.find((row) => row.publicId === address.publicId);
    if (record === undefined) {
      // eslint-disable-next-line @typescript-eslint/only-throw-error
      throw notFound();
    }
    if (address.slug !== record.slug) {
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
    const relations = await loadItemRelations({ record, buildId });
    return { record, buildId, relations };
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
