import { Button, Group, Stack, Text } from '@mantine/core';
import {
  RecordSections,
  Thumbnail,
  type RecordSection,
} from '@mapletip/component-library';
import { useRouter } from '@tanstack/react-router';
import { useState, type ReactElement } from 'react';

import { DropSources } from '@/features/monsters/shared/DropCertaintyDisclosure';

import { formatGameText } from '../browse/game-text';
import { GameText } from '../browse/GameText';
import { numberFormat } from '../browse/number-format';

import type { LoadedItemRelations, ItemRelationSection } from './load';
import {
  ITEM_DETAIL_MONSTER_LIMIT,
  ITEM_DETAIL_QUEST_LIMIT,
  ITEM_DETAIL_RECIPE_LIMIT,
  type ItemDetailQuestEntry,
} from './relations';

function RelationList<T extends { readonly key: string }>({
  items,
  limit,
  renderItem,
}: {
  readonly items: readonly T[];
  readonly limit: number;
  readonly renderItem: (item: T) => ReactElement;
}): ReactElement {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? items : items.slice(0, limit);
  return (
    <Stack gap="xs">
      <Stack component="ul" gap="xs" m={0} p={0} style={{ listStyle: 'none' }}>
        {visible.map((item) => (
          <li key={item.key}>{renderItem(item)}</li>
        ))}
      </Stack>
      {!expanded && items.length > limit ? (
        <Button
          variant="subtle"
          size="compact-sm"
          onClick={() => setExpanded(true)}
          style={{ alignSelf: 'flex-start' }}
        >
          {`Show all ${numberFormat.format(items.length)}`}
        </Button>
      ) : null}
    </Stack>
  );
}

function QuestRow({
  quest,
}: {
  readonly quest: ItemDetailQuestEntry;
}): ReactElement {
  const meta = [
    quest.amountText,
    quest.levelText,
    quest.startNpc,
    quest.recurrenceText,
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <Stack gap={0}>
      <Text size="sm" fw={500}>
        {quest.name}
      </Text>
      {meta.length > 0 ? (
        <Text size="xs" c="dimmed">
          {meta}
        </Text>
      ) : null}
    </Stack>
  );
}

function section<T extends { readonly key: string }>({
  id,
  title,
  result,
  limit,
  renderItem,
  retry,
}: {
  readonly id: string;
  readonly title: string;
  readonly result: ItemRelationSection<T>;
  readonly limit: number;
  readonly renderItem: (item: T) => ReactElement;
  readonly retry: () => void;
}): RecordSection | undefined {
  if (result.status === 'ready' && result.items.length === 0) return undefined;
  return {
    id,
    title,
    ...(result.status === 'ready' ? { count: result.items.length } : {}),
    content:
      result.status === 'error' ? (
        <Stack gap="xs" align="flex-start">
          <Text role="alert">{`${title} could not be loaded.`}</Text>
          <Button variant="default" size="compact-sm" onClick={retry}>
            Try again
          </Button>
        </Stack>
      ) : (
        <RelationList
          items={result.items}
          limit={limit}
          renderItem={renderItem}
        />
      ),
  };
}

export function ItemRelations({
  relations,
}: {
  readonly relations: LoadedItemRelations;
}): ReactElement | null {
  const router = useRouter();
  const retry = () => {
    void router.invalidate();
  };
  const sections = [
    section({
      id: 'required-by-quests',
      title: 'Required by quests',
      result: relations.requiredQuests,
      limit: ITEM_DETAIL_QUEST_LIMIT,
      renderItem: (quest) => <QuestRow quest={quest} />,
      retry,
    }),
    section({
      id: 'given-by-quests',
      title: 'Given by quests',
      result: relations.rewardQuests,
      limit: ITEM_DETAIL_QUEST_LIMIT,
      renderItem: (quest) => <QuestRow quest={quest} />,
      retry,
    }),
    section({
      id: 'used-in-recipes',
      title: 'Used in recipes',
      result: relations.recipes,
      limit: ITEM_DETAIL_RECIPE_LIMIT,
      renderItem: (recipe) => (
        <Stack gap={0}>
          <Text size="sm" fw={500}>
            {recipe.productName}
          </Text>
          {recipe.amountText === undefined ? null : (
            <Text size="xs" c="dimmed">
              {recipe.amountText}
            </Text>
          )}
        </Stack>
      ),
      retry,
    }),
    section({
      id: 'dropped-by-monsters',
      title: 'Dropped by monsters',
      result: relations.monsters,
      limit: ITEM_DETAIL_MONSTER_LIMIT,
      renderItem: (monster) => (
        <Group align="flex-start" gap="sm" wrap="nowrap">
          <Thumbnail src={monster.spriteUrl} size={40} />
          <Stack gap={2} style={{ minWidth: 0, flex: 1 }}>
            <Text size="sm" fw={500}>
              {monster.name}
            </Text>
            {monster.levelText === undefined ? null : (
              <Text size="xs" c="dimmed">
                {monster.levelText}
              </Text>
            )}
            <DropSources sources={monster.sources} />
          </Stack>
        </Group>
      ),
      retry,
    }),
  ].filter((entry): entry is RecordSection => entry !== undefined);
  const descriptionSegments =
    relations.description === undefined
      ? []
      : formatGameText({ text: relations.description });
  if (
    sections.length === 0 &&
    descriptionSegments.length === 0 &&
    !relations.descriptionError
  )
    return null;
  return (
    <Stack gap="lg">
      {descriptionSegments.length === 0 ? null : (
        <Text>
          <GameText segments={descriptionSegments} />
        </Text>
      )}
      {relations.descriptionError ? (
        <Stack gap="xs" align="flex-start">
          <Text role="alert">Description could not be loaded.</Text>
          <Button variant="default" size="compact-sm" onClick={retry}>
            Try again
          </Button>
        </Stack>
      ) : null}
      {sections.length > 0 ? <RecordSections sections={sections} /> : null}
    </Stack>
  );
}
