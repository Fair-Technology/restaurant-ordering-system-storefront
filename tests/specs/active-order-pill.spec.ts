import { test, expect, type Page } from '@playwright/test';
import { fakeStripe, fakeStripeCalls } from '../fixtures/fakeStripe';

type Json = Record<string, unknown>;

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

const CARD_RESULT = {
  kind: 'card',
  sessionId: 'sess1',
  orderId: 'o1',
  accessToken: 'tok',
  clientSecret: 'pi_test_secret_abc',
  subtotalCents: 1050,
  currency: 'EUR',
  stripeConnectAccountId: 'acct_test',
};

const PLACED_ORDER = {
  orderId: 'o1',
  orderRef: 'AB3-K7P',
  shopSlug: 'test-shop',
  shopName: 'Test Shop',
  sellerPhone: '030 1234567',
  timezone: 'Europe/Berlin',
  language: 'en',
  state: 'PLACED',
  displayState: 'PLACED',
  fulfilmentMode: 'collection',
  paymentStatus: 'authorized',
  refundedCents: 0,
  documents: [] as unknown[],
  readyAt: null,
  items: [
    {
      productName: 'Carbonara',
      quantity: 1,
      unitPriceCents: 1050,
      lineTotalCents: 1050,
      selectedVariantOptionName: null,
      selectedAddonOptionNames: [],
    },
  ],
  subtotalCents: 1050,
  currency: 'EUR',
  createdAt: '2026-10-05T10:00:00.000Z',
  canCancel: true,
  rejectionReason: null,
};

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

function fulfil(body: unknown, status = 200) {
  return { status, contentType: 'application/json', body: JSON.stringify(body) };
}

interface MockOptions {
  language?: 'en' | 'de';
  modes?: string[];
  quote?: (requestBody: Json) => Json;
  order?: Json;
  orderLimitReached?: boolean;
  delivery?: Json | null;
  products?: Json[];
  shop?: Json; // extra fields on the public shop
}

export async function mockBackend(page: Page, opts: MockOptions = {}) {
  const language = opts.language ?? 'en';
  await fakeStripe(page);
  await page.route('**/api/shops/slug/test-shop', (route) =>
    route.fulfill(
      fulfil({
        id: 'shop-t',
        slug: 'test-shop',
        name: 'Test Shop',
        currency: 'EUR',
        countryCode: 'DE',
        timezone: 'Europe/Berlin',
        fulfilment: {
          modes: opts.modes ?? ['collection'],
          prepMinutes: { collection: 20, delivery: 45, dine_in: 20 },
          delivery: opts.delivery ?? null,
        },
        orderLimitReached: opts.orderLimitReached ?? false,
        branding: null,
        ...opts.shop,
      }),
    ),
  );
  await page.route('**/api/shops/shop-t/catalog**', (route) =>
    route.fulfill(
      fulfil({
        language,
        languages: [language],
        categories: [{ id: 'c1', name: 'Pasta', sortOrder: 1, products: opts.products ?? [baseProduct] }],
      }),
    ),
  );
  await page.route('**/api/shops/slug/test-shop/legal**', (route) =>
    route.fulfill(
      fulfil({
        slug: 'test-shop',
        shopName: 'Test Shop',
        language,
        impressum: { lines: [{ label: 'Provider', value: 'Test Shop GmbH' }] },
        terms: { text: 'T'.repeat(60), revision: 1, updatedAt: 'x' },
        withdrawal: { text: 'W'.repeat(60), revision: 1, updatedAt: 'x' },
        privacyNotice: null,
        seller: { legalName: 'Test Shop GmbH', phone: '030 1234567' },
        platform: { name: 'Fair Technology', salesSiteUrl: null },
      }),
    ),
  );
  await page.route('**/api/orders/quote', (route) => {
    const body = route.request().postDataJSON() as Json;
    return route.fulfill(fulfil(opts.quote ? opts.quote(body) : okQuote));
  });
  await page.route('**/api/orders', (route) => route.fulfill(fulfil(CARD_RESULT)));
  await page.route('**/api/customer-orders/o1/view', (route) =>
    route.fulfill(fulfil({ ...PLACED_ORDER, ...opts.order })),
  );
  await page.route('**/api/customer-orders/o1/cancel', (route) =>
    route.fulfill(
      fulfil({
        ...PLACED_ORDER,
        state: 'CANCELLED',
        displayState: 'CANCELLED',
        paymentStatus: 'canceled',
        canCancel: false,
      }),
    ),
  );
}

async function seedCart(page: Page) {
  await page.addInitScript(() =>
    localStorage.setItem(
      'cart_v1:test-shop',
      JSON.stringify([{ key: 'p1::::', id: 'p1', name: 'Carbonara', price: 1050, quantity: 1 }]),
    ),
  );
}

