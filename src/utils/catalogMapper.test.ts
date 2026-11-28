import { describe, expect, it } from 'vitest';
import { hiddenEverywhere, isNotForDelivery } from './catalogMapper';

describe('hiddenEverywhere', () => {
  const both = ['collection', 'delivery'];
  it('keeps a dish that works in at least one offered mode', () => {
    expect(hiddenEverywhere(['delivery'], both)).toBe(false);
    expect(hiddenEverywhere(['collection'], both)).toBe(false);
    expect(hiddenEverywhere([], both)).toBe(false);
    expect(hiddenEverywhere(undefined, both)).toBe(false);
  });
  it('hides a dish unavailable in every offered mode', () => {
    expect(hiddenEverywhere(['collection', 'delivery'], both)).toBe(true);
  });
  it('ignores dine_in when deciding', () => {
    expect(hiddenEverywhere(['dine_in'], ['collection', 'dine_in'])).toBe(false);
    expect(hiddenEverywhere(['collection'], ['collection', 'dine_in'])).toBe(true);
  });
  it('defaults to collection when no modes are given', () => {
    expect(hiddenEverywhere(['collection'], undefined)).toBe(true);
    expect(hiddenEverywhere(['delivery'], undefined)).toBe(false);
  });
});

describe('isNotForDelivery', () => {
  it('labels only when delivery is offered, no table, and the dish is not deliverable', () => {
    expect(isNotForDelivery(['delivery'], ['collection', 'delivery'], false)).toBe(true);
    expect(isNotForDelivery(['delivery'], ['collection'], false)).toBe(false);
    expect(isNotForDelivery(['delivery'], ['collection', 'delivery'], true)).toBe(false);
    expect(isNotForDelivery([], ['collection', 'delivery'], false)).toBe(false);
  });
});
