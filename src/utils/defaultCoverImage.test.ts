import { describe, expect, it } from 'vitest';
import { buildDefaultCoverDataUrl } from './defaultCoverImage';

const decode = (url: string) => decodeURIComponent(url.replace('data:image/svg+xml;utf8,', ''));

describe('buildDefaultCoverDataUrl', () => {
  it('returns an svg data URL filled with the accent colour', () => {
    const url = buildDefaultCoverDataUrl('Test Shop', '#C2410C');
    expect(url.startsWith('data:image/svg+xml')).toBe(true);
    const svg = decode(url);
    expect(svg).toContain('viewBox="0 0 1200 400"');
    expect(svg).toContain('fill="#C2410C"');
  });

  it('renders the shop name as centred text', () => {
    const svg = decode(buildDefaultCoverDataUrl('Test Shop', '#C2410C'));
    expect(svg).toContain('>Test Shop</text>');
    expect(svg).toContain('text-anchor="middle"');
  });

  it('escapes XML special characters in the name', () => {
    const svg = decode(buildDefaultCoverDataUrl(`A & B <"C"> 'D'`, '#C2410C'));
    expect(svg).toContain('A &amp; B &lt;&quot;C&quot;&gt; &apos;D&apos;');
    expect(svg).not.toContain('<"C">');
  });

  it('renders only the colour block for an empty or whitespace name', () => {
    for (const name of ['', '   ']) {
      const svg = decode(buildDefaultCoverDataUrl(name, '#C2410C'));
      expect(svg).not.toContain('<text');
      expect(svg).toContain('<rect');
    }
  });

  it('shrinks the font for long names', () => {
    const size = (name: string) =>
      Number(/font-size="(\d+)"/.exec(decode(buildDefaultCoverDataUrl(name, '#C2410C')))?.[1]);
    expect(size('Short')).toBe(64);
    expect(size('x'.repeat(40))).toBe(32);
    expect(size('x'.repeat(23))).toBeLessThan(64);
  });

  it('uses dark text on a light accent and light text on a dark accent', () => {
    expect(decode(buildDefaultCoverDataUrl('Shop', '#FFEB3B'))).toContain('fill="#1f1a17">Shop');
    expect(decode(buildDefaultCoverDataUrl('Shop', '#0B1F3A'))).toContain('fill="#ffffff">Shop');
  });
});
