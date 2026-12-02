import { useEffect, useState } from 'react';

let intervalId: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<() => void>();

function ensureTicking() {
  if (intervalId === null) intervalId = setInterval(() => listeners.forEach((l) => l()), 60_000);
}
function stopIfIdle() {
  if (listeners.size === 0 && intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

/** Forces a re-render every 60s while `active`, shared across every mounted caller — only one real timer ever runs. */
export function useLastOrdersTick(active: boolean): void {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!active) return;
    const onTick = () => setTick((t) => t + 1);
    listeners.add(onTick);
    ensureTicking();
    return () => {
      listeners.delete(onTick);
      stopIfIdle();
    };
  }, [active]);
}
