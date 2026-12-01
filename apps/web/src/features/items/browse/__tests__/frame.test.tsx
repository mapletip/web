import { MantineProvider } from '@mantine/core';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { itemPrimaryFact } from '../frame';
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
    ).toBe('Restores 300 HP');

    expect(
      itemPrimaryFact({
        record: makeRow({
          kind: 'potions-and-food',
          hpPercent: 50,
        }),
      }),
    ).toBe('Restores 50% HP');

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
          kind: 'stars-and-arrows',
          attack: 27,
          maxStack: 800,
        }),
      }),
    ).toBe('+27 attack');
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
    ).toBe('+50 HP, +40 MP');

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
    ).toBe('Required by a quest');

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
        record: makeRow({ level: 30, sellPrice: 35 }),
      }),
    ).toBe('Requires level 30');

    expect(
      itemPrimaryFact({
        record: makeRow({ maxStack: 100, sellPrice: 35 }),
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
