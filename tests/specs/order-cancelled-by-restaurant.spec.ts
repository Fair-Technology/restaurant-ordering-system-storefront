import { test, expect, type Page } from '@playwright/test';

const ORDER_URL = '/shops/test-shop/orders/o1?t=tok';

function fulfil(body: unknown) {
  return { status: 200, contentType: 'application/json', body: JSON.stringify(body) };
}

async function mock(page: Page, language: 'en' | 'de', cancellationReason: string | null) {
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
        state: 'REFUNDED',
        displayState: 'REFUNDED',
        rejectionReason: null,
        cancellationReason,
        refundFailed: false,
        fulfilmentMode: 'collection',
        paymentStatus: 'refunded',
        refundedCents: 1050,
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

test.describe('Restaurant-cancelled order (EN)', () => {
  test.use({ locale: 'en-US' });

  test('shows cancelled-by-restaurant title and reason', async ({ page }) => {
    await mock(page, 'en', 'closing_soon');
    await page.goto(ORDER_URL);
    await expect(page.getByText('Your order was cancelled by the restaurant', { exact: true })).toBeVisible();
    await expect(page.getByText('The restaurant is about to close.', { exact: true })).toBeVisible();
    await expect(page.getByText('Order refunded', { exact: true })).toHaveCount(0);
  });

  test('null cancellationReason keeps the generic refunded title', async ({ page }) => {
    await mock(page, 'en', null);
    await page.goto(ORDER_URL);
    await expect(page.getByText('Order refunded', { exact: true })).toBeVisible();
    await expect(page.getByText('Your order was cancelled by the restaurant', { exact: true })).toHaveCount(0);
  });
});

test.describe('Restaurant-cancelled order (DE)', () => {
  test.use({ locale: 'de-DE' });

  test('shows cancelled-by-restaurant title and reason', async ({ page }) => {
    await mock(page, 'de', 'closing_soon');
    await page.goto(ORDER_URL);
    await expect(page.getByText('Ihre Bestellung wurde vom Restaurant storniert', { exact: true })).toBeVisible();
    await expect(page.getByText('Das Restaurant schließt in Kürze.', { exact: true })).toBeVisible();
  });

  test('null cancellationReason keeps the generic refunded title', async ({ page }) => {
    await mock(page, 'de', null);
    await page.goto(ORDER_URL);
    await expect(page.getByText('Bestellung erstattet', { exact: true })).toBeVisible();
  });
});
