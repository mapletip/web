import { MantineProvider } from '@mantine/core';
import {
  RouterContextProvider,
  createMemoryHistory,
  createRouter,
} from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { routeTree } from '@/routeTree.gen';

import type { CategorizedItemRow } from '../../browse/project';
import { ItemDetail } from '../../detail/ItemDetail';

function row(overrides: Partial<CategorizedItemRow> = {}): CategorizedItemRow {
  return {
    sourceId: 'fixture-item',
    key: 'item:fixture-item',
    publicId: '12345678',
    slug: 'practice-tonic',
    itemClass: 'consume',
    name: 'Practice Tonic',
    kind: 'potions-and-food',
    kindPath: ['all', 'use', 'potions-and-food'],
    ...overrides,
  };
}

function renderDetail(record: CategorizedItemRow) {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({
      initialEntries: ['/maplestory/items/practice-tonic-12345678'],
    }),
  });
  return render(
    <RouterContextProvider router={router}>
      <MantineProvider>
        <ItemDetail
          buildId="cw-launch"
          record={record}
          relations={{
            descriptionError: false,
            requiredQuests: { status: 'ready', items: [] },
            rewardQuests: { status: 'ready', items: [] },
            recipes: { status: 'ready', items: [] },
            monsters: { status: 'ready', items: [] },
          }}
        />
      </MantineProvider>
    </RouterContextProvider>,
  );
}

describe('ItemDetail', () => {
  it('shows the category and published facts in the identity panel, in order', () => {
    renderDetail(
      row({
        name: 'Sample Draught',
        hp: 150,
        hpPercent: 35,
        mp: 80,
        mpPercent: 20,
        buff: {
          durationSeconds: 600,
          effects: [
            { stat: 'weaponAttack', unit: 'flat', value: 5 },
            { stat: 'criticalRate', unit: 'percent', value: 10 },
          ],
        },
        attack: 27,
        level: 30,
        maxStack: 100,
        sellPrice: 1_200,
      }),
    );

    const panel = screen
      .getByRole('heading', { name: 'Sample Draught' })
      .closest('section');
    expect(panel).not.toBeNull();
    expect(panel?.textContent).toContain('Potions & Food');
    expect(screen.getByRole('link', { name: 'Potions & Food' })).toBeTruthy();
    expect(screen.queryByText('Details')).toBeNull();
    expect(
      Array.from(panel?.querySelectorAll('dl > div') ?? [], (fact) => [
        fact.querySelector('dt')?.textContent,
        fact.querySelector('dd')?.textContent,
      ]),
    ).toEqual([
      ['Recovery', '150 HP, 35% HP, 80 MP, 20% MP'],
      ['Buff', '+5 weapon attack, +10% critical rate · Lasts 10 minutes'],
      ['Attack', '+27'],
      ['Required level', '30'],
      ['Stack size', '100'],
      ['Sell price', '1,200 mesos'],
    ]);
  });

  it('omits unpublished facts and the sheet when there are none', () => {
    renderDetail(row({ name: 'Quiet Potion' }));

    expect(screen.getByRole('heading', { name: 'Quiet Potion' })).toBeTruthy();
    expect(screen.queryByText('Details')).toBeNull();
    expect(document.querySelector('dl')).toBeNull();
  });

  it('shows singular sell price and a short buff duration', () => {
    renderDetail(
      row({
        buff: {
          durationSeconds: 45,
          effects: [{ stat: 'speed', unit: 'flat', value: 10 }],
        },
        sellPrice: 1,
      }),
    );

    expect(screen.getByText('+10 speed · Lasts 45 seconds')).toBeTruthy();
    expect(screen.getByText('1 meso')).toBeTruthy();
  });
});
