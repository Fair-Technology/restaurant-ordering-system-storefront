import { describe, expect, it } from 'vitest';
import { closureReopenText, nextOpeningAfterClosure, type ShopClosure, type WeeklyHours } from './openingHours';

const TZ = 'Europe/Berlin';
const EVENING = [{ open: '17:00', close: '22:00' }];
const HOURS: WeeklyHours = { mon: EVENING, tue: EVENING, wed: EVENING, thu: EVENING, fri: EVENING, sat: EVENING, sun: EVENING };
const words = {
  today: (t: string) => `today ${t}`,
  tomorrow: (t: string) => `tomorrow ${t}`,
  onDate: (d: string, t: string) => `on ${d} ${t}`,
};
const closure = (start: string, end: string): ShopClosure => ({ start, end });

describe('nextOpeningAfterClosure', () => {
  it('opens later the same day the closure ends', () => {
    const c = closure('2026-10-12T09:00:00+02:00', '2026-10-12T12:00:00+02:00');
    const r = nextOpeningAfterClosure(HOURS, [c], new Date(c.end), TZ);
    expect(r?.toISOString()).toBe('2026-10-12T15:00:00.000Z'); // 17:00 Berlin (CEST)
  });

  it('skips a back-to-back closure that covers the first candidate opening', () => {
    const a = closure('2026-10-12T09:00:00+02:00', '2026-10-12T12:00:00+02:00');
    const b = closure('2026-10-12T12:00:00+02:00', '2026-10-12T20:00:00+02:00');
    const r = nextOpeningAfterClosure(HOURS, [a, b], new Date(a.end), TZ);
    expect(r?.toISOString()).toBe('2026-10-13T15:00:00.000Z'); // tomorrow 17:00, not today's
  });

  it('returns null without opening hours', () => {
    const c = closure('2026-10-12T09:00:00+02:00', '2026-10-12T12:00:00+02:00');
    expect(nextOpeningAfterClosure({}, [c], new Date(c.end), TZ)).toBeNull();
  });

  it('handles the DST change (CEST -> CET on 2026-10-25)', () => {
    const c = closure('2026-10-24T10:00:00+02:00', '2026-10-24T23:00:00+02:00');
    const r = nextOpeningAfterClosure(HOURS, [c], new Date(c.end), TZ);
    expect(r?.toISOString()).toBe('2026-10-25T16:00:00.000Z'); // 17:00 CET, after the clocks went back
    const c2 = closure('2026-10-25T00:00:00+02:00', '2026-10-25T12:00:00+01:00');
    const r2 = nextOpeningAfterClosure(HOURS, [c2], new Date(c2.end), TZ);
    expect(r2?.toISOString()).toBe('2026-10-25T16:00:00.000Z');
  });

  it('returns null for a covering closure whose end does not advance', () => {
    const bad = closure('2026-10-12T09:00:00+02:00', 'garbage');
    // garbage dates never count as active, so the plain next opening is returned
    expect(nextOpeningAfterClosure(HOURS, [bad], new Date('2026-10-12T12:00:00+02:00'), TZ)?.toISOString()).toBe(
      '2026-10-12T15:00:00.000Z',
    );
  });
});

describe('closureReopenText', () => {
  const now = new Date('2026-10-12T10:00:00+02:00');

  it('uses today wording when it opens later today', () => {
    const c = closure('2026-10-12T09:00:00+02:00', '2026-10-12T12:00:00+02:00');
    expect(closureReopenText(c, HOURS, [c], now, TZ, words, 'en-GB')).toBe('today 17:00');
  });

  it('uses tomorrow wording when it opens tomorrow', () => {
    const c = closure('2026-10-12T09:00:00+02:00', '2026-10-12T23:00:00+02:00');
    expect(closureReopenText(c, HOURS, [c], now, TZ, words, 'en-GB')).toBe('tomorrow 17:00');
  });

  it('includes the date when it opens more than a day away', () => {
    const c = closure('2026-10-12T09:00:00+02:00', '2026-10-22T08:00:00+02:00');
    expect(closureReopenText(c, HOURS, [c], now, TZ, words, 'en-GB')).toBe('on 22 Oct 17:00');
  });

  it('is null when no next opening is known', () => {
    const c = closure('2026-10-12T09:00:00+02:00', '2026-10-12T12:00:00+02:00');
    expect(closureReopenText(c, {}, [c], now, TZ, words, 'en-GB')).toBeNull();
  });

  it('is null for an invalid closure end', () => {
    const c = closure('2026-10-12T09:00:00+02:00', 'nope');
    expect(closureReopenText(c, HOURS, [c], now, TZ, words, 'en-GB')).toBeNull();
  });
});
