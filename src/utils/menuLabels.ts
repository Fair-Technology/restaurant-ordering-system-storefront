import { PageLanguage, translationLookup } from './languages';
export interface MenuLabels {
  allergens: string;
  additives: string;
  noAllergens: string;
  noAdditives: string;
  languageGroup: string;
  variesWithOptions: string;
}

const EN: MenuLabels = {
  allergens: 'Allergens',
  additives: 'Additives',
  noAllergens: 'Contains none of the 14 declarable allergens',
  noAdditives: 'No declarable additives',
  languageGroup: 'Menu language',
  variesWithOptions: 'Updates with the options you choose',
};

const DE: MenuLabels = {
  allergens: 'Allergene',
  additives: 'Zusatzstoffe',
  noAllergens: 'Enthält keines der 14 kennzeichnungspflichtigen Allergene',
  noAdditives: 'Keine kennzeichnungspflichtigen Zusatzstoffe',
  languageGroup: 'Menüsprache',
  variesWithOptions: 'Ändert sich mit den gewählten Optionen',
};

/**
 * Platform-owned allergen/additive wording. Callers must pass the diner's PAGE
 * language (the DE/EN picker, via `pageLanguageOf`), not the menu language of
 * the dish. `lang === 'de'` gets the German set; anything else falls back to
 * English (mirrors `pageLanguageOf`).
 */
const TRANSLATIONS: Record<PageLanguage, MenuLabels> = { en: EN, de: DE };
export const menuLabels = translationLookup(TRANSLATIONS);
