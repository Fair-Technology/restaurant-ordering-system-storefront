import { describe, expect, it } from 'vitest';
import { tableSignBadgeClasses } from './TableSignBadge';

describe('tableSignBadgeClasses', () => {
  it('sm + short label: 52px container, text-2xl label', () => {
    const c = tableSignBadgeClasses('7', 'sm');
    expect(c.container).toContain('min-h-[52px]');
    expect(c.container).toContain('min-w-[52px]');
    expect(c.container).toContain('rounded-xl');
    expect(c.label).toBe('text-2xl');
    expect(c.kicker).toBe('text-[9px]');
  });

  it('sm + 10-char label: smaller label class', () => {
    const c = tableSignBadgeClasses('Terrace 10', 'sm');
    expect(c.label).not.toBe('text-2xl');
    expect(c.label).not.toBe('text-4xl');
    expect(c.label).toBe('text-base');
  });

  it('default (and omitted) keeps existing classes', () => {
    for (const c of [tableSignBadgeClasses('7'), tableSignBadgeClasses('7', 'default')]) {
      expect(c.container).toContain('min-h-[72px]');
      expect(c.container).toContain('rounded-2xl');
      expect(c.label).toBe('text-4xl');
      expect(c.kicker).toBe('text-[11px]');
    }
    expect(tableSignBadgeClasses('Terrace 2').label).toBe('text-2xl');
  });
});
