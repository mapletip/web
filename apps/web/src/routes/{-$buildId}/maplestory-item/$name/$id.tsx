import { createFileRoute } from '@tanstack/react-router';

import { redirectLegacyItemAlias } from '@/features/items/detail/legacy-route';

export const Route = createFileRoute('/{-$buildId}/maplestory-item/$name/$id')({
  loader: ({ params }) =>
    redirectLegacyItemAlias({
      rawBuildId: params.buildId,
      identifier: params.id,
    }),
});
