import { test, expect, type Page } from '@playwright/test';

const ALL_DAY = [{ open: '00:00', close: '00:00' }];
const HOURS = { mon: ALL_DAY, tue: ALL_DAY, wed: ALL_DAY, thu: ALL_DAY, fri: ALL_DAY, sat: ALL_DAY, sun: ALL_DAY };
const CATALOG = {
  language: 'en',
  languages: ['en'],
  categories: [
    {
      id: 'c1', name: 'Pasta', sortOrder: 1,
      products: [
        { id: 'p1', name: 'Carbonara', price: 1050, images: [], variants: [], addons: [], isAvailable: true, additives: [], allergens: [], dietaryTags: [], spice: null },
      ],
    },
  ],
};

function shopWith(closures: unknown[], orderSettings?: unknown) {
  return {
    id: 'shop-t', slug: 'test-shop', name: 'Test Shop', currency: 'EUR', branding: null,
    timezone: 'Europe/Berlin', openingHours: HOURS, closures,
    ...(orderSettings === undefined ? {} : { orderSettings }),
  };
}
// start/end relative to now so the test never depends on the wall clock
const iso = (ms: number) => new Date(Date.now() + ms).toISOString();

async function stub(page: Page, closures: unknown[], orderSettings?: unknown) {
  await page.route('**/api/shops/slug/test-shop', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(shopWith(closures, orderSettings)) }));
  await page.route('**/api/shops/shop-t/catalog**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(CATALOG) }));
}

