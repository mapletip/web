import { MantineProvider } from '@mantine/core';
import type { ItemBrowseCoverage } from '@mapletip/data/items';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import type { CategorizedItemRow } from '../../browse/project';
import type { ProjectedRelation } from '../../browse/relation-projection';
import { questItems } from '../quest-items';

const relation: ProjectedRelation = {
  targets: [
    { publicId: 'quest-a', name: 'Amber Errand' },
    { publicId: 'quest-b', name: 'Zinc Errand' },
  ],
  byItem: { one: [0], many: [0, 1] },
};

const complete = {
  relationships: { 'needed-for-quest': 'complete' },
} as ItemBrowseCoverage;
const partial = {
  relationships: { 'needed-for-quest': 'partial' },
} as ItemBrowseCoverage;

function row(options: { key: string; count?: number }): CategorizedItemRow {
  return {
    key: options.key,
    sourceId: options.key.replace('item:', ''),
    publicId: options.key,
    slug: 'practice-token',
    name: 'Practice Token',
    itemClass: 'etc',
    kind: 'quest-items',
    kindPath: ['all', 'etc', 'quest-items'],
    ...(options.count === undefined
      ? {}
      : { neededForQuestCount: options.count }),
  };
}

describe('Quest Items card', () => {
  it('names one quest and uses row counts for several or when the roster failed', () => {
    const context = {
      coverage: complete,
      relations: { 'needed-for-quest': relation },
    };
    for (const count of [1, 3]) {
      const lead = questItems.card.lead(
        row({ key: 'item:one', count }),
        context,
      );
      const html = renderToStaticMarkup(
        createElement(MantineProvider, null, lead),
      );
      expect(html).toContain('For the quest ');
      expect(html).toContain('Amber Errand</span>');
    }
    expect(
      questItems.card.lead(row({ key: 'item:many', count: 3 }), context),
    ).toBe('For 3 quests');
    expect(
      questItems.card.lead(row({ key: 'item:one', count: 1 }), {
        coverage: complete,
        relations: {},
      }),
    ).toBe('For 1 quest');
  });

  it('shows a zero lead and filter only with complete coverage', () => {
    const empty = row({ key: 'item:empty', count: 0 });
    expect(
      questItems.card.lead(empty, { coverage: complete, relations: {} }),
    ).toBe('No known quest');
    expect(
      questItems.card.lead(empty, { coverage: partial, relations: {} }),
    ).toBeUndefined();
    expect(
      questItems.card
        .facets({ rows: [empty], coverage: complete, relations: {} })[0]
        ?.options?.map((option) => option.label),
    ).toEqual(['Required by a quest', 'No known quest']);
    expect(
      questItems.card
        .facets({ rows: [empty], coverage: partial, relations: {} })[0]
        ?.options?.map((option) => option.label),
    ).toEqual(['Required by a quest']);
  });

  it('offers the Quest picker only with published names', () => {
    const rows = [row({ key: 'item:one', count: 1 })];
    expect(
      questItems.card
        .facets({ rows, coverage: complete, relations: {} })
        .map((facet) => facet.id),
    ).toEqual(['quest-status']);
    expect(
      questItems.card
        .facets({
          rows,
          coverage: complete,
          relations: { 'needed-for-quest': relation },
        })
        .map((facet) => facet.id),
    ).toEqual(['quest-status', 'quest']);
    const fields = questItems.card.queryFields({
      coverage: complete,
      relations: { 'needed-for-quest': relation },
    });
    expect(fields.find((field) => field.id === 'quest')).toBeDefined();
  });
});