async function fillDetails(page: Page) {
  await page.getByPlaceholder('Your full name').fill('Test Diner');
  await page.getByPlaceholder('your@email.com').fill('diner@example.com');
  await page.getByTestId('checkout-phone-input').fill('0301234567');
}

async function fillAddress(page: Page, address: Record<string, string>) {
  for (const [label, value] of Object.entries(address)) {
    await page.getByLabel(label).fill(value);
  }
}


const PILL = /Your order · View|Ihre Bestellung · Ansehen/;

async function placeOrder(page: Page) {
  await seedCart(page);
  await page.goto('/shops/test-shop/checkout');
  await page.getByPlaceholder(/Your full name|Vor- und Nachname/).fill('Test Diner');
  await page.getByPlaceholder(/your@email.com|name@beispiel.de/).fill('diner@example.com');
  await page.getByTestId('checkout-phone-input').fill('0301234567');
  await page.getByRole('button', { name: /Continue to payment|Weiter zur Zahlung/ }).click();
  await expect(page.getByTestId('fake-card')).toBeVisible();
  await page.getByRole('button', { name: /Order with obligation to pay|Zahlungspflichtig bestellen/ }).click();
  await expect(page).toHaveURL(/\/shops\/test-shop\/orders\/o1\?t=tok$/);
}

for (const language of ['en', 'de'] as const) {
  test.describe(`Active order pill (${language})`, () => {
    test.use({ locale: language === 'de' ? 'de-DE' : 'en-US' });

    test('shows on the menu after ordering, links back, and is absent on the order page', async ({ page }) => {
      await mockBackend(page, { language, order: { language } });
      await placeOrder(page);
      // hideCart on the order page: no pill there
      await expect(page.getByTestId('cart-label')).toHaveCount(0);
      await expect(page.getByTestId('active-order-pill')).toHaveCount(0);

      await page.goto('/shops/test-shop');
      const pill = page.getByTestId('active-order-pill');
      await expect(pill).toBeVisible();
      await expect(pill.locator('span:not([aria-hidden])').first()).toHaveText(PILL);
      await expect(pill).toHaveAttribute('href', '/shops/test-shop/orders/o1?t=tok');
    });
  });
}

test.describe('Active order pill behaviour', () => {
  test.use({ locale: 'en-US' });

  test('a finished newest order hands over to the next active one', async ({ page }) => {
    await mockBackend(page);
    await page.route('**/api/customer-orders/o2/view', (route) =>
      route.fulfill(fulfil({ ...PLACED_ORDER, orderId: 'o2', state: 'REJECTED', displayState: 'REJECTED' })),
    );
    await page.addInitScript(() =>
      localStorage.setItem(
        'active_orders_v1:test-shop',
        JSON.stringify([
          { orderId: 'o1', accessToken: 'tok', createdAt: 1 },
          { orderId: 'o2', accessToken: 'tok2', createdAt: 2 },
        ]),
      ),
    );
    await page.goto('/shops/test-shop');
    await expect(page.getByTestId('active-order-pill')).toHaveAttribute('href', '/shops/test-shop/orders/o1?t=tok');
  });

  test('an order the backend no longer knows is forgotten', async ({ page }) => {
    await mockBackend(page);
    await page.route('**/api/customer-orders/o1/view', (route) => route.fulfill(fulfil({ error: 'nf' }, 404)));
    await page.addInitScript(() =>
      localStorage.setItem(
        'active_orders_v1:test-shop',
        JSON.stringify([{ orderId: 'o1', accessToken: 'tok', createdAt: 1 }]),
      ),
    );
    await page.goto('/shops/test-shop');
    await expect(page.getByText('Carbonara').first()).toBeVisible();
    await expect(page.getByTestId('active-order-pill')).toHaveCount(0);
  });

  test('disappears once the order is completed', async ({ page }) => {
    let state = 'PLACED';
    await mockBackend(page);
    await page.route('**/api/customer-orders/o1/view', (route) =>
      route.fulfill(fulfil({ ...PLACED_ORDER, state, displayState: state })),
    );
    await placeOrder(page);
    await page.goto('/shops/test-shop');
    await expect(page.getByTestId('active-order-pill')).toBeVisible();

    state = 'COMPLETED';
    // The poll is 30 s; a fresh load of the menu checks straight away
    await page.reload();
    await expect(page.getByText('Carbonara').first()).toBeVisible();
    await expect(page.getByTestId('active-order-pill')).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('active_orders_v1:test-shop'))).toBeNull();
  });

  test('phone width shows the short label and does not overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await mockBackend(page);
    await placeOrder(page);
    await page.goto('/shops/test-shop');
    const pill = page.getByTestId('active-order-pill');
    await expect(pill).toBeVisible();
    await expect(pill.getByText('Order', { exact: true })).toBeVisible();
    await expect(pill.getByText('Your order · View')).toBeHidden();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
