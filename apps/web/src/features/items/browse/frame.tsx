import { Stack, Text, Title } from '@mantine/core';
import {
  DrillDownNav,
  FacetedBrowser,
  type BrowseState,
  type DrillDownNode,
  type DrawerOpenedChangeDetails,
  type FacetDefinition,
  type QueryFieldDefinition,
  type StateChangeDetails,
} from '@mapletip/component-library';
import type {
  ItemBrowseCoverage,
  StaticItemBrowseV2_2,
} from '@mapletip/data/items';
import { Link, useRouter } from '@tanstack/react-router';
import { useCallback, useMemo, type ReactNode } from 'react';

import { BrowsePageShell } from '@/components/BrowsePageShell';
import { BUILDS, type BuildId } from '@/config/maplekit';
import type { BrowseSearch } from '@/features/browse/search-params';
import {
  useBrowseUrlState,
  type OnSearchChangeOptions,
} from '@/features/browse/useBrowseUrlState';
import { browseOverlayOptions } from '@/features/browse-overlay/browseOverlay';
import { canonicalBuildParam, DetailBreadcrumbs } from '@/features/detail';
import { useRouteOverlay } from '@/features/route-overlay/useRouteOverlay';

import { ITEM_KINDS, ITEM_KINDS_BY_ID } from '../kinds';
import { relationFilter, relationQueryField } from '../kinds/relation-filter';
import type { ItemCardContext, ItemKind } from '../kinds/types';
import { MesoAmount } from '../shared';

import { formatFullness } from './fullness';
import { itemCardColumns, renderItemCard } from './item-card';
import { numberFormat } from './number-format';
import {
  ITEM_GROUPS,
  ITEM_GROUP_ROUTES,
  itemPageMetadata,
  itemPath,
  type ItemGroup,
} from './page';
import type { CategorizedItemRow } from './project';
import type { ProjectedRelations } from './relation-projection';
import { itemBrowseSearch, ITEM_SORT_OPTIONS } from './search-params';

interface ItemFrameProps {
  readonly buildId: BuildId;
  readonly rows: readonly CategorizedItemRow[];
  readonly coverage?: ItemBrowseCoverage | undefined;
  readonly scrollTargetIcons?: StaticItemBrowseV2_2['scrollTargetIcons'];
  readonly relations?: ProjectedRelations | undefined;
  readonly descriptions?: Readonly<Record<string, string>>;
  readonly group?: ItemGroup | undefined;
  readonly kind?: ItemKind | undefined;
  readonly all?: boolean;
  readonly search: BrowseSearch;
  readonly onSearchChange: (
    options: OnSearchChangeOptions,
  ) => void | Promise<void>;
}

const SUMMARY_NOUN = { one: 'Item', other: 'Items' } as const;
const ITEM_PAGE_SIZE_OPTIONS = [50] as const;

const CATEGORY_QUERY_FIELDS: readonly QueryFieldDefinition<CategorizedItemRow>[] =
  [
    'name',
    { id: 'kindPath', accessor: 'kindPath', sortable: false },
    {
      id: 'questReward',
      accessor: (row) => (row.questRewardCount ?? 0) > 0,
      sortable: false,
    },
  ];

const ALL_QUERY_FIELDS: readonly QueryFieldDefinition<CategorizedItemRow>[] = [
  ...CATEGORY_QUERY_FIELDS,
  {
    id: 'sourceId',
    accessor: 'sourceId',
    searchMatch: ({ value, query }) =>
      typeof value === 'string' && value.toLowerCase() === query,
  },
  {
    id: 'requiredByQuests',
    accessor: (row) => (row.neededForQuestCount ?? 0) > 0,
    sortable: false,
  },
  {
    id: 'usedInRecipes',
    accessor: (row) => (row.usedInRecipeCount ?? 0) > 0,
    sortable: false,
  },
];

const CATEGORY_SEARCH_FIELDS = ['name'] as const;
const ALL_SEARCH_FIELDS = ['name', 'sourceId'] as const;
const QUEST_REWARD_FACET: FacetDefinition<CategorizedItemRow> = {
  id: 'quest-reward',
  field: 'questReward',
  label: 'Quest reward',
  kind: 'boolean',
};
const ALL_FACETS: readonly FacetDefinition<CategorizedItemRow>[] = [
  {
    id: 'required-by-quests',
    field: 'requiredByQuests',
    label: 'Required by quests',
    kind: 'boolean',
  },
  {
    id: 'used-in-recipes',
    field: 'usedInRecipes',
    label: 'Used in recipes',
    kind: 'boolean',
  },
  QUEST_REWARD_FACET,
];

