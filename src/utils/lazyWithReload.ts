import { lazy, type ComponentType } from 'react';

const RELOAD_FLAG_PREFIX = 'chunk-reload:';

/**
 * Reload the page at most once per session for `key`. Returns true if a reload was triggered,
 * false if this key already reloaded (so the caller should surface the error instead of looping).
 */
export function reloadOnceFor(key: string): boolean {
  const flag = `${RELOAD_FLAG_PREFIX}${key}`;
  if (sessionStorage.getItem(flag)) return false;
  sessionStorage.setItem(flag, '1');
  window.location.reload();
  return true;
}

/**
 * Like React.lazy, but when the dynamic import fails (stale hashed chunk after a
 * deploy — the browser tab was open on the previous build), reload the page ONCE
 * to pick up the new build instead of crashing to a blank page. Guarded by
 * sessionStorage so a genuinely broken chunk doesn't reload-loop forever: the
 * second failure for the same key is thrown through normally.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- must match React.lazy's own constraint
export function lazyWithReload<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
  key: string,
) {
  return lazy(async () => {
    try {
      return await factory();
    } catch (err) {
      if (reloadOnceFor(key)) {
        // Reload is navigating away; never resolve/reject further.
        return new Promise<{ default: T }>(() => {});
      }
      throw err;
    }
  });
}
