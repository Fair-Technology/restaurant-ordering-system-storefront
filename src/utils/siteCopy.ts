import { PageLanguage, translationLookup } from './languages';
// Text for the pages outside a single restaurant: the home list, "not found" and the sub-processor page.
// The platform name comes from the backend where it is known; this is the fallback.
export const PLATFORM_NAME = 'Fair Technology';

export interface SiteCopy {
  homeTitle: string;
  homeLead: string;
  homeSearch: string;
  homeRestaurants: string;
  homeCount: (n: number) => string;
  homeLoading: string;
  homeError: string;
  homeEmpty: string;
  homeNoMatch: (q: string) => string;
  homeOpen: string;
  homeOpenUntil: (time: string) => string;
  homeOpenOrderBy: (time: string) => string;
  homeClosingSoon: (minutes: number) => string;
  homeLastOrdersSoon: (minutes: number) => string;
  homeOrdersClosed: (time: string) => string;
  homeClosed: string;
  homeClosedNext: (time: string) => string;
  homeClosedNextDay: (day: string, time: string) => string;
  homeClosedNoNext: string;
  homeDayShort: Record<'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun', string>;
  homePaused: string;
  shopMissingTitle: string;
  shopMissingText: string;
  allRestaurants: string;
  pageMissingTitle: string;
  pageMissingText: string;
  toHome: string;
  goToShop: (name: string) => string;
  back: string;
  subTitle: string;
  subEyebrow: string;
  subLead: (platform: string) => string;
  subProvider: string;
  subPurpose: string;
  subLocation: string;
  subOperator: string;
  subDpa: string;
  subDpaVersion: (v: string) => string;
  subDraft: string;
  subEuRep: string;
  loading: string;
  loadError: string;
  shopError: string;
  menuError: string;
  retry: string;
  skipToContent: string;
}

