import { MantineProvider } from '@mantine/core';
import type { ItemBrowseCoverage } from '@mapletip/data/items';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { cashShop } from '../../kinds/cash-shop';
import { chairs } from '../../kinds/chairs';
import { categoryFacets, itemPrimaryFact } from '../ItemBrowse';
import type { CategorizedItemRow } from '../project';

function makeRow(
  overrides: Partial<CategorizedItemRow> = {},
): CategorizedItemRow {
  return {
    key: 'item:test:1',
    sourceId: 'test-item-1',
    publicId: '12345678',
    slug: 'test-item',
    itemClass: 'consume',
    name: 'Test Item',
    kind: 'other-use',
    kindPath: ['all', 'use', 'other-use'],
    ...overrides,
  };
}

describe('itemPrimaryFact', () => {
  it('prefers recovery, buff, and attack effects over secondary facts', () => {
    expect(
      itemPrimaryFact({
        record: makeRow({
          kind: 'potions-and-food',
          hp: 300,
          neededForQuestCount: 2,
          sellPrice: 50,
        }),
      }),
    ).toBe('+300 HP');

    expect(
      itemPrimaryFact({
        record: makeRow({
          kind: 'potions-and-food',
          hpPercent: 50,
        }),
      }),
    ).toBe('+50% HP');

    expect(
      itemPrimaryFact({
        record: makeRow({
          kind: 'potions-and-food',
          buff: {
            durationSeconds: 600,
            effects: [{ stat: 'speed', unit: 'flat', value: 5 }],
          },
        }),
      }),
    ).toBe('+5 speed · Lasts 10 minutes');

    expect(
      itemPrimaryFact({
        record: makeRow({
          kind: 'throwing-star',
          attack: 27,
          maxStack: 800,
        }),
      }),
    ).toBe('+27 attack · 800 per stack');

    expect(
      itemPrimaryFact({
        record: makeRow({
          kind: 'monster-cards',
          buff: {
            durationSeconds: 1800,
            effects: [{ stat: 'weaponAttack', unit: 'flat', value: 5 }],
          },
        }),
      }),
    ).toBe('+5 weapon attack · Lasts 30 minutes');
  });

  it('formats scroll success, chair seating recovery, and pet food fullness', () => {
    expect(
      itemPrimaryFact({
        record: makeRow({ kind: 'scrolls', success: 60 }),
      }),
    ).toBe('60% success');

    expect(
      itemPrimaryFact({
        record: makeRow({ kind: 'chairs', seatHp: 50 }),
      }),
    ).toBe('+50 HP');

    expect(
      itemPrimaryFact({
        record: makeRow({ kind: 'chairs', seatMp: 40 }),
      }),
    ).toBe('+40 MP');

    expect(
      itemPrimaryFact({
        record: makeRow({ kind: 'chairs', seatHp: 50, seatMp: 40 }),
      }),
    ).toBe('+50 HP · +40 MP');

    expect(chairs.card.value(makeRow({ kind: 'chairs' }))).toBeUndefined();

    expect(
      itemPrimaryFact({
        record: makeRow({ kind: 'pet-food', fullness: 30 }),
      }),
    ).toBe('Restores 30 fullness');
  });

  it('formats quest, recipe, and monster counts in plain US English', () => {
    expect(
      itemPrimaryFact({
        record: makeRow({
          kind: 'monster-drops',
          neededForQuestCount: 1,
          sellPrice: 10,
        }),
      }),
    ).toMatchObject({ props: { amount: 10 } });

    expect(
      itemPrimaryFact({
        record: makeRow({
          kind: 'monster-drops',
          neededForQuestCount: 3,
        }),
      }),
    ).toBe('Required by 3 quests');

    expect(
      itemPrimaryFact({
        record: makeRow({
          kind: 'monster-drops',
          usedInRecipeCount: 1,
        }),
      }),
    ).toBe('Used in a recipe');

    expect(
      itemPrimaryFact({
        record: makeRow({
          kind: 'monster-drops',
          usedInRecipeCount: 4,
        }),
      }),
    ).toBe('Used in 4 recipes');

    expect(
      itemPrimaryFact({
        record: makeRow({
          kind: 'ores-and-gems',
          monsterDropCount: 1,
        }),
      }),
    ).toBe('Dropped by a monster');

    expect(
      itemPrimaryFact({
        record: makeRow({
          kind: 'ores-and-gems',
          monsterDropCount: 2,
        }),
      }),
    ).toBe('Dropped by 2 monsters');
  });

  it('falls back to remaining published facts using MesoAmount for sell price and returns undefined when none exist', () => {
    expect(
      itemPrimaryFact({
        record: makeRow({ kind: 'potions-and-food', level: 30, sellPrice: 35 }),
      }),
    ).toBe('Requires level 30');

    expect(
      itemPrimaryFact({
        record: makeRow({
          kind: 'potions-and-food',
          maxStack: 100,
          sellPrice: 35,
        }),
      }),
    ).toBe('Stacks to 100');

    const singular = render(
      <MantineProvider>
        {itemPrimaryFact({ record: makeRow({ sellPrice: 1 }) })}
      </MantineProvider>,
    );
    expect(screen.getByText('1 meso')).toBeTruthy();
    expect(screen.queryByText(/Sells for/u)).toBeNull();
    expect(
      singular.container.querySelector('svg[aria-hidden="true"]'),
    ).not.toBeNull();
    singular.unmount();

    const plural = render(
      <MantineProvider>
        {itemPrimaryFact({ record: makeRow({ sellPrice: 35 }) })}
      </MantineProvider>,
    );
    expect(screen.getByText('35 mesos')).toBeTruthy();
    expect(screen.queryByText(/Sells for/u)).toBeNull();
    expect(
      plural.container.querySelector('svg[aria-hidden="true"]'),
    ).not.toBeNull();
    plural.unmount();

    expect(
      itemPrimaryFact({
        record: makeRow({ kind: 'ornaments' }),
      }),
    ).toBeUndefined();
  });
});

