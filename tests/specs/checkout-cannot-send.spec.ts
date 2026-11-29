import { test, expect, type Page } from '@playwright/test';

/**
 * Checkout refusals that retrying cannot fix: SHOP_OFFLINE, SHOP_CLOSED, BELOW_MINIMUM.
 * Every API call is mocked.
 */

const baseProduct = {
  id: 'p1',
  name: 'Carbonara',
  description: 'Egg, guanciale, pecorino.',
  price: 1050,
  images: [] as unknown[],
  variants: [] as unknown[],
  addons: [] as unknown[],
  isAvailable: true,
  additives: [] as unknown[],
  allergens: [] as unknown[],
  dietaryTags: [] as unknown[],
  spice: null,
};

// subtotalCents 1050 and no totalCents => the button total is €10.50
const okQuote = {
  currency: 'EUR',
  fulfilmentMode: 'collection',
  lines: [
    {
      index: 0,
      productId: 'p1',
      name: 'Carbonara',
      quantity: 1,
      status: 'ok',
      unitPriceCents: 1050,
      expectedUnitPriceCents: 1050,
      lineTotalCents: 1050,
    },
  ],
  subtotalCents: 1050,
  taxCents: 69,
  minOrderAmountCents: 0,
  belowMinimum: false,
  openNow: true,
  paymentMethods: ['card'],
  addressRequired: false,
  prepMinutes: 20,
};

const SHOP = {
  phone: '030 7654321',
  id: 'shop-t',
  slug: 'test-shop',
  name: 'Test Shop',
  currency: 'EUR',
  countryCode: 'DE',
  timezone: 'Europe/Berlin',
  fulfilment: {
    modes: ['collection'],
    prepMinutes: { collection: 20, delivery: 45, dine_in: 20 },
    delivery: null,
  },
  orderLimitReached: false,
  branding: null,
};

const ORDER_FAILED = 'Your order could not be sent. Please try again.';
const PRICES_UNAVAILABLE = "We couldn't load the prices for your order. Please try again.";

function fulfil(body: unknown, status = 200) {
  return { status, contentType: 'application/json', body: JSON.stringify(body) };
}

async function mockShop(page: Page, shop: () => Record<string, unknown> = () => SHOP) {
  await page.route('**/api/shops/slug/test-shop', (route) => route.fulfill(fulfil(shop())));
  await page.route('**/api/shops/shop-t/catalog**', (route) =>
    route.fulfill(
      fulfil({
        language: 'en',
        languages: ['en'],
        categories: [{ id: 'c1', name: 'Pasta', sortOrder: 1, products: [baseProduct] }],
      }),
    ),
  );
  await page.route('**/api/shops/slug/test-shop/legal**', (route) =>
    route.fulfill(
      fulfil({
        slug: 'test-shop',
        shopName: 'Test Shop',
        language: 'en',
        impressum: { lines: [{ label: 'Provider', value: 'Test Shop GmbH' }] },
        terms: { text: 'T'.repeat(60), revision: 1, updatedAt: 'x' },
        withdrawal: { text: 'W'.repeat(60), revision: 1, updatedAt: 'x' },
        privacyNotice: null,
        seller: { legalName: 'Test Shop GmbH', phone: '030 1234567' },
        platform: { name: 'Fair Technology', salesSiteUrl: null },
      }),
    ),
  );
}

async function seedCart(page: Page) {
  await page.addInitScript(() =>
    localStorage.setItem(
      'cart_v1:test-shop',
      JSON.stringify([{ key: 'p1::::', id: 'p1', name: 'Carbonara', price: 10.5, quantity: 1 }]),
    ),
  );
}

const submit = (page: Page) => page.locator('button[form="checkout-details"]');

async function fillAndSubmit(page: Page) {
  await page.getByPlaceholder('Your full name').fill('Test Diner');
  await page.getByPlaceholder('your@email.com').fill('diner@example.com');
  await page.getByTestId('checkout-phone-input').fill('0301234567');
  await expect(submit(page)).toBeEnabled();
  await submit(page).click();
}

async function mockBelowMinimum(page: Page) {
  await mockShop(page);
  await seedCart(page);
  let quotes = 0;
  await page.route('**/api/orders/quote', (route) => {
    quotes++;
    return route.fulfill(
      fulfil(quotes === 1 ? okQuote : { ...okQuote, belowMinimum: true, minOrderAmountCents: 2000 }),
    );
  });
  await page.route('**/api/orders', (route) =>
    route.fulfill(
      fulfil({ error: 'below min (free text)', errorCode: 'BELOW_MINIMUM', minimumCents: 2000 }, 400),
    ),
  );
}

