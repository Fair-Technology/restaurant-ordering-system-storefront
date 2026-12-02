import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { statusOf } from './HomePage';
import { siteCopy } from '../utils/siteCopy';
import type { PublicShopSummary } from '../api/publicShopEndpoints';
import type { WeeklyHours } from '../utils/openingHours';

const copy = siteCopy('en');
const TZ = 'Europe/Berlin';
// 2026-10-12 is a Monday (CEST, UTC+2)
const at = (iso: string) => vi.setSystemTime(new Date(iso));

const shop = (over: Partial<PublicShopSummary>): PublicShopSummary =>
  ({ timezone: TZ, closures: [], ordersPaused: false, openingHours: {}, ...over }) as unknown as PublicShopSummary;
const every = (slot: { open: string; close: string }): WeeklyHours =>
  Object.fromEntries(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((d) => [d, [slot]])) as WeeklyHours;

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('HomePage statusOf', () => {
  it('open with a closing time', () => {
    at('2026-10-12T10:00:00+02:00');
    expect(statusOf(shop({ openingHours: every({ open: '09:00', close: '22:00' }) }), copy)).toEqual({
      text: copy.homeOpenUntil('22:00'),
      open: true,
    });
  });
  it('open round the clock', () => {
    at('2026-10-12T10:00:00+02:00');
    expect(statusOf(shop({ openingHours: every({ open: '00:00', close: '00:00' }) }), copy)).toEqual({
      text: copy.homeOpen,
      open: true,
    });
  });
  it('closed, next opening later today', () => {
    at('2026-10-12T08:00:00+02:00');
    expect(statusOf(shop({ openingHours: every({ open: '11:00', close: '22:00' }) }), copy)?.text).toBe(
      copy.homeClosedNext('11:00'),
    );
  });
  it('closed, next opening on another day', () => {
    at('2026-10-12T23:00:00+02:00');
    const r = statusOf(shop({ openingHours: { tue: [{ open: '11:00', close: '22:00' }] } }), copy);
    expect(r).toEqual({ text: copy.homeClosedNextDay(copy.homeDayShort.tue, '11:00'), open: false });
  });
  it('closed, no opening in the coming week', () => {
    at('2026-10-12T10:00:00+02:00');
    expect(statusOf(shop({ openingHours: { mon: [] } }), copy)).toEqual({ text: copy.homeClosedNoNext, open: false });
  });
  it('active closure wins over hours', () => {
    at('2026-10-12T10:00:00+02:00');
    const closures = [{ start: '2026-10-12T00:00:00+02:00', end: '2026-10-13T00:00:00+02:00' }];
    expect(statusOf(shop({ closures, openingHours: every({ open: '09:00', close: '22:00' }) }), copy)).toEqual({
      text: copy.homeClosed,
      open: false,
    });
  });
  it('ordersPaused', () => {
    at('2026-10-12T10:00:00+02:00');
    expect(statusOf(shop({ ordersPaused: true, openingHours: every({ open: '09:00', close: '22:00' }) }), copy)?.text).toBe(
      copy.homePaused,
    );
  });
  it('window spanning midnight still reads open with the Friday closing time', () => {
    at('2026-10-17T00:30:00+02:00'); // Saturday just after midnight
    expect(statusOf(shop({ openingHours: { fri: [{ open: '23:00', close: '02:00' }] } }), copy)).toEqual({
      text: copy.homeOpenUntil('02:00'),
      open: true,
    });
  });
  it('open, inside the last-orders window: countdown', () => {
    at('2026-10-12T21:20:00+02:00');
    expect(
      statusOf(shop({ openingHours: every({ open: '09:00', close: '22:00' }), lastOrdersMinutes: 30 }), copy),
    ).toEqual({ text: copy.homeLastOrders(10), open: true });
  });
  it('open, last orders far off: plain until text', () => {
    at('2026-10-12T12:00:00+02:00');
    expect(
      statusOf(shop({ openingHours: every({ open: '09:00', close: '22:00' }), lastOrdersMinutes: 30 }), copy)?.text,
    ).toBe(copy.homeOpenUntil('22:00'));
  });
});
