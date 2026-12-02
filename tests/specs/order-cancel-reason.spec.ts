import { test, expect, type Page } from '@playwright/test';

const ORDER_URL = '/shops/test-shop/orders/o1?t=tok';

function fulfil(body: unknown) {
  return { status: 200, contentType: 'application/json', body: JSON.stringify(body) };
}

async function mock(
  page: Page,
  language: 'en' | 'de',
  o: { state: 'REJECTED' | 'REFUNDED'; rejectionReason?: string | null; cancellationReason?: string | null },
) {
  await page.route('**/api/shops/slug/test-shop', (route) =>
    route.fulfill(
      fulfil({
        id: 'shop-t',
        slug: 'test-shop',
        name: 'Test Shop',
        currency: 'EUR',
        countryCode: 'DE',
        timezone: 'Europe/Berlin',
        branding: null,
        fulfilment: {
          modes: ['collection'],
          prepMinutes: { collection: 20, delivery: 45, dine_in: 20 },
          delivery: null,
        },
      }),
    ),
  );
  await page.route('**/api/customer-orders/o1/view', (route) =>
    route.fulfill(
      fulfil({
        orderId: 'o1',
        orderRef: 'AB3-K7P',
        shopSlug: 'test-shop',
        shopName: 'Test Shop',
        timezone: 'Europe/Berlin',
        language,
        state: o.state,
        displayState: o.state,
        rejectionReason: o.rejectionReason ?? null,
        cancellationReason: o.cancellationReason ?? null,
        refundFailed: false,
        fulfilmentMode: 'collection',
        paymentStatus: o.state === 'REFUNDED' ? 'refunded' : 'paid',
        refundedCents: o.state === 'REFUNDED' ? 1050 : 0,
        documents: [],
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
        canCancel: false,
      }),
    ),
  );
}

const COPY = {
  en: {
    locale: 'en-US',
    declined: 'Your order was declined',
    cancelled: 'Your order was cancelled by the restaurant',
    couldNot: 'The restaurant could not take your order.',
    tooBusy: 'The restaurant is too busy right now.',
  },
  de: {
    locale: 'de-DE',
    declined: 'Ihre Bestellung wurde abgelehnt',
    cancelled: 'Ihre Bestellung wurde vom Restaurant storniert',
    couldNot: 'Das Restaurant konnte Ihre Bestellung nicht annehmen.',
    tooBusy: 'Das Restaurant ist gerade zu ausgelastet.',
  },
} as const;

for (const lang of ['en', 'de'] as const) {
  const c = COPY[lang];
  test.describe(`Cancel/decline reason line (${lang.toUpperCase()})`, () => {
    test.use({ locale: c.locale });

    test('declined (REJECTED) with reason other still shows "could not take"', async ({ page }) => {
      await mock(page, lang, { state: 'REJECTED', rejectionReason: 'other' });
      await page.goto(ORDER_URL);
      await expect(page.getByText(c.declined, { exact: true })).toBeVisible();
      await expect(page.getByText(c.couldNot, { exact: true })).toBeVisible();
    });

    test('cancelled after accept with reason other shows title and no second line', async ({ page }) => {
      await mock(page, lang, { state: 'REFUNDED', cancellationReason: 'other' });
      await page.goto(ORDER_URL);
      const title = page.getByText(c.cancelled, { exact: true });
      await expect(title).toBeVisible();
      await expect(page.getByText(c.couldNot)).toHaveCount(0);
      await expect(title.locator('xpath=following-sibling::p')).toHaveCount(0);
    });

    test('cancelled with reason too_busy shows title and the too_busy line', async ({ page }) => {
      await mock(page, lang, { state: 'REFUNDED', cancellationReason: 'too_busy' });
      await page.goto(ORDER_URL);
      await expect(page.getByText(c.cancelled, { exact: true })).toBeVisible();
      await expect(page.getByText(c.tooBusy, { exact: true })).toBeVisible();
    });
  });
}