describe('visual category cards', () => {
  it.each([
    [{ seatHp: 50 }, [{ id: 'hp', text: '+50 HP', tone: 'warm' }], ['hp']],
    [{ seatMp: 40 }, [{ id: 'mp', text: '+40 MP', tone: 'cool' }], ['mp']],
    [
      { seatHp: 50, seatMp: 40 },
      [
        { id: 'hp', text: '+50 HP', tone: 'warm' },
        { id: 'mp', text: '+40 MP', tone: 'cool' },
      ],
      ['hp', 'mp'],
    ],
    [{}, undefined, []],
  ] as const)('describes chair recovery', (facts, value, types) => {
    const row = makeRow({ kind: 'chairs', ...facts });
    expect(chairs.card.value(row)).toEqual(value);
    const field = chairs.card
      .queryFields()
      .find(
        (entry) => typeof entry !== 'string' && entry.id === 'recoveryTypes',
      );
    expect(
      typeof field === 'string' ? undefined : field?.accessor?.(row),
    ).toEqual(types);
  });

  it('offers a recovery facet and a descending recovery sort', () => {
    expect(chairs.card.facets()[0]?.options).toEqual([
      { value: 'hp', label: 'Recovers HP' },
      { value: 'mp', label: 'Recovers MP' },
    ]);
    expect(chairs.card.sortOptions).toEqual([
      { label: 'Recovery', field: 'recovery', direction: 'desc' },
    ]);
  });

  it('uses the published NX price and only offers a listing facet with complete coverage', () => {
    expect(cashShop.card.value(makeRow({ nxPrice: 2400 }))).toEqual([
      { id: 'nx-price', text: '2,400 NX', tone: 'accent' },
    ]);
    expect(cashShop.card.value(makeRow())).toBeUndefined();
    const coverage = {
      relationships: { 'cash-shop-listing': 'complete' },
    } as ItemBrowseCoverage;
    expect(
      cashShop.card.facets({ rows: [], coverage, relations: {} })[0]?.options,
    ).toEqual([
      { value: 'listed', label: 'Listed' },
      { value: 'not-listed', label: 'Not listed' },
    ]);
    expect(
      cashShop.card.facets({
        rows: [],
        relations: {},
        coverage: {
          ...coverage,
          relationships: {
            ...coverage.relationships,
            'cash-shop-listing': 'partial',
          },
        },
      }),
    ).toEqual([]);
  });

  it('offers Quest reward only when a category has a grant', () => {
    const row = makeRow({ kind: 'chairs' });
    expect(
      categoryFacets({
        rows: [row, makeRow({ kind: 'boxes', questRewardCount: 1 })],
        kind: chairs,
        coverage: undefined,
      }).map((facet) => facet.id),
    ).toEqual(['recovery-type']);
    expect(
      categoryFacets({
        rows: [{ ...row, questRewardCount: 1 }],
        kind: chairs,
        coverage: undefined,
      }).map((facet) => facet.id),
    ).toEqual(['recovery-type', 'quest-reward']);
  });
});
