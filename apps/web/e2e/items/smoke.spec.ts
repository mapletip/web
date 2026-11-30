import { fixtureRelease } from '../../src/mocks/release';
import { expect, test } from '../fixtures';

import { ItemsPage } from './page/items-page';

const SCROLLS = '/maplestory/items/use/scrolls';
const OTHER_USE = '/maplestory/items/use/other-use';

test('identical items share a card and each version has a linked detail page', async ({
  page,
}) => {
  const items = new ItemsPage(page);
  await items.goto(
    '/maplestory/items/use/potions-and-food?q=Silverleaf%20Draught',
  );
  await expect(items.summary).toHaveText('1 Item');
  const card = page
    .locator('[data-record-card]')
    .filter({ has: items.item('Silverleaf Draught') });
  await expect(card).toContainText('2 versions');
  await items.itemAction('Silverleaf Draught').click();
  const versions = page.getByRole('region', { name: 'Versions' });
  await expect(versions).toContainText('Quest reward');
  await expect(versions.locator('li[aria-current="true"]')).toContainText(
    'Version 1',
  );
  const firstUrl = page.url();
  await versions
    .getByRole('link', { name: /Version 2.*No known quest reward/u })
    .click();
  await expect(page).not.toHaveURL(firstUrl);
  await expect(versions).toContainText('No known quest reward');
  await expect(versions.locator('li[aria-current="true"]')).toContainText(
    'Version 2',
  );
  const secondUrl = page.url();
  await page.goto(secondUrl);
  await expect(page.getByRole('region', { name: 'Versions' })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(firstUrl);
  await page.goBack();
  await expect(page).toHaveURL(/potions-and-food\?q=Silverleaf/u);
});

test('a scroll tier opens that scroll detail page and Back returns to Scrolls', async ({
  page,
}) => {
  const items = new ItemsPage(page);
  await items.goto(SCROLLS);
  const card = page
    .locator('[data-record-card-layout="identity"]')
    .filter({ has: page.getByRole('heading', { name: 'One Handed Sword' }) });
  await card
    .getByRole('link', { name: /Greater.*80% success.*can destroy item/u })
    .click();
  await expect(page).toHaveURL(
    /\/maplestory\/items\/greater-practice-sword-scroll-[a-z0-9]{8}$/u,
  );
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Greater Practice Sword Scroll',
    }),
  ).toBeVisible();
  const tiers = page.getByRole('region', { name: 'Scroll tiers' });
  await expect(tiers.locator('[aria-current="true"]')).toContainText('Greater');
  await tiers.getByRole('link', { name: /Lesser.*80% success/u }).click();
  await expect(page).toHaveURL(
    /\/maplestory\/items\/lesser-practice-sword-scroll-[a-z0-9]{8}$/u,
  );
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Lesser Practice Sword Scroll',
    }),
  ).toBeVisible();
  await expect(
    page
      .getByRole('region', { name: 'Scroll tiers' })
      .locator('[aria-current="true"]'),
  ).toContainText('Lesser');
  await page.goBack();
  await page.goBack();
  await expect(page).toHaveURL(SCROLLS);
});

test('Scroll equipment and stat filters count family cards', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'The desktop sidebar covers the scroll filter journey.');
  const items = new ItemsPage(page);
  await items.goto(SCROLLS);
  await expect(items.summary).toHaveText('5 Items');

  const equipment = page.getByRole('group', { name: 'Equipment' });
  const sword = equipment.getByRole('checkbox', {
    name: 'One Handed Sword (1)',
  });
  await sword.click();
  await expect(items.summary).toHaveText('1 Item');
  await sword.click();

  const stat = page.getByRole('group', { name: 'Stat' });
  await stat.getByRole('checkbox', { name: 'Magic defense (1)' }).click();
  await expect(items.summary).toHaveText('1 Item');
});

test('Scroll equipment filter narrows cards on mobile', async ({
  page,
  isMobile,
}) => {
  test.skip(
    !isMobile,
    'The mobile filter drawer is the subject of this journey.',
  );
  const items = new ItemsPage(page);
  await items.goto(SCROLLS);
  await page.getByRole('button', { name: /Equipment/u }).click();
  const drawer = page.getByRole('dialog');
  await drawer.getByRole('checkbox', { name: 'One Handed Sword (1)' }).click();
  await drawer.getByRole('button', { name: /^Show /u }).click();
  await expect(items.summary).toHaveText('1 Item');
  await expect(items.item('One Handed Sword')).toBeVisible();
});

test('a scroll family matches the full name of any tier', async ({ page }) => {
  const items = new ItemsPage(page);
  await items.goto(`${SCROLLS}?q=Lesser%20Practice%20Sword%20Scroll`);
  await expect(items.summary).toHaveText('1 Item');
  await expect(items.item('One Handed Sword')).toBeVisible();
});

