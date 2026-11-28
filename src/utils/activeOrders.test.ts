import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  MAX_ACTIVE_ORDERS,
  activeOrdersKey,
  addActiveOrder,
  readActiveOrders,
  removeActiveOrder,
} from './activeOrders';

function makeStorage(): Storage {
  const s = new Map<string, string>();
  return {
    getItem: (k: string) => s.get(k) ?? null,
    setItem: (k: string, v: string) => void s.set(k, v),
    removeItem: (k: string) => void s.delete(k),
  } as unknown as Storage;
}

const e = (id: string, createdAt: number) => ({ orderId: id, accessToken: `t-${id}`, createdAt });

describe('activeOrders', () => {
  beforeEach(() => void vi.stubGlobal('localStorage', makeStorage()));
  afterEach(() => void vi.unstubAllGlobals());

  it('round-trips add, read and remove', () => {
    expect(readActiveOrders('s')).toEqual([]);
    addActiveOrder('s', e('a', 1));
    expect(readActiveOrders('s')).toEqual([e('a', 1)]);
    removeActiveOrder('s', 'a');
    expect(readActiveOrders('s')).toEqual([]);
    expect(localStorage.getItem(activeOrdersKey('s'))).toBeNull();
  });

  it('is per shop', () => {
    addActiveOrder('s1', e('a', 1));
    expect(readActiveOrders('s2')).toEqual([]);
  });

  it('dedupes by orderId', () => {
    addActiveOrder('s', e('a', 1));
    addActiveOrder('s', e('a', 2));
    expect(readActiveOrders('s')).toEqual([e('a', 2)]);
  });

  it('returns newest first', () => {
    addActiveOrder('s', e('old', 1));
    addActiveOrder('s', e('new', 3));
    addActiveOrder('s', e('mid', 2));
    expect(readActiveOrders('s').map((o) => o.orderId)).toEqual(['new', 'mid', 'old']);
  });

  it('caps the list, dropping the oldest', () => {
    for (let i = 1; i <= MAX_ACTIVE_ORDERS + 2; i++) addActiveOrder('s', e(`o${i}`, i));
    const ids = readActiveOrders('s').map((o) => o.orderId);
    expect(ids).toHaveLength(MAX_ACTIVE_ORDERS);
    expect(ids[0]).toBe(`o${MAX_ACTIVE_ORDERS + 2}`);
    expect(ids).not.toContain('o1');
  });

  it('drops malformed JSON and malformed entries safely', () => {
    localStorage.setItem(activeOrdersKey('s'), '{not json');
    expect(readActiveOrders('s')).toEqual([]);
    localStorage.setItem(activeOrdersKey('s'), '{"a":1}');
    expect(readActiveOrders('s')).toEqual([]);
    localStorage.setItem(
      activeOrdersKey('s'),
      JSON.stringify([e('ok', 1), { orderId: 'x' }, null, 5, { ...e('y', 1), createdAt: 'no' }]),
    );
    expect(readActiveOrders('s')).toEqual([e('ok', 1)]);
  });

  it('no-ops when storage throws', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('denied');
      },
      removeItem: () => {
        throw new Error('denied');
      },
    });
    expect(readActiveOrders('s')).toEqual([]);
    expect(() => addActiveOrder('s', e('a', 1))).not.toThrow();
    expect(() => removeActiveOrder('s', 'a')).not.toThrow();
  });
});
