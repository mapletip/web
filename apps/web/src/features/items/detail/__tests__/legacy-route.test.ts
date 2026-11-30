import { isNotFound, isRedirect } from '@tanstack/react-router';
import { describe, expect, it } from 'vitest';

import type { CategorizedItemRow } from '@/features/items/browse/project';

import { redirectLegacyItem } from '../legacy-route';

const rows: readonly CategorizedItemRow[] = [
  {
    key: 'item:sample',
    sourceId: '100',
    publicId: 'ab12cd34',
    slug: 'sample-draught',
    itemClass: 'consume',
    name: 'Sample Draught',
    kind: 'potions-and-food',
    kindPath: ['use', 'potions-and-food', 'sample-draught'],
  },
];

function thrownBy(action: () => never): unknown {
  try {
    action();
  } catch (error) {
    return error;
  }
}

describe('legacy item redirects', () => {
  it('uses the published id and canonical slug regardless of the old slug', () => {
    const error = thrownBy(() =>
      redirectLegacyItem({
        buildId: 'cw-launch',
        identifier: 'old-name-ab12cd34',
        rows,
      }),
    );
    expect(isRedirect(error)).toBe(true);
    if (!isRedirect(error)) throw new Error('Expected a redirect');
    expect(error.status).toBe(301);
    expect(error.options).toMatchObject({
      to: '/maplestory/{-$buildId}/items/$slugId',
      params: { slugId: 'sample-draught-ab12cd34' },
    });
  });

  it('returns not found when the published id is unknown', () => {
    const error = thrownBy(() =>
      redirectLegacyItem({
        buildId: 'cw-launch',
        identifier: 'old-name-00000000',
        rows,
      }),
    );
    expect(isNotFound(error)).toBe(true);
  });
});