function crossCategoryFacets({
  rows,
  coverage,
}: {
  readonly rows: readonly CategorizedItemRow[];
  readonly coverage?: ItemBrowseCoverage | undefined;
}): readonly FacetDefinition<CategorizedItemRow>[] {
  const available = new Set<string>();
  if (rows.some((row) => (row.neededForQuestCount ?? 0) > 0)) {
    available.add('required-by-quests');
  }
  if (
    coverage?.relationships['used-in-recipe'] !== 'unsupported' &&
    rows.some((row) => (row.usedInRecipeCount ?? 0) > 0)
  ) {
    available.add('used-in-recipes');
  }
  if (rows.some((row) => (row.questRewardCount ?? 0) > 0)) {
    available.add('quest-reward');
  }
  return ALL_FACETS.filter((facet) => available.has(facet.id));
}

export function categoryFacets({
  rows,
  kind,
  coverage,
  relations = {},
}: {
  readonly rows: readonly CategorizedItemRow[];
  readonly kind: ItemKind | undefined;
  readonly coverage: ItemBrowseCoverage | undefined;
  readonly relations?: ProjectedRelations | undefined;
}): readonly FacetDefinition<CategorizedItemRow>[] {
  if (kind === undefined) return [];
  const categoryRows = rows.filter((row) => row.kind === kind.id);
  return [
    ...(kind.card?.facets?.({
      rows: categoryRows,
      coverage,
      relations,
    }) ?? []),
    ...(categoryRows.some((row) => (row.questRewardCount ?? 0) > 0)
      ? [QUEST_REWARD_FACET]
      : []),
  ];
}

/** First published fact shown on cross-category cards, or undefined if none. */
export function itemPrimaryFact({
  record,
  context = { coverage: undefined, relations: {} },
}: {
  readonly record: CategorizedItemRow;
  readonly context?: ItemCardContext | undefined;
}): ReactNode {
  const category: ItemKind | undefined = ITEM_KINDS_BY_ID.get(record.kind);
  const categoryValue = category?.card?.value?.(record, context);
  const categoryLead = category?.card?.lead?.(record, context);
  const valueText =
    categoryValue && categoryValue.length > 0
      ? categoryValue.map((part) => part.text).join(' · ')
      : undefined;
  if (valueText !== undefined) {
    return typeof categoryLead === 'string'
      ? `${valueText} · ${categoryLead}`
      : valueText;
  }
  if (categoryLead !== undefined) return categoryLead;
  if (record.success !== undefined) {
    return `${numberFormat.format(record.success)}% success`;
  }
  if (record.fullness !== undefined) {
    return formatFullness({ fullness: record.fullness });
  }
  if (
    record.neededForQuestCount !== undefined &&
    record.neededForQuestCount > 0
  ) {
    return record.neededForQuestCount === 1
      ? 'Required by a quest'
      : `Required by ${numberFormat.format(record.neededForQuestCount)} quests`;
  }
  if (record.usedInRecipeCount !== undefined && record.usedInRecipeCount > 0) {
    return record.usedInRecipeCount === 1
      ? 'Used in a recipe'
      : `Used in ${numberFormat.format(record.usedInRecipeCount)} recipes`;
  }
  if (record.monsterDropCount !== undefined && record.monsterDropCount > 0) {
    return record.monsterDropCount === 1
      ? 'Dropped by a monster'
      : `Dropped by ${numberFormat.format(record.monsterDropCount)} monsters`;
  }
  if (record.level !== undefined) {
    return `Requires level ${numberFormat.format(record.level)}`;
  }
  if (record.maxStack !== undefined) {
    return `Stacks to ${numberFormat.format(record.maxStack)}`;
  }
  if (record.sellPrice !== undefined) {
    return <MesoAmount amount={record.sellPrice} />;
  }
  return undefined;
}

/** Build the DrillDownNav tree for Items pages with non-empty categories in rail order. */
function itemNavigationTree({
  buildId,
  nonEmptyKinds,
  currentId,
  counts,
}: {
  readonly buildId: BuildId;
  readonly nonEmptyKinds: ReadonlySet<string>;
  readonly currentId: string;
  readonly counts: ReadonlyMap<string, number> | undefined;
}): DrillDownNode {
  return {
    id: 'all',
    label: 'All items',
    href: `${itemPath({ buildId })}/all`,
    count: counts?.get('all') ?? 0,
    children: ITEM_GROUPS.map((entry) => ({
      id: entry.id,
      label: entry.label,
      href: itemPath({ buildId, group: entry.id }),
      count: counts?.get(entry.id) ?? 0,
      children: ITEM_KINDS.filter(
        (candidate) =>
          candidate.group === entry.id &&
          (nonEmptyKinds.has(candidate.id) || candidate.id === currentId),
      ).map((candidate) => ({
        id: candidate.id,
        label: candidate.label,
        href: itemPath({ buildId, group: entry.id, kind: candidate.slug }),
        count: counts?.get(candidate.id) ?? 0,
      })),
    })),
  };
}

