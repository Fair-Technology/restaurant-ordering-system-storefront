import React from 'react';
import type { OrderCopy } from '../../utils/orderCopy';
import { useLastOrdersTick } from '../../hooks/useLastOrdersTick';
import { openState, lastOrdersCountdown, type WeeklyHours } from '../../utils/openingHours';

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
}

const pill = 'inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold';

/**
 * ShopStatusBadge — the open / closed / ordering-paused / offline pill. Shared by the banner's
 * shop intro and the compact top bar, so both always say the same thing.
 */
const ShopStatusBadge: React.FC<ShopStatusBadgeProps> = ({ copy, openingHours, timeZone, offline, paused, closed, lastOrdersMinutes }) => {
  const now = useLastOrdersTick(!!lastOrdersMinutes);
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
  const lastOrders = openingHours ? lastOrdersCountdown(openingHours, lastOrdersMinutes, now, timeZone) : null;
  return status.open ? (
    <span className={`${pill} bg-[#e6f3ea] text-[#1d5a32]`}>
      <span className="h-2 w-2 rounded-full bg-[#2f8a4c]" aria-hidden="true" />
      {lastOrders !== null ? copy.introLastOrders(lastOrders) : status.until ? copy.introOpenUntil(status.until) : copy.introOpen}
    </span>
  ) : (
    <span className={`${pill} bg-gray-100 text-gray-700`}>
      <span className="h-2 w-2 rounded-full bg-gray-400" aria-hidden="true" />
      {copy.introClosedNow}
    </span>
  );
};

export default ShopStatusBadge;
