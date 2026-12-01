import { describe, expect, it } from 'vitest';
import { siteCopy } from './siteCopy';
import { reportCopy } from './reportCopy';
import { legalCopy } from './legalCopy';
import { SUPPORTED_PAGE_LANGUAGES, isSupportedPageLanguage, translationLookup } from './languages';

describe('languages', () => {
  it('supports exactly de and en', () => {
    expect([...SUPPORTED_PAGE_LANGUAGES]).toEqual(['de', 'en']);
  });

  it('isSupportedPageLanguage accepts de/en only', () => {
    expect(isSupportedPageLanguage('de')).toBe(true);
    expect(isSupportedPageLanguage('en')).toBe(true);
    expect(isSupportedPageLanguage('fr')).toBe(false);
    expect(isSupportedPageLanguage('DE')).toBe(false);
    expect(isSupportedPageLanguage('')).toBe(false);
    expect(isSupportedPageLanguage(undefined)).toBe(false);
    expect(isSupportedPageLanguage(null)).toBe(false);
  });

  it('translationLookup picks the entry and falls back to English', () => {
    const t = translationLookup({ en: 'hello', de: 'hallo' });
    expect(t('de')).toBe('hallo');
    expect(t('en')).toBe('hello');
    expect(t('fr')).toBe('hello');
    expect(t(undefined)).toBe('hello');
    expect(t(null)).toBe('hello');
  });

  it('every copy lookup falls back to its English table', () => {
    expect(siteCopy('fr')).toBe(siteCopy('en'));
    expect(reportCopy('fr')).toBe(reportCopy('en'));
    expect(legalCopy('fr')).toBe(legalCopy('en'));
    expect(siteCopy('de')).not.toBe(siteCopy('en'));
  });
});
