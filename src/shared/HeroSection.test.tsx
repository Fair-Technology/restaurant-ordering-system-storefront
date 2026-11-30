// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import HeroSection from './HeroSection';
import { COVER_IMAGE } from '../constants/image-shapes';

afterEach(cleanup);

describe('HeroSection', () => {
  it('shows the banner picture with nothing painted on top of it', () => {
    const { container } = render(<HeroSection heroImageUrl="https://example.com/banner.jpg" />);
    const frame = screen.getByTestId('shop-hero-frame');
    const img = screen.getByTestId('shop-hero-image');

    expect(img.getAttribute('src')).toBe('https://example.com/banner.jpg');
    expect(frame.children).toHaveLength(1);
    expect(frame.firstElementChild).toBe(img);
    expect(container.querySelector('[class*="bg-gradient"]')).toBeNull();
    expect(container.querySelector('[class*="from-black"]')).toBeNull();
  });

  it('drives its ratios from COVER_IMAGE', () => {
    render(<HeroSection heroImageUrl="https://example.com/banner.jpg" />);
    const frame = screen.getByTestId('shop-hero-frame');
    expect(frame.style.getPropertyValue('--hero-ratio')).toBe(String(COVER_IMAGE.ratio));
    expect(frame.style.getPropertyValue('--hero-phone-ratio')).toBe(String(COVER_IMAGE.phoneRatio));
  });
});
