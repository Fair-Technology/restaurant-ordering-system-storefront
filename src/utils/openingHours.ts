export const WEEK_DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export type WeekDay = (typeof WEEK_DAYS)[number];
export type WeeklyHours = Partial<Record<WeekDay, Array<{ open: string; close: string }>>>;

export interface HoursWords {
  dayShort: Record<WeekDay, string>;
  daily: string;
  closed: string;
  allDay: string;
}

/** One day's hours as text: "11:30 – 21:00", several windows joined, closed, or open all day. */
function dayText(slots: Array<{ open: string; close: string }> | undefined, w: HoursWords): string {
  if (!slots || slots.length === 0) return w.closed;
  if (slots.length === 1 && slots[0].open === slots[0].close) return w.allDay; // 00:00–00:00 = round the clock
  return slots.map((s) => `${s.open} – ${s.close}`).join(', ');
}

/**
 * Weekly hours as footer lines, with neighbouring days that share the same hours
 * grouped: "Mo – Sa: 11:30 – 21:00", "So: Ruhetag". Seven equal days become one
 * "Täglich" line.
 */
export function hoursLines(hours: WeeklyHours, w: HoursWords): string[] {
  const texts = WEEK_DAYS.map((d) => dayText(hours[d], w));
  if (texts.every((t) => t === texts[0])) return [`${w.daily}: ${texts[0]}`];
  const lines: string[] = [];
  let start = 0;
  for (let i = 1; i <= WEEK_DAYS.length; i++) {
    if (i < WEEK_DAYS.length && texts[i] === texts[start]) continue;
    const from = w.dayShort[WEEK_DAYS[start]];
    const to = w.dayShort[WEEK_DAYS[i - 1]];
    lines.push(`${start === i - 1 ? from : `${from} – ${to}`}: ${texts[start]}`);
    start = i;
  }
  return lines;
}

