/**
 * One-shot loader shared by all Items browse routes.
 *
 * Reads one build's verified Item browse roster via MAPLEKIT_RELEASE. The
 * immutable build projection is shared by browse and detail routes through
 * the browse layout loader.
 */
import {
  getItemBrowse,
  type ItemBrowseCoverage,
  type StaticItemBrowseV2_2,
} from '@mapletip/data/items';

import { MAPLEKIT_RELEASE, type BuildId } from '@/config/maplekit';
import { withLoadBoundary } from '@/features/detail/load-error';

import { projectItemBrowseRows, type CategorizedItemRow } from './project';

export interface LoadedItemBrowse {
  readonly rows: readonly CategorizedItemRow[];
  readonly coverage: ItemBrowseCoverage;
  readonly scrollTargetIcons: StaticItemBrowseV2_2['scrollTargetIcons'];
}

export const ITEM_BROWSE_UNAVAILABLE_MESSAGE = 'Item data could not be loaded.';

export function loadItemBrowse(
  buildId: BuildId,
  signal?: AbortSignal,
): Promise<LoadedItemBrowse> {
  return withLoadBoundary({
    failureMessage: ITEM_BROWSE_UNAVAILABLE_MESSAGE,
    logMessage: 'Items Browse data load failed.',
    load: async () => {
      const browse = await getItemBrowse({
        baseUrl: MAPLEKIT_RELEASE.baseUrl,
        pin: MAPLEKIT_RELEASE.pin,
        buildId,
        ...(signal === undefined ? {} : { signal }),
      });

      if (browse.contractVersion !== '2.2') {
        throw new Error(
          `Unexpected Item browse revision ${browse.contractVersion}.`,
        );
      }

      return {
        rows: projectItemBrowseRows(browse.records),
        coverage: browse.coverage,
        scrollTargetIcons: browse.scrollTargetIcons,
      };
    },
  });
}
