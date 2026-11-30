import { test, expect, type Page } from '@playwright/test';

async function mockShop(page: Page) {
  await page.route('**/api/shops/slug/test-shop', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ id: 'shop-t', slug: 'test-shop', name: 'Test Shop', branding: null }),
    });
  });
  await page.route('**/api/shops/shop-t/catalog**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ language: 'en', languages: ['en'], categories: [] }),
    });
  });
}

async function mockLegal(page: Page, overrides: Record<string, unknown> = {}) {
  await page.route('**/api/shops/slug/test-shop/legal**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        slug: 'test-shop',
        shopName: 'Test Shop',
        language: 'en',
        impressum: {
          lines: [
            { label: 'Provider', value: 'Test Shop GmbH' },
            { label: 'Phone', value: '030 1234567' },
          ],
        },
        terms: null,
        withdrawal: {
          text: 'No right of withdrawal for freshly prepared food.',
          revision: 1,
          updatedAt: '2026-10-01T00:00:00Z',
        },
        privacyNotice: {
          templateVersion: '2026-10-01-draft',
          isDraft: true,
          sections: [{ heading: 'Controller', paragraphs: ['Test Shop GmbH'] }],
        },
        seller: { legalName: 'Test Shop GmbH', phone: '030 1234567' },
        platform: { name: 'Fair Technology', salesSiteUrl: null },
        ...overrides,
      }),
    });
  });
}

const PLATFORM_LEGAL = {
  platformName: 'Fair Technology',
  salesSiteUrl: null,
  operator: { legalName: '', address: '', email: '' },
  euRepresentative: null,
  subProcessors: [],
  currentDpaVersion: '2026-10-01-draft',
  currentDpaIsDraft: true,
};

async function mockPlatform(page: Page) {
  await page.route('**/api/legal/platform', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(PLATFORM_LEGAL) });
  });
}

async function seedCart(page: Page) {
  await page.addInitScript(() =>
    localStorage.setItem(
      'cart_v1:test-shop',
      JSON.stringify([{ key: 'p1::::', id: 'p1', name: 'Carbonara', price: 10.5, quantity: 1 }]),
    ),
  );
}

test.use({ locale: 'en-US' });

test.describe('Legal pages', () => {
  test("footer shows the restaurant's legal links and the platform line", async ({ page }) => {
    await mockShop(page);
    await mockPlatform(page);
    await page.goto('/shops/test-shop');

    await expect(page.getByRole('link', { name: 'Legal notice' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Terms' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Withdrawal policy' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Privacy' })).toBeVisible();
    await expect(page.getByText('Ordering by Fair Technology')).toBeVisible();
  });

  test('impressum page shows the generated lines', async ({ page }) => {
    await mockShop(page);
    await mockLegal(page);
    await page.goto('/shops/test-shop/legal/impressum');

    await expect(page.getByText('Test Shop GmbH')).toBeVisible();
    await expect(page.getByText('030 1234567')).toBeVisible();
  });

  test('an unpublished page says so', async ({ page }) => {
    await mockShop(page);
    await mockLegal(page);
    await page.goto('/shops/test-shop/legal/terms');

    await expect(page.getByText('This restaurant has not published this page yet.')).toBeVisible();
  });

  test('checkout shows the seller statement and allergy line', async ({ page }) => {
    await mockShop(page);
    await mockLegal(page);
    await seedCart(page);
    await page.goto('/shops/test-shop/checkout');

    await expect(page.getByTestId('seller-statement')).toHaveText(
      'This order is a contract between you and Test Shop GmbH. Fair Technology provides the ordering software.',
    );
    await expect(
      page.getByText('Allergies or intolerances? Please call Test Shop GmbH on 030 1234567 before ordering.'),
    ).toBeVisible();
    await expect(page.getByText('Kitchen requests (e.g. no onions) — not for allergies')).toBeVisible();
  });

  test('sub-processor page lists Microsoft', async ({ page }) => {
    await page.route('**/api/legal/platform', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          platformName: 'Fair Technology',
          salesSiteUrl: null,
          operator: { legalName: '', address: '', email: '' },
          euRepresentative: null,
          subProcessors: [
            {
              id: 'azure',
              name: 'Microsoft Ireland Operations Ltd. — Microsoft Azure',
              purpose: { de: 'x', en: 'Hosting, database and file storage' },
              location: { de: 'x', en: 'EU (West Europe region, Netherlands)' },
            },
          ],
          currentDpaVersion: '2026-10-01-draft',
          currentDpaIsDraft: true,
        }),
      });
    });
    await page.goto('/legal/sub-processors');

    await expect(page.getByText('Microsoft Ireland Operations Ltd. — Microsoft Azure')).toBeVisible();
  });
});

test.describe('Legal pages – failures and console noise', () => {
  for (const status of [404, 500]) {
    test(`a failing legal fetch (${status}) shows the inline error, not "restaurant not found"`, async ({ page }) => {
      await mockShop(page);
      await mockPlatform(page);
      await page.route('**/api/shops/slug/test-shop/legal**', (route) =>
        route.fulfill({ status, contentType: 'application/json', body: JSON.stringify({ error: 'nope' }) }),
      );
      for (const doc of ['impressum', 'terms']) {
        await page.goto(`/shops/test-shop/legal/${doc}`);
        await expect(page.getByText('This page could not be loaded.')).toBeVisible();
        await expect(page.getByText('We can’t find this restaurant')).toHaveCount(0);
      }
    });
  }

  test('normal page loads produce no console errors or failed responses', async ({ page }) => {
    await mockShop(page);
    await mockLegal(page);
    await mockPlatform(page);
    await seedCart(page);
    await page.route('**/api/orders/quote', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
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
        }),
      }),
    );
    const problems: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') problems.push(`console: ${msg.text()}`);
    });
    page.on('response', (res) => {
      if (res.status() >= 400) problems.push(`${res.status()} ${res.url()}`);
    });
    for (const path of ['/shops/test-shop', '/shops/test-shop/checkout', '/shops/test-shop/legal/impressum']) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
    }
    expect(problems).toEqual([]);
  });
});

