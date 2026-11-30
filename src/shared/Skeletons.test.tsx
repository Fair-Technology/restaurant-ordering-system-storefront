// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { SkeletonShopHead } from './Skeletons';
import { COVER_IMAGE } from '../constants/image-shapes';

afterEach(cleanup);

describe('SkeletonShopHead', () => {
  it('cover placeholder uses the same ratios as the real banner', () => {
    const { container } = render(<SkeletonShopHead />);
    const cover = container.querySelector<HTMLElement>('[class*="--hero-ratio"]');
    expect(cover).not.toBeNull();
    expect(cover!.style.getPropertyValue('--hero-ratio')).toBe(String(COVER_IMAGE.ratio));
    expect(cover!.style.getPropertyValue('--hero-phone-ratio')).toBe(String(COVER_IMAGE.phoneRatio));
  });
});
