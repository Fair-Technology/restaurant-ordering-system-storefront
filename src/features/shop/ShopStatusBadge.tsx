import React from 'react';
import type { OrderCopy } from '../../utils/orderCopy';
import { useLastOrdersTick } from '../../hooks/useLastOrdersTick';
import { openState, lastOrdersPillStatus, type WeeklyHours } from '../../utils/openingHours';

export interface ShopStatusBadgeProps {
  copy: OrderCopy;
  /** Opening hours the open/closed state is read from; without them (and no flag) nothing shows */
  openingHours?: WeeklyHours;
  timeZone?: string;
  /** Offline shops never read as open, whatever their opening hours say */
  offline?: boolean;
  /** Orders are paused: the pill says so instead of the opening-hours status */
  paused?: boolean;
  /** A dated closure is active right now: the pill reads closed, whatever the opening hours say */
  closed?: boolean;
  /** Orders stop this many minutes before closing; drives the "last orders in N min" countdown */
  lastOrdersMinutes?: number;
  /** Scheduled orders are on: picks the "not orderable right now" wording once last orders has passed */
  canOrderLater?: boolean;
}

const pill = 'inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold';

/**
 * ShopStatusBadge — the open / closed / ordering-paused / offline pill. Shared by the banner's
 * shop intro and the compact top bar, so both always say the same thing.
 */
const ShopStatusBadge: React.FC<ShopStatusBadgeProps> = ({ copy, openingHours, timeZone, offline, paused, closed, lastOrdersMinutes, canOrderLater }) => {
  const now = new Date();
  const pillStatus =
    openingHours && lastOrdersMinutes !== undefined ? lastOrdersPillStatus(openingHours, now, timeZone, lastOrdersMinutes) : null;
  useLastOrdersTick(!offline && !paused && !closed && pillStatus !== null && pillStatus.kind !== 'round-the-clock');
  if (offline) {
    return (
      <span className={`${pill} bg-gray-100 text-gray-700`}>
        <span className="h-2 w-2 rounded-full bg-gray-400" aria-hidden="true" />
        {copy.introOffline}
      </span>
    );
  }
  if (paused) {
    return (
      <span className={`${pill} bg-[#fdeceb] text-[#b42318]`}>
        <span className="h-2 w-2 rounded-full bg-[#b42318]" aria-hidden="true" />
        {copy.introPaused}
      </span>
    );
  }
  if (closed) {
    return (
      <span className={`${pill} bg-gray-100 text-gray-700`}>
        <span className="h-2 w-2 rounded-full bg-gray-400" aria-hidden="true" />
        {copy.introClosedNow}
      </span>
    );
  }
  const status = openingHours ? openState(openingHours, now, timeZone) : null;
  if (!status) return null;
  if (!status.open) {
    return (
      <span className={`${pill} bg-gray-100 text-gray-700`}>
        <span className="h-2 w-2 rounded-full bg-gray-400" aria-hidden="true" />
        {copy.introClosedNow}
      </span>
    );
  }
  let tone: 'open' | 'amber' | 'neutral' = 'open';
  let text = status.until ? copy.introOpenUntil(status.until) : copy.introOpen;
  if (pillStatus) {
    const s = pillStatus;
    switch (s.kind) {
      case 'open-exact':
        text = copy.introOpenUntil(s.time!);
        break;
      case 'open-order-by':
        text = copy.introOpenOrderBy(s.time!);
        break;
      case 'closing-soon':
        text = copy.introClosingSoon(s.minutesLeft!);
        tone = 'amber';
        break;
      case 'last-orders-soon':
        text = copy.introLastOrdersSoon(s.minutesLeft!);
        tone = 'amber';
        break;
      case 'after-last-orders':
        text = canOrderLater ? copy.introOrdersClosedCanOrderLater(s.time!) : copy.introOrdersClosed(s.time!);
        tone = 'neutral';
        break;
      case 'round-the-clock':
        text = copy.introOpen;
        break;
    }
  }
  const [box, dot] =
    tone === 'amber'
      ? ['bg-amber-100 text-amber-800', 'bg-amber-600']
      : tone === 'neutral'
        ? ['bg-gray-100 text-gray-700', 'bg-gray-400']
        : ['bg-[#e6f3ea] text-[#1d5a32]', 'bg-[#2f8a4c]'];
  return (
    <span className={`${pill} ${box}`}>
      <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden="true" />
      {text}
    </span>
  );
};

export default ShopStatusBadge;
