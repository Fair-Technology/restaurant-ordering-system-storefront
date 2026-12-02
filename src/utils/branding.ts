import type { GetShopBySlugResultDto } from '../api/endpoints';

// All-optional on purpose: callers cast both the by-slug and by-id responses here.
type ShopResponse = Partial<GetShopBySlugResultDto>;
import { buildDefaultCoverDataUrl } from './defaultCoverImage';

export type ShopBranding = {
  logoUrl?: string | null;
  heroImageUrl?: string | null;
  accentColor?: string | null;
  showHero?: boolean;
  logoIncludesName?: boolean;
  // Platform default banner, computed by the API (null when the shop has its own cover, the banner is off, or none is set)
  defaultHeroImageUrl?: string | null;
  defaultHeroCardImageUrl?: string | null;
};

export type ShopWithBranding = ShopResponse & {
  branding?: ShopBranding | null;
};

export const DEFAULT_ACCENT = '#C2410C';

export type ResolvedBranding = {
  // null when no logo is uploaded — render <ShopLogo> to show initials instead
  logoUrl: string | null;
  heroImageUrl: string;
  // Variant for list cards: own cover, else platform default card image, else a generated block in the accent colour
  heroCardImageUrl: string;
  // false when the shop switched its banner off: show no banner at all, not even the default cover
  showHero: boolean;
  logoIncludesName?: boolean;
  accentColor: string;
};

const HEX_COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/;

export const resolveShopBranding = (
  branding?: ShopBranding | null,
  shopName = ''
): ResolvedBranding => {
  const accentColor = HEX_COLOR_PATTERN.test(branding?.accentColor ?? '')
    ? (branding!.accentColor as string)
    : DEFAULT_ACCENT;
  // Last resort: generated block in the shop's accent colour with its name (a data: URI, no request)
  const generatedCover = buildDefaultCoverDataUrl(shopName, accentColor);
  return {
    logoUrl: branding?.logoUrl || null,
    // Precedence: own cover -> platform default -> generated block
    heroImageUrl: branding?.heroImageUrl || branding?.defaultHeroImageUrl || generatedCover,
    heroCardImageUrl: branding?.heroImageUrl || branding?.defaultHeroCardImageUrl || generatedCover,
    showHero: branding?.showHero !== false,
    logoIncludesName: branding?.logoIncludesName === true,
    accentColor,
  };
};
