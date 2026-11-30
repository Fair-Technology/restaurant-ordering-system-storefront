// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import NavMenu from './NavMenu';

afterEach(cleanup);

const Where = () => <p data-testid="where">{useLocation().pathname}</p>;

function setup(props: Partial<React.ComponentProps<typeof NavMenu>> = {}) {
  const onChange = vi.fn();
  render(
    <MemoryRouter initialEntries={['/shops/ma-pasta']}>
      <button data-testid="before">before</button>
      <NavMenu
        slug="ma-pasta"
        shopName="Ma Pasta"
        pageLang="en"
        language={{ languages: ['de', 'en'], current: 'en', onChange }}
        address={{ street: 'Hauptstr. 1', postcode: '10115', city: 'Berlin' }}
        hasHours
        {...props}
      />
      <Routes>
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  );
  return { onChange, button: screen.getByTestId('nav-menu-button') };
}

describe('NavMenu', () => {
  it('is closed until the hamburger is pressed, then shows the sections in order', async () => {
    const { button } = setup();
    expect(screen.queryByTestId('nav-menu-panel')).toBeNull();
    await userEvent.click(button);
    const panel = screen.getByTestId('nav-menu-panel');
    const headings = Array.from(panel.querySelectorAll('h2')).map((h) => h.textContent);
    expect(headings).toEqual(['Language', 'Restaurant', 'Legal']);
    expect(Array.from(panel.querySelectorAll('li')).map((l) => l.textContent)).toEqual([
      'Opening hours',
      'Get directions',
      'Legal notice',
      'Terms',
      'Withdrawal policy',
      'Privacy',
      'Report illegal content',
    ]);
    expect(screen.getByText('Deutsch')).toBeTruthy();
    expect(screen.getByText('English').getAttribute('aria-pressed')).toBe('true');
  });

  it('has no phone number', async () => {
    const { button } = setup();
    await userEvent.click(button);
    const panel = screen.getByTestId('nav-menu-panel');
    expect(panel.querySelector('a[href^="tel:"]')).toBeNull();
  });

  it('Escape closes and focus returns to the hamburger', async () => {
    const { button } = setup();
    await userEvent.click(button);
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByTestId('nav-menu-panel')).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it('tapping outside the panel closes it', async () => {
    const { button } = setup();
    await userEvent.click(button);
    await userEvent.click(screen.getByTestId('nav-menu-backdrop'));
    expect(screen.queryByTestId('nav-menu-panel')).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it('the close button closes it', async () => {
    const { button } = setup();
    await userEvent.click(button);
    await userEvent.click(screen.getByTestId('nav-menu-close'));
    expect(screen.queryByTestId('nav-menu-panel')).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it('keeps Tab and Shift+Tab inside the panel', async () => {
    const { button } = setup();
    await userEvent.click(button);
    const panel = screen.getByTestId('nav-menu-panel');
    const items = Array.from(panel.querySelectorAll<HTMLElement>('a[href], button'));
    // jsdom has no layout, so the focus trap's visibility check needs rects
    items.forEach((el) => (el.getClientRects = () => [{}] as unknown as DOMRectList));
    items[items.length - 1].focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(items[0]);
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(items[items.length - 1]);
    expect(panel.contains(document.activeElement)).toBe(true);
  });

  it('picking a language applies it and closes', async () => {
    const { button, onChange } = setup();
    await userEvent.click(button);
    await userEvent.click(screen.getByTestId('nav-menu-language-de'));
    expect(onChange).toHaveBeenCalledWith('de');
    expect(screen.queryByTestId('nav-menu-panel')).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it('a legal link navigates and closes', async () => {
    const { button } = setup();
    await userEvent.click(button);
    await userEvent.click(screen.getByText('Terms'));
    expect(screen.getByTestId('where').textContent).toBe('/shops/ma-pasta/legal/terms');
    expect(screen.queryByTestId('nav-menu-panel')).toBeNull();
  });

  it('the report link goes to /report', async () => {
    const { button } = setup();
    await userEvent.click(button);
    await userEvent.click(screen.getByText('Report illegal content'));
    expect(screen.getByTestId('where').textContent).toBe('/shops/ma-pasta/report');
  });

  it('directions is a maps link and closes the panel', async () => {
    const { button } = setup();
    await userEvent.click(button);
    const a = screen.getByTestId('nav-menu-directions') as HTMLAnchorElement;
    expect(a.href).toContain('google.com/maps/dir');
    a.addEventListener('click', (e) => e.preventDefault());
    await userEvent.click(a);
    expect(screen.queryByTestId('nav-menu-panel')).toBeNull();
  });

  it('omits the Language section for one language and Restaurant without hours/address', async () => {
    const { button } = setup({
      language: { languages: ['en'], current: 'en', onChange: () => {} },
      hasHours: false,
      address: undefined,
    });
    await userEvent.click(button);
    const headings = Array.from(screen.getByTestId('nav-menu-panel').querySelectorAll('h2')).map((h) => h.textContent);
    expect(headings).toEqual(['Legal']);
  });

  it('German wording', async () => {
    const { button } = setup({ pageLang: 'de' });
    await userEvent.click(button);
    expect(screen.getByText('Rechtliches')).toBeTruthy();
    expect(screen.getByText('Impressum')).toBeTruthy();
  });
});
