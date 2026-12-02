// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import ShopStatusBadge from './ShopStatusBadge';
import ShopIntro from './ShopIntro';
import { orderCopy } from '../../utils/orderCopy';
import type { WeeklyHours } from '../../utils/openingHours';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
const copy = orderCopy('en');
const allDay: WeeklyHours = Object.fromEntries(
  ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((d) => [d, [{ open: '00:00', close: '00:00' }]]),
) as WeeklyHours;
const never: WeeklyHours = {};

describe('ShopStatusBadge', () => {
  it('open now', () => {
    const { container } = render(<ShopStatusBadge copy={copy} openingHours={allDay} />);
    expect(container.textContent).toBe(copy.introOpen);
  });
  it('open now with a closing time', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-12T12:00:00Z'));
    const daytime = Object.fromEntries(
      ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((d) => [d, [{ open: '09:00', close: '22:00' }]]),
    ) as WeeklyHours;
    const { container } = render(<ShopStatusBadge copy={copy} openingHours={daytime} timeZone="UTC" />);
    expect(container.textContent).toBe(copy.introOpenUntil('22:00'));
  });
  it('closed by opening hours', () => {
    const { container } = render(<ShopStatusBadge copy={copy} openingHours={never} />);
    expect(container.textContent).toBe(copy.introClosedNow);
  });
  it('closed by a dated closure beats open hours', () => {
    const { container } = render(<ShopStatusBadge copy={copy} openingHours={allDay} closed />);
    expect(container.textContent).toBe(copy.introClosedNow);
  });
  it('ordering paused beats closed', () => {
    const { container } = render(<ShopStatusBadge copy={copy} openingHours={allDay} paused closed />);
    expect(container.textContent).toBe(copy.introPaused);
  });
  it('offline beats everything', () => {
    const { container } = render(<ShopStatusBadge copy={copy} openingHours={allDay} paused closed offline />);
    expect(container.textContent).toBe(copy.introOffline);
  });
  it('renders nothing without hours or flags', () => {
    const { container } = render(<ShopStatusBadge copy={copy} />);
    expect(container.textContent).toBe('');
  });
  it('German wording', () => {
    const { container } = render(<ShopStatusBadge copy={orderCopy('de')} paused />);
    expect(container.textContent).toBe(orderCopy('de').introPaused);
  });
});

describe('ShopIntro still uses the badge and has no phone language switcher', () => {
  it('shows the status and the name', () => {
    const { container, getByRole } = render(
      <ShopIntro name="Ma Pasta" logoUrl={null} overlapsHero copy={copy} offline />,
    );
    expect(getByRole('heading', { level: 1 }).textContent).toBe('Ma Pasta');
    expect(container.textContent).toContain(copy.introOffline);
    expect(container.querySelector('.sm\\:hidden')).toBeNull();
  });
  const hrs = Object.fromEntries(
    ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((d) => [d, [{ open: '09:00', close: '22:00' }]]),
  ) as WeeklyHours;
  const badge = (iso: string, props: { lastOrdersMinutes?: number; canOrderLater?: boolean }) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(iso));
    return render(<ShopStatusBadge copy={copy} openingHours={hrs} timeZone="UTC" {...props} />).container;
  };
  it('open-order-by', () => {
    const c = badge('2026-10-12T12:00:00Z', { lastOrdersMinutes: 30 });
    expect(c.textContent).toBe(copy.introOpenOrderBy('21:30'));
  });
  it('open-exact with 0 minutes', () => {
    expect(badge('2026-10-12T12:00:00Z', { lastOrdersMinutes: 0 }).textContent).toBe(copy.introOpenUntil('22:00'));
  });
  it('amber last-orders-soon, ticking down each minute', () => {
    const c = badge('2026-10-12T21:00:00Z', { lastOrdersMinutes: 10 });
    expect(c.textContent).toBe(copy.introOpenOrderBy('21:50'));
    act(() => {
      vi.advanceTimersByTime(25 * 60_000); // 21:25 → 25 min left
    });
    expect(c.textContent).toBe(copy.introLastOrdersSoon(25));
    expect(c.querySelector('span')?.className).toContain('bg-amber-100');
  });
  it('amber closing-soon with 0 minutes', () => {
    const c = badge('2026-10-12T21:48:00Z', { lastOrdersMinutes: 0 });
    expect(c.textContent).toBe(copy.introClosingSoon(12));
    expect(c.querySelector('span')?.className).toContain('bg-amber-100');
  });
  it('after-last-orders without canOrderLater', () => {
    const c = badge('2026-10-12T21:40:00Z', { lastOrdersMinutes: 30 });
    expect(c.textContent).toBe(copy.introOrdersClosed('22:00'));
    expect(c.querySelector('span')?.className).toContain('bg-gray-100');
  });
  it('after-last-orders with canOrderLater', () => {
    const c = badge('2026-10-12T21:40:00Z', { lastOrdersMinutes: 30, canOrderLater: true });
    expect(c.textContent).toBe(copy.introOrdersClosedCanOrderLater('22:00'));
  });
  it('without lastOrdersMinutes shows the plain until text', () => {
    expect(badge('2026-10-12T21:40:00Z', {}).textContent).toBe(copy.introOpenUntil('22:00'));
  });
});
