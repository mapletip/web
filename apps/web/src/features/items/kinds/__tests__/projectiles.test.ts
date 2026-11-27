import { describe, expect, it } from 'vitest';

import type { ItemRow } from '../../browse/project';
import { arrows, bullets, throwingStars } from '../projectiles';

const row: ItemRow = {
  key: 'projectile',
  sourceId: 'projectile',
  publicId: 'projectile',
  slug: 'practice-projectile',
  itemClass: 'consume',
  name: 'Practice Projectile',
};

const categories = [throwingStars, arrows, bullets];

describe('projectile categories', () => {
  it.each([
    [throwingStars, 'throwing-star', 'Thieves'],
    [arrows, 'arrow', 'Bowmen'],
    [bullets, 'bullet', 'Pirates'],
  ] as const)(
    'assigns only its published type and describes its class',
    (category, type, className) => {
      expect(category.matches({ ...row, types: [type] })).toBe(true);
      expect(category.description).toContain(className);
      expect(category.card).toBe(throwingStars.card);
      for (const other of categories.filter((entry) => entry !== category)) {
        expect(other.matches({ ...row, types: [type] })).toBe(false);
      }
    },
  );

  it('shows attack as the headline and stack size as a quiet line and supports attack sorting', () => {
    expect(
      throwingStars.card.value({ ...row, attack: 27, maxStack: 800 }),
    ).toEqual([{ id: 'attack', text: '+27 attack', tone: 'accent' }]);
    expect(throwingStars.card.lead({ ...row, attack: 27, maxStack: 800 })).toBe(
      '800 per stack',
    );
    expect(throwingStars.card.value({ ...row, attack: 27 })).toEqual([
      { id: 'attack', text: '+27 attack', tone: 'accent' },
    ]);
    expect(throwingStars.card.lead({ ...row, attack: 27 })).toBeUndefined();
    expect(
      throwingStars.card.value({ ...row, maxStack: 2000 }),
    ).toBeUndefined();
    expect(throwingStars.card.lead({ ...row, maxStack: 2000 })).toBe(
      '2,000 per stack',
    );
    expect(throwingStars.card.value(row)).toBeUndefined();
    expect(throwingStars.card.lead(row)).toBeUndefined();
    expect(throwingStars.card.sortOptions).toEqual([
      { label: 'Attack (high to low)', field: 'attack', direction: 'desc' },
      { label: 'Attack (low to high)', field: 'attack', direction: 'asc' },
    ]);
    expect(throwingStars.card).not.toHaveProperty('facets');
  });
});