test.describe('shop closures', () => {
  test('closure running now shows the closed popup with its reason', async ({ page }) => {
    await stub(page, [{ id: 'c1', start: iso(-3600_000), end: iso(3600_000), reason: 'Holiday' }]);
    await page.goto('/shops/test-shop');
    const dialog = page.getByRole('alertdialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'Closed right now' })).toBeVisible();
    await expect(dialog).toContainText('Holiday');
    // no orderSettings in the payload: treated as "no orders for later"
    await expect(dialog).toContainText('You can still look through the menu.');
    await expect(dialog).not.toContainText('choose a later time');
  });

  test('closure + scheduledOrders on offers a later time at checkout', async ({ page }) => {
    await stub(page, [{ id: 'c1', start: iso(-3600_000), end: iso(3600_000) }], { scheduledOrders: true });
    await page.goto('/shops/test-shop');
    await expect(page.getByRole('alertdialog')).toContainText(
      'You can still look through the menu and choose a later time at checkout.');
  });

  test('closure + scheduledOrders off does not mention a later time', async ({ page }) => {
    await stub(page, [{ id: 'c1', start: iso(-3600_000), end: iso(3600_000) }], { scheduledOrders: false });
    await page.goto('/shops/test-shop');
    const dialog = page.getByRole('alertdialog');
    await expect(dialog).toContainText('You can still look through the menu.');
    await expect(dialog).not.toContainText('choose a later time');
  });

  test('closure without a reason says closed today', async ({ page }) => {
    await stub(page, [{ id: 'c1', start: iso(-3600_000), end: iso(3600_000) }]);
    await page.goto('/shops/test-shop');
    const dialog = page.getByRole('alertdialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('We are closed today.');
  });

  test('a finished closure shows no popup', async ({ page }) => {
    await stub(page, [{ id: 'c1', start: iso(-7200_000), end: iso(-3600_000) }]);
    await page.goto('/shops/test-shop');
    await expect(page.locator('[data-testid="menu"]')).toBeVisible();
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    // all-day hours + expired closure: the pill stays green
    const intro = page.getByTestId('shop-intro');
    await expect(intro).toContainText(/open/i);
    await expect(intro).not.toContainText('Closed right now');
    await expect(intro.locator('span.rounded-full', { hasText: /Open/ })).toHaveClass(/bg-\[#e6f3ea\]/);
  });

  test('the closed popup can be dismissed', async ({ page }) => {
    await stub(page, [{ id: 'c1', start: iso(-3600_000), end: iso(3600_000), reason: 'Holiday' }]);
    await page.goto('/shops/test-shop');
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await page.getByRole('button', { name: 'OK' }).click();
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    await expect(page.locator('[data-testid="menu"]')).toBeVisible();
  });
});

test.describe('header pill with an active closure', () => {
  test('says closed, not open, before and after dismissing the popup', async ({ page }) => {
    await stub(page, [{ id: 'c1', start: iso(-3600_000), end: iso(3600_000), reason: 'Holiday' }]);
    await page.goto('/shops/test-shop');
    const intro = page.getByTestId('shop-intro');
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await expect(intro).toContainText('Closed right now');
    await expect(intro).not.toContainText(/Open/);
    await page.getByRole('button', { name: 'OK' }).click();
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    await expect(intro).toContainText('Closed right now');
    await expect(intro).not.toContainText(/Open/);
  });

  test('uses the grey closed classes, not the green open ones', async ({ page }) => {
    await stub(page, [{ id: 'c1', start: iso(-3600_000), end: iso(3600_000) }]);
    await page.goto('/shops/test-shop');
    await page.getByRole('button', { name: 'OK' }).click();
    const badge = page.getByTestId('shop-intro').locator('span.rounded-full', { hasText: 'Closed right now' });
    await expect(badge).toHaveClass(/bg-gray-100/);
    await expect(badge).toHaveClass(/text-gray-700/);
    await expect(badge).not.toHaveClass(/bg-\[#e6f3ea\]/);
  });
});

test.describe('header pill with an active closure (German)', () => {
  test.use({ locale: 'de-DE' });

  test('says Gerade geschlossen, not Geöffnet', async ({ page }) => {
    await stub(page, [{ id: 'c1', start: iso(-3600_000), end: iso(3600_000) }]);
    await page.goto('/shops/test-shop');
    const intro = page.getByTestId('shop-intro');
    await expect(intro).toContainText('Gerade geschlossen');
    await expect(intro).not.toContainText(/Geöffnet/);
    await page.getByRole('button', { name: 'OK' }).click();
    await expect(intro).toContainText('Gerade geschlossen');
    await expect(intro).not.toContainText(/Geöffnet/);
  });

  test('closure + scheduledOrders on offers a later time at checkout', async ({ page }) => {
    await stub(page, [{ id: 'c1', start: iso(-3600_000), end: iso(3600_000) }], { scheduledOrders: true });
    await page.goto('/shops/test-shop');
    await expect(page.getByRole('alertdialog')).toContainText(
      'Sie können sich die Speisekarte ansehen und an der Kasse eine spätere Zeit wählen.');
  });

  test('control: a finished closure still shows the green Geöffnet pill', async ({ page }) => {
    await stub(page, [{ id: 'c1', start: iso(-7200_000), end: iso(-3600_000) }]);
    await page.goto('/shops/test-shop');
    const intro = page.getByTestId('shop-intro');
    await expect(intro).toContainText(/geöffnet/i);
    await expect(intro).not.toContainText('Gerade geschlossen');
  });
});

// ---- "when do we open again" line, fixed clock (Europe/Berlin) ----
const EVENING = [{ open: '17:00', close: '22:00' }];
const EVENING_HOURS = { mon: EVENING, tue: EVENING, wed: EVENING, thu: EVENING, fri: EVENING, sat: EVENING, sun: EVENING };

async function stubFixed(page: Page, closures: unknown[], openingHours: unknown = EVENING_HOURS) {
  const shop = { ...shopWith(closures), openingHours };
  if (openingHours === null) delete (shop as { openingHours?: unknown }).openingHours;
  await page.route('**/api/shops/slug/test-shop', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(shop) }));
  await page.route('**/api/shops/shop-t/catalog**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(CATALOG) }));
}

test.describe('closed popup says when we open again', () => {
  test('reopens later today', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-12T10:00:00+02:00'));
    await stubFixed(page, [{ id: 'c1', start: '2026-10-12T09:00:00+02:00', end: '2026-10-12T12:00:00+02:00', reason: 'Staff outing' }]);
    await page.goto('/shops/test-shop');
    const dialog = page.getByRole('alertdialog');
    await expect(dialog).toContainText('Staff outing');
    await expect(dialog).toContainText('We open again today at 17:00.');
  });

  test('reopens tomorrow', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-12T22:30:00+02:00'));
    await stubFixed(page, [{ id: 'c1', start: '2026-10-12T20:00:00+02:00', end: '2026-10-12T23:30:00+02:00', reason: 'Private party' }]);
    await page.goto('/shops/test-shop');
    const dialog = page.getByRole('alertdialog');
    await expect(dialog).toContainText('Private party');
    await expect(dialog).toContainText('We open again tomorrow at 17:00.');
  });

  test('a closure of more than a week names the date', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-12T10:00:00+02:00'));
    await stubFixed(page, [{ id: 'c1', start: '2026-10-12T09:00:00+02:00', end: '2026-10-22T08:00:00+02:00', reason: 'Renovation' }]);
    await page.goto('/shops/test-shop');
    const dialog = page.getByRole('alertdialog');
    await expect(dialog).toContainText('Renovation');
    await expect(dialog).toContainText('We open again on 22 Oct at 17:00.');
  });

  test('back-to-back closures: shows the opening after the last one', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-12T10:00:00+02:00'));
    await stubFixed(page, [
      { id: 'a', start: '2026-10-12T09:00:00+02:00', end: '2026-10-12T12:00:00+02:00', reason: 'Part one' },
      { id: 'b', start: '2026-10-12T12:00:00+02:00', end: '2026-10-14T08:00:00+02:00', reason: 'Part two' },
    ]);
    await page.goto('/shops/test-shop');
    const dialog = page.getByRole('alertdialog');
    await expect(dialog).toContainText('Part one');
    await expect(dialog).toContainText('We open again on 14 Oct at 17:00.');
    await expect(dialog).not.toContainText('We open again today');
  });

  test('no opening hours: reason only, no reopening line', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-12T10:00:00+02:00'));
    await stubFixed(page, [{ id: 'c1', start: '2026-10-12T09:00:00+02:00', end: '2026-10-12T12:00:00+02:00', reason: 'Holiday' }], null);
    await page.goto('/shops/test-shop');
    const dialog = page.getByRole('alertdialog');
    await expect(dialog).toContainText('Holiday');
    await expect(dialog).not.toContainText('We open again');
  });
});

test.describe('closed popup says when we open again (German)', () => {
  test.use({ locale: 'de-DE' });

  test('reopens later today', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-12T10:00:00+02:00'));
    await stubFixed(page, [{ id: 'c1', start: '2026-10-12T09:00:00+02:00', end: '2026-10-12T12:00:00+02:00', reason: 'Betriebsausflug' }]);
    await page.goto('/shops/test-shop');
    const dialog = page.getByRole('alertdialog');
    await expect(dialog).toContainText('Betriebsausflug');
    await expect(dialog).toContainText('Wir öffnen heute wieder um 17:00 Uhr.');
  });
});