const en: SiteCopy = {
  skipToContent: 'Skip to content',
  homeTitle: 'Order straight from the restaurant.',
  homeLead: 'Pick a restaurant, put your meal together and collect it – or have it delivered.',
  homeSearch: 'Search restaurant or town',
  homeRestaurants: 'Restaurants',
  homeCount: (n) => (n === 1 ? '1 restaurant' : `${n} restaurants`),
  homeLoading: 'Loading restaurants…',
  homeError: 'The restaurants could not be loaded. Please try again shortly.',
  homeEmpty: 'No restaurants yet.',
  homeNoMatch: (q) => `No restaurant matches “${q}”.`,
  homeOpen: 'Open now · 24 hours',
  homeOpenUntil: (t) => `Open now · until ${t}`,
  homeOpenOrderBy: (t) => `Open now · order by ${t}`,
  homeClosingSoon: (n) => `Closing in ${n} min`,
  homeLastOrdersSoon: (n) => `Last orders in ${n} min`,
  homeOrdersClosed: (t) => `Not taking orders · closes ${t}`,
  homeClosed: 'Closed right now',
  homeClosedNext: (t) => `Closed · opens at ${t}`,
  homeClosedNextDay: (d, t) => `Closed · opens ${d} ${t}`,
  homeClosedNoNext: 'Closed',
  homeDayShort: { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' },
  homePaused: 'Ordering paused',
  shopMissingTitle: 'We can’t find this restaurant',
  shopMissingText:
    'There may be a typo in the link, or the restaurant no longer orders through us. Check the address or ask the restaurant for the right link.',
  allRestaurants: 'See all restaurants',
  pageMissingTitle: 'This page doesn’t exist',
  pageMissingText: 'The link is not (or no longer) valid. The home page lists all restaurants.',
  toHome: 'Go to the home page',
  goToShop: (name) => `Go to ${name}`,
  back: 'Back',
  subTitle: 'Sub-processors',
  subEyebrow: 'Data protection',
  subLead: (p) => `These providers process personal data on behalf of ${p} so that online ordering works.`,
  subProvider: 'Provider',
  subPurpose: 'Purpose',
  subLocation: 'Where data is processed',
  subOperator: 'Operator',
  subDpa: 'Data processing agreement',
  subDpaVersion: (v) => `Current version: ${v}`,
  subDraft: 'Draft – not yet legally reviewed.',
  subEuRep: 'EU representative',
  loading: 'Loading…',
  loadError: 'This page could not be loaded.',
  shopError: 'This restaurant could not be loaded. Please try again.',
  menuError: 'The menu could not be loaded. Please try again.',
  retry: 'Try again',
};

const de: SiteCopy = {
  skipToContent: 'Zum Inhalt springen',
  homeTitle: 'Direkt beim Restaurant bestellen.',
  homeLead: 'Wählen Sie ein Restaurant, stellen Sie Ihr Essen zusammen und holen Sie es ab – oder lassen Sie es liefern.',
  homeSearch: 'Restaurant oder Ort suchen',
  homeRestaurants: 'Restaurants',
  homeCount: (n) => (n === 1 ? '1 Restaurant' : `${n} Restaurants`),
  homeLoading: 'Restaurants werden geladen…',
  homeError: 'Die Restaurants konnten nicht geladen werden. Bitte versuchen Sie es gleich noch einmal.',
  homeEmpty: 'Noch keine Restaurants.',
  homeNoMatch: (q) => `Kein Restaurant passt zu „${q}“.`,
  homeOpen: 'Jetzt geöffnet · rund um die Uhr',
  homeOpenUntil: (t) => `Jetzt geöffnet · bis ${t} Uhr`,
  homeOpenOrderBy: (t) => `Jetzt geöffnet · Bestellung bis ${t} Uhr`,
  homeClosingSoon: (n) => `Schließt in ${n} Min.`,
  homeLastOrdersSoon: (n) => `Letzte Bestellung in ${n} Min.`,
  homeOrdersClosed: (t) => `Bestellungen geschlossen · schließt um ${t}`,
  homeClosed: 'Gerade geschlossen',
  homeClosedNext: (t) => `Geschlossen · öffnet um ${t}`,
  homeClosedNextDay: (d, t) => `Geschlossen · öffnet ${d} ${t}`,
  homeClosedNoNext: 'Geschlossen',
  homeDayShort: { mon: 'Mo', tue: 'Di', wed: 'Mi', thu: 'Do', fri: 'Fr', sat: 'Sa', sun: 'So' },
  homePaused: 'Bestellungen pausiert',
  shopMissingTitle: 'Dieses Restaurant finden wir nicht',
  shopMissingText:
    'Vielleicht hat sich im Link ein Tippfehler eingeschlichen, oder das Restaurant bestellt nicht mehr über uns. Prüfen Sie die Adresse oder fragen Sie beim Restaurant nach dem richtigen Link.',
  allRestaurants: 'Alle Restaurants ansehen',
  pageMissingTitle: 'Diese Seite gibt es nicht',
  pageMissingText: 'Der Link ist nicht (mehr) gültig. Über die Startseite finden Sie alle Restaurants.',
  toHome: 'Zur Startseite',
  goToShop: (name) => `Zu ${name}`,
  back: 'Zurück',
  subTitle: 'Unterauftragsverarbeiter',
  subEyebrow: 'Datenschutz',
  subLead: (p) => `Diese Dienstleister verarbeiten im Auftrag von ${p} personenbezogene Daten, damit Online-Bestellungen funktionieren.`,
  subProvider: 'Dienstleister',
  subPurpose: 'Zweck',
  subLocation: 'Standort der Verarbeitung',
  subOperator: 'Betreiber',
  subDpa: 'Auftragsverarbeitungsvertrag',
  subDpaVersion: (v) => `Aktuelle Fassung: ${v}`,
  subDraft: 'Entwurfsfassung – noch nicht rechtlich geprüft.',
  subEuRep: 'EU-Vertreter',
  loading: 'Wird geladen…',
  loadError: 'Diese Seite konnte nicht geladen werden.',
  shopError: 'Dieses Restaurant konnte nicht geladen werden. Bitte versuchen Sie es erneut.',
  menuError: 'Die Speisekarte konnte nicht geladen werden. Bitte versuchen Sie es erneut.',
  retry: 'Erneut versuchen',
};

const TRANSLATIONS: Record<PageLanguage, SiteCopy> = { en, de };
export const siteCopy = translationLookup(TRANSLATIONS);
