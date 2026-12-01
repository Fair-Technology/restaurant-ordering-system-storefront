import { describe, expect, it } from 'vitest';
import { orderCopy } from './orderCopy';

describe('orderCopy.statusPlacedHint', () => {
  it('en: mentions the email only when emails are enabled', () => {
    const c = orderCopy('en');
    expect(c.statusPlacedHint(true)).toBe(
      'We have emailed you a copy. You can cancel until the restaurant confirms.',
    );
    expect(c.statusPlacedHint(false)).toBe('You can cancel until the restaurant confirms.');
  });

  it('de: mentions the email only when emails are enabled', () => {
    const c = orderCopy('de');
    expect(c.statusPlacedHint(true)).toBe(
      'Wir haben Ihnen eine Kopie per E-Mail geschickt. Bis zur Bestätigung können Sie stornieren.',
    );
    expect(c.statusPlacedHint(false)).toBe('Bis zur Bestätigung können Sie stornieren.');
  });
});

describe('orderCopy.noticeClosedText', () => {
  it('en: offers a later time only when orders for later are on', () => {
    const c = orderCopy('en');
    expect(c.noticeClosedText(true)).toBe('You can still look through the menu and choose a later time at checkout.');
    expect(c.noticeClosedText(false)).toBe('You can still look through the menu.');
  });

  it('de: offers a later time only when orders for later are on', () => {
    const c = orderCopy('de');
    expect(c.noticeClosedText(true)).toBe(
      'Sie können sich die Speisekarte ansehen und an der Kasse eine spätere Zeit wählen.',
    );
    expect(c.noticeClosedText(false)).toBe('Sie können sich die Speisekarte trotzdem ansehen.');
  });

  it('falls back to the English table for an unsupported language', () => {
    expect(orderCopy('fr')).toBe(orderCopy('en'));
    expect(orderCopy(undefined)).toBe(orderCopy('en'));
  });
});
