import type { GetShopBySlugResultDto } from '../api/endpoints';

// All-optional on purpose: callers cast both the by-slug and by-id responses here.
type ShopResponse = Partial<GetShopBySlugResultDto>;
import defaultCoverUrl from '../assets/default-cover.jpg';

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

export const DEFAULT_BRANDING = { heroImageUrl: defaultCoverUrl };

export type ResolvedBranding = {
  // null when no logo is uploaded — render <ShopLogo> to show initials instead
  logoUrl: string | null;
  heroImageUrl: string;
  // Variant for list cards: own cover, else platform default card image, else the built-in photo
  heroCardImageUrl: string;
  // false when the shop switched its banner off: show no banner at all, not even the default photo
  showHero: boolean;
  logoIncludesName?: boolean;
  accentColor: string;
};

const HEX_COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/;

export const resolveShopBranding = (
  branding?: ShopBranding | null
): ResolvedBranding => ({
  logoUrl: branding?.logoUrl || null,
  // Precedence: own cover -> platform default -> built-in photo
  heroImageUrl:
    branding?.heroImageUrl || branding?.defaultHeroImageUrl || DEFAULT_BRANDING.heroImageUrl,
  heroCardImageUrl:
    branding?.heroImageUrl || branding?.defaultHeroCardImageUrl || DEFAULT_BRANDING.heroImageUrl,
  showHero: branding?.showHero !== false,
  logoIncludesName: branding?.logoIncludesName === true,
  accentColor: HEX_COLOR_PATTERN.test(branding?.accentColor ?? '')
    ? (branding!.accentColor as string)
    : DEFAULT_ACCENT,
});
