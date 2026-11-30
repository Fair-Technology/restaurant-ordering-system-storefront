import { describe, expect, it } from 'vitest';
import { showsShopName } from './ShopLogo';

describe('showsShopName (logo/name rule)', () => {
  it('logo without the name in it: logo and name', () => {
    expect(showsShopName('/logo.png', false)).toBe(true);
    expect(showsShopName('/logo.png', undefined)).toBe(true);
  });
  it('logo that includes the name: logo only', () => {
    expect(showsShopName('/logo.png', true)).toBe(false);
  });
  it('no logo: initials and name, whatever logoIncludesName says', () => {
    expect(showsShopName(null, true)).toBe(true);
    expect(showsShopName(undefined, true)).toBe(true);
    expect(showsShopName('', true)).toBe(true);
    expect(showsShopName(null, false)).toBe(true);
  });
});
