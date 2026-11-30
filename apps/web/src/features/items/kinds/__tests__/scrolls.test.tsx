import { MantineProvider } from '@mantine/core';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import type { CategorizedItemRow } from '../../browse/project';
import { scrolls } from '../scrolls';

const row: CategorizedItemRow = {
  key: 'practice-scroll',
  sourceId: 'practice-scroll',
  publicId: 'abcd1234',
  slug: 'practice-scroll',
  itemClass: 'consume',
  name: 'Practice Scroll',
  icon: 'a'.repeat(64),
  targetLabel: 'hat',
  kind: 'scrolls',
  kindPath: ['all', 'use', 'scrolls'],
};

describe('scroll media', () => {
  it('overlays the scroll on a published equipment picture', () => {
    const html = renderToStaticMarkup(
      <MantineProvider>
        {scrolls.card.media(row, {
          coverage: undefined,
          relations: {},
          scrollTargetIcons: { hat: 'b'.repeat(64) },
        })}
      </MantineProvider>,
    );
    expect(html).toContain('b'.repeat(64));
    expect(html).toContain('a'.repeat(64));
    expect(html.match(/<img\b/gu)).toHaveLength(2);
  });

  it('uses the scroll picture when the equipment picture is missing', () => {
    const html = renderToStaticMarkup(
      <MantineProvider>
        {scrolls.card.media(row, {
          coverage: undefined,
          relations: {},
          scrollTargetIcons: {},
        })}
      </MantineProvider>,
    );
    expect(html).toContain('a'.repeat(64));
    expect(html.match(/<img\b/gu)).toHaveLength(1);
  });
});

describe('scroll facts', () => {
  it('links each member tier to its item detail page', () => {
    const family: CategorizedItemRow = {
      ...row,
      scrollMembers: [
        {
          ...row,
          sourceId: 'lesser-hat',
          publicId: '1111aaaa',
          slug: 'lesser-practice-scroll',
          tier: 'lesser',
          success: 60,
          stats: { speed: 2 },
        },
        {
          ...row,
          sourceId: 'greater-hat',
          publicId: '2222bbbb',
          slug: 'greater-practice-scroll',
          tier: 'greater',
          success: 80,
          cursed: 50,
          stats: { speed: 5 },
        },
      ],
    };
    const facts = scrolls.card.facts(family, {
      buildId: 'cw-launch',
      coverage: undefined,
      relations: {},
    });
    expect(facts.map((fact) => fact.destination)).toEqual([
      { href: '/maplestory/items/lesser-practice-scroll-1111aaaa' },
      { href: '/maplestory/items/greater-practice-scroll-2222bbbb' },
    ]);
  });
});
