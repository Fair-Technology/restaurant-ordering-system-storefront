import { describe, expect, it } from 'vitest';
import { shouldForgetOrder } from './useActiveOrderBadge';

// The hook itself needs a DOM renderer (not set up in this repo); the Playwright spec covers the
// wiring. The decision of when a stored order is forgotten lives in shouldForgetOrder.
describe('shouldForgetOrder', () => {
  it.each(['COMPLETED', 'REJECTED', 'CANCELLED', 'REFUNDED'])('forgets %s', (s) => {
    expect(shouldForgetOrder(s, undefined)).toBe(true);
  });
  it.each(['PLACED', 'ACCEPTED', 'READY', 'OUT_FOR_DELIVERY'])('keeps %s', (s) => {
    expect(shouldForgetOrder(s, undefined)).toBe(false);
  });
  it('forgets on 404', () => {
    expect(shouldForgetOrder(undefined, { status: 404 })).toBe(true);
  });
  it('keeps on network or 5xx errors', () => {
    expect(shouldForgetOrder(undefined, { status: 500 })).toBe(false);
    expect(shouldForgetOrder(undefined, { status: 'FETCH_ERROR' })).toBe(false);
    expect(shouldForgetOrder(undefined, undefined)).toBe(false);
  });
});
