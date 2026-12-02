import { describe, expect, it } from 'vitest';
import { lastOrdersCountdown, closedCheckoutLines, closureReopenText, nextOpeningAfterClosure, type ShopClosure, type WeeklyHours } from './openingHours';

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
    const b = closure('2026-10-12T12:00:00+02:00', '2026-10-12T23:00:00+02:00'); // ends after closing
    const r = nextOpeningAfterClosure(HOURS, [a, b], new Date(a.end), TZ);
    expect(r?.toISOString()).toBe('2026-10-13T15:00:00.000Z'); // tomorrow 17:00, not today's
  });

  it('reopens at the end of a back-to-back closure that itself ends inside the open window', () => {
    const a = closure('2026-10-12T09:00:00+02:00', '2026-10-12T12:00:00+02:00');
    const b = closure('2026-10-12T12:00:00+02:00', '2026-10-12T20:00:00+02:00');
    const r = nextOpeningAfterClosure(HOURS, [a, b], new Date(a.end), TZ);
    expect(r?.toISOString()).toBe('2026-10-12T18:00:00.000Z'); // 20:00 Berlin, already open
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

  it('reopens exactly at closure end when it ends inside a 23:59 all-day window', () => {
    const all = { open: '00:00', close: '23:59' };
    const h: WeeklyHours = { mon: [all], tue: [all], wed: [all], thu: [all], fri: [all], sat: [all], sun: [all] };
    const c = closure('2026-10-12T10:00:00+02:00', '2026-10-12T18:53:00+02:00');
    expect(nextOpeningAfterClosure(h, [c], new Date(c.end), TZ)?.toISOString()).toBe('2026-10-12T16:53:00.000Z');
  });

  it('reopens at closure end inside a window spanning midnight', () => {
    const night = [{ open: '22:00', close: '02:00' }];
    const h: WeeklyHours = { mon: night, tue: night, wed: night, thu: night, fri: night, sat: night, sun: night };
    const c = closure('2026-10-12T20:00:00+02:00', '2026-10-13T01:00:00+02:00');
    expect(nextOpeningAfterClosure(h, [c], new Date(c.end), TZ)?.toISOString()).toBe('2026-10-12T23:00:00.000Z');
  });

  it('reopens at closure end on a 24h day (open === close)', () => {
    const full = [{ open: '00:00', close: '00:00' }];
    const h: WeeklyHours = { mon: full, tue: full, wed: full, thu: full, fri: full, sat: full, sun: full };
    const c = closure('2026-10-12T09:00:00+02:00', '2026-10-12T14:30:00+02:00');
    expect(nextOpeningAfterClosure(h, [c], new Date(c.end), TZ)?.toISOString()).toBe('2026-10-12T12:30:00.000Z');
  });

  it('does not reopen at closure end when it falls exactly at closing time', () => {
    const c = closure('2026-10-12T18:00:00+02:00', '2026-10-12T22:00:00+02:00');
    expect(nextOpeningAfterClosure(HOURS, [c], new Date(c.end), TZ)?.toISOString()).toBe('2026-10-13T15:00:00.000Z');
  });

  it('skips a back-to-back closure that starts as the first ends inside an open window', () => {
    const a = closure('2026-10-12T16:00:00+02:00', '2026-10-12T19:00:00+02:00');
    const b = closure('2026-10-12T19:00:00+02:00', '2026-10-12T21:00:00+02:00');
    // 21:00 is still inside 17:00-22:00, so reopening is the second closure's end
    expect(nextOpeningAfterClosure(HOURS, [a, b], new Date(a.end), TZ)?.toISOString()).toBe('2026-10-12T19:00:00.000Z');
    const b2 = closure('2026-10-12T19:00:00+02:00', '2026-10-12T23:00:00+02:00');
    expect(nextOpeningAfterClosure(HOURS, [a, b2], new Date(a.end), TZ)?.toISOString()).toBe('2026-10-13T15:00:00.000Z');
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

describe('closedCheckoutLines', () => {
  const now = new Date('2026-10-12T10:00:00+02:00'); // Monday
  const cw = {
    closedNow: 'CLOSED',
    ...words,
    opensAt: (inDays: number, day: string, t: string) => `opens ${inDays} ${day} ${t}`,
    weekdayLong: { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' },
  };
  const lines = (
    c: ShopClosure | null,
    byHours: boolean,
    hours: WeeklyHours | undefined,
    nextOpen: { inDays: number; day: 'mon'; time: string } | null = null,
  ) => closedCheckoutLines(c, byHours, hours, c ? [c] : undefined, nextOpen, now, TZ, cw, 'en-GB');

  it('closure with reason + reopening later today', () => {
    const c = { ...closure('2026-10-12T09:00:00+02:00', '2026-10-12T12:00:00+02:00'), reason: 'Party' };
    expect(lines(c, false, HOURS)).toEqual(['CLOSED', 'Party', 'today 17:00']);
  });

  it('closure with reason + reopening tomorrow', () => {
    const c = { ...closure('2026-10-12T09:00:00+02:00', '2026-10-12T23:00:00+02:00'), reason: 'Party' };
    expect(lines(c, false, HOURS)).toEqual(['CLOSED', 'Party', 'tomorrow 17:00']);
  });

  it('closure with reason + reopening on a later date', () => {
    const c = { ...closure('2026-10-12T09:00:00+02:00', '2026-10-20T08:00:00+02:00'), reason: '  Holiday ' };
    expect(lines(c, false, HOURS)).toEqual(['CLOSED', 'Holiday', 'on 20 Oct 17:00']);
  });

  it('closure with reason but no computable reopening', () => {
    const c = { ...closure('2026-10-12T09:00:00+02:00', '2026-10-12T12:00:00+02:00'), reason: 'Party' };
    expect(lines(c, false, {})).toEqual(['CLOSED', 'Party']);
    expect(lines(c, false, undefined)).toEqual(['CLOSED', 'Party']);
  });

  it('closure without a reason but a reopening', () => {
    const c = closure('2026-10-12T09:00:00+02:00', '2026-10-12T12:00:00+02:00');
    expect(lines(c, false, HOURS)).toEqual(['CLOSED', 'today 17:00']);
  });

  it('blank reason is skipped', () => {
    const c = { ...closure('2026-10-12T09:00:00+02:00', '2026-10-12T12:00:00+02:00'), reason: '   ' };
    expect(lines(c, false, HOURS)).toEqual(['CLOSED', 'today 17:00']);
  });

  it('outside hours, no closure, with a reopening', () => {
    expect(lines(null, true, HOURS, { inDays: 1, day: 'mon', time: '17:00' })).toEqual(['CLOSED', 'opens 1 Monday 17:00']);
  });

  it('outside hours, no closure, no computable reopening', () => {
    expect(lines(null, true, {}, null)).toEqual(['CLOSED']);
  });

  it('neither closure nor outside hours: just the base sentence', () => {
    expect(lines(null, false, HOURS, { inDays: 1, day: 'mon', time: '17:00' })).toEqual(['CLOSED']);
  });
});

describe('lastOrdersCountdown', () => {
  // HOURS: 17:00–22:00 daily, Berlin (CEST, UTC+2). 22:00 Berlin = 20:00Z.
  const at = (iso: string) => new Date(iso);
  it('counts down inside the window, rounded up', () => {
    // 21:20:30 Berlin, last orders 21:30 → 9.5 min → 10
    expect(lastOrdersCountdown(HOURS, 30, at('2026-10-12T19:20:30Z'), TZ)).toBe(10);
  });
  it('is null when too early, after the cutoff, closed, or no cutoff set', () => {
    expect(lastOrdersCountdown(HOURS, 30, at('2026-10-12T18:00:00Z'), TZ)).toBeNull(); // 20:00, 90 min away
    expect(lastOrdersCountdown(HOURS, 30, at('2026-10-12T19:45:00Z'), TZ)).toBeNull(); // 21:45, past 21:30
    expect(lastOrdersCountdown(HOURS, 30, at('2026-10-12T10:00:00Z'), TZ)).toBeNull(); // closed
    expect(lastOrdersCountdown(HOURS, 0, at('2026-10-12T19:20:00Z'), TZ)).toBeNull();
    expect(lastOrdersCountdown(HOURS, undefined, at('2026-10-12T19:20:00Z'), TZ)).toBeNull();
  });
  it('handles a close after midnight', () => {
    const late: WeeklyHours = { mon: [{ open: '18:00', close: '01:00' }] };
    // Mon 23:50 Berlin, last orders 00:30 → 40 min: outside window; 00:10 Tue is yesterday's window
    expect(lastOrdersCountdown(late, 30, at('2026-10-12T21:50:00Z'), TZ)).toBeNull();
    expect(lastOrdersCountdown(late, 30, at('2026-10-12T22:20:00Z'), TZ)).toBe(10); // Tue 00:20 → cutoff 00:30
  });
  it('is null for round-the-clock days', () => {
    const all: WeeklyHours = { mon: [{ open: '00:00', close: '00:00' }] };
    expect(lastOrdersCountdown(all, 30, at('2026-10-12T10:00:00Z'), TZ)).toBeNull();
  });
});
