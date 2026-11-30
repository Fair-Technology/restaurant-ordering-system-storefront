import { test, expect, type Page } from '@playwright/test';

const svg = (w: number, h: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="teal"/></svg>`;

type LogoKind = 'wide' | 'square' | 'none';
const SIZES: Record<Exclude<LogoKind, 'none'>, [number, number]> = { wide: [1000, 100], square: [400, 400] };

async function setup(page: Page, name: string, logo: LogoKind) {
  if (logo !== 'none') {
    const [w, h] = SIZES[logo];
    await page.route('https://logo.test/**', (r) =>
      r.fulfill({ status: 200, contentType: 'image/svg+xml', body: svg(w, h) }),
    );
  }
  await page.route('**/api/shops/slug/test-shop', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'shop-t',
        slug: 'test-shop',
        name,
        branding: {
          showHero: false,
          ...(logo === 'none' ? {} : { logoUrl: 'https://logo.test/logo.svg', logoIncludesName: false }),
        },
      }),
    }),
  );
  await page.route('**/api/shops/shop-t/catalog**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ categories: [] }) }),
  );
}

const nameEl = (page: Page, name: string) => page.locator('header h1', { hasText: name });
const cartBtn = (page: Page) => page.getByRole('button', { name: 'Cart' });
const menuBtn = (page: Page) => page.locator('header button[aria-haspopup], header button[aria-label*="enu"]').last();

async function open(page: Page, name: string, logo: LogoKind, width: number) {
  await page.setViewportSize({ width, height: 800 });
  await setup(page, name, logo);
  await page.goto('/shops/test-shop');
  await expect(nameEl(page, name)).toBeVisible();
  if (logo !== 'none') await expect(page.locator('header img').first()).toHaveJSProperty('complete', true);
}

const sizeOf = async (loc: ReturnType<Page['locator']>) => {
  const b = (await loc.boundingBox())!;
  return { w: b.width, h: b.height };
};

for (const width of [320, 375, 390, 430]) {
  test.describe(`phone header at ${width}px`, () => {
    for (const logo of ['none', 'square', 'wide'] as LogoKind[]) {
      test(`short name wraps instead of truncating (${logo} logo)`, async ({ page }) => {
        await open(page, 'Ma Pasta', logo, width);
        const el = nameEl(page, 'Ma Pasta');
        await expect(el).toHaveText('Ma Pasta');
        await expect(el).not.toHaveCSS('white-space', 'nowrap');
        await expect(el).not.toHaveCSS('text-overflow', 'ellipsis');
        // Nothing is cut: the text fits its box
        const fits = await el.evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1);
        expect(fits).toBe(true);
        // Cart and menu keep their size
        const cart = await sizeOf(cartBtn(page));
        expect(cart.h).toBe(44);
        const menu = await sizeOf(menuBtn(page));
        expect(menu.h).toBe(44);
      });
    }

    test('cart and menu buttons are the same size with and without a long name', async ({ page }) => {
      await open(page, 'Ma Pasta', 'square', width);
      const cart = await sizeOf(cartBtn(page));
      const menu = await sizeOf(menuBtn(page));
      const logoBox = await sizeOf(page.locator('header img').first());
      expect(logoBox.w).toBe(40);
      await page.unrouteAll();
      await open(page, 'The Extremely Long Named Restaurant & Bar of Greater Metropolitan Somewhere', 'square', width);
      expect(await sizeOf(cartBtn(page))).toEqual(cart);
      expect(await sizeOf(menuBtn(page))).toEqual(menu);
      expect((await sizeOf(page.locator('header img').first())).w).toBe(40);
    });

    test('wide logo is capped at 72px', async ({ page }) => {
      await open(page, 'Ma Pasta', 'wide', width);
      await expect
        .poll(async () => (await sizeOf(page.locator('header img').first())).w)
        .toBe(72);
    });

    test('very long name does not collide with cart or menu', async ({ page }) => {
      const long = 'The Extremely Long Named Restaurant & Bar of Greater Metropolitan Somewhere Else';
      await open(page, long, 'none', width);
      const nb = (await nameEl(page, long).boundingBox())!;
      const cb = (await cartBtn(page).boundingBox())!;
      const mb = (await menuBtn(page).boundingBox())!;
      expect(nb.x + nb.width).toBeLessThanOrEqual(cb.x);
      expect(cb.x + cb.width).toBeLessThanOrEqual(mb.x + 1);
      expect(mb.x + mb.width).toBeLessThanOrEqual(width);
      expect(cb.height).toBe(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  });
}

test('from sm up the name stays on one line with an ellipsis', async ({ page }) => {
  await open(page, 'Ma Pasta', 'none', 820);
  const el = nameEl(page, 'Ma Pasta');
  await expect(el).toHaveCSS('white-space', 'nowrap');
  await expect(el).toHaveCSS('text-overflow', 'ellipsis');
  await expect(el).toHaveCSS('font-size', '20px');
});
