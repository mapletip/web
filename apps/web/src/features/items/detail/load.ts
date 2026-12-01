import type { BuildId } from '@/config/maplekit';

import type { CategorizedItemRow } from '../browse/project';

import {
  createItemRelationReader,
  projectItemDetailRelations,
  requiredRelationKindsForItem,
  type ItemDetailPack,
  type ItemDetailRelationKind,
  type ItemDetailRelations,
} from './relations';

export type ItemRelationSection<T> =
  | { readonly status: 'ready'; readonly items: readonly T[] }
  | { readonly status: 'error' };

export interface LoadedItemRelations {
  readonly description?: string;
  readonly descriptionError: boolean;
  readonly requiredQuests: ItemRelationSection<
    ItemDetailRelations['requiredQuests'][number]
  >;
  readonly rewardQuests: ItemRelationSection<
    ItemDetailRelations['rewardQuests'][number]
  >;
  readonly recipes: ItemRelationSection<ItemDetailRelations['recipes'][number]>;
  readonly monsters: ItemRelationSection<
    ItemDetailRelations['monsters'][number]
  >;
}

export async function loadItemRelations({
  record,
  buildId,
}: {
  readonly record: CategorizedItemRow;
  readonly buildId: BuildId;
}): Promise<LoadedItemRelations> {
  const reader = createItemRelationReader(buildId);
  const kinds = requiredRelationKindsForItem({ record });
  const [descriptionResult, ...results] = await Promise.all([
    reader.readDescriptions().then(
      (value) => ({ status: 'fulfilled' as const, value }),
      () => ({ status: 'rejected' as const }),
    ),
    ...kinds.map((kind) =>
      reader.readRelation(kind).then(
        (value) => ({ status: 'fulfilled' as const, value }),
        () => ({ status: 'rejected' as const }),
      ),
    ),
  ]);
  const failed = new Set<ItemDetailRelationKind>();
  let neededForQuest: ItemDetailPack<'needed-for-quest'> | undefined;
  let questReward: ItemDetailPack<'quest-reward'> | undefined;
  let usedInRecipe: ItemDetailPack<'used-in-recipe'> | undefined;
  let monsterDrop: ItemDetailPack<'monster-drop'> | undefined;
  results.forEach((result, index) => {
    if (result.status === 'rejected') {
      const kind = kinds[index];
      if (kind !== undefined) failed.add(kind);
      return;
    }
    switch (result.value.relationshipKind) {
      case 'needed-for-quest':
        neededForQuest = result.value;
        break;
      case 'quest-reward':
        questReward = result.value;
        break;
      case 'used-in-recipe':
        usedInRecipe = result.value;
        break;
      case 'monster-drop':
        monsterDrop = result.value;
        break;
    }
  });
  const relations = projectItemDetailRelations({
    record,
    ...(descriptionResult.status === 'fulfilled'
      ? { descriptions: descriptionResult.value }
      : {}),
    neededForQuest,
    questReward,
    usedInRecipe,
    monsterDrop,
  });
  const section = <T>(
    kind: ItemDetailRelationKind,
    items: readonly T[],
  ): ItemRelationSection<T> =>
    failed.has(kind) ? { status: 'error' } : { status: 'ready', items };
  return {
    ...(relations.description === undefined
      ? {}
      : { description: relations.description }),
    descriptionError: descriptionResult.status === 'rejected',
    requiredQuests: section('needed-for-quest', relations.requiredQuests),
    rewardQuests: section('quest-reward', relations.rewardQuests),
    recipes: section('used-in-recipe', relations.recipes),
    monsters: section('monster-drop', relations.monsters),
  };
}