test.describe('Legal pages – layout', () => {
  test('numbered lines in the terms become headings, with the last-updated date', async ({ page }) => {
    await mockShop(page);
    await mockLegal(page, {
      terms: {
        text: '§ 1 Scope\nThese terms apply to all orders.\n\n§ 2 Contract\nThe contract is made with the restaurant.',
        revision: 2,
        updatedAt: '2026-10-01T00:00:00Z',
      },
    });
    await page.goto('/shops/test-shop/legal/terms');
    await expect(page.getByRole('heading', { level: 1, name: 'Terms and conditions' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: '§ 1 Scope' })).toBeVisible();
    await expect(page.getByText('These terms apply to all orders.')).toBeVisible();
    await expect(page.getByText('Last updated: 1 October 2026')).toBeVisible();
  });

  test('the side menu marks the open document and links the others', async ({ page }) => {
    await mockShop(page);
    await mockLegal(page);
    await page.goto('/shops/test-shop/legal/impressum');
    const side = page.locator('aside');
    await expect(side.getByRole('link', { name: 'Legal notice' })).toHaveAttribute('aria-current', 'page');
    await side.getByRole('link', { name: 'Privacy' }).click();
    await expect(page).toHaveURL(/\/legal\/privacy$/);
    await expect(page.getByText('Draft wording — not yet legally reviewed.')).toBeVisible();
  });

  test('on a phone the documents are pills under the title', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await mockShop(page);
    await mockLegal(page);
    await page.goto('/shops/test-shop/legal/impressum');
    await expect(page.locator('aside')).toBeHidden();
    await page.locator('section nav').getByRole('link', { name: 'Withdrawal policy' }).click();
    await expect(page.getByText('No right of withdrawal for freshly prepared food.')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  test('on a phone a long real (non-draft) privacy notice does not scroll sideways', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await mockShop(page);
    const compound = 'Datenschutzgrundverordnungsauftragsverarbeitungsvertragsunterzeichnungsbestaetigung';
    const longParagraph =
      'We process personal data of your customers solely on documented instructions from you, ' +
      'and we engage sub-processors only under written agreements imposing equivalent data protection obligations. '.repeat(3);
    await mockLegal(page, {
      privacyNotice: {
        templateVersion: '2026-11-30',
        isDraft: false,
        sections: [
          {
            heading: 'Sub-processors',
            paragraphs: [
              longParagraph,
              'Payments are handled by Stripe, see https://stripe.com/privacy/and/a/very/long/path/that/keeps/going/and/going/without/any/break',
              `Bitte beachten Sie die ${compound} gemäß Art. 28 DSGVO.`,
            ],
          },
        ],
      },
    });
    await page.goto('/shops/test-shop/legal/privacy');
    await expect(page.getByText('Draft wording — not yet legally reviewed.')).toHaveCount(0);
    await expect(page.getByText(compound, { exact: false })).toBeVisible();
    await expect(page.getByText('https://stripe.com/privacy', { exact: false })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  test('an unpublished page offers the restaurant phone number', async ({ page }) => {
    await mockShop(page);
    await mockLegal(page);
    await page.goto('/shops/test-shop/legal/terms');
    await expect(page.getByRole('link', { name: '030 1234567' })).toHaveAttribute('href', 'tel:0301234567');
  });

  test('all-digit register values stay plain text, only phone and email are links', async ({ page }) => {
    await mockShop(page);
    await mockLegal(page, {
      impressum: {
        lines: [
          { label: 'Provider', value: 'Test Shop GmbH' },
          { label: 'Phone', value: '030 1234567' },
          { label: 'Email', value: 'hello@test-shop.test' },
          { label: 'Register court', value: '2222222' },
          { label: 'Register number', value: '333333' },
          { label: 'Supervisory authority', value: '555555' },
        ],
      },
    });
    await page.goto('/shops/test-shop/legal/impressum');

    await expect(page.getByRole('link', { name: '030 1234567' })).toHaveAttribute('href', 'tel:0301234567');
    await expect(page.getByRole('link', { name: 'hello@test-shop.test' })).toHaveAttribute(
      'href',
      'mailto:hello@test-shop.test',
    );
    await expect(page.getByRole('link', { name: '2222222' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: '333333' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: '555555' })).toHaveCount(0);
    await expect(page.getByText('2222222')).toBeVisible();
    await expect(page.getByText('333333')).toBeVisible();
    await expect(page.getByText('555555')).toBeVisible();
  });
});

test.describe('Not found', () => {
  test('an unknown page shows the 404 page with a way home', async ({ page }) => {
    await page.goto('/nothing-here');
    await expect(page.getByRole('heading', { name: 'This page doesn’t exist' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/');
  });

  test('an unknown restaurant link says so and shows the address', async ({ page }) => {
    await page.route('**/api/shops/slug/no-such-shop', (route) =>
      route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'Shop not found' }) }),
    );
    await page.goto('/shops/no-such-shop');
    await expect(page.getByRole('heading', { name: 'We can’t find this restaurant' })).toBeVisible();
    await expect(page.getByText('/shops/no-such-shop')).toBeVisible();
    await expect(page.getByRole('link', { name: 'See all restaurants' })).toBeVisible();
  });
});
