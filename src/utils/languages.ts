/**
 * Single source of truth for which page languages rs-storefront offers, and the
 * fallback language, mirroring rs-backend's SUPPORTED_MENU_LANGUAGES /
 * FALLBACK_MENU_LANGUAGE convention (rs-backend docs/specs.md §12, decided
 * 2026-12-01). Only 'de' and 'en' are supported today. Adding a language means
 * widening this list (and the few backend-mirrored unions it does not own, e.g.
 * MenuLanguage in api/endpoints.ts, LegalLanguage in api/legalEndpoints.ts) —
 * never adding a second list.
 */
export const SUPPORTED_PAGE_LANGUAGES = ['de', 'en'] as const;
export type PageLanguage = (typeof SUPPORTED_PAGE_LANGUAGES)[number];
export const FALLBACK_PAGE_LANGUAGE: PageLanguage = 'en';

export function isSupportedPageLanguage(value: string | null | undefined): value is PageLanguage {
  return (SUPPORTED_PAGE_LANGUAGES as readonly string[]).includes(value ?? '');
}

/**
 * Build a language -> value lookup from a table that must have an entry for every
 * supported language (enforced at compile time by Record<PageLanguage, T>). One
 * implementation shared by every per-language copy file, instead of each file
 * writing its own `lang === 'de' ? de : en` ternary.
 */
export function translationLookup<T>(table: Record<PageLanguage, T>) {
  return (lang: string | null | undefined): T =>
    table[isSupportedPageLanguage(lang) ? lang : FALLBACK_PAGE_LANGUAGE];
}