/** Google Maps directions to the address; opens the app on phones. Nothing is loaded until tapped. */
export function routeUrl(address: { street?: string; postcode?: string; city?: string; country?: string }): string | null {
  const place = [address.street, [address.postcode, address.city].filter(Boolean).join(' '), address.country]
    .map((p) => p?.trim())
    .filter(Boolean)
    .join(', ');
  if (!address.street?.trim() || !place) return null;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place)}`;
}

/** "069 / 2028 4438" → "tel:06920284438" */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

const toMinutes = (hhmm: string): number => {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

/**
 * Whether the shop is open at `now` (in `timeZone`, or the browser's zone) and until when.
 * Handles windows that run past midnight (close before open, counted from the day they start)
 * and round-the-clock days (open === close).
 */
export function openState(
  hours: WeeklyHours,
  now: Date = new Date(),
  timeZone?: string,
): { open: boolean; until?: string } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const day = (parts.find((p) => p.type === 'weekday')?.value ?? '').toLowerCase().slice(0, 3) as WeekDay;
  const idx = WEEK_DAYS.indexOf(day);
  if (idx < 0) return { open: false };
  const minutes = toMinutes(`${parts.find((p) => p.type === 'hour')?.value}:${parts.find((p) => p.type === 'minute')?.value}`);

  // A window from yesterday that runs past midnight
  for (const s of hours[WEEK_DAYS[(idx + 6) % 7]] ?? []) {
    const o = toMinutes(s.open);
    const c = toMinutes(s.close);
    if (c < o && minutes < c) return { open: true, until: s.close };
  }
  for (const s of hours[day] ?? []) {
    const o = toMinutes(s.open);
    const c = toMinutes(s.close);
    if (o === c) return { open: true }; // round the clock
    if (c < o ? minutes >= o : minutes >= o && minutes < c) return { open: true, until: s.close };
  }
  return { open: false };
}

/**
 * When the shop next opens after `now` (in `timeZone`): days from today (0 = later today)
 * plus that day and the opening time. Null when no opening is set in the coming week.
 */
export function nextOpening(
  hours: WeeklyHours,
  now: Date = new Date(),
  timeZone?: string,
): { inDays: number; day: WeekDay; time: string } | null {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const today = (parts.find((p) => p.type === 'weekday')?.value ?? '').toLowerCase().slice(0, 3) as WeekDay;
  const idx = WEEK_DAYS.indexOf(today);
  if (idx < 0) return null;
  const minutes = toMinutes(`${parts.find((p) => p.type === 'hour')?.value}:${parts.find((p) => p.type === 'minute')?.value}`);

  for (let inDays = 0; inDays <= 7; inDays++) {
    const day = WEEK_DAYS[(idx + inDays) % 7];
    const opens = (hours[day] ?? [])
      .map((s) => s.open)
      .filter((o) => inDays > 0 || toMinutes(o) > minutes)
      .sort((a, b) => toMinutes(a) - toMinutes(b));
    if (opens.length) return { inDays, day, time: opens[0] };
  }
  return null;
}

export interface ShopClosure {
  id?: string;
  start: string;
  end: string;
  reason?: string;
}

/** The closure whose window contains `now` (start <= now < end), or null. */
export function activeClosure(closures: ShopClosure[] | undefined, now: Date = new Date()): ShopClosure | null {
  if (!closures?.length) return null;
  const t = now.getTime();
  for (const c of closures) {
    const s = Date.parse(c.start);
    const e = Date.parse(c.end);
    if (Number.isFinite(s) && Number.isFinite(e) && s <= t && t < e) return c;
  }
  return null;
}

/** Wall-clock date+time in `timeZone` -> the UTC instant it represents (handles DST). */
function zonedTimeToUtc(y: number, m: number, day: number, hh: number, mm: number, timeZone?: string): Date {
  const target = Date.UTC(y, m - 1, day, hh, mm);
  let guess = new Date(target);
  if (!timeZone) return guess;
  for (let i = 0; i < 2; i++) {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
    }).formatToParts(guess);
    const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
    const asIfUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'));
    guess = new Date(target - (asIfUtc - guess.getTime()));
  }
  return guess;
}

const calendarParts = (d: Date, timeZone?: string) => {
  const [y, m, day] = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(d)
    .split('-')
    .map(Number);
  return { y, m, day };
};

/**
 * The reopening instant after `closureEnd`: `closureEnd` itself when it already falls inside an
 * opening window, otherwise the next window start. Skips forward through any further closure that is
 * already active right when the previous one ends (back-to-back closures). Returns the absolute
 * instant, or null when no opening is known within the data given (no opening hours set, or a
 * closure with a bad/non-advancing `end`).
 */
export function nextOpeningAfterClosure(
  hours: WeeklyHours,
  closures: ShopClosure[] | undefined,
  closureEnd: Date,
  timeZone?: string,
): Date | null {
  let from = closureEnd;
  const guardLimit = Math.max(10, (closures?.length ?? 0) + 5);
  const advancePast = (covering: ShopClosure): Date | null => {
    const end = new Date(covering.end);
    if (!Number.isFinite(end.getTime()) || end.getTime() <= from.getTime()) return null;
    return end;
  };
  for (let i = 0; i < guardLimit; i++) {
    const coveringNow = activeClosure(closures, from);
    if (coveringNow) {
      const end = advancePast(coveringNow);
      if (!end) return null;
      from = end;
      continue;
    }
    // Already inside an opening window (incl. midnight-spanning / 24h days): reopens right now.
    if (openState(hours, from, timeZone).open) return from;
    const next = nextOpening(hours, from, timeZone);
    if (!next) return null;
    const { y, m, day } = calendarParts(from, timeZone);
    const anchor = new Date(Date.UTC(y, m - 1, day) + next.inDays * 86_400_000);
    const [hh, mm] = next.time.split(':').map(Number);
    const instant = zonedTimeToUtc(anchor.getUTCFullYear(), anchor.getUTCMonth() + 1, anchor.getUTCDate(), hh, mm, timeZone);
    const covering = activeClosure(closures, instant);
    if (!covering) return instant;
    const end = advancePast(covering);
    if (!end) return null;
    from = end;
  }
  return null;
}

/**
 * Display text for "when it opens again" after the closure active now ends. "today"/"tomorrow"
 * reuse the caller's existing wording (unambiguous); further away includes the calendar date,
 * since a closure can run for weeks and a weekday name alone would be ambiguous. Null when no
 * next opening is known (add nothing in that case).
 */
export function closureReopenText(
  closure: ShopClosure,
  hours: WeeklyHours,
  closures: ShopClosure[] | undefined,
  now: Date,
  timeZone: string | undefined,
  words: { today: (time: string) => string; tomorrow: (time: string) => string; onDate: (date: string, time: string) => string },
  locale: string,
): string | null {
  const closureEnd = new Date(closure.end);
  if (!Number.isFinite(closureEnd.getTime())) return null;
  const opensAt = nextOpeningAfterClosure(hours, closures, closureEnd, timeZone);
  if (!opensAt) return null;
  const dayKey = (d: Date) =>
    new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  const daysFromNow = Math.round((Date.parse(dayKey(opensAt)) - Date.parse(dayKey(now))) / 86_400_000);
  const time = new Intl.DateTimeFormat(locale, { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(opensAt);
  if (daysFromNow <= 0) return words.today(time);
  if (daysFromNow === 1) return words.tomorrow(time);
  const date = new Intl.DateTimeFormat(locale, { timeZone, day: 'numeric', month: 'short' }).format(opensAt);
  return words.onDate(date, time);
}

/**
 * Lines for the checkout "closed" box: a base sentence, then (when known) the dated closure's
 * reason exactly as typed and/or when the shop opens again. When the page cannot tell why the
 * shop is closed (no local hours/closure data), only the base sentence is returned.
 */
export function closedCheckoutLines(
  closureNow: ShopClosure | null,
  closedByHours: boolean,
  hours: WeeklyHours | undefined,
  closures: ShopClosure[] | undefined,
  nextOpen: { inDays: number; day: WeekDay; time: string } | null,
  now: Date,
  timeZone: string | undefined,
  words: {
    closedNow: string;
    today: (t: string) => string;
    tomorrow: (t: string) => string;
    onDate: (d: string, t: string) => string;
    opensAt: (inDays: number, day: string, time: string) => string;
    weekdayLong: Record<WeekDay, string>;
  },
  locale: string,
): string[] {
  const lines = [words.closedNow];
  if (closureNow) {
    const reason = closureNow.reason?.trim();
    if (reason) lines.push(reason);
    if (hours) {
      const reopen = closureReopenText(
        closureNow, hours, closures, now, timeZone,
        { today: words.today, tomorrow: words.tomorrow, onDate: words.onDate }, locale,
      );
      if (reopen) lines.push(reopen);
    }
  } else if (closedByHours && nextOpen) {
    lines.push(words.opensAt(nextOpen.inDays, words.weekdayLong[nextOpen.day], nextOpen.time));
  }
  return lines;
}

/** The amber warning starts this many minutes before last orders. */
export const LAST_ORDERS_WINDOW_MINUTES = 30;

export type LastOrdersPillKind =
  | 'open-exact' // lastOrdersMinutes === 0, > 30 min left
  | 'open-order-by' // lastOrdersMinutes > 0, > 30 min left
  | 'closing-soon' // lastOrdersMinutes === 0, <= 30 min left — AMBER
  | 'last-orders-soon' // lastOrdersMinutes > 0, <= 30 min left — AMBER
  | 'after-last-orders' // cutoff passed, still before raw closing
  | 'round-the-clock';

export interface LastOrdersPillStatus {
  kind: LastOrdersPillKind;
  /** 'closing-soon' | 'last-orders-soon' only. Rounded UP, minimum 1. */
  minutesLeft?: number;
  /** HH:MM in the shop's timezone. 'open-exact'/'open-order-by' → lastOrderAt. 'after-last-orders' → the raw closing time. */
  time?: string;
}

/**
 * Open/last-orders pill state in `timeZone`, given weekly `hours`, `now` and the shop's
 * `lastOrdersMinutes`. Returns null when the shop is not open by hours at all right now —
 * callers keep their existing closed/next-opening text for that case.
 */
export function lastOrdersPillStatus(
  hours: WeeklyHours,
  now: Date,
  timeZone: string | undefined,
  lastOrdersMinutes: number,
): LastOrdersPillStatus | null {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const day = (parts.find((p) => p.type === 'weekday')?.value ?? '').toLowerCase().slice(0, 3) as WeekDay;
  const idx = WEEK_DAYS.indexOf(day);
  if (idx < 0) return null;
  const minutes = toMinutes(`${parts.find((p) => p.type === 'hour')?.value}:${parts.find((p) => p.type === 'minute')?.value}`);
  const { y, m, day: d } = calendarParts(now, timeZone);

  // Absolute instant of `close` (HH:MM) on today's date (+ `plusDays`) in the shop's zone
  const closeInstant = (close: string, plusDays: number): Date => {
    const anchor = new Date(Date.UTC(y, m - 1, d) + plusDays * 86_400_000);
    const [hh, mm] = close.split(':').map(Number);
    return zonedTimeToUtc(anchor.getUTCFullYear(), anchor.getUTCMonth() + 1, anchor.getUTCDate(), hh || 0, mm || 0, timeZone);
  };

  let closeAt: Date | null = null;
  let closeText = '';
  // A window from yesterday that runs past midnight: closes today
  for (const s of hours[WEEK_DAYS[(idx + 6) % 7]] ?? []) {
    if (toMinutes(s.close) < toMinutes(s.open) && minutes < toMinutes(s.close)) {
      closeAt = closeInstant(s.close, 0);
      closeText = s.close;
      break;
    }
  }
  if (!closeAt) {
    for (const s of hours[day] ?? []) {
      const o = toMinutes(s.open);
      const c = toMinutes(s.close);
      if (o === c) return { kind: 'round-the-clock' };
      if (c < o ? minutes >= o : minutes >= o && minutes < c) {
        closeAt = closeInstant(s.close, c < o ? 1 : 0);
        closeText = s.close;
        break;
      }
    }
  }
  if (!closeAt) return null;

  const hhmm = (instant: Date) =>
    new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(instant);
  const lastOrderAt = new Date(closeAt.getTime() - lastOrdersMinutes * 60_000);
  const msLeft = lastOrderAt.getTime() - now.getTime();
  if (msLeft > LAST_ORDERS_WINDOW_MINUTES * 60_000) {
    return { kind: lastOrdersMinutes === 0 ? 'open-exact' : 'open-order-by', time: hhmm(lastOrderAt) };
  }
  if (msLeft > 0) {
    return {
      kind: lastOrdersMinutes === 0 ? 'closing-soon' : 'last-orders-soon',
      minutesLeft: Math.max(1, Math.ceil(msLeft / 60_000)),
    };
  }
  return { kind: 'after-last-orders', time: closeText || hhmm(closeAt) };
}
