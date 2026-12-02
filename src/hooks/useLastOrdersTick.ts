import { useEffect, useState } from 'react';

const TICK_MS = 30000;

/**
 * The current time, refreshed every 30 s while `enabled`, so the last-orders countdown pill
 * stays current without a reload. Stops ticking when disabled.
 */
export function useLastOrdersTick(enabled = true): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (!enabled) return;
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), TICK_MS);
    return () => clearInterval(id);
  }, [enabled]);
  return now;
}
