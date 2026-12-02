// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useLastOrdersTick } from './useLastOrdersTick';

afterEach(() => vi.restoreAllMocks());

describe('useLastOrdersTick', () => {
  it('runs one shared interval for several active callers and clears it when none is active', () => {
    const setSpy = vi.spyOn(globalThis, 'setInterval');
    const clearSpy = vi.spyOn(globalThis, 'clearInterval');
    const a = renderHook(({ on }) => useLastOrdersTick(on), { initialProps: { on: true } });
    const b = renderHook(({ on }) => useLastOrdersTick(on), { initialProps: { on: true } });
    const idle = renderHook(() => useLastOrdersTick(false));
    expect(setSpy).toHaveBeenCalledTimes(1);
    expect(setSpy.mock.calls[0][1]).toBe(60_000);
    a.rerender({ on: false });
    expect(clearSpy).not.toHaveBeenCalled(); // b still needs it
    b.unmount();
    expect(clearSpy).toHaveBeenCalledTimes(1);
    idle.unmount();
    a.unmount();
    expect(setSpy).toHaveBeenCalledTimes(1);
  });
});
