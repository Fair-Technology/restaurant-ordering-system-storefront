// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { store } from '../store';
import NavBar from './NavBar';

afterEach(cleanup);

function renderBar(props: Partial<React.ComponentProps<typeof NavBar>> = {}) {
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <NavBar shopName="Ma Pasta" shopId="ma-pasta" logoUrl={null} {...props} />
      </MemoryRouter>
    </Provider>,
  );
}
const visibleName = (c: HTMLElement) =>
  Array.from(c.querySelectorAll('header span')).find((s) => s.textContent === 'Ma Pasta' && !s.classList.contains('sr-only'));

describe('NavBar logo/name rule', () => {
  it('logo without the name in it: logo and name', () => {
    const { container } = renderBar({ logoUrl: '/l.png', logoIncludesName: false });
    expect(container.querySelector('img')).not.toBeNull();
    expect(visibleName(container)).toBeTruthy();
  });
  it('logo with the name in it: logo only, name hidden visually', () => {
    const { container } = renderBar({ logoUrl: '/l.png', logoIncludesName: true });
    expect(container.querySelector('img')).not.toBeNull();
    expect(visibleName(container)).toBeUndefined();
  });
  it('no logo: initials and name even when logoIncludesName is true', () => {
    const { container } = renderBar({ logoUrl: null, logoIncludesName: true });
    expect(container.querySelector('[role="img"]')?.textContent).toBe('MA');
    expect(visibleName(container)).toBeTruthy();
  });
});

describe('NavBar long shop name', () => {
  const longName = 'A Very Long Shop Name That Would Wrap On Phones';
  const findName = (c: HTMLElement) =>
    Array.from(c.querySelectorAll('header span')).find((s) => s.textContent === longName && !s.classList.contains('sr-only'));
  it('is left-aligned next to the mark', () => {
    const { container } = renderBar({ shopName: longName });
    const el = findName(container);
    expect(el).toBeTruthy();
    expect(el!.classList.contains('text-left')).toBe(true);
    expect(el!.classList.contains('line-clamp-2')).toBe(true);
  });
  it('renders the full name (clamped by CSS only)', () => {
    const { container } = renderBar({ shopName: longName });
    expect(findName(container)?.textContent).toBe(longName);
  });
});

describe('NavBar compact bar (banner off)', () => {
  const shopInfo = { address: { street: 'Hauptstr. 1', city: 'Berlin' }, offline: true };

  it('shows address and badge, and the name is the h1', () => {
    renderBar({ compact: true, compactHeading: true, shopInfo });
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Ma Pasta');
    expect(screen.getByTestId('compact-address').textContent).toBe('Hauptstr. 1, Berlin');
    expect(screen.getByTestId('compact-status').textContent).toBe('Offline');
    expect(screen.getByTestId('compact-info-line').textContent).toContain('Hauptstr. 1, Berlin');
  });

  it('logo-only keeps the name in an sr-only h1', () => {
    renderBar({ compact: true, compactHeading: true, shopInfo, logoUrl: '/l.png', logoIncludesName: true });
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1.textContent).toBe('Ma Pasta');
    expect(h1.classList.contains('sr-only')).toBe(true);
  });

  it('has no h1 and no compact bar when the banner is on', () => {
    renderBar({ shopInfo });
    expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
    expect(screen.queryByTestId('compact-info-line')).toBeNull();
  });

  it('has no phone language switcher inline; the hamburger works with the cart hidden', async () => {
    renderBar({ compact: true, shopInfo, hideCart: true });
    expect(screen.queryByLabelText('Cart')).toBeNull();
    await userEvent.click(screen.getByTestId('nav-menu-button'));
    expect(screen.getByTestId('nav-menu-panel')).toBeTruthy();
  });
});
