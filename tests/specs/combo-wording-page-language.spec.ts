import { test, expect, type Page } from '@playwright/test';

// Platform wording (combo badge, "Choose at least N") follows the diner's page language,
// never the language the menu data came back in.

const dish = (o: Record<string, unknown>) => ({
  description: '',
  images: [],
  variants: [],
  addons: [],
  isAvailable: true,
  allergens: [],
  additives: [],
  dietaryTags: [],
  spice: null,
  unavailableModes: [],
  combo: null,
  createdAt: 'x',
  updatedAt: 'x',
  ...o,
});

const PASTA = dish({
  id: 'p3',
  name: 'Carbonara',
  price: 1000,
  addons: [
    {
      id: 'px',
      name: 'Pasta extras',
      minSelectable: 2,
      maxSelectable: 3,
      options: [
        { id: 'salmon', name: 'Salmon', priceDelta: 200, isAvailable: true },
        { id: 'ham', name: 'Ham', priceDelta: 100, isAvailable: true },
        { id: 'egg', name: 'Egg', priceDelta: 100, isAvailable: true },
      ],
    },
  ],
});
const COMBO = dish({
  id: 'm1',
  name: 'Pasta Menu',
  price: 1200,
  combo: { groups: [{ id: 'g-main', name: 'Main', productIds: ['p3'] }] },
});

async function mockMenu(page: Page, menuLanguage: 'en' | 'de') {
  await page.route('**/api/shops/slug/test-shop', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ id: 'shop-t', slug: 'test-shop', name: 'Test Shop', currency: 'EUR', branding: null }),
    }),
  );
  await page.route('**/api/shops/shop-t/catalog**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        language: menuLanguage,
        languages: [menuLanguage],
        categories: [{ id: 'c1', name: 'Menu', sortOrder: 1, products: [PASTA, COMBO] }],
      }),
    }),
  );
}

async function openCombo(page: Page) {
  await page.getByRole('button', { name: /^(View details for|Details zu) Pasta Menu( ansehen)?$/ }).click();
}

test.describe('menu in German, diner page in English', () => {
  test.use({ locale: 'en-US' });
  test('combo wording is English', async ({ page }) => {
    await mockMenu(page, 'de');
    await page.goto('/shops/test-shop');
    await expect(page.getByTestId('combo-badge')).toHaveText('Combo');
    await openCombo(page);
    await expect(page.getByText('Choose at least 2')).toBeVisible();
    await expect(page.getByText('Mindestens 2 wählen')).toHaveCount(0);
  });
});

test.describe('menu in English, diner page in German', () => {
  test.use({ locale: 'de-DE' });
  test('combo wording is German', async ({ page }) => {
    await mockMenu(page, 'en');
    await page.goto('/shops/test-shop');
    await expect(page.getByTestId('combo-badge')).toHaveText('Menü');
    await openCombo(page);
    await expect(page.getByText('Mindestens 2 wählen')).toBeVisible();
    await expect(page.getByText('Choose at least 2')).toHaveCount(0);
  });
});
