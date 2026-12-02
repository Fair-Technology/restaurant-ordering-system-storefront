import React, { useEffect, useState, useRef, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { Icon } from './Icon';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadCart, selectCartCount } from '../store/slices/cartSlice';
import CartDropdown, { type CartContext } from './CartDropdown';
import { OPEN_CART_EVENT } from '../constants/cart';
import ShopLogo, { showsShopName } from './ShopLogo';
import NavMenu, { type NavMenuLanguages } from './NavMenu';
import type { NavShopInfo } from './navShopInfo';
import ShopStatusBadge from '../features/shop/ShopStatusBadge';
import { orderCopy } from '../utils/orderCopy';
import { siteCopy } from '../utils/siteCopy';
import { useActiveOrderBadge } from '../hooks/useActiveOrderBadge';
import { currentChoice, pageLanguageOf } from '../utils/pageLanguage';

// The cart label in every page language, for a button width that doesn't change with the language
const CART_LABELS = [...new Set(['de', 'en'].map((lang) => orderCopy(lang).cartLabel))];

interface NavBarProps {
  shopName: string;
  shopId: string;
  logoUrl: string | null;
  /** The logo already contains the shop's name: show the logo alone (the name stays for screen readers) */
  logoIncludesName?: boolean;
  /** Address and status for the compact bar, and what the phone menu links to */
  shopInfo?: NavShopInfo;
  /** Banner off: the bar also carries the address and the open/closed badge (a thin second line on phones) */
  compact?: boolean;
  /** Compact bar only: render the shop name as the page's <h1> */
  compactHeading?: boolean;
  /** Languages for the phone menu, the same list the desktop switcher offers */
  menuLanguages?: NavMenuLanguages;
  /** Stick to the top of the page while scrolling (the bar only; the phone address line scrolls away) */
  sticky?: boolean;
  onCheckout?: () => void;
  /** Shown from sm up, left of the cart (phones have it in the menu panel instead) */
  languageSwitcher?: React.ReactNode;
  /** Pages after ordering (the order status page) have no use for the cart */
  hideCart?: boolean;
  /** How the order will be handed over, for the line at the top of the cart */
  cartContext?: CartContext;
  /** Shown instead of the logo and name while the shop has neither (not loaded, or failed to load) */
  fallbackLabel?: string;
}

