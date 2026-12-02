// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import cartReducer from '../../store/slices/cartSlice';
import { shopReducer } from '../../store/slices/shopSlice';
import ProductModal, { type Product } from './ProductModal';

const product: Product = {
  id: 'p1',
  label: 'Pizza',
  price: 10,
  variantTypes: [
    {
      id: 'size',
      label: 'Groesse',
      variants: [
        { id: 'v1', label: 'Klein' },
        { id: 'v2', label: 'Mittel' },
        { id: 'v3', label: 'Gross' },
      ],
    },
  ],
  addons: [
    {
      id: 'a1',
      label: 'Extras',
      minSelectable: 0,
      maxSelectable: 3,
      options: [{ id: 'o1', label: 'Kaese', priceDelta: 1 }],
    },
  ],
};

function renderModal() {
  const store = configureStore({ reducer: { cart: cartReducer, shop: shopReducer } });
  return render(
    <Provider store={store}>
      <ProductModal product={product} isOpen onClose={() => {}} shopId="demo" />
    </Provider>,
  );
}

beforeEach(() => {
  // Desktop layout: one-page dialog with the variant section and the extras row both visible
  window.matchMedia = ((query: string) => ({
    matches: true,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
  vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US');
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('ProductModal option badges', () => {
  it('labels the variant group "Choose 1", not "Optional"', () => {
    const { container } = renderModal();
    const group = container.ownerDocument.getElementById('dish-variant') as HTMLElement;
    expect(within(group).getByText('Groesse')).toBeTruthy();
    expect(within(group).getByText('Choose 1')).toBeTruthy();
    expect(within(group).queryByText('Optional')).toBeNull();
    // exactly one option is always pre-selected
    expect((within(group).getByRole('radio', { name: /Klein/ }) as HTMLInputElement).checked).toBe(true);
  });

  it('keeps the "Optional" badge on the extras row', () => {
    renderModal();
    const extras = screen.getByRole('button', { name: /Add extras/i });
    expect(within(extras).getByText('Optional')).toBeTruthy();
  });
});
