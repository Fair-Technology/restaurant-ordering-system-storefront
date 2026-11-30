// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { COVER_IMAGE } from '../constants/image-shapes';

const shop = {
  id: 's1',
  slug: 'demo',
  name: 'Demo',
  address: { city: 'Town', postcode: null },
  branding: { logoUrl: null, heroImageUrl: null, accentColor: null, showHero: true },
  openingHours: {},
  timezone: 'Europe/London',
  ordersPaused: false,
  closures: [],
};

vi.mock('../api/publicShopEndpoints', () => ({
  useListPublicShopsQuery: () => ({ data: { shops: [shop] }, isLoading: false, isError: false }),
}));
vi.mock('../store/hooks', () => ({ useAppSelector: () => undefined }));
vi.mock('../shared/PlatformHeader', () => ({ default: () => null }));

import HomePage from './HomePage';

afterEach(cleanup);

describe('HomePage shop cards', () => {
  it('cover box takes its ratio from COVER_IMAGE', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );
    const cover = screen.getByTestId('shop-card-cover');
    expect(cover.style.getPropertyValue('--card-cover-ratio')).toBe(String(COVER_IMAGE.ratio));
  });
});
