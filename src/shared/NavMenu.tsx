import React, { useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Icon } from './Icon';
import { useModalFocus } from '../hooks/useModalFocus';
import { orderCopy } from '../utils/orderCopy';
import { legalCopy, type LegalDoc } from '../utils/legalCopy';
import { routeUrl } from '../utils/openingHours';

export interface NavMenuLanguages {
  languages: string[];
  current: string;
  onChange: (lang: string) => void;
}

interface NavMenuProps {
  /** The shop's slug, as used in /shops/:slug routes */
  slug: string;
  shopName: string;
  pageLang: string;
  /** Same list the desktop switcher offers; the section is left out for a single language */
  language?: NavMenuLanguages;
  address?: { street?: string; postcode?: string; city?: string; country?: string };
  /** The shop has opening hours to show (they sit in the shop page's info block) */
  hasHours?: boolean;
}

const sectionLabel = 'mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-[#6b6058]';
const row =
  'flex min-h-12 w-full items-center rounded-xl px-3 text-left text-[15px] font-semibold text-gray-900 transition-colors hover:bg-[#faf6f1] focus:outline-hidden focus-visible:ring-2 focus-visible:ring-gray-900';

function languageName(lang: string): string {
  try {
    const name = new Intl.DisplayNames([lang], { type: 'language' }).of(lang);
    if (name) return name.charAt(0).toLocaleUpperCase(lang) + name.slice(1);
  } catch {
    /* unknown code: fall through */
  }
  return lang.toUpperCase();
}

/**
 * NavMenu — phones only: the hamburger button and the side panel it opens (Language, Restaurant, Legal).
 * Escape, a tap beside the panel, or choosing anything closes it; focus stays inside while open and
 * returns to the button afterwards. The phone number is deliberately not in here.
 */
const NavMenu: React.FC<NavMenuProps> = ({ slug, shopName, pageLang, language, address, hasHours }) => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const titleId = useId();
  const close = () => setOpen(false);
  const panelRef = useModalFocus(open, close);
  const copy = orderCopy(pageLang);
  const legal = legalCopy(pageLang);

  const directions = address ? routeUrl(address) : null;
  const showLanguage = !!language && language.languages.length > 1;
  const showRestaurant = !!hasHours || !!directions;

  const goToHours = () => {
    close();
    // Wait a tick so the page can scroll again once the panel's scroll lock is gone
    setTimeout(() => {
      const info = document.getElementById('shop-info');
      if (info) info.scrollIntoView({ behavior: 'smooth' });
      else navigate(`/shops/${slug}#shop-info`);
    }, 0);
  };

  const legalLinks: { doc: LegalDoc; label: string }[] = [
    { doc: 'impressum', label: legal.footerImpressum },
    { doc: 'terms', label: legal.footerTerms },
    { doc: 'withdrawal', label: legal.footerWithdrawal },
    { doc: 'privacy', label: legal.footerPrivacy },
  ];

  return (
    <>
      <button
        type="button"
        data-testid="nav-menu-button"
        aria-label={copy.menuOpen}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#e3d9ce] bg-white text-gray-900 sm:hidden"
      >
        {Icon(Menu, { className: 'h-5 w-5' })}
      </button>
      {open &&
        createPortal(
          <div className="fixed inset-0 z-[1100]" data-testid="nav-menu">
            <div className="absolute inset-0 bg-black/40" onClick={close} aria-hidden="true" data-testid="nav-menu-backdrop" />
            <div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              tabIndex={-1}
              data-testid="nav-menu-panel"
              className="absolute inset-y-0 right-0 flex w-[min(320px,88vw)] flex-col overflow-y-auto bg-white text-gray-900 shadow-[-12px_0_40px_rgba(31,26,23,0.2)] focus:outline-hidden"
            >
              <div className="flex items-center justify-between gap-3 border-b border-[#f1ebe4] px-4 py-3">
                <p id={titleId} className="min-w-0 truncate font-display text-lg font-semibold">
                  {shopName || copy.menuTitle}
                </p>
                <button
                  type="button"
                  data-testid="nav-menu-close"
                  aria-label={copy.menuClose}
                  onClick={close}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-[#faf6f1] focus:outline-hidden focus-visible:ring-2 focus-visible:ring-gray-900"
                >
                  {Icon(X, { className: 'h-5 w-5' })}
                </button>
              </div>

              <div className="flex flex-col gap-6 px-4 py-5">
                {showLanguage && language && (
                  <section aria-label={copy.menuLanguage}>
                    <h2 className={sectionLabel}>{copy.menuLanguage}</h2>
                    <div role="group" aria-label={copy.menuLanguage} className="flex flex-wrap gap-1 rounded-full bg-[#f4efe9] p-[3px]">
                      {language.languages.map((lang) => {
                        const on = lang === language.current;
                        return (
                          <button
                            key={lang}
                            type="button"
                            aria-pressed={on}
                            data-testid={`nav-menu-language-${lang}`}
                            lang={lang}
                            onClick={() => {
                              language.onChange(lang);
                              close();
                            }}
                            className={`inline-flex h-[38px] min-w-[44px] flex-1 items-center justify-center rounded-full px-3 text-[14px] transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-gray-900 ${
                              on
                                ? 'bg-white font-bold text-gray-900 shadow-[0_1px_3px_rgba(31,26,23,0.12)]'
                                : 'font-semibold text-[#6b6058] hover:text-gray-900'
                            }`}
                          >
                            {languageName(lang)}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                )}

                {showRestaurant && (
                  <section aria-label={copy.menuRestaurant}>
                    <h2 className={sectionLabel}>{copy.menuRestaurant}</h2>
                    <ul className="flex flex-col">
                      {hasHours && (
                        <li>
                          <button type="button" data-testid="nav-menu-hours" className={row} onClick={goToHours}>
                            {copy.infoHours}
                          </button>
                        </li>
                      )}
                      {directions && (
                        <li>
                          <a
                            href={directions}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-testid="nav-menu-directions"
                            className={row}
                            onClick={close}
                          >
                            {copy.infoRoute}
                          </a>
                        </li>
                      )}
                    </ul>
                  </section>
                )}

                <section aria-label={copy.menuLegal}>
                  <h2 className={sectionLabel}>{copy.menuLegal}</h2>
                  <ul className="flex flex-col">
                    {legalLinks.map(({ doc, label }) => (
                      <li key={doc}>
                        <Link to={`/shops/${slug}/legal/${doc}`} className={row} onClick={close}>
                          {label}
                        </Link>
                      </li>
                    ))}
                    <li>
                      <Link to={`/shops/${slug}/report`} className={row} onClick={close}>
                        {legal.footerReport}
                      </Link>
                    </li>
                  </ul>
                </section>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};

export default NavMenu;
