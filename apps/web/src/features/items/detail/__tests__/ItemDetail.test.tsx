import { MantineProvider } from '@mantine/core';
import {
  RouterContextProvider,
  createMemoryHistory,
  createRouter,
} from '@tanstack/react-router';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { routeTree } from '@/routeTree.gen';

import type { CategorizedItemRow } from '../../browse/project';
import { ItemDetail } from '../../detail/ItemDetail';
import type { LoadedItemRelations } from '../../detail/load';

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

function renderDetail(
  record: CategorizedItemRow,
  relations: Partial<LoadedItemRelations> = {},
) {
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
            ...relations,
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

  it('shows scroll family tiers with the open tier marked and other tiers linked', () => {
    const lesser = row({
      sourceId: 'scroll-lesser',
      key: 'item:scroll-lesser',
      publicId: 'aaaa1111',
      slug: 'lesser-practice-sword-scroll',
      name: 'Lesser Practice Sword Scroll',
      kind: 'scrolls',
      kindPath: ['all', 'use', 'scrolls'],
      tier: 'lesser',
      success: 80,
      stats: { weaponAttack: 2 },
    });
    const greater = row({
      sourceId: 'scroll-greater',
      key: 'item:scroll-greater',
      publicId: 'bbbb2222',
      slug: 'greater-practice-sword-scroll',
      name: 'Greater Practice Sword Scroll',
      kind: 'scrolls',
      kindPath: ['all', 'use', 'scrolls'],
      tier: 'greater',
      success: 80,
      cursed: 50,
      stats: { weaponAttack: 5 },
    });

    renderDetail({ ...greater, scrollMembers: [lesser, greater] });

    const tiers = screen.getByRole('region', { name: 'Scroll tiers' });
    expect(tiers.querySelector('[aria-current="true"]')?.textContent).toContain(
      'Greater',
    );
    const lesserLink = screen.getByRole('link', { name: /Lesser/u });
    expect(lesserLink).toHaveAttribute(
      'href',
      '/maplestory/items/lesser-practice-sword-scroll-aaaa1111',
    );
    expect(screen.queryByRole('link', { name: /Greater/u })).toBeNull();
  });

  it('omits scroll tiers for a scroll outside a family', () => {
    renderDetail(
      row({
        sourceId: 'scroll-solo',
        key: 'item:scroll-solo',
        publicId: 'cccc3333',
        slug: 'solo-practice-scroll',
        name: 'Solo Practice Scroll',
        kind: 'scrolls',
        kindPath: ['all', 'use', 'scrolls'],
        success: 60,
        stats: { accuracy: 1 },
      }),
    );

    expect(screen.queryByRole('region', { name: 'Scroll tiers' })).toBeNull();
  });

  it('renders description text codes as emphasized words and spaces', () => {
    const { container } = renderDetail(row(), {
      description: '#cDouble-click# the practice box.\\nSee what is inside.',
    });
    expect(container.textContent).toContain(
      'Double-click the practice box. See what is inside.',
    );
    expect(container.textContent).not.toContain('#');
    expect(container.textContent).not.toContain('\\n');
    expect(screen.getByText('Double-click')).toHaveStyle({ fontWeight: '600' });
  });

  it('names monster drop sources on one plain line with linked labels', () => {
    renderDetail(row(), {
      monsters: {
        status: 'ready',
        items: [
          {
            key: 'monster:field-hop',
            name: 'Field Hop',
            levelText: 'Lv. 12',
            sources: [
              {
                label: 'VOD',
                href: 'https://video.example/watch?v=fixture&t=95s',
              },
              { label: 'Screenshot' },
            ],
          },
        ],
      },
    });

    const monsterSection = screen.getByRole('region', {
      name: /Dropped by monsters/u,
    });
    const vodLink = within(monsterSection).getByRole('link', { name: 'VOD' });
    expect(vodLink.closest('p')).toHaveTextContent('Sources: VOD, Screenshot.');
    expect(vodLink).toHaveAttribute(
      'href',
      'https://video.example/watch?v=fixture&t=95s',
    );
    expect(vodLink).toHaveAttribute('target', '_blank');
    expect(vodLink).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
