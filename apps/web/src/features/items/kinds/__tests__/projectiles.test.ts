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
      for (const other of categories.filter((entry) => entry !== category)) {
        expect(other.matches({ ...row, types: [type] })).toBe(false);
      }
    },
  );
});