test.describe('Checkout cannot be sent', () => {
  test.use({ locale: 'en-US' });

  test('SHOP_OFFLINE on the quote hands over to the offline screen, no retry UI', async ({ page }) => {
    let offline = false;
    await mockShop(page, () => ({ ...SHOP, isOffline: offline }));
    await seedCart(page);
    let posts = 0;
    await page.route('**/api/orders', (route) => {
      posts++;
      return route.fulfill(fulfil({ error: 'x' }, 500));
    });
    await page.route('**/api/orders/quote', (route) => {
      offline = true;
      return route.fulfill(fulfil({ error: 'Back soon', errorCode: 'SHOP_OFFLINE' }, 400));
    });

    await page.goto('/shops/test-shop/checkout');

    const screen = page.getByTestId('shop-offline');
    await expect(screen).toBeVisible();
    await expect(screen.getByRole('link', { name: /030 7654321/ })).toHaveAttribute(
      'href',
      /^tel:/,
    );
    await expect(page.getByTestId('quote-error')).toHaveCount(0);
    await expect(page.getByTestId('retry-quote')).toHaveCount(0);
    await expect(page.getByText(PRICES_UNAVAILABLE)).toHaveCount(0);
    expect(posts).toBe(0);
  });

  test('SHOP_CLOSED on checkout says we are closed, offers no phone, and disables submit after requote', async ({
    page,
  }) => {
    await mockShop(page);
    await seedCart(page);
    let quotes = 0;
    await page.route('**/api/orders/quote', (route) => {
      quotes++;
      return route.fulfill(fulfil(quotes === 1 ? okQuote : { ...okQuote, openNow: false }));
    });
    await page.route('**/api/orders', (route) =>
      route.fulfill(fulfil({ error: 'closed (free text)', errorCode: 'SHOP_CLOSED' }, 400)),
    );

    await page.goto('/shops/test-shop/checkout');
    await fillAndSubmit(page);

    const box = page.getByTestId('checkout-fatal-error');
    // No opening hours on this shop: no next opening can be computed, so it only says it is closed
    await expect(box).toContainText('The restaurant is closed right now.');
    await expect(box.getByRole('link')).toHaveCount(0);
    await expect(page.getByText('030 7654321')).toHaveCount(0);
    await expect(page.getByText(ORDER_FAILED)).toHaveCount(0);
    await expect(submit(page)).toBeDisabled();
  });

  test('BELOW_MINIMUM on checkout shows the new minimum and disables submit after requote', async ({
    page,
  }) => {
    await mockBelowMinimum(page);

    await page.goto('/shops/test-shop/checkout');
    await fillAndSubmit(page);

    await expect(page.getByText('The minimum order is €20.00.')).toHaveCount(1);
    await expect(page.getByText(ORDER_FAILED)).toHaveCount(0);
    await expect(submit(page)).toBeDisabled();
  });

});

test.describe('Checkout cannot be sent (German)', () => {
  test.use({ locale: 'de-DE' });

  test('BELOW_MINIMUM on checkout shows the minimum once in German and disables submit', async ({ page }) => {
    await mockBelowMinimum(page);

    await page.goto('/shops/test-shop/checkout');
    await page.getByTestId('checkout-phone-input').waitFor();
    await page.locator('input[type="text"]').first().fill('Test Diner');
    await page.locator('input[type="email"]').fill('diner@example.com');
    await page.getByTestId('checkout-phone-input').fill('0301234567');
    await expect(submit(page)).toBeEnabled();
    await submit(page).click();

    await expect(page.getByText('Der Mindestbestellwert beträgt 20,00 €.')).toHaveCount(1);
    await expect(page.getByText('Ihre Bestellung konnte nicht gesendet werden.')).toHaveCount(0);
    await expect(submit(page)).toBeDisabled();
  });
});

const week = (open: string, close: string) =>
  Object.fromEntries(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((d) => [d, [{ open, close }]]));

const SHOP_WITH_HOURS = (open: string, close: string, extra: Record<string, unknown> = {}) => ({
  ...SHOP,
  openingHours: week(open, close),
  ...extra,
});