const NavBar: React.FC<NavBarProps> = ({
  shopName,
  shopId,
  logoUrl,
  logoIncludesName,
  shopInfo,
  compact = false,
  compactHeading = false,
  menuLanguages,
  sticky = false,
  onCheckout,
  languageSwitcher,
  hideCart = false,
  cartContext,
  fallbackLabel,
}) => {
  const storedLanguage = useAppSelector((state) => state.shop.menuLanguage);
  const pageLang = pageLanguageOf(currentChoice(storedLanguage, navigator.language));
  const copy = orderCopy(pageLang);
  const hasIdentity = Boolean(shopName || logoUrl);
  const homeLabel = fallbackLabel || siteCopy(pageLang).toHome;
  // `isCartOpen` tracks the visibility of the cart dropdown
  const [isCartOpen, setIsCartOpen] = useState(false);
  const navigate = useNavigate();

  const dispatch = useAppDispatch();
  const cartCount = useAppSelector(selectCartCount);
  const { activeOrder } = useActiveOrderBadge(hideCart ? '' : shopId);

  useEffect(() => {
    if (!shopId) return;
    dispatch(loadCart({ shopId }));
  }, [dispatch, shopId]);

  // The customise popup's "View cart" asks for the cart to open without owning its state
  useEffect(() => {
    const open = () => setIsCartOpen(true);
    window.addEventListener(OPEN_CART_EVENT, open);
    return () => window.removeEventListener(OPEN_CART_EVENT, open);
  }, []);

  // Refs for the cart button and its portal dropdown panel
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const [dropdownPos, setDropdownPos] = useState<{
    left: number;
    top: number;
    width: number;
  } | null>(null);

  // Position the dropdown portal below the cart button.
  // We use useLayoutEffect (not useEffect) to avoid a one-frame flicker where
  // the dropdown would appear at position 0,0 before the DOM measurement runs.
  // The dropdown is rendered via createPortal to escape the sticky header's
  // stacking context, which would otherwise clip the overflow.
  useLayoutEffect(() => {
    if (!isCartOpen || !buttonRef.current) {
      setDropdownPos(null);
      return;
    }
    const DROPDOWN_WIDTH = 400;
    function compute() {
      const rect = buttonRef.current!.getBoundingClientRect();
      const left = Math.min(
        Math.max(rect.right - DROPDOWN_WIDTH, 8),
        window.innerWidth - DROPDOWN_WIDTH - 8,
      );
      const top = rect.bottom + window.scrollY + 12;
      setDropdownPos({ left, top, width: DROPDOWN_WIDTH });
    }
    compute();
    const onResize = () => compute();
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onResize);
    };
  }, [isCartOpen]);

  // Close cart when the user clicks outside the button or dropdown
  useEffect(() => {
    if (!isCartOpen) return;

    function handleOutsidePointerDown(event: PointerEvent) {
      const target = event.target as Node | null;
      if (!target) return;
      if (buttonRef.current?.contains(target)) return;
      if (dropdownRef.current?.contains(target)) return;
      setIsCartOpen(false);
    }

    document.addEventListener('pointerdown', handleOutsidePointerDown);
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointerDown);
    };
  }, [isCartOpen]);

  const showName = showsShopName(logoUrl, logoIncludesName);
  const place = [shopInfo?.address?.street, shopInfo?.address?.city].map((p) => p?.trim()).filter(Boolean).join(', ');
  const badge = (
    <ShopStatusBadge
      copy={copy}
      openingHours={shopInfo?.openingHours}
      timeZone={shopInfo?.timeZone}
      offline={shopInfo?.offline}
      paused={shopInfo?.paused}
      closed={shopInfo?.closed}
      lastOrdersMinutes={shopInfo?.lastOrdersMinutes}
      canOrderLater={shopInfo?.canOrderLater}
    />
  );
  // The name is the page's <h1> in the compact bar; a logo that carries the name hides it visually only
  const NameTag = compact && compactHeading ? 'h1' : 'span';
  const nameClass = `min-w-0 text-left font-bold text-gray-900 ${
    showName
      ? 'line-clamp-2 break-words text-sm leading-tight sm:line-clamp-1 sm:truncate sm:text-xl sm:leading-normal'
      : 'sr-only'
  }`;

  return (
    <>
      <div className={sticky ? 'sticky top-0 z-50' : undefined}>
      <header className="bg-white border-b border-[#f1ebe4]">
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center gap-3 h-16 overflow-hidden">
          <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            className="flex min-w-0 shrink items-center justify-start gap-2 hover:opacity-80 transition-opacity"
            onClick={() => navigate(`/shops/${shopId}`)}
            aria-label={hasIdentity ? siteCopy(pageLang).goToShop(shopName) : homeLabel}
          >
            {hasIdentity ? (
              <>
                <ShopLogo
                  name={shopName}
                  logoUrl={logoUrl}
                  className="h-8 w-8 rounded-sm ring-2 ring-[var(--brand-accent)]"
                  logoClassName="h-10 w-10 shrink-0 md:h-12 md:w-12 max-h-[var(--logo-h)] max-w-[var(--logo-w)]"
                  wideClassName="h-10 md:h-12 w-auto max-h-[var(--logo-h)] max-w-[min(var(--logo-w),72px)] md:max-w-[min(var(--logo-w),320px)]"
                  textClassName="text-xs"
                />
                {(showName || (compact && compactHeading)) && <NameTag className={nameClass}>{shopName}</NameTag>}
              </>
            ) : (
              <span className="truncate text-left font-bold text-xl text-gray-900">{homeLabel}</span>
            )}
          </button>
          {compact && (
            <>
              {place && <span className="hidden h-6 w-px shrink-0 bg-[#e3d9ce] md:block" aria-hidden="true" />}
              {place && (
                <span className="hidden min-w-0 truncate text-[15px] text-[#5c524b] md:block" data-testid="compact-address">
                  {place}
                </span>
              )}
              <div className="hidden shrink-0 text-sm md:flex" data-testid="compact-status">
                {badge}
              </div>
            </>
          )}
          </div>

          <div className="flex shrink-0 items-center gap-3 relative">
            {languageSwitcher && <div className="hidden sm:block">{languageSwitcher}</div>}
            {!hideCart && activeOrder && (
              <Link
                to={`/shops/${activeOrder.slug}/orders/${activeOrder.orderId}?t=${activeOrder.accessToken}`}
                data-testid="active-order-pill"
                aria-label={copy.yourOrderPill}
                className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border-[1.5px] bg-white px-3 text-sm font-bold text-gray-900 sm:px-4"
                style={{ borderColor: 'var(--brand-accent, #ff8c32)' }}
              >
                <span className="h-2 w-2 rounded-full bg-[#2f8a4c]" aria-hidden="true" />
                <span className="hidden sm:inline">{copy.yourOrderPill}</span>
                <span className="sm:hidden">{copy.yourOrderPillShort}</span>
              </Link>
            )}
            {!hideCart && (
            <button
              ref={buttonRef}
              className="relative flex h-11 items-center gap-2 rounded-full bg-gray-900 px-3 text-sm font-bold text-white transition-colors hover:bg-black sm:px-4"
              onClick={() => setIsCartOpen((v) => !v)}
              aria-expanded={isCartOpen}
              aria-label={copy.cartLabel}
            >
              {Icon(ShoppingBag, { className: 'w-[18px] h-[18px]' })}
              {/* Every language's label sits in the same grid cell, the others invisible, so the
                  button is as wide as the longest one and keeps its width when the language changes */}
              <span className="hidden sm:inline-grid" aria-hidden="true" data-testid="cart-label">
                {CART_LABELS.map((label) => (
                  <span key={label} className={`col-start-1 row-start-1 text-center ${label === copy.cartLabel ? '' : 'invisible'}`}>
                    {label}
                  </span>
                ))}
              </span>
              <span className="flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-[var(--brand-accent,#ff8c32)] px-1.5 text-xs text-[var(--brand-on-accent,#fff)]">
                {cartCount}
              </span>
            </button>
            )}
            <NavMenu
              slug={shopId}
              shopName={shopName}
              pageLang={pageLang}
              language={menuLanguages}
              address={shopInfo?.address}
              hasHours={!!shopInfo?.openingHours && Object.values(shopInfo.openingHours).some((d) => d && d.length > 0)}
            />

            {/* Render dropdown via portal anchored below the cart button */}
            {isCartOpen &&
              dropdownPos &&
              createPortal(
                <CartDropdown
                  dropdownRef={dropdownRef}
                  style={{
                    position: 'absolute',
                    left: dropdownPos.left,
                    top: dropdownPos.top,
                    width: dropdownPos.width,
                    zIndex: 9999,
                  }}
                  onClose={() => setIsCartOpen(false)}
                  onCheckout={onCheckout}
                  context={cartContext}
                />,
                document.body,
              )}
          </div>
        </div>
      </header>
      </div>
      {compact && (
        <div
          className="border-b border-[#f1ebe4] bg-white md:hidden"
          data-testid="compact-info-line"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
            <span className="min-w-0 flex-1 truncate text-[13px] text-[#5c524b]">{place}</span>
            <div className="flex shrink-0 text-[13px]">{badge}</div>
          </div>
        </div>
      )}
    </>
  );
};

export default NavBar;
