import { useEffect, useState } from 'react';
import { useViewCustomerOrderQuery } from '../api/orderEndpoints';
import { readActiveOrders, removeActiveOrder, type StoredOrder } from '../utils/activeOrders';

const FINISHED_STATES = ['COMPLETED', 'REJECTED', 'CANCELLED', 'REFUNDED'];
const POLL_MS = 30000;

export interface ActiveOrder {
  slug: string;
  orderId: string;
  accessToken: string;
}

/**
 * Whether a stored order should be forgotten: it is finished, or the backend says it does not
 * exist (404). Any other error (network, 5xx) keeps it, to be retried on the next poll.
 */
export function shouldForgetOrder(state: string | undefined, error: unknown): boolean {
  if (state !== undefined) return FINISHED_STATES.includes(state);
  return (error as { status?: unknown } | undefined)?.status === 404;
}

export function useActiveOrderBadge(slug: string): { activeOrder: ActiveOrder | null } {
  const [orders, setOrders] = useState<StoredOrder[]>(() => (slug ? readActiveOrders(slug) : []));
  useEffect(() => {
    setOrders(slug ? readActiveOrders(slug) : []);
  }, [slug]);

  const candidate = orders[0];
  const { currentData: data, error } = useViewCustomerOrderQuery(
    { orderId: candidate?.orderId ?? '', body: { token: candidate?.accessToken ?? '' } },
    { skip: !candidate, pollingInterval: POLL_MS },
  );

  const state = data?.state;
  useEffect(() => {
    if (!candidate) return;
    if (!shouldForgetOrder(state, error)) return;
    removeActiveOrder(slug, candidate.orderId);
    setOrders(readActiveOrders(slug));
  }, [candidate, state, error, slug]);

  if (!candidate || !state || shouldForgetOrder(state, error)) return { activeOrder: null };
  return { activeOrder: { slug, orderId: candidate.orderId, accessToken: candidate.accessToken } };
}
