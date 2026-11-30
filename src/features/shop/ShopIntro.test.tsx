// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import ShopIntro from './ShopIntro';
import { orderCopy } from '../../utils/orderCopy';

afterEach(cleanup);

function renderIntro(props: Partial<React.ComponentProps<typeof ShopIntro>> = {}) {
  return render(
    <ShopIntro name="Ma Pasta" logoUrl="/logo.png" overlapsHero copy={orderCopy('en')} {...props} />,
  );
}
const badge = (c: HTMLElement) => c.querySelector('section div.rounded-full') as HTMLElement;

describe('ShopIntro logo badge', () => {
  it('phone size/ring/overlap, with md: classes unchanged', () => {
    const { container } = renderIntro();
    const cls = badge(container).className;
    for (const c of ['h-[52px]', 'w-[52px]', 'border-[3px]', '-mt-[12px]', 'md:h-28', 'md:w-28', 'md:border-4', 'md:-mt-[42px]']) {
      expect(cls.split(/\s+/)).toContain(c);
    }
    expect(cls).not.toContain('88px');
    expect(cls).not.toContain('-mt-[56px]');
  });

  it('initials fallback uses text-lg on phones and md:text-3xl', () => {
    const { container } = renderIntro({ logoUrl: null });
    const span = badge(container).querySelector('span') as HTMLElement;
    expect(span.textContent).toBe('MA');
    expect(span.className).toContain('text-lg');
    expect(span.className).toContain('md:text-3xl');
    expect(span.className).not.toContain('text-2xl');
  });

  it('banner off: no negative margin at all', () => {
    const { container } = renderIntro({ overlapsHero: false });
    const cls = badge(container).className;
    expect(cls).not.toContain('-mt-[12px]');
    expect(cls).not.toContain('-mt-[56px]');
    expect(cls).not.toMatch(/(^|\s)-?md:-mt|(^|\s)-mt-/);
  });

  it('long shop name renders in full', () => {
    const name = 'Ristorante Pizzeria Da Giuseppe e Figli Sul Lago Maggiore';
    renderIntro({ name, logoUrl: null });
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(name);
  });
});
