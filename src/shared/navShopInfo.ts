import { activeClosure, type ShopClosure, type WeeklyHours } from '../utils/openingHours';

/** What the nav bar needs to know about the shop: for the compact bar (address, status) and the phone menu */
export interface NavShopInfo {
  address?: { street?: string; postcode?: string; city?: string; country?: string };
  openingHours?: WeeklyHours;
  timeZone?: string;
  offline?: boolean;
  paused?: boolean;
  closed?: boolean;
  lastOrdersMinutes?: number;
  canOrderLater?: boolean;
}

/** Reads a shop payload into NavShopInfo, the same way the shop page does for its intro block */
export function navShopInfo(shop: unknown): NavShopInfo {
  const s = (shop ?? {}) as {
    address?: NavShopInfo['address'];
    openingHours?: WeeklyHours;
    timezone?: string;
    isOffline?: boolean;
    ordersPaused?: boolean;
    orderLimitReached?: boolean;
    closures?: ShopClosure[];
    fulfilment?: { lastOrdersMinutes?: number };
    orderSettings?: { scheduledOrders?: boolean };
  };
  return {
    address: s.address,
    openingHours: s.openingHours,
    timeZone: s.timezone,
    offline: s.isOffline === true,
    paused: s.ordersPaused === true || s.orderLimitReached === true,
    closed: !!activeClosure(s.closures, new Date()),
    lastOrdersMinutes: s.fulfilment?.lastOrdersMinutes,
    canOrderLater: s.orderSettings?.scheduledOrders === true,
  };
}
