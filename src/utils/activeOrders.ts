// The orders a guest has placed at a shop and that may still be active, remembered in this
// browser so the order page can be reopened from the menu. localStorage is strictly necessary
// storage (spec section 15, same bucket as the basket and table code), so no consent banner is
// needed. It holds only the order id and its access token, never name, phone or email.
export interface StoredOrder {
  orderId: string;
  accessToken: string;
  createdAt: number; // Date.now() at the time it was remembered
}

export const MAX_ACTIVE_ORDERS = 5;

export function activeOrdersKey(slug: string): string {
  return `active_orders_v1:${slug}`;
}

function isStoredOrder(v: unknown): v is StoredOrder {
  if (!v || typeof v !== 'object') return false;
  const o = v as Partial<StoredOrder>;
  return (
    typeof o.orderId === 'string' &&
    o.orderId !== '' &&
    typeof o.accessToken === 'string' &&
    o.accessToken !== '' &&
    typeof o.createdAt === 'number' &&
    Number.isFinite(o.createdAt)
  );
}

/** Stored orders for this shop, newest first. Malformed entries are dropped. */
export function readActiveOrders(slug: string): StoredOrder[] {
  try {
    const raw = localStorage.getItem(activeOrdersKey(slug));
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isStoredOrder)
      .map((o) => ({ orderId: o.orderId, accessToken: o.accessToken, createdAt: o.createdAt }))
      .sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

function write(slug: string, orders: StoredOrder[]): void {
  try {
    if (orders.length === 0) localStorage.removeItem(activeOrdersKey(slug));
    else localStorage.setItem(activeOrdersKey(slug), JSON.stringify(orders));
  } catch {
    // Private mode or storage full: the link is only a convenience
  }
}

export function addActiveOrder(slug: string, entry: StoredOrder): void {
  const rest = readActiveOrders(slug).filter((o) => o.orderId !== entry.orderId);
  write(slug, [entry, ...rest].sort((a, b) => b.createdAt - a.createdAt).slice(0, MAX_ACTIVE_ORDERS));
}

export function removeActiveOrder(slug: string, orderId: string): void {
  write(
    slug,
    readActiveOrders(slug).filter((o) => o.orderId !== orderId),
  );
}