/** SHOP_CLOSED on a fresh quote (reload) and on Pay must render the same box. */
async function closedBoxTexts(page: Page, shop: Record<string, unknown>) {
  await mockShop(page, () => shop);
  await seedCart(page);
  await page.route('**/api/orders/quote', (route) =>
    route.fulfill(fulfil({ error: 'closed', errorCode: 'SHOP_CLOSED' }, 400)),
  );
  await page.goto('/shops/test-shop/checkout');
  const box = page.getByTestId('checkout-fatal-error');
  await expect(box).toBeVisible();
  await expect(page.getByTestId('quote-error')).toHaveCount(0);
  await expect(page.getByText(PRICES_UNAVAILABLE)).toHaveCount(0);
  return box;
}

test.describe('Checkout closed by opening hours (English)', () => {
  test.use({ locale: 'en-US', timezoneId: 'Europe/Berlin' });

  test('after hours: Pay refused with SHOP_CLOSED says when we open again, no phone', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-12T22:30:00+02:00')); // Monday 22:30, closes 21:00
    await mockShop(page, () => SHOP_WITH_HOURS('11:30', '21:00'));
    await seedCart(page);
    await page.route('**/api/orders/quote', (route) => route.fulfill(fulfil(okQuote)));
    await page.route('**/api/orders', (route) =>
      route.fulfill(fulfil({ error: 'closed', errorCode: 'SHOP_CLOSED' }, 400)),
    );
    await page.goto('/shops/test-shop/checkout');
    await fillAndSubmit(page);

    const box = page.getByTestId('checkout-fatal-error');
    await expect(box).toContainText('The restaurant is closed right now.');
    await expect(box).toContainText('We open again tomorrow at 11:30.');
    await expect(box.getByRole('link')).toHaveCount(0);
    await expect(page.getByText('030 7654321')).toHaveCount(0);
  });

  test('after hours: a reload (quote SHOP_CLOSED) reads exactly the same, no generic price error', async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date('2026-10-12T22:30:00+02:00'));
    const box = await closedBoxTexts(page, SHOP_WITH_HOURS('11:30', '21:00'));
    await expect(box).toContainText('The restaurant is closed right now.');
    await expect(box).toContainText('We open again tomorrow at 11:30.');
    await expect(box.getByRole('link')).toHaveCount(0);
  });

  test('midnight-spanning hours: 01:00 is inside the window, so the phone is still offered', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-13T01:00:00+02:00')); // Tuesday 01:00, window opened Monday 22:00
    await mockShop(page, () => SHOP_WITH_HOURS('22:00', '02:00', { orderLimitReached: true }));
    await seedCart(page);
    await page.route('**/api/orders/quote', (route) => route.fulfill(fulfil(okQuote)));
    await page.goto('/shops/test-shop/checkout');

    const card = page.getByTestId('checkout-paused');
    await expect(card).toBeVisible();
    await expect(card.getByRole('link', { name: /030 7654321/ })).toHaveAttribute('href', /^tel:/);
    await expect(card).not.toContainText('Closed right now');
    await expect(card).not.toContainText('We open again');
  });

  test('midnight-spanning hours: 10:00 is outside the window, so no phone and the opening time shows', async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date('2026-10-13T10:00:00+02:00'));
    await mockShop(page, () => SHOP_WITH_HOURS('22:00', '02:00', { orderLimitReached: true }));
    await seedCart(page);
    await page.route('**/api/orders/quote', (route) => route.fulfill(fulfil(okQuote)));
    await page.goto('/shops/test-shop/checkout');

    const card = page.getByTestId('checkout-paused');
    await expect(card).toContainText('Closed right now');
    await expect(card).toContainText('The restaurant is closed right now.');
    await expect(card).toContainText('We open again today at 22:00.');
    await expect(card.getByRole('link', { name: /030/ })).toHaveCount(0);
  });

  test('paused by the owner but outside hours: closed wording, no phone, not the paused wording', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-12T22:30:00+02:00'));
    await mockShop(page, () =>
      SHOP_WITH_HOURS('11:30', '21:00', { ordersPaused: true, ordersPausedMessage: 'Back soon, kitchen break' }),
    );
    await seedCart(page);
    await page.route('**/api/orders/quote', (route) => route.fulfill(fulfil(okQuote)));
    await page.goto('/shops/test-shop/checkout');

    const card = page.getByTestId('checkout-paused');
    await expect(card).toBeVisible();
    await expect(card).toContainText('Closed right now');
    await expect(card).toContainText('The restaurant is closed right now.');
    await expect(card).toContainText('We open again tomorrow at 11:30.');
    await expect(card).not.toContainText('kitchen break');
    await expect(card.getByRole('link', { name: /030/ })).toHaveCount(0);
  });

  // Dated closure active now, with the hours from SHOP_WITH_HOURS; times are Berlin local (CEST, +02:00)
  const closure = (start: string, end: string, reason?: string) => ({
    id: 'c1', start, end, ...(reason === undefined ? {} : { reason }),
  });
  const withClosure = (c: Record<string, unknown>, open = '11:30', close = '21:00') =>
    SHOP_WITH_HOURS(open, close, { closures: [c] });

  test('closure with reason ending inside today\'s opening window: sentence, reason, reopening today', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-12T12:00:00+02:00')); // Monday, open 11:30-21:00
    const box = await closedBoxTexts(
      page,
      withClosure(closure('2026-10-12T11:00:00+02:00', '2026-10-12T17:00:00+02:00', 'Private party')),
    );
    await expect(box.locator('p')).toHaveText([
      'The restaurant is closed right now.',
      'Private party',
      'We open again today at 17:00.',
    ]);
    await expect(box.getByRole('link')).toHaveCount(0);
  });

  test('closure whose reopening is several days away names the date', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-12T12:00:00+02:00'));
    const box = await closedBoxTexts(
      page,
      withClosure(closure('2026-10-12T11:00:00+02:00', '2026-10-20T08:00:00+02:00', 'Summer break')),
    );
    await expect(box.locator('p')).toHaveText([
      'The restaurant is closed right now.',
      'Summer break',
      'We open again on 20 Oct at 11:30.',
    ]);
  });

  test('closure ending after closing time reopens tomorrow', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-12T12:00:00+02:00'));
    const box = await closedBoxTexts(
      page,
      withClosure(closure('2026-10-12T11:00:00+02:00', '2026-10-12T22:00:00+02:00', 'Burst pipe')),
    );
    await expect(box.locator('p')).toHaveText([
      'The restaurant is closed right now.',
      'Burst pipe',
      'We open again tomorrow at 11:30.',
    ]);
  });

  test('closure without a reason: sentence and reopening only, no empty or undefined line', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-12T12:00:00+02:00'));
    const box = await closedBoxTexts(
      page,
      withClosure(closure('2026-10-12T11:00:00+02:00', '2026-10-12T17:00:00+02:00')),
    );
    await expect(box.locator('p')).toHaveText(['The restaurant is closed right now.', 'We open again today at 17:00.']);
    await expect(box).not.toContainText('undefined');
    await expect(box).not.toContainText('null');
  });

  test('closure with a reason but no resolvable reopening shows only sentence and reason', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-12T12:00:00+02:00'));
    const box = await closedBoxTexts(page, {
      ...SHOP,
      openingHours: {},
      closures: [closure('2026-10-12T11:00:00+02:00', '2026-10-12T17:00:00+02:00', 'Private party')],
    });
    await expect(box.locator('p')).toHaveText(['The restaurant is closed right now.', 'Private party']);
    await expect(box).not.toContainText('We open again');
  });

  test('closure with no reason and no resolvable reopening shows only the sentence', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-12T12:00:00+02:00'));
    const box = await closedBoxTexts(page, {
      ...SHOP,
      openingHours: {},
      closures: [closure('2026-10-12T11:00:00+02:00', '2026-10-12T17:00:00+02:00')],
    });
    await expect(box.locator('p')).toHaveText(['The restaurant is closed right now.']);
  });

  test('plain closed box (quote openNow false, no slots) shows the same combined text', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-12T12:00:00+02:00'));
    await mockShop(page, () =>
      withClosure(closure('2026-10-12T11:00:00+02:00', '2026-10-12T17:00:00+02:00', 'Private party')),
    );
    await seedCart(page);
    await page.route('**/api/orders/quote', (route) =>
      route.fulfill(fulfil({ ...okQuote, openNow: false })),
    );
    await page.goto('/shops/test-shop/checkout');
    await expect(page.getByText('Private party')).toBeVisible();
    await expect(page.getByText('We open again today at 17:00.')).toBeVisible();
  });

  test('paused during opening hours still offers the phone', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-12T14:00:00+02:00'));
    await mockShop(page, () => SHOP_WITH_HOURS('11:30', '21:00', { orderLimitReached: true }));
    await seedCart(page);
    await page.route('**/api/orders/quote', (route) => route.fulfill(fulfil(okQuote)));
    await page.goto('/shops/test-shop/checkout');

    const card = page.getByTestId('checkout-paused');
    await expect(card.getByRole('link', { name: /030 7654321/ })).toHaveAttribute('href', /^tel:/);
  });

  test('order for later still works when closed by hours (form is not blacked out)', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-12T22:30:00+02:00'));
    await mockShop(page, () => SHOP_WITH_HOURS('11:30', '21:00'));
    await seedCart(page);
    const slots = ['2026-10-13T09:30:00.000Z', '2026-10-13T09:45:00.000Z'];
    await page.route('**/api/orders/quote', (route) =>
      route.fulfill(fulfil({ ...okQuote, openNow: false, servedNow: false, slots, slotAvailable: null })),
    );
    await page.goto('/shops/test-shop/checkout');

    await expect(page.getByTestId('checkout-paused')).toHaveCount(0);
    await expect(page.getByLabel('Later')).toBeChecked();
    await expect(page.getByLabel('Day')).toBeVisible();
    await expect(page.getByLabel('Time')).toBeVisible();
    await page.getByLabel('Time').selectOption(slots[1]);
    await expect(page.getByLabel('Time')).toHaveValue(slots[1]);
    await expect(page.getByText(/^Times shown in \S+\.$/)).toBeVisible();
    await expect(page.getByText(/Times shown in .* time/)).toHaveCount(0);
  });
});