/** Shared group and category results, driven by the category registry. */
export function ItemFrame({
  buildId,
  rows,
  coverage,
  scrollTargetIcons,
  relations = {},
  descriptions,
  group,
  kind,
  all = false,
  search,
  onSearchChange,
}: ItemFrameProps) {
  const router = useRouter();
  const overlay = useRouteOverlay(browseOverlayOptions);
  const sortOptions = useMemo(() => {
    const options = [...ITEM_SORT_OPTIONS, ...(kind?.card?.sortOptions ?? [])];
    const preferred = kind?.card?.defaultSort;
    return preferred === undefined
      ? options
      : [
          preferred,
          ...options.filter(
            (option) =>
              option.field !== preferred.field ||
              option.direction !== preferred.direction,
          ),
        ];
  }, [kind]);
  const { browseState, handleStateChange: commitState } = useBrowseUrlState({
    address: itemBrowseSearch,
    search,
    sortOptions,
    onSearchChange,
  });
  const groupLabel = ITEM_GROUPS.find((entry) => entry.id === group)?.label;
  const label = kind?.label ?? (all ? 'All items' : (groupLabel ?? 'Items'));
  const { heading } = itemPageMetadata({
    buildId,
    group,
    slug: kind?.slug,
    all,
  });
  const nonEmptyKinds = useMemo(
    () => new Set(rows.map((row) => row.kind)),
    [rows],
  );
  const crossCategory = all || kind === undefined;
  const displayedRows = useMemo(() => {
    if (kind !== undefined) {
      const categoryRows = rows.filter((row) => row.kind === kind.id);
      return (
        kind.card?.group?.({
          rows: categoryRows,
          coverage,
          relations,
          ...(scrollTargetIcons ? { scrollTargetIcons } : {}),
        }) ?? categoryRows
      );
    }
    return group === undefined
      ? rows
      : rows.filter((row) => row.kindPath[1] === group);
  }, [coverage, group, kind, relations, rows, scrollTargetIcons]);
  const categorySearchFields = kind?.card?.group
    ? (['name', 'names'] as const)
    : CATEGORY_SEARCH_FIELDS;
  const currentId = kind?.id ?? group ?? 'all';
  const navSearch = itemBrowseSearch.browseStateToUrl({
    state: {
      ...browseState,
      filters: {},
      sort:
        browseState.sort?.field === 'name'
          ? browseState.sort
          : itemBrowseSearch.defaultState.sort,
    },
    includePage: false,
  });
  const navigateNode = useCallback(
    (id: string, options: { readonly replace: true }) => {
      const target = ITEM_KINDS_BY_ID.get(id);
      const targetGroup =
        target?.group ?? ITEM_GROUPS.find((entry) => entry.id === id)?.id;
      void router.navigate({
        to:
          itemPath({ buildId, group: targetGroup, kind: target?.slug }) +
          (id === 'all' ? '/all' : ''),
        search: navSearch,
        replace: options.replace,
      });
    },
    [buildId, navSearch, router],
  );
  const onStateChange = useCallback(
    (state: BrowseState, details?: StateChangeDetails) => {
      if (details?.reason === 'apply') {
        void overlay.apply('filters', () => commitState(state, details));
        return;
      }
      void commitState(state, details);
    },
    [commitState, overlay],
  );
  const onFilterDrawerOpenedChange = useCallback(
    (opened: boolean, details?: DrawerOpenedChangeDetails) => {
      if (opened) overlay.open({ type: 'filters' });
      else if (details?.reason === 'invalidate')
        void overlay.invalidate('filters');
      else if (details?.reason !== 'apply') overlay.dismiss('filters');
    },
    [overlay],
  );
  const allQueryFields = useMemo(
    () => [
      ...ALL_QUERY_FIELDS,
      relationQueryField({
        relations,
        kind: 'needed-for-quest',
        label: 'Quest',
      }),
      relationQueryField({ relations, kind: 'monster-drop', label: 'Monster' }),
    ],
    [relations],
  );
  const facets = useMemo(
    () =>
      crossCategory
        ? [
            ...crossCategoryFacets({ rows: displayedRows, coverage }),
            ...relationFilter({
              relations,
              kind: 'needed-for-quest',
              label: 'Quest',
            }),
            ...relationFilter({
              relations,
              kind: 'monster-drop',
              label: 'Monster',
            }),
          ]
        : categoryFacets({ rows: displayedRows, kind, coverage, relations }),
    [crossCategory, coverage, displayedRows, kind, relations],
  );
  return (
    <BrowsePageShell fillViewport={false}>
      <FacetedBrowser
        title={
          <Stack gap="sm">
            <DetailBreadcrumbs
              items={[
                { label: 'Home', linkProps: { to: '/' } },
                {
                  label: 'Items',
                  linkProps: {
                    to: '/maplestory/{-$buildId}/items',
                    params: { buildId: canonicalBuildParam(buildId) },
                  },
                },
                ...(all ? [{ label: 'All items' }] : []),
                ...(group === undefined || groupLabel === undefined
                  ? []
                  : [
                      kind === undefined
                        ? { label: groupLabel }
                        : {
                            label: groupLabel,
                            linkProps: {
                              to: ITEM_GROUP_ROUTES[group],
                              params: {
                                buildId: canonicalBuildParam(buildId),
                                kind: undefined,
                              },
                            },
                          },
                    ]),
                ...(kind === undefined ? [] : [{ label: kind.label }]),
              ]}
            />
            <Title order={1}>{heading}</Title>
            {kind?.description === undefined ? null : (
              <Text>{kind.description}</Text>
            )}
          </Stack>
        }
        navigation={{
          label: 'Item categories',
          currentLabel: label,
          currentId,
          field: 'kindPath',
          apply: navigateNode,
          opened: overlay.overlay?.type === 'navigation',
          onOpenedChange: (opened, reason) => {
            if (opened) overlay.open({ type: 'navigation' });
            else if (reason === 'dismiss') overlay.dismiss('navigation');
          },
          render: (context) => (
            <DrillDownNav
              root={itemNavigationTree({
                buildId,
                nonEmptyKinds,
                currentId,
                counts: context.counts,
              })}
              currentId={
                context.mode === 'drawer' ? context.selectedId : currentId
              }
              label="Item categories"
              {...(context.mode === 'drawer'
                ? { onSelect: context.onSelect }
                : {
                    onNavigate: context.onNavigate,
                    renderLink: (node, props) => (
                      <Link
                        to={node.href}
                        search={navSearch}
                        activeOptions={{ exact: true }}
                        className={props.className}
                        aria-current={props['aria-current']}
                        onClick={props.onClick}
                      >
                        {props.children}
                      </Link>
                    ),
                  })}
            />
          ),
        }}
        records={displayedRows}
        idAccessor="sourceId"
        queryFields={
          crossCategory
            ? allQueryFields
            : [
                ...CATEGORY_QUERY_FIELDS,
                ...(kind?.card?.queryFields?.({ coverage, relations }) ?? []),
              ]
        }
        searchFields={crossCategory ? ALL_SEARCH_FIELDS : categorySearchFields}
        facets={facets}
        sortOptions={sortOptions}
        recordNoun={`${BUILDS[buildId].label} items`}
        summaryMode="total"
        summaryNoun={SUMMARY_NOUN}
        pageSizeOptions={ITEM_PAGE_SIZE_OPTIONS}
        presentation="cards"
        cardColumns={itemCardColumns({ kind })}
        renderCard={(record: CategorizedItemRow) =>
          renderItemCard({
            record,
            buildId,
            context: {
              coverage,
              relations,
              ...(descriptions === undefined ? {} : { descriptions }),
              ...(scrollTargetIcons ? { scrollTargetIcons } : {}),
            },
            crossCategory,
            ...(crossCategory
              ? {
                  secondaryLine: itemPrimaryFact({
                    record,
                    context: {
                      coverage,
                      relations,
                      ...(scrollTargetIcons ? { scrollTargetIcons } : {}),
                    },
                  }),
                }
              : {}),
          })
        }
        state={browseState}
        onStateChange={onStateChange}
        drawerOpened={overlay.overlay?.type === 'filters'}
        onDrawerOpenedChange={onFilterDrawerOpenedChange}
        renderPageLink={({ page, state, props }) => {
          const { target, disabled, ...linkProps } = props;
          const routerLinkProps: Omit<typeof linkProps, 'href'> = linkProps;
          return (
            <Link
              to="."
              search={itemBrowseSearch.browseStateToUrl({
                state: { ...state, page },
              })}
              {...routerLinkProps}
              {...(target === undefined ? {} : { target })}
              {...(disabled === undefined ? {} : { disabled })}
            />
          );
        }}
      />
    </BrowsePageShell>
  );
}
