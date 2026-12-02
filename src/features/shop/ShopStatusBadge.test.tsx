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
  it('shows the last-orders countdown and ticks down', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-12T21:20:00Z'));
    const hrs = Object.fromEntries(
      ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((d) => [d, [{ open: '09:00', close: '22:00' }]]),
    ) as WeeklyHours;
    const { container } = render(
      <ShopStatusBadge copy={copy} openingHours={hrs} timeZone="UTC" lastOrdersMinutes={30} />,
    );
    expect(container.textContent).toBe(copy.introLastOrders(10));
    act(() => {
      vi.advanceTimersByTime(5 * 60_000);
    });
    expect(container.textContent).toBe(copy.introLastOrders(5));
  });
  it('without lastOrdersMinutes shows the plain until text', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-12T21:20:00Z'));
    const hrs = Object.fromEntries(
      ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((d) => [d, [{ open: '09:00', close: '22:00' }]]),
    ) as WeeklyHours;
    const { container } = render(<ShopStatusBadge copy={copy} openingHours={hrs} timeZone="UTC" />);
    expect(container.textContent).toBe(copy.introOpenUntil('22:00'));
  });
});