test.describe('Checkout closed by opening hours (German)', () => {
  test.use({ locale: 'de-DE', timezoneId: 'Europe/Berlin' });

  test('SHOP_CLOSED without opening hours: closed today, no phone', async ({ page }) => {
    await mockShop(page);
    await seedCart(page);
    await page.route('**/api/orders/quote', (route) => route.fulfill(fulfil(okQuote)));
    await page.route('**/api/orders', (route) =>
      route.fulfill(fulfil({ error: 'closed', errorCode: 'SHOP_CLOSED' }, 400)),
    );
    await page.goto('/shops/test-shop/checkout');
    await page.getByTestId('checkout-phone-input').waitFor();
    await page.locator('input[type="text"]').first().fill('Test Diner');
    await page.locator('input[type="email"]').fill('diner@example.com');
    await page.getByTestId('checkout-phone-input').fill('0301234567');
    await expect(submit(page)).toBeEnabled();
    await submit(page).click();

    const box = page.getByTestId('checkout-fatal-error');
    await expect(box).toContainText('Das Restaurant ist gerade geschlossen.');
    await expect(box.getByRole('link')).toHaveCount(0);
  });

  test('after hours: reload reads "we open tomorrow", no phone', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-12T22:30:00+02:00'));
    const box = await closedBoxTexts(page, SHOP_WITH_HOURS('11:30', '21:00'));
    await expect(box).toContainText('Das Restaurant ist gerade geschlossen.');
    await expect(box).toContainText('Wir öffnen morgen wieder um 11:30 Uhr.');
    await expect(box.getByRole('link')).toHaveCount(0);
  });
  test('closure with reason ending today: German sentence, reason verbatim, reopening today', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-12T12:00:00+02:00'));
    const box = await closedBoxTexts(
      page,
      SHOP_WITH_HOURS('11:30', '21:00', {
        closures: [{ id: 'c1', start: '2026-10-12T11:00:00+02:00', end: '2026-10-12T17:00:00+02:00', reason: 'Private party' }],
      }),
    );
    await expect(box.locator('p')).toHaveText([
      'Das Restaurant ist gerade geschlossen.',
      'Private party',
      'Wir öffnen heute wieder um 17:00 Uhr.',
    ]);
  });

  test('closure without a reason: German sentence and reopening only', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-12T12:00:00+02:00'));
    const box = await closedBoxTexts(
      page,
      SHOP_WITH_HOURS('11:30', '21:00', {
        closures: [{ id: 'c1', start: '2026-10-12T11:00:00+02:00', end: '2026-10-12T17:00:00+02:00' }],
      }),
    );
    await expect(box.locator('p')).toHaveText([
      'Das Restaurant ist gerade geschlossen.',
      'Wir öffnen heute wieder um 17:00 Uhr.',
    ]);
  });
});
