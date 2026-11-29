import { describe, expect, it } from 'vitest';
import { menuLabels } from './menuLabels';

describe('menuLabels', () => {
  it('returns the German set for de', () => {
    const l = menuLabels('de');
    expect(l.allergens).toBe('Allergene');
    expect(l.additives).toBe('Zusatzstoffe');
    expect(l.variesWithOptions).toBe('Ändert sich mit den gewählten Optionen');
  });

  it.each([['en'], ['fr'], [undefined]])('returns the English set for %s', (lang) => {
    const l = menuLabels(lang);
    expect(l.allergens).toBe('Allergens');
    expect(l.additives).toBe('Additives');
    expect(l.variesWithOptions).toBe('Updates with the options you choose');
  });
});
