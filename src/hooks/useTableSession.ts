import { useCallback, useState } from 'react';
import {
  clearTableSession,
  readTableSession,
  writeTableSession,
  type TableSession,
} from '../utils/tableSession';

export interface TableSessionState {
  /** The table this order is for right now; null once switched to collection, dine-in is off, or there is no session. */
  table: string | null;
  /** The table label to show the "switched to collection" note for; null unless the diner just left it (and dine-in is still on). */
  switchedFrom: string | null;
  /** Bind a freshly scanned table (new 2h lifetime), clearing any leftAt. */
  bind: (label: string) => void;
  /** Switch to collection, keeping the session (boundAt unchanged) so the diner can go back. */
  leaveTable: () => void;
  /** Undo leaveTable: restore the table without touching its original scan time. */
  restoreTable: () => void;
  /** Forget the table outright — expired, invalid QR, or dine-in turned off server-side. No way back. */
  unbind: () => void;
}

/** Splits a stored session into the table in effect and the table just switched away from. */
export function deriveTableState(
  session: TableSession | null,
  slug: string | undefined,
  dineIn: boolean,
): { table: string | null; switchedFrom: string | null } {
  if (!(dineIn && session && session.slug === slug)) return { table: null, switchedFrom: null };
  return session.leftAt
    ? { table: null, switchedFrom: session.label }
    : { table: session.label, switchedFrom: null };
}

/** The table bound to this tab for the restaurant; both table and switchedFrom are null whenever dine-in is off. */
export function useTableSession(slug: string | undefined, dineIn: boolean): TableSessionState {
  const [session, setSession] = useState<TableSession | null>(() =>
    slug ? readTableSession(slug, Date.now()) : null,
  );
  const bind = useCallback(
    (label: string) => {
      if (!slug) return;
      const s = { slug, label, boundAt: Date.now() };
      writeTableSession(s);
      setSession(s);
    },
    [slug],
  );
  const unbind = useCallback(() => {
    if (slug) clearTableSession(slug);
    setSession(null);
  }, [slug]);
  const leaveTable = useCallback(() => {
    const current = slug ? readTableSession(slug, Date.now()) : null;
    if (!current) return;
    const s = { ...current, leftAt: Date.now() };
    writeTableSession(s);
    setSession(s);
  }, [slug]);
  const restoreTable = useCallback(() => {
    const current = slug ? readTableSession(slug, Date.now()) : null;
    if (!current) return;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { leftAt: _leftAt, ...s } = current;
    writeTableSession(s);
    setSession(s);
  }, [slug]);
  return { ...deriveTableState(session, slug, dineIn), bind, leaveTable, restoreTable, unbind };
}
