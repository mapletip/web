import { createFileRoute } from '@tanstack/react-router';

import { requireBuildId } from '@/features/detail';
import { redirectLegacyItem } from '@/features/items/detail/legacy-route';

export const Route = createFileRoute(
  '/maplestory/{-$buildId}/items/_browse/$itemClass/$slugId',
)({
  beforeLoad: ({ params }) => {
    requireBuildId(params.buildId);
  },
  loader: async ({ params, parentMatchPromise }) => {
    const { loaderData } = await parentMatchPromise;
    redirectLegacyItem({
      buildId: requireBuildId(params.buildId),
      identifier: params.slugId,
      rows: loaderData?.rows ?? [],
    });
  },
});
