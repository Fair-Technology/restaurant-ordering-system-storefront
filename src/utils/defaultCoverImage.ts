import { contrastRatio } from './contrast';

const LIGHT_TEXT = '#ffffff';
const DARK_TEXT = '#1f1a17';

const escapeXml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

// Shrinks for longer names so the text stays inside the 1200px-wide box on one line.
const fontSizeFor = (length: number): number => {
  if (length <= 14) return 64;
  if (length >= 32) return 32;
  return Math.round(64 - ((length - 14) * (64 - 32)) / (32 - 14));
};

/**
 * Last-resort cover: a plain block in the shop's accent colour with the shop name on top.
 * Generated at render time as a data: URI, so it needs no file and makes no network request.
 * `accentColor` must already be a validated #rrggbb hex.
 */
export const buildDefaultCoverDataUrl = (shopName: string, accentColor: string): string => {
  const name = shopName.trim();
  const textColor =
    contrastRatio(accentColor, LIGHT_TEXT) >= contrastRatio(accentColor, DARK_TEXT)
      ? LIGHT_TEXT
      : DARK_TEXT;
  const text = name
    ? `<text x="600" y="200" text-anchor="middle" dominant-baseline="middle" ` +
      `font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" ` +
      `font-weight="700" font-size="${fontSizeFor(name.length)}" fill="${textColor}">${escapeXml(name)}</text>`
    : '';
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice">` +
    `<rect width="1200" height="400" fill="${accentColor}"/>${text}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};