test('Other Use Type filter keeps untyped items when cleared', async ({
  page,
  isMobile,
}) => {
  const items = new ItemsPage(page);
  await items.goto(OTHER_USE);
  const initialSummary = (await items.summary.textContent()) ?? '';
  const allCount = Number(initialSummary.match(/^(\d+)/u)?.[1]);
  expect(allCount).toBeGreaterThan(1);

  if (isMobile) {
    await page.getByRole('button', { name: /Type/u }).click();
    const drawer = page.getByRole('dialog');
    await drawer.getByRole('checkbox', { name: /^Return scrolls \(/u }).click();
    await drawer.getByRole('button', { name: /^Show /u }).click();
  } else {
    const type = page.getByRole('group', { name: 'Type' });
    await type.getByRole('checkbox', { name: /^Return scrolls \(/u }).click();
  }
  await expect(items.summary).toHaveText('1 Item');
  await expect(items.item('Plain Use Item')).toBeHidden();

  await page
    .getByRole('button', { name: 'Remove Type: Return scrolls' })
    .click();
  await expect(items.summary).toHaveText(`${allCount} Items`);
  await expect(items.item('Plain Use Item')).toBeVisible();
});
const POTIONS = '/maplestory/items/use/potions-and-food';
const PROJECTILES = '/maplestory/items/use/stars-and-arrows';
const QUEST_ITEMS = '/maplestory/items/etc/quest-items';
const MONSTER_DROPS = '/maplestory/items/etc/monster-drops';

test('Monster Drops landing lookup opens Not required sorted by sell price', async ({
  page,
  isMobile,
}) => {
  const items = new ItemsPage(page);
  await items.goto('/maplestory/items');
  const lookup = page.getByRole('link', {
    name: /^Drops no quest or recipe uses\s+\d+$/u,
  });
  const count = Number((await lookup.textContent())?.match(/(\d+)$/u)?.[1]);
  await lookup.click();
  await expect(page).toHaveURL(/\/items\/etc\/monster-drops.*dropUses/u);
  await expect(
    page.getByText(`${count} Items`, { exact: true }).first(),
  ).toBeVisible();
  if (isMobile) {
    await page.getByRole('button', { name: /Filters/u }).click();
  }
  await expect(
    page
      .getByRole('group', { name: 'Uses' })
      .getByRole('checkbox', { name: /^Not required \(/u }),
  ).toBeChecked();
  await expect(page).toHaveURL(/sort=sellPrice-desc/u);
  if (!isMobile) {
    await expect(page.getByRole('combobox', { name: 'Sort' })).toHaveValue(
      'Highest sell price',
    );
  }
});

test('Monster Drops mobile filters narrow by Monster', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'The mobile drawer is the subject of this journey.');
  const items = new ItemsPage(page);
  await items.goto(MONSTER_DROPS);
  await page.getByRole('button', { name: /Filters/u }).click();
  const monster = page.getByRole('combobox', { name: 'Monster' });
  await monster.click();
  const option = page.getByRole('option').first();
  const name = await option.textContent();
  await option.click();
  await page
    .getByRole('button', { name: /Show \d+ Classic World items/u })
    .click();
  await expect(
    page.getByRole('button', { name: `Remove Monster: ${name}` }),
  ).toBeVisible();
  await expect(items.summary).toBeVisible();
});

test('Quest Items filters by a named quest, then removes it', async ({
  page,
  isMobile,
}) => {
  const items = new ItemsPage(page);
  await items.goto(QUEST_ITEMS);
  await expect(
    page.getByText('For the quest Thread Trial', { exact: true }).first(),
  ).toBeVisible();
  await expect(
    page.getByText('For 2 quests', { exact: true }).first(),
  ).toBeVisible();
  if (isMobile) await page.getByRole('button', { name: /Filters/u }).click();
  const quest = page.getByRole('combobox', { name: 'Quest' });
  await quest.fill('Thread Trial');
  await page.getByRole('option', { name: 'Thread Trial' }).click();
  if (isMobile)
    await page
      .getByRole('button', { name: /Show 2 Classic World items/u })
      .click();
  await expect(items.item('Many Quest Token')).toBeVisible();
  await expect(items.item('Quiet Gallery Note')).toBeHidden();
  await page
    .getByRole('button', { name: 'Remove Quest: Thread Trial' })
    .click();
  await expect(items.item('Quiet Gallery Note')).toBeVisible();
});

test('Quest Items shows named requirements and filters by quest status', async ({
  page,
  isMobile,
}) => {
  const items = new ItemsPage(page);
  await items.goto(QUEST_ITEMS);
  await expect(
    page.getByText('For the quest Thread Trial', { exact: true }).first(),
  ).toBeVisible();
  await expect(
    page.getByText('For 2 quests', { exact: true }).first(),
  ).toBeVisible();
  if (isMobile)
    await page.getByRole('button', { name: /Quest status/u }).click();
  const status = isMobile
    ? page.getByRole('dialog')
    : page.getByRole('group', { name: 'Quest status' });
  await status
    .getByRole('checkbox', { name: /^Required by a quest \(/u })
    .click();
  if (isMobile) await status.getByRole('button', { name: /^Show /u }).click();
  await expect(items.item('Many Quest Token')).toBeVisible();
  await expect(items.item('Quiet Gallery Note')).toBeHidden();
  await page
    .getByRole('button', { name: 'Remove Quest status: Required by a quest' })
    .click();
  await expect(items.item('Quiet Gallery Note')).toBeVisible();
});

test('Stars & Arrows Type facet, attack sort, and GMS v83 Monster Cards work as published', async ({
  page,
  isMobile,
}) => {
  test.skip(
    isMobile,
    'Desktop sidebar covers the projectile sort and second-build journey.',
  );
  const items = new ItemsPage(page);
  await items.goto(PROJECTILES);
  await expect(items.item('Practice Stars')).toBeVisible();
  await expect(page.getByText('+27 attack', { exact: true })).toBeVisible();
  await expect(page.getByText('800 per stack', { exact: true })).toBeVisible();
  await expect(
    page.getByText('2,000 per stack', { exact: true }),
  ).toBeVisible();
  const type = page.getByRole('group', { name: 'Type' });
  await expect(
    type.getByRole('checkbox', { name: /^Throwing stars \(/u }),
  ).toBeVisible();
  await expect(
    type.getByRole('checkbox', { name: /^Arrows \(/u }),
  ).toBeVisible();
  await expect(
    type.getByRole('checkbox', { name: /^Bullets \(/u }),
  ).toHaveCount(0);

  await page.getByRole('combobox', { name: 'Sort' }).click();
  await page.getByRole('option', { name: 'Attack (high to low)' }).click();
  await expect(
    page.locator('[data-record-card-layout="compactMediaAside"] h3'),
  ).toContainText(['Practice Stars', 'Training Stars', 'Silent Arrow']);
  await expect(page).toHaveURL(/sort=attack-desc/u);

  await type.getByRole('checkbox', { name: /^Arrows \(/u }).click();
  await expect(items.item('Silent Arrow')).toBeVisible();
  await expect(items.item('Practice Stars')).toBeHidden();

  await items.goto('/maplestory/gms-v83/items/use/stars-and-arrows');
  await expect(
    page
      .getByRole('group', { name: 'Type' })
      .getByRole('checkbox', { name: /^Bullets \(/u }),
  ).toBeVisible();

  await items.goto('/maplestory/gms-v83/items/use/monster-cards');
  await expect(items.item('GMS Native Alpha Card')).toBeVisible();
  await expect(
    page.getByText('+5 weapon attack', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('Lasts 30 minutes', { exact: true }).first(),
  ).toBeVisible();
});

test('Stars & Arrows Type filter works in the mobile drawer', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Mobile filter drawer journey.');
  const items = new ItemsPage(page);
  await items.goto(PROJECTILES);
  await page.getByRole('button', { name: /Type/u }).click();
  const drawer = page.getByRole('dialog');
  await drawer.getByRole('checkbox', { name: /^Arrows \(/u }).click();
  await drawer.getByRole('button', { name: /^Show /u }).click();
  await expect(items.item('Silent Arrow')).toBeVisible();
  await expect(items.item('Practice Stars')).toBeHidden();
});

test('Potion effects, buff stat, and HP sort narrow and order cards', async ({
  page,
  isMobile,
}) => {
  const items = new ItemsPage(page);
  await items.goto(POTIONS);
  await expect(items.item('Practice Tonic A')).toBeVisible();
  await expect(
    page.getByText('+300 HP', { exact: true }).first(),
  ).toBeVisible();
  if (isMobile) {
    await page.getByRole('button', { name: /Effect/u }).click();
    const drawer = page.getByRole('dialog');
    await drawer.getByRole('checkbox', { name: /^Restores HP \(/u }).click();
    await drawer.getByRole('button', { name: /^Show /u }).click();
  } else {
    const effect = page.getByRole('group', { name: 'Effect' });
    await effect.getByRole('checkbox', { name: /^Restores HP \(/u }).click();
  }
  await expect(items.item('Practice Tonic B')).toBeHidden();
  await expect(items.item('Sample Draught')).toBeVisible();
  if (isMobile) {
    await page.getByRole('button', { name: /Buff stat/u }).click();
    const drawer = page.getByRole('dialog');
    await drawer.getByRole('checkbox', { name: /^Weapon attack \(/u }).click();
    await drawer.getByRole('button', { name: /^Show /u }).click();
  } else {
    const effect = page.getByRole('group', { name: 'Effect' });
    await effect.getByRole('checkbox', { name: /^Restores MP \(/u }).click();
    await expect(items.item('Sample Draught')).toBeVisible();
    await effect.getByRole('checkbox', { name: /^Restores HP \(/u }).click();
    await effect.getByRole('checkbox', { name: /^Restores MP \(/u }).click();
    const buffs = page.getByRole('group', { name: 'Buff stat' });
    await buffs.getByRole('checkbox', { name: /^Weapon attack \(/u }).click();
  }
  await expect(items.item('Zesty Tonic')).toBeVisible();
  await expect(items.item('Brisk Tonic')).toBeVisible();
  if (!isMobile) {
    await page.getByRole('combobox', { name: 'Sort' }).click();
    await page.getByRole('option', { name: 'HP (low to high)' }).click();
    await expect(
      page.locator('[data-record-card-layout="compactMediaAside"] h3'),
    ).toContainText(['Zesty Tonic', 'Brisk Tonic']);
    await expect(page).toHaveURL(/sort=hp-asc/u);
  }
});

test('Chairs and Cash Shop show published facts and coverage-based facets', async ({
  page,
  isMobile,
}) => {
  // Wait for hydration before using the sort menu.
  const items = new ItemsPage(page);
  await items.goto('/maplestory/items/setup/chairs');
  await expect(page.getByText('Amber Seat')).toBeVisible();
  await expect(page.getByText('+50 HP', { exact: true }).first()).toBeVisible();
  if (isMobile) {
    await page.getByRole('button', { name: /Recovery/u }).click();
    const drawer = page.getByRole('dialog');
    await drawer.getByRole('checkbox', { name: /^Recovers HP \(/u }).click();
    await drawer.getByRole('button', { name: /^Show /u }).click();
  } else {
    const recovery = page.getByRole('group', { name: 'Recovery' });
    await expect(
      recovery.getByRole('checkbox', { name: /^Recovers MP \(/u }),
    ).toBeVisible();
    await recovery.getByRole('checkbox', { name: /^Recovers HP \(/u }).click();
  }
  await expect(page.getByText('Amber Seat')).toBeVisible();
  await expect(page.getByText('Blue Seat')).toBeHidden();
  if (!isMobile) {
    await page.getByRole('combobox', { name: 'Sort' }).click();
    await page.getByRole('option', { name: 'Recovery' }).click();
    await expect(
      page.locator('[data-record-card-layout="compactMediaAside"] h3'),
    ).toContainText(['Green Seat', 'Amber Seat']);
  }

  await items.goto('/maplestory/items/cash/cash-shop');
  await expect(page.getByText('120 NX')).toBeVisible();
  if (isMobile) {
    await page.getByRole('button', { name: /Cash Shop listing/u }).click();
    const drawer = page.getByRole('dialog');
    await drawer.getByRole('checkbox', { name: /^Not listed \(/u }).click();
    await drawer.getByRole('button', { name: /^Show /u }).click();
  } else {
    const listing = page.getByRole('group', { name: 'Cash Shop listing' });
    await expect(
      listing.getByRole('checkbox', { name: /^Listed \(/u }),
    ).toBeVisible();
    await listing.getByRole('checkbox', { name: /^Not listed \(/u }).click();
  }
  await expect(page.getByText('Toy Cape')).toBeVisible();
  await expect(page.getByText('Pixel Pin')).toBeHidden();

  await items.goto('/maplestory/gms-v83/items/cash/cash-shop');
  await expect(page.locator('[data-record-card="true"]')).toHaveCount(1);
  if (isMobile) {
    await expect(
      page.getByRole('button', { name: /Cash Shop listing/u }),
    ).toHaveCount(0);
  } else {
    await expect(
      page.getByRole('group', { name: 'Cash Shop listing' }),
    ).toHaveCount(0);
  }
});

test('Items category is server rendered with metadata and stable addresses', async ({
  page,
  request,
}) => {
  const response = await request.get(SCROLLS);
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain('MapleStory Classic World Scrolls');
  expect(html).toContain('One Handed Sword');
  expect(html).toContain('rel="canonical"');
  expect(html).toContain(SCROLLS);
  expect(html).toContain('Item categories');

  const alternate = await request.get('/maplestory/gms-v83/items/use/scrolls');
  expect(alternate.status()).toBe(200);
  expect(await alternate.text()).toContain('MapleStory GMS v83 Scrolls');

  for (const path of [
    '/maplestory/items',
    '/maplestory/items/use',
    '/maplestory/items/etc',
    '/maplestory/items/setup',
    '/maplestory/items/cash',
    '/maplestory/items/all',
  ])
    expect((await request.get(path)).status(), path).toBe(200);

  for (const path of [
    '/maplestory/cw-launch/items/use/scrolls',
    '/maplestory/no-build/items/use/scrolls',
    '/maplestory/items/unknown',
    '/maplestory/items/etc/scrolls',
    '/maplestory/items/use/recovery',
    '/maplestory/items/practice-tonic-123',
  ])
    expect((await request.get(path)).status(), path).toBe(404);

  const searched = await request.get(`${SCROLLS}?q=practice`);
  expect(await searched.text()).toContain('noindex,follow');
  const items = new ItemsPage(page);
  await items.goto(SCROLLS);
  await expect(items.heading()).toHaveText('MapleStory Classic World Scrolls');
  await expect(items.item('Unsorted Practice Scroll')).toBeVisible();
});

test('Items category rail goes through the group and keeps search in browser history', async ({
  page,
  isMobile,
}) => {
  const items = new ItemsPage(page);
  await items.goto(`${SCROLLS}?q=practice`);
  if (isMobile) {
    const trigger = page.getByRole('button', {
      name: /Item categories: Scrolls/u,
    });
    await trigger.click();
    const drawer = page.getByRole('dialog', { name: 'Item categories' });
    await expect(drawer).toBeVisible();
    await page.goBack();
    await expect(drawer).toBeHidden();
    await expect(page).toHaveURL(`${SCROLLS}?q=practice`);
    await expect(trigger).toBeFocused();
    return;
  }
  await expect(
    items.rail.getByRole('link', { name: /^Stars & Arrows/u }),
  ).toHaveCount(0);
  await items.rail.getByRole('link', { name: 'Use', exact: true }).click();
  await expect(page).toHaveURL('/maplestory/items/use?q=practice');
  await items.rail.getByRole('link', { name: /^Stars & Arrows/u }).click();
  await expect(page).toHaveURL(
    '/maplestory/items/use/stars-and-arrows?q=practice',
  );
  await page.goBack();
  await expect(page).toHaveURL('/maplestory/items/use?q=practice');
  await page.goBack();
  await expect(page).toHaveURL(`${SCROLLS}?q=practice`);
  await page.goForward();
  await expect(page).toHaveURL('/maplestory/items/use?q=practice');
  await page.goForward();
  await expect(page).toHaveURL(
    '/maplestory/items/use/stars-and-arrows?q=practice',
  );
  await page.reload();
  await expect(items.heading()).toHaveText(
    'MapleStory Classic World Stars & Arrows',
  );
});

test('Items sort and page stay in the address', async ({ page, isMobile }) => {
  test.skip(
    isMobile,
    'Desktop sort and pagination journey covers the address.',
  );
  const items = new ItemsPage(page);
  await items.goto('/maplestory/items/etc/monster-drops');
  await expect(
    page.getByRole('combobox', { name: /items per page/u }),
  ).toHaveCount(0);
  await page.getByRole('combobox', { name: 'Sort' }).click();
  await page.getByRole('option', { name: 'Name (Z–A)' }).click();
  await expect(page).toHaveURL(/sort=name-desc/u);
  await page.getByRole('link', { name: 'Page 2' }).click();
  await expect(page).toHaveURL(/page=2/u);
  await page.reload();
  await expect(page).toHaveURL(/page=2/u);
  await expect(items.heading()).toHaveText(
    'MapleStory Classic World Monster Drops',
  );
});

test('Items category does not scroll horizontally at 320px', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Mobile viewport covers the 320px overflow check.');
  await page.setViewportSize({ width: 320, height: 700 });
  const items = new ItemsPage(page);
  await items.goto(SCROLLS);
  const widths = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
  }));
  expect(widths.document).toBeLessThanOrEqual(widths.viewport);
});

test('Items card opens its detail page and Back restores filters', async ({
  page,
}) => {
  const path = '/maplestory/items/use/potions-and-food?q=Sample';
  const items = new ItemsPage(page);
  await items.goto(path);
  await items.itemAction('Sample Draught').click();
  await expect(page).toHaveURL(
    /\/maplestory\/items\/sample-draught-[a-z0-9]{8}$/u,
  );
  await expect(
    page.getByRole('heading', { level: 1, name: 'Sample Draught' }),
  ).toBeVisible();
  await expect(
    page
      .getByRole('heading', { level: 1, name: 'Sample Draught' })
      .locator('..')
      .getByText('Potions & Food'),
  ).toBeVisible();
  await expect(page.locator('main dl > div')).toHaveText([
    'Recovery150 HP, 80 MP',
    'Sell price1,200 mesos',
  ]);
  await expect(page.getByText('Details')).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(path);
  await expect(items.item('Sample Draught')).toBeVisible();
});

test('Item detail renders on direct visit, redirects stale slugs, and rejects unknown ids', async ({
  request,
  page,
}) => {
  const items = new ItemsPage(page);
  await items.goto('/maplestory/items/use/potions-and-food');
  const href = await items.itemAction('Sample Draught').getAttribute('href');
  expect(href).toMatch(/^\/maplestory\/items\/sample-draught-[a-z0-9]{8}$/u);
  if (href === null) throw new Error('Item destination missing');
  const direct = await request.get(href);
  expect(direct.status()).toBe(200);
  expect(await direct.text()).toContain('Sample Draught');
  const relationsPage = await request.get(
    '/maplestory/items/etc/ores-and-gems',
  );
  expect(relationsPage.status()).toBe(200);
  const stale = href.replace('sample-draught-', 'old-name-');
  const redirected = await request.get(stale, { maxRedirects: 0 });
  expect(redirected.status()).toBe(301);
  expect(redirected.headers()['location']).toContain(href);
  const missing = await request.get('/maplestory/items/unknown-item-00000000');
  expect(missing.status()).toBe(404);
});

test('Legacy item addresses redirect by published id while categories stay browsable', async ({
  request,
  page,
}) => {
  const items = new ItemsPage(page);
  await items.goto('/maplestory/items/use/potions-and-food');
  const href = await items.itemAction('Sample Draught').getAttribute('href');
  if (href === null) throw new Error('Item destination missing');
  const publicId = href.slice(-8);
  for (const legacy of [
    `/maplestory/items/consume/old-draught-${publicId}`,
    `/maplestory/items/etc/old-draught-${publicId}`,
    `/maplestory-item/consume/old-draught/${publicId}`,
    `/maplestory-item/old-draught/${publicId}`,
    '/maplestory-item/sample-draught/sample-draught',
  ]) {
    const response = await request.get(legacy, { maxRedirects: 0 });
    expect(response.status(), legacy).toBe(301);
    expect(response.headers()['location'], legacy).toContain(href);
  }
  expect(
    (await request.get('/maplestory/items/etc/monster-drops')).status(),
  ).toBe(200);
  expect(
    (await request.get('/maplestory/items/etc/unknown-00000000')).status(),
  ).toBe(404);
  await items.goto('/maplestory/gms-v83/items/use/potions-and-food');
  const alternateHref = await items
    .itemAction('Native Bloom')
    .getAttribute('href');
  if (alternateHref === null)
    throw new Error('Alternate item destination missing');
  const alternateId = alternateHref.slice(-8);
  const alternate = await request.get(
    `/gms-v83/maplestory-item/consume/old-draught/${alternateId}`,
    { maxRedirects: 0 },
  );
  expect(alternate.status()).toBe(301);
  expect(alternate.headers()['location']).toContain(alternateHref);
});

test('Item detail shortens monster lists beyond the limit and expands on request', async ({
  page,
}) => {
  const items = new ItemsPage(page);
  await items.goto('/maplestory/items/etc/monster-drops?q=Pebble%20Shard%2001');

  await items.itemAction('Pebble Shard 01').click();
  const monsters = page
    .getByRole('heading', { name: /Dropped by monsters/u })
    .locator('..')
    .locator('..');
  await expect(monsters.getByRole('listitem')).toHaveCount(6);
  const showAll = monsters.getByRole('button', { name: 'Show all 7' });
  await expect(showAll).toBeVisible();
  await showAll.click();
  await expect(monsters.getByRole('listitem')).toHaveCount(7);
  await expect(showAll).toBeHidden();
});

test('Item detail keeps item facts when connections fail, hides diagnostics, and recovers on retry', async ({
  page,
}) => {
  const recipePath = `/${fixtureRelease.builds.get('cw-launch')!.itemRelatedEntityBrowse['used-in-recipe']!.path}`;
  const items = new ItemsPage(page);
  await items.goto('/maplestory/items/etc/ores-and-gems');

  await page.evaluate((path) => {
    const originalFetch = window.fetch.bind(window);
    let failOnce = true;
    window.fetch = async (input, init) => {
      const url = input instanceof Request ? input.url : String(input);
      if (failOnce && new URL(url).pathname === path) {
        failOnce = false;
        return new Response('Unavailable', { status: 503 });
      }
      return originalFetch(input, init);
    };
  }, recipePath);

  await items.itemAction('Woven Thread').click();
  const detail = page.locator('main');
  await expect(detail).toBeVisible();
  await expect(detail).toContainText('Ores & Gems');
  await expect(detail).toContainText('35 mesos');
  await expect(detail.getByRole('alert')).toHaveText(
    'Used in recipes could not be loaded.',
  );
  await expect(detail).toContainText('Thread Trial');
  await expect(detail).toContainText('Crowned Warden');
  await expect(detail).not.toContainText('503');
  await expect(detail).not.toContainText('v2/items');

  await detail.getByRole('button', { name: 'Try again' }).click();
  await expect(detail).toContainText('Thread Trial');
  await expect(detail).toContainText('4 needed');
  await expect(detail).toContainText('Level 8');
  await expect(detail).toContainText('Paper Kite');
  await expect(detail).toContainText('2 needed');
  await expect(detail).toContainText('Crowned Warden');
  await expect(detail).toContainText('Level 17');
  await expect(detail).toContainText('Source: GMS v83 Monster Book.');
});

test('/items/all searches by name and exact id, updates category counts and filters, and stays noindex', async ({
  page,
  request,
  isMobile,
}) => {
  for (const path of [
    '/maplestory/items/all',
    '/maplestory/items/all?q=Sample',
  ]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(await response.text(), path).toContain('noindex,follow');
  }

  const items = new ItemsPage(page);
  await items.goto('/maplestory/items/all');
  await expect(items.heading()).toHaveText('MapleStory Classic World Items');

  const search = page.getByRole('textbox', {
    name: 'Search Classic World items',
  });
  await search.fill('Sample');
  await expect(items.item('Sample Draught')).toBeVisible();
  await expect(items.item('Only Given Pebble')).toBeHidden();
  await expect(page).toHaveURL('/maplestory/items/all?q=Sample');
  if (isMobile) {
    await page
      .getByRole('button', { name: /Item categories: All items/u })
      .click();
    const categories = page.getByRole('dialog', { name: 'Item categories' });
    await expect(
      categories.getByRole('button', { name: /^Use\s+\d+$/u }),
    ).toBeVisible();
    await categories.getByRole('button', { name: /^Use\s+\d+$/u }).click();
    await expect(
      categories.getByRole('button', { name: /^Potions & Food\s+\d+$/u }),
    ).toBeVisible();
    await page.keyboard.press('Escape');
  } else {
    await expect(
      items.rail.getByRole('link', { name: /^Use\s+\d+$/u }),
    ).toBeVisible();
    await items.rail.getByRole('link', { name: /^Use\s+\d+$/u }).click();
    await expect(
      items.rail.getByRole('link', { name: /^Potions & Food\s+\d+$/u }),
    ).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL('/maplestory/items/all?q=Sample');
  }
  await expect(items.item('Sample Draught')).toBeVisible();

  await search.fill('only-given');
  await expect(page).toHaveURL('/maplestory/items/all?q=only-given');
  await expect(items.item('Only Given Pebble')).toBeVisible();
  await expect(items.summary).toHaveText('1 Item');
  const card = page
    .locator('[data-record-card="true"]')
    .filter({ hasText: 'Only Given Pebble' });
  await expect(card).not.toContainText('only-given');

  await search.fill('only-giv');
  await expect(items.item('Only Given Pebble')).toBeHidden();
  await expect(items.summary).toHaveText('0 Items');

  await search.fill('');
  await expect(page).toHaveURL('/maplestory/items/all');
  if (isMobile) {
    await page.getByRole('button', { name: /Quest reward/u }).click();
    const filterDrawer = page.getByRole('dialog');
    await filterDrawer.getByRole('checkbox', { name: /^Yes \(/u }).click();
    await filterDrawer.getByRole('button', { name: /^Show /u }).click();
  } else {
    const questReward = page.getByRole('group', { name: 'Quest reward' });
    await questReward.getByRole('checkbox', { name: /^Yes \(/u }).click();
  }
  await expect(items.item('Only Given Pebble')).toBeVisible();
  await expect(items.item('Only Taken Sprout')).toBeHidden();
});

test('/items/all rail group counts follow search and filters and match after choosing a group', async ({
  page,
  isMobile,
}) => {
  test.skip(
    isMobile,
    'Desktop rail covers persistent filter-aware group counts.',
  );
  const items = new ItemsPage(page);
  await items.goto('/maplestory/items/all');

  const search = page.getByRole('textbox', {
    name: 'Search Classic World items',
  });
  await search.fill('Pebble');

  const useLink = items.rail.getByRole('link', { name: /^Use\s+\d+$/u });
  const etcLink = items.rail.getByRole('link', { name: /^ETC\s+\d+$/u });
  const setupLink = items.rail.getByRole('link', { name: /^Set-up\s+0$/u });
  await expect(useLink).toBeVisible();
  await expect(etcLink).toBeVisible();
  await expect(setupLink).toBeVisible();

  const useText = (await useLink.textContent()) ?? '';
  const useCount = Number(useText.match(/(\d+)$/u)?.[1]);
  expect(useCount).toBeGreaterThan(0);

  const requiredByQuests = page.getByRole('group', {
    name: 'Required by quests',
  });
  await requiredByQuests.getByRole('checkbox', { name: /^Yes \(/u }).click();
  await expect(
    items.rail.getByRole('link', { name: /^Use\s+0$/u }),
  ).toBeVisible();
  await requiredByQuests.getByRole('checkbox', { name: /^Yes \(/u }).click();

  await useLink.click();
  await expect(page).toHaveURL('/maplestory/items/use?q=Pebble');
  await expect(items.heading()).toHaveText(
    'MapleStory Classic World Use Items',
  );
});

test('Items group page shows category shelves with one row, See all links, and item detail links', async ({
  page,
  isMobile,
}) => {
  const items = new ItemsPage(page);
  await items.goto('/maplestory/items/etc');

  await expect(items.heading()).toHaveText(
    'MapleStory Classic World ETC Items',
  );

  const shelfHeadings = page.locator('main h2');
  await expect(shelfHeadings).toHaveText([
    'Ores & Gems',
    'Monster Drops',
    'Quest Items',
    'Other ETC',
  ]);

  const monsterDropsShelf = page.getByRole('region', {
    name: 'Monster Drops',
  });
  // Monster Drops use identity cards: one per row on phones, two on tablets, three wide.
  const dropCards = monsterDropsShelf.locator('[data-record-card="true"]');
  await expect(dropCards).toHaveCount(3);
  if (isMobile) {
    await expect(dropCards.nth(0)).toBeVisible();
    await expect(dropCards.nth(1)).toBeHidden();
  } else {
    await expect(dropCards.nth(2)).toBeVisible();
    const viewport = page.viewportSize();
    await page.setViewportSize({ width: 1050, height: 900 });
    await expect(dropCards.nth(1)).toBeVisible();
    await expect(dropCards.nth(2)).toBeHidden();
    if (viewport !== null) await page.setViewportSize(viewport);
  }

  const seeAllDrops = monsterDropsShelf.getByRole('link', {
    name: /^See all \d+ Monster Drops$/u,
  });
  await expect(seeAllDrops).toBeVisible();

  const cardLink = monsterDropsShelf
    .locator('[data-record-card="true"] a')
    .first();
  const cardName = (await cardLink.textContent())?.trim() ?? '';
  await cardLink.click();
  await expect(page).toHaveURL(/\/maplestory\/items\/[a-z0-9-]+-[a-z0-9]{8}$/u);
  await expect(
    page.getByRole('heading', { level: 1, name: cardName }),
  ).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL('/maplestory/items/etc');
  await expect(monsterDropsShelf).toBeVisible();

  if (isMobile) {
    const trigger = page.getByRole('button', {
      name: /Item categories: ETC/u,
    });
    await trigger.click();
    const navDrawer = page.getByRole('dialog', { name: 'Item categories' });
    await expect(navDrawer).toBeVisible();
    await page.goBack();
    await expect(navDrawer).toBeHidden();
    await expect(trigger).toBeFocused();

    await page.setViewportSize({ width: 320, height: 700 });
    const widths = await page.evaluate(() => ({
      document: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
    }));
    expect(widths.document).toBeLessThanOrEqual(widths.viewport);
  }

  const search = page.getByRole('textbox', {
    name: 'Search Classic World items',
  });
  await search.fill('Only Given Pebble');
  await expect(monsterDropsShelf).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Other ETC' })).toBeVisible();
  await search.clear();
  await expect(monsterDropsShelf).toBeVisible();

  await seeAllDrops.click();
  await expect(page).toHaveURL('/maplestory/items/etc/monster-drops');
  await expect(items.heading()).toHaveText(
    'MapleStory Classic World Monster Drops',
  );
});

test('Items landing search suggestions and Crafting ingredients lookup', async ({
  page,
}) => {
  const items = new ItemsPage(page);
  await items.goto('/maplestory/items');

  const dataRequests: string[] = [];
  const onRequest = (req: { resourceType(): string; url(): string }) => {
    if (req.resourceType() !== 'image') dataRequests.push(req.url());
  };
  page.on('request', onRequest);

  const search = page.getByRole('combobox', {
    name: 'Search Classic World items',
  });
  await search.fill('Pebble');

  const options = page.getByRole('option');
  await expect(options).toHaveCount(7);
  await expect(
    page.getByRole('option', { name: 'See all results' }),
  ).toBeVisible();
  expect(dataRequests).toEqual([]);

  // No suggestions when nothing matches, and Enter submits to /items/all.
  await search.fill('no-such-item-xyz');
  await expect(options).toHaveCount(0);
  expect(dataRequests).toEqual([]);
  page.off('request', onRequest);

  await search.press('Enter');
  await expect(page).toHaveURL('/maplestory/items/all?q=no-such-item-xyz');
  await expect(items.summary).toHaveText('0 Items');

  // Pointer choice opens the item's detail page.
  await items.goto('/maplestory/items');
  await search.fill('Only Given');
  await page.getByRole('option', { name: /Only Given Pebble/u }).click();
  await expect(page).toHaveURL(
    /\/maplestory\/items\/only-given-pebble-[a-z0-9]{8}$/u,
  );
  await expect(
    page.getByRole('heading', { level: 1, name: 'Only Given Pebble' }),
  ).toBeVisible();

  // Keyboard choice opens the item's detail page.
  await items.goto('/maplestory/items');
  await search.fill('Sample Draught');
  await expect(
    page.getByRole('option', { name: /Sample Draught/u }),
  ).toBeVisible();
  await search.press('ArrowDown');
  await search.press('Enter');
  await expect(page).toHaveURL(
    /\/maplestory\/items\/sample-draught-[a-z0-9]{8}$/u,
  );
  await expect(
    page.getByRole('heading', { level: 1, name: 'Sample Draught' }),
  ).toBeVisible();

  // "See all results" opens /items/all with the query.
  await items.goto('/maplestory/items');
  await search.fill('Sample');
  await page.getByRole('option', { name: 'See all results' }).click();
  await expect(page).toHaveURL('/maplestory/items/all?q=Sample');
  await expect(items.item('Sample Draught')).toBeVisible();

  // Crafting ingredients lookup opens /items/all?usedInRecipes=true with matching count.
  await items.goto('/maplestory/items');
  const craftingLink = page.getByRole('link', {
    name: /^Crafting ingredients\s+\d+$/u,
  });
  await expect(craftingLink).toBeVisible();
  const craftingText = (await craftingLink.textContent()) ?? '';
  const craftingCount = Number(craftingText.match(/(\d+)$/u)?.[1]);
  expect(craftingCount).toBeGreaterThan(0);

  await craftingLink.click();
  await expect(page).toHaveURL('/maplestory/items/all?usedInRecipes=true');
  await expect(items.summary).toHaveText(
    `${craftingCount} ${craftingCount === 1 ? 'Item' : 'Items'}`,
  );
  await expect(items.item('Woven Thread')).toBeVisible();
});

test('Items landing quest and monster lookups filter cross-category results', async ({
  page,
}) => {
  const items = new ItemsPage(page);
  await items.goto('/maplestory/items');

  const quest = page.getByRole('combobox', {
    name: 'Items a quest requires',
  });
  await quest.fill('Thread Trial');
  await page.getByRole('option', { name: 'Thread Trial' }).click();
  await expect(page).toHaveURL(/\/maplestory\/items\/all\?quest=/u);
  await expect(items.summary).toHaveText(/^[1-9]\d* Items?$/u);
  await expect(items.item('Many Quest Token')).toBeVisible();
  await expect(items.item('Practice Cap')).toBeHidden();

  await items.goto('/maplestory/items');
  const monster = page.getByRole('combobox', {
    name: 'Items a monster drops',
  });
  await monster.fill('Crowned Warden');
  await page.getByRole('option', { name: 'Crowned Warden' }).click();
  await expect(page).toHaveURL(/\/maplestory\/items\/all\?monster=/u);
  await expect(items.summary).toHaveText(/^[1-9]\d* Items?$/u);
  await expect(
    page.getByRole('button', { name: 'Remove Monster: Crowned Warden' }),
  ).toBeVisible();
  await expect(
    page.locator('[data-record-card-layout="compactMediaAside"]').first(),
  ).toBeVisible();
});
