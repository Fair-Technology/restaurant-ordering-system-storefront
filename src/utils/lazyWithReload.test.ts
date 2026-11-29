import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { lazyWithReload, reloadOnceFor } from './lazyWithReload';

// React.lazy exposes its payload on _payload/_init; invoke the loader via _init to test without rendering.
function runLazy(component: unknown): Promise<unknown> {
  const c = component as { _payload: unknown; _init: (p: unknown) => unknown };
  try {
    return Promise.resolve(c._init(c._payload));
  } catch (thrown) {
    // React throws the pending promise (or the error) while loading
    if (thrown instanceof Promise) return thrown.then(() => c._init(c._payload));
    return Promise.reject(thrown);
  }
}

describe('lazyWithReload', () => {
  const reload = vi.fn();
  let store: Record<string, string>;

  beforeEach(() => {
    store = {};
    reload.mockClear();
    vi.stubGlobal('sessionStorage', {
      getItem: (k: string) => (k in store ? store[k] : null),
      setItem: (k: string, v: string) => void (store[k] = v),
      removeItem: (k: string) => void delete store[k],
    });
    vi.stubGlobal('window', { location: { reload } });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('reloads once on the first failure and sets the session flag', async () => {
    const Lazy = lazyWithReload(() => Promise.reject(new Error('404 chunk')), 'k1');
    void runLazy(Lazy);
    await new Promise((r) => setTimeout(r, 10));
    expect(reload).toHaveBeenCalledTimes(1);
    expect(store['chunk-reload:k1']).toBe('1');
  });

  it('does not reload again for the same key; rejects instead', async () => {
    store['chunk-reload:k1'] = '1';
    const Lazy = lazyWithReload(() => Promise.reject(new Error('404 chunk')), 'k1');
    await expect(runLazy(Lazy)).rejects.toThrow('404 chunk');
    expect(reload).not.toHaveBeenCalled();
  });

  it('reloadOnceFor reloads only the first time per key', () => {
    expect(reloadOnceFor('a')).toBe(true);
    expect(reloadOnceFor('a')).toBe(false);
    expect(reloadOnceFor('b')).toBe(true);
    expect(reload).toHaveBeenCalledTimes(2);
  });
});
