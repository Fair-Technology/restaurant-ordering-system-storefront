import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  TABLE_SESSION_TTL_MS,
  readTableSession,
  tableSessionKey,
  writeTableSession,
} from './tableSession';
import { deriveTableState } from '../hooks/useTableSession';
import { orderCopy } from './orderCopy';

function stubSessionStorage() {
  const store = new Map<string, string>();
  vi.stubGlobal('sessionStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  });
  return store;
}

describe('table session with leftAt', () => {
  let store: Map<string, string>;
  beforeEach(() => {
    store = stubSessionStorage();
  });
  afterEach(() => vi.unstubAllGlobals());

  const now = 1_000_000_000;

  it('round-trips leftAt (reload persistence)', () => {
    writeTableSession({ slug: 's', label: 'Terrasse 3', boundAt: now - 1000, leftAt: now - 500 });
    expect(readTableSession('s', now)).toEqual({
      slug: 's',
      label: 'Terrasse 3',
      boundAt: now - 1000,
      leftAt: now - 500,
    });
  });

  it('reads a session without leftAt as currently in effect', () => {
    writeTableSession({ slug: 's', label: '7', boundAt: now - 1000 });
    expect(readTableSession('s', now)).toEqual({ slug: 's', label: '7', boundAt: now - 1000 });
  });

  it('rejects and clears a non-numeric leftAt', () => {
    store.set(tableSessionKey('s'), JSON.stringify({ slug: 's', label: '7', boundAt: now, leftAt: 'x' }));
    expect(readTableSession('s', now)).toBeNull();
    expect(store.has(tableSessionKey('s'))).toBe(false);
  });

  it('expires on boundAt only; leftAt never extends the 2h lifetime', () => {
    const boundAt = now - TABLE_SESSION_TTL_MS - 1;
    writeTableSession({ slug: 's', label: '7', boundAt, leftAt: now - 10 });
    expect(readTableSession('s', now)).toBeNull();
    expect(deriveTableState(readTableSession('s', now), 's', true)).toEqual({
      table: null,
      switchedFrom: null,
    });
  });

  it('keeps the session while still within TTL after leaving', () => {
    writeTableSession({ slug: 's', label: '7', boundAt: now - TABLE_SESSION_TTL_MS + 1000, leftAt: now });
    expect(readTableSession('s', now)).not.toBeNull();
  });
});

describe('deriveTableState', () => {
  const live = { slug: 's', label: '7', boundAt: 1 };
  const left = { ...live, leftAt: 2 };

  it('shows the table while in effect', () => {
    expect(deriveTableState(live, 's', true)).toEqual({ table: '7', switchedFrom: null });
  });
  it('switch: leaving hides the table and shows the note', () => {
    expect(deriveTableState(left, 's', true)).toEqual({ table: null, switchedFrom: '7' });
  });
  it('undo: restoring (leftAt removed) brings the table back', () => {
    const { leftAt: _l, ...restored } = left;
    expect(deriveTableState(restored, 's', true)).toEqual({ table: '7', switchedFrom: null });
  });
  it('reload: a stored leftAt session reconstructs switchedFrom', () => {
    const store = stubSessionStorage();
    void store;
    writeTableSession(left);
    expect(deriveTableState(readTableSession('s', 3), 's', true).switchedFrom).toBe('7');
    vi.unstubAllGlobals();
  });
  it('dine-in off hides both table and note', () => {
    expect(deriveTableState(left, 's', false)).toEqual({ table: null, switchedFrom: null });
    expect(deriveTableState(live, 's', false)).toEqual({ table: null, switchedFrom: null });
  });
  it('no session: nothing renders', () => {
    expect(deriveTableState(null, 's', true)).toEqual({ table: null, switchedFrom: null });
  });
  it('session for another shop is ignored', () => {
    expect(deriveTableState(left, 'other', true)).toEqual({ table: null, switchedFrom: null });
  });
});

describe('switch copy', () => {
  it('uses the specified wording, wrap-safe for long labels', () => {
    const en = orderCopy('en');
    expect(en.switchedToCollectionNote('Terrasse 3')).toBe(
      'Changed to collection. This order is no longer for table Terrasse 3.',
    );
    expect(en.backToTable('7')).toBe('Back to table 7');
    const de = orderCopy('de');
    expect(de.backToTable('7')).toBe('Zurück zu Tisch 7');
  });
});
