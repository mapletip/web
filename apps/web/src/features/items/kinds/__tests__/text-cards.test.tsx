import { MantineProvider } from '@mantine/core';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { itemCardColumns } from '../../browse/item-card';
import type { CategorizedItemRow, ItemRow } from '../../browse/project';
import { otherEtc } from '../other-etc';
import { otherUse } from '../other-use';
import { petFood } from '../pet-food';
import { summoningSacks } from '../summoning-sacks';

const baseRow: ItemRow = {
  key: 'practice-item',
  sourceId: 'practice-item',
  publicId: '00000001',
  slug: 'practice-item',
  itemClass: 'consume',
  name: 'Practice Item',
};

const context = {
  coverage: undefined,
  relations: {},
  descriptions: {},
} as const;

function categorized(
  overrides: Partial<CategorizedItemRow>,
): CategorizedItemRow {
  return {
    ...baseRow,
    kind: 'other-use',
    kindPath: ['all', 'use', 'other-use'],
    ...overrides,
  };
}

describe('text category cards', () => {
  it('uses the compact media-aside card and limits descriptions to two lines', () => {
    for (const kind of [summoningSacks, petFood, otherUse, otherEtc]) {
      expect(kind.card?.layout).toBe('short');
      expect(kind.card?.secondaryLineClamp).toBe(2);
      expect(itemCardColumns({ kind })).toEqual({ base: 1, md: 2, lg: 2 });
      expect(kind.descriptions).toBe(true);
    }
  });

  it.each([
    ['A short published note.', 'A short published note.'],
    [
      'A long published note that continues beyond the space shown on its card.',
      'A long published note that continues beyond the space shown on its card.',
    ],
  ])('leads with the published description: %s', (description, expected) => {
    const view = render(
      <MantineProvider>
        <p>
          {otherUse.card?.lead?.(baseRow, {
            ...context,
            descriptions: { [baseRow.sourceId]: description },
          })}
        </p>
      </MantineProvider>,
    );
    expect(view.container.querySelector('p')?.textContent).toBe(expected);
    view.unmount();
  });

  it('formats published text codes in card descriptions', () => {
    const view = render(
      <MantineProvider>
        <p>
          {otherUse.card?.lead?.(baseRow, {
            ...context,
            descriptions: {
              [baseRow.sourceId]:
                '#cDouble-click# to open the practice box.\\nA small surprise waits inside.',
            },
          })}
        </p>
      </MantineProvider>,
    );
    expect(view.container.querySelector('p')?.textContent).toBe(
      'Double-click to open the practice box. A small surprise waits inside.',
    );
    expect(screen.getByText('Double-click')).toHaveStyle({ fontWeight: '600' });
    view.unmount();
  });

  it.each([
    [10, '10 mesos'],
    [1, '1 meso'],
    [0, '0 mesos'],
  ] as const)(
    'uses MesoAmount for known sell price (%i) when a description is missing',
    (sellPrice, expected) => {
      const view = render(
        <MantineProvider>
          {otherUse.card?.lead?.({ ...baseRow, sellPrice }, context)}
        </MantineProvider>,
      );
      expect(screen.getByText(expected)).toBeTruthy();
      expect(screen.queryByText(/Sells for/u)).toBeNull();
      expect(
        view.container.querySelector('svg[aria-hidden="true"]'),
      ).not.toBeNull();
      view.unmount();
    },
  );

  it('omits the lead when both description and sell price are unknown', () => {
    expect(otherUse.card?.lead?.(baseRow, context)).toBeUndefined();
  });

  it('shows the published fullness as the Pet Food headline', () => {
    expect(
      petFood.card.value(categorized({ kind: 'pet-food', fullness: 30 })),
    ).toEqual([
      { id: 'fullness', text: 'Restores 30 fullness', tone: 'accent' },
    ]);
    expect(
      petFood.card.value(categorized({ kind: 'pet-food' })),
    ).toBeUndefined();
  });

  it('offers a sidebar Type facet only for published types and leaves untyped rows unfiltered', () => {
    const returnScroll = categorized({ types: ['return-scroll'] });
    const transformation = categorized({ types: ['transformation'] });
    const untyped = categorized({});
    const useRows = [returnScroll, transformation, untyped];
    const useFacets = otherUse.card?.facets?.({
      rows: useRows,
      coverage: undefined,
      relations: {},
    });
    expect(useFacets?.[0]).toMatchObject({
      id: 'item-type',
      label: 'Type',
      kind: 'multi-select',
      options: [
        { value: 'return-scroll', label: 'Return scrolls' },
        { value: 'transformation', label: 'Transformations' },
      ],
    });

    const etcRows = [
      categorized({ kind: 'other-etc', types: ['crafting-catalyst'] }),
      categorized({ kind: 'other-etc' }),
    ];
    expect(
      otherEtc.card?.facets?.({
        rows: etcRows,
        coverage: undefined,
        relations: {},
      })?.[0]?.options,
    ).toEqual([{ value: 'crafting-catalyst', label: 'Crafting catalysts' }]);

    const field = otherUse.card
      ?.queryFields?.()
      .find((entry) => typeof entry !== 'string' && entry.id === 'itemTypes');
    expect(field).toBeDefined();
    if (
      field === undefined ||
      typeof field === 'string' ||
      typeof field.accessor !== 'function'
    )
      return;
    expect(field.accessor(returnScroll)).toEqual(['return-scroll']);
    expect(field.accessor(untyped)).toEqual([]);
    expect(
      otherUse.card?.facets?.({ rows: [], coverage: undefined, relations: {} }),
    ).toEqual([]);
  });
});
