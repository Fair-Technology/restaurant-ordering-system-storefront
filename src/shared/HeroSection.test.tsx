// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import HeroSection from './HeroSection';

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
});
