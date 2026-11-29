import SkipLink from '../../shared/SkipLink';
import { addActiveOrder } from '../../utils/activeOrders';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { toComboChoiceDtos } from '../../utils/combo';
import { readOtherTime } from '../../utils/otherTimeChoice';
import { cartHasAgeRestrictedItem } from '../../utils/ageRestriction';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, ChevronLeft, Lock, Phone } from 'lucide-react';
import { telHref, openState, nextOpening, activeClosure, closedCheckoutLines, type WeeklyHours, type ShopClosure } from '../../utils/openingHours';
import { Elements } from '@stripe/react-stripe-js';
import { CheckoutPageSkeleton } from '../../shared/Skeletons';
import NavBar from '../../shared/NavBar';
import Footer from '../../shared/Footer';
import TableSignBadge from '../../shared/TableSignBadge';
import NotFound from '../../pages/NotFound';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setActiveShop, setResolvedMenuLanguage } from '../../store/slices/shopSlice';
import { loadCart, selectCartItems, clearCart, removeItem, setItemPrice } from '../../store/slices/cartSlice';
import { useGetShopBySlugQuery, useGetCatalogQuery } from '../../api/endpoints';
import {
  ADDRESS_REQUIRED_ERROR,
  BASKET_CHANGED_ERROR,
  CUSTOMER_PHONE_ERROR,
  DELIVERY_FEE_CHANGED_ERROR,
  DISCOUNT_ALREADY_USED_ERROR,
  DISCOUNT_CHANGED_ERROR,
  DELIVERY_POSTCODE_NOT_SERVED_ERROR,
  LEGAL_CHANGED_ERROR,
  MODE_NOT_OFFERED_ERROR,
  ORDER_LIMIT_REACHED_ERROR,
  ORDERS_PAUSED_CODE,
  SLOT_UNAVAILABLE_ERROR,
  TABLE_INVALID_ERROR,
  useCreateOrderMutation,
  useQuoteBasketQuery,
  type CardCheckoutResult,
  type ShopFulfilment,
  type ShopNoticeFields,
} from '../../api/orderEndpoints';
import type { Product } from '../../types/Product';
import { mapApiProductToProduct } from '../../utils/catalogMapper';
import { resolveShopBranding, type ShopWithBranding } from '../../utils/branding';
import { useBrandingStyle } from '../../hooks/useBrandingStyle';
import { useMoney } from '../../hooks/useMoney';
import { orderCopy } from '../../utils/orderCopy';
import { discountProblemText, normaliseCodeInput } from '../../utils/discount';
import { effectiveWhen, slotDays, type WhenChoice } from '../../utils/slots';
import { useTableSession } from '../../hooks/useTableSession';
import TableSwitchNote from './components/TableSwitchNote';
import { readTableSession } from '../../utils/tableSession';
import FulfilmentChoiceCard from '../shop/FulfilmentChoiceCard';
import DeliveryPostcodeBox from '../shop/DeliveryPostcodeBox';
import type { FulfilmentMode } from '../../store/slices/shopSlice';
import { useDeliverySession } from '../../hooks/useDeliverySession';
import { chosenMode, zoneFor } from '../../utils/delivery';
import { clearCheckoutDetails } from '../../utils/checkoutDetails';
import { stripeForAccount } from '../../utils/stripe';
import { paymentBreakdown, type SentCharges } from './paymentBreakdown';
import QuoteNotice from './components/QuoteNotice';
import { useGetPublicLegalPackQuery } from '../../api/legalEndpoints';
import { legalCopy } from '../../utils/legalCopy';
import { currentChoice, pageLanguageOf } from '../../utils/pageLanguage';
import CartSummary, { itemDetail } from './components/CartSummary';
import CustomerDetailsForm, { inputClass, type CustomerFormData } from './components/CustomerDetailsForm';
import PaymentStep from './components/PaymentStep';
import PausedNotice from './components/PausedNotice';
import { pauseResumeTime } from '../../utils/pauseResume';

/** The diner's order page; the access token in the link is what lets them see it. */
function orderPath(slug: string | undefined, orderId: string, accessToken: string): string {
  return `/shops/${slug}/orders/${orderId}?t=${accessToken}`;
}

/** True when the server refused with 409 ORDERS_PAUSED (owner/timed pause, caught while quoting or placing). */
function isOrdersPausedError(error: unknown): boolean {
  const data = (error as { data?: { code?: string } } | undefined)?.data;
  return data?.code === ORDERS_PAUSED_CODE;
}

/** The stable `errorCode` the backend sets on 400 INVALID_INPUT refusals (SHOP_OFFLINE, SHOP_CLOSED, BELOW_MINIMUM). */
function errorCodeOf(error: unknown): string | undefined {
  return (error as { data?: { errorCode?: string } } | undefined)?.data?.errorCode;
}

const CheckoutPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const money = useMoney();

  const cartItems = useAppSelector(selectCartItems);

  const {
    data: shopData,
    isLoading: isShopLoading,
    isError: isShopError,
    error: shopError,
    refetch: refetchShop,
  } = useGetShopBySlugQuery(slug ?? '', { skip: !slug });
  const resolvedShopData = shopData as ShopWithBranding | undefined;
  const resolvedShopId = shopData?.id ?? '';
  const resolvedBranding = resolveShopBranding(resolvedShopData?.branding);
  const shopName = resolvedShopData?.name ?? 'Online Ordering';
  // Offline: the owner or the platform took the shop off the web. Its catalog answers 403.
  const shopIsOffline = (shopData as ShopNoticeFields | undefined)?.isOffline === true;
  const shopNoticeFields = resolvedShopData as ShopNoticeFields | undefined;
  const shopOrderLimitReached = (resolvedShopData as { orderLimitReached?: boolean } | undefined)?.orderLimitReached === true;
  // True the instant the shop payload says so: owner pause, timed pause, monthly limit and auto-pause (no need to wait for a quote)
  const shopPaused = shopNoticeFields?.ordersPaused === true || shopOrderLimitReached;

  // Apply CSS custom properties and get page wrapper style
  const brandStyle = useBrandingStyle(resolvedBranding);

  // Same lang the shop view resolved, so RTK Query shares the cached catalog response
  const storedMenuLanguage = useAppSelector((state) => state.shop.menuLanguage);
  const lang = currentChoice(storedMenuLanguage, navigator.language);

  // Fetch the product catalog so CartSummary can show variant/addon names and open the edit modal
  const { data: catalogData, isError: isCatalogError, error: catalogError } = useGetCatalogQuery(
    { shopId: resolvedShopId, lang },
    { skip: !resolvedShopId || shopIsOffline },
  );
  // A 403 from the catalog is how an offline shop refuses the menu, even if the shop payload missed the flag
  const catalogForbidden =
    isCatalogError && (catalogError as { status?: number } | undefined)?.status === 403;
  const isOffline = shopIsOffline || catalogForbidden;
  const resolvedLanguage = catalogData?.language ?? lang; // menu language
  const pageLanguage = pageLanguageOf(lang); // language of the page text and of the order

  // Remember the language the menu actually came back in, for price formatting
  useEffect(() => {
    if (catalogData?.language) dispatch(setResolvedMenuLanguage(catalogData.language));
  }, [dispatch, catalogData?.language]);
  const { data: legalData, refetch: refetchLegal } = useGetPublicLegalPackQuery(
    { slug: slug ?? '', lang },
    { skip: !slug },
  );
  const products: Product[] = useMemo(
    () =>
      catalogData?.categories.flatMap(
        (cat) => (cat.products ?? []).map((p) => mapApiProductToProduct(p, cat, resolvedLanguage)),
      ) ?? [],
    [catalogData, resolvedLanguage],
  );

  // Persist the shop's currency so money components format in it
  useEffect(() => {
    if (shopData?.id) {
      dispatch(setActiveShop({ shopId: shopData.id, currency: shopData.currency }));
    }
  }, [dispatch, shopData?.id, shopData?.currency]);

  // Load cart from localStorage using the shop slug as the scope key
  const [cartLoaded, setCartLoaded] = useState(false);
  useEffect(() => {
    if (!slug) return;
    dispatch(loadCart({ shopId: slug }));
    setCartLoaded(true);
  }, [dispatch, slug]);

  // Checkout flow state
  type Step = 'info' | 'payment';
  const [step, setStep] = useState<Step>('info');
  const [checkoutData, setCheckoutData] = useState<CardCheckoutResult | null>(null);
  // The fee and discount the card order was placed with, set together with checkoutData
  const [sentCharges, setSentCharges] = useState<SentCharges | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const [placeOrder, { isLoading: isInitiating }] = useCreateOrderMutation();
  const [placeError, setPlaceError] = useState<string | undefined>(undefined);
  const [pausedBySubmit, setPausedBySubmit] = useState(false);

  // Ask the server to re-price the basket; it flags changed prices, sold-out
  // dishes, closing time and which payment method this restaurant offers.
  const fulfilment = (resolvedShopData as { fulfilment?: ShopFulfilment } | undefined)?.fulfilment;
  const dineInOn = (fulfilment?.modes ?? []).includes('dine_in');
  const { table, switchedFrom, leaveTable, restoreTable, unbind } = useTableSession(slug, dineInOn);
  const [tableNotice, setTableNotice] = useState<string | null>(null);
  const { postcode: deliveryPostcode, choose: chooseDelivery, clear: clearDelivery } = useDeliverySession(slug);
  const [askingPostcode, setAskingPostcode] = useState(false);
  const mode = chosenMode({ table, deliveryPostcode, modes: fulfilment?.modes ?? ['collection'] });
  const barSelected: FulfilmentMode = mode === 'delivery' || askingPostcode ? 'delivery' : 'collection';
  // Dine in is never offered as a choice: it only exists once a table QR code was scanned.
  const visibleModes: FulfilmentMode[] = (fulfilment?.modes ?? ['collection']).filter((m) => m !== 'dine_in');
  const switchToPickup = () => {
    clearDelivery();
    setAskingPostcode(false);
  };
  const copy = orderCopy(pageLanguage);
  const tableSwitchBlock =
    table ? (
      <button
        type="button"
        onClick={leaveTable}
        className="inline-flex min-h-11 min-w-0 max-w-full items-center whitespace-normal break-words px-1 py-2 text-xs text-[#9a9289] underline underline-offset-2 hover:text-[#5c524b]"
      >
        {copy.leaveTableAt(table)}
      </button>
    ) : switchedFrom ? (
      <TableSwitchNote table={switchedFrom} onRestore={restoreTable} copy={copy} />
    ) : null;
  // Basket lines the restaurant cannot deliver; they must be removed (or the order switched to pickup) before paying
  const deliveryUnavailableIndexes =
    mode === 'delivery'
      ? cartItems.reduce<number[]>((acc, item, i) => {
          const product = products.find((p) => p.id === item.id);
          if (product?.unavailableModes?.includes('delivery')) acc.push(i);
          return acc;
        }, [])
      : [];
  // While such a conflict is unresolved the quote's totals (which zero that line) would mislead, so they are hidden
  const deliveryBlocksTotals = deliveryUnavailableIndexes.length > 0;
  // An "other time" the diner chose on the shop page opens checkout with that time already selected
  const seededSlot = useRef<string | null | undefined>(undefined);
  if (seededSlot.current === undefined) {
    seededSlot.current = slug && mode !== 'dine_in' ? readOtherTime(slug, Date.now())?.iso ?? null : null;
  }
  const [whenChoice, setWhenChoice] = useState<WhenChoice | null>(seededSlot.current ? 'later' : null);
  const [slotChoice, setSlotChoice] = useState<string | null>(seededSlot.current);
  const [dayChoice, setDayChoice] = useState<string | null>(null);
  const [codeOpen, setCodeOpen] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const codeInputRef = useRef<HTMLInputElement>(null);
  const [appliedCode, setAppliedCode] = useState<string | null>(null); // what the quote is asked about
  const [loyaltyTick, setLoyaltyTick] = useState(false);
  const hasAgeRestrictedItem = useMemo(() => cartHasAgeRestrictedItem(cartItems, products), [cartItems, products]);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  useEffect(() => {
    if (!hasAgeRestrictedItem) setAgeConfirmed(false);
  }, [hasAgeRestrictedItem]);
  const quoteArg = {
    shopId: resolvedShopId,
    fulfilmentMode: mode,
    language: pageLanguage,
    ...(mode === 'delivery' && deliveryPostcode ? { postcode: deliveryPostcode } : {}),
    ...(whenChoice === 'later' && slotChoice ? { scheduledFor: slotChoice } : {}),
    ...(appliedCode ? { discountCode: appliedCode } : {}),
    items: cartItems.map((i) => ({
      productId: i.id,
      quantity: i.quantity,
      selectedVariantOptionId: i.variantId,
      selectedAddonOptionIds: i.addonOptionIds,
      expectedUnitPriceCents: i.price,
      ...(i.comboChoices ? { comboChoices: toComboChoiceDtos(i.comboChoices) } : {}),
    })),
  };
  const {
    data: quote,
    isFetching: quoting,
    isError: quoteFailed,
    error: quoteError,
    refetch: requote,
  } = useQuoteBasketQuery(quoteArg, { skip: !resolvedShopId || cartItems.length === 0 });
  // The seeded time stopped being bookable: say so through the page's usual "time gone" notice and let the diner pick again
  useEffect(() => {
    const seeded = seededSlot.current;
    if (!seeded || !quote || quoting || slotChoice !== seeded || quote.scheduledFor !== seeded) return;
    if (!quote.slots.includes(seeded) || quote.slotAvailable !== true) {
      seededSlot.current = null;
      setSlotChoice(null);
      setPlaceError(copy.slotGone);
    }
  }, [quote, quoting, slotChoice, copy.slotGone]);
  // Clear it once a fresh quote confirms the shop is not (or no longer) paused, so a resumed shop doesn't stay stuck on the card
  useEffect(() => {
    if (quote && !quote.orderLimitReached && !quoteFailed) setPausedBySubmit(false);
  }, [quote, quoteFailed]);
  const quotePaused = quoteFailed && isOrdersPausedError(quoteError);
  // The shop went offline after this page loaded: refresh the shop so the full-page offline screen takes over (no retry UI)
  const quoteShopOffline = quoteFailed && errorCodeOf(quoteError) === 'SHOP_OFFLINE';
  // Outside opening hours: the same "closed" state as a refused Pay, so a reload reads like a refusal
  const quoteShopClosed = quoteFailed && errorCodeOf(quoteError) === 'SHOP_CLOSED';
  useEffect(() => {
    if (quoteShopOffline) refetchShop();
  }, [quoteShopOffline, refetchShop]);
  // Refusals that retrying the same basket cannot fix; shown with the restaurant's phone
  const [fatalError, setFatalError] = useState<'closed' | 'offline' | null>(null);
  const paused = shopPaused || quote?.orderLimitReached === true || quotePaused || pausedBySubmit;
  // alert when the card just interrupted an action, status when it was already known on load
  const pausedRole: 'status' | 'alert' = quotePaused || pausedBySubmit ? 'alert' : 'status';
  // One key per attempt: a double click re-sends the same key and yields one order
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const method = quote?.paymentMethods[0] ?? null;
  const allOk = !!quote && quote.lines.every((l) => l.status === 'ok');
  const discount = appliedCode && quote?.discount ? quote.discount : null;
  const codeProblem = appliedCode && quote && !quote.discount ? quote.discountProblem ?? 'unknown' : null;
  const discountApplied = appliedCode !== null && !!quote?.discount;
  const showCodeBox = quote?.acceptsCodes === true || appliedCode !== null;
  const loyalty = quote?.loyalty ?? null;
  function applyCode() {
    const c = normaliseCodeInput(codeInput);
    setIdempotencyKey(crypto.randomUUID());
    setAppliedCode(c ?? (codeInput.trim() === '' ? null : codeInput.trim().toUpperCase()));
  }
  function removeCode() {
    setIdempotencyKey(crypto.randomUUID());
    setAppliedCode(null);
    setCodeInput('');
  }
  const timeZone = (shopData as { timezone?: string } | undefined)?.timezone ?? 'Europe/Berlin';
  const pausedMessageText = shopNoticeFields?.ordersPausedMessage?.trim() || copy.noticePausedText;
  const pausedBackAt = shopPaused
    ? pauseResumeTime(shopNoticeFields?.ordersPausedUntil, timeZone, new Date(), pageLanguage)
    : null;
  const shopPhone = (resolvedShopData as { phone?: string | null } | undefined)?.phone ?? null;
  // Mirrors ShopView: nobody can answer the phone outside opening hours or during a dated closure
  const shopOpeningHours = (resolvedShopData as { openingHours?: WeeklyHours } | undefined)?.openingHours;
  const shopClosures = (resolvedShopData as { closures?: ShopClosure[] } | undefined)?.closures;
  const closureNow = activeClosure(shopClosures, new Date());
  const closedByHours =
    !!shopOpeningHours && Object.keys(shopOpeningHours).length > 0 &&
    !openState(shopOpeningHours, new Date(), timeZone).open;
  const outsideHours = !!closureNow || closedByHours; // no phone, "closed" framing, when true
  const nextOpen = !closureNow && closedByHours && shopOpeningHours
    ? nextOpening(shopOpeningHours, new Date(), timeZone)
    : null;
  const closedLines = closedCheckoutLines(
    closureNow, closedByHours, shopOpeningHours, shopClosures, nextOpen, new Date(), timeZone,
    {
      closedNow: copy.closedNow,
      today: (t) => copy.noticeOpensAt(0, '', t),
      tomorrow: (t) => copy.noticeOpensAt(1, '', t),
      onDate: (d, t) => copy.noticeOpensOnDate(d, t),
      opensAt: copy.noticeOpensAt,
      weekdayLong: copy.weekdayLong,
    },
    pageLanguage === 'de' ? 'de-DE' : 'en-GB',
  );
  const showClosedFatal = fatalError === 'closed' || quoteShopClosed || (fatalError === 'offline' && outsideHours);
  const quoteSlots = useMemo(() => quote?.slots ?? [], [quote?.slots]);
  const hasSlots = mode !== 'dine_in' && quoteSlots.length > 0;
  const servedNow = quote?.servedNow !== false; // absent on an older backend = served now
  const asapPossible = (quote?.openNow ?? true) && servedNow;
  const noTimeFits = !!quote && !servedNow && !hasSlots;
  const lineName = (i: number) => quote?.lines.find((l) => l.index === i)?.name ?? cartItems[i]?.name ?? '';
  const limited = quote?.timeLimited ?? [];
  const neverServed = limited.filter((l) => !l.servedNow && !l.servedLater).map((l) => lineName(l.index));
  // The lines the banner is about: the dishes never served, else every time-limited dish
  const clashIndexes = noTimeFits
    ? (limited.some((l) => !l.servedNow && !l.servedLater) ? limited.filter((l) => !l.servedNow && !l.servedLater) : limited).map((l) => l.index)
    : [];
  const conflictText =
    neverServed.length > 0
      ? copy.dishesNeverServed(neverServed.join(', '))
      : copy.dishesServedApart;
  const when = effectiveWhen(whenChoice, asapPossible, hasSlots);
  const chosenSlot = when === 'later' && slotChoice && quoteSlots.includes(slotChoice) ? slotChoice : null;
  const days = useMemo(
    () => slotDays(quoteSlots, timeZone, pageLanguage),
    [quoteSlots, timeZone, pageLanguage],
  );
  const currentDay =
    days.find((d) => d.key === dayChoice) ?? days.find((d) => d.times.some((t) => t.iso === chosenSlot)) ?? days[0];
  const canSubmit =
    !!quote && allOk &&
    (when === 'asap' ? asapPossible : chosenSlot !== null && quote.slotAvailable === true) &&
    !quote.belowMinimum && method !== null && !quoting &&
    !quote.orderLimitReached && (mode !== 'delivery' || quote.postcodeServed === true) &&
    codeProblem === null && !(appliedCode && quoting) &&
    deliveryUnavailableIndexes.length === 0 &&
    (!hasAgeRestrictedItem || ageConfirmed);

  function applyQuoteChanges() {
    if (!quote) return;
    quote.lines.forEach((l) => {
      const item = cartItems[l.index];
      if (!item) return;
      if (l.status === 'unavailable' || l.status === 'invalid_options') {
        dispatch(removeItem({ key: item.key }));
      } else if (l.status === 'price_changed' && l.unitPriceCents !== null) {
        dispatch(setItemPrice({ key: item.key, price: l.unitPriceCents }));
      }
    });
    setPlaceError(undefined);
  }

  async function handleInfoSubmit(data: CustomerFormData) {
    if (codeOpen && appliedCode === null && codeInput.trim() !== '') {
      setPlaceError(copy.codeNotApplied);
      return;
    }
    if (cartItems.length === 0 || method === null) return;
    if (mode === 'dine_in' && !(slug && readTableSession(slug, Date.now()))) {
      unbind();
      setTableNotice(copy.tableExpired);
      return;
    }
    setTableNotice(null);
    setPlaceError(undefined);
    setFatalError(null);
    const sentFee = mode === 'delivery' && data.deliveryAddress ? quote?.deliveryFeeCents ?? 0 : null;
    const sentDiscount = discount ? { code: discount.code, cents: discount.cents } : null;
    const res = await placeOrder({
      ...quoteArg,
      ...(table ? { table } : {}),
      customerName: data.name,
      customerEmail: data.email,
      customerPhone: data.phone,
      customerNotes: data.notes || undefined,
      paymentMethod: method,
      customerAddress: data.customerAddress,
      ...(sentFee !== null && data.deliveryAddress ? { deliveryAddress: data.deliveryAddress, expectedDeliveryFeeCents: sentFee } : {}),
      ...(when === 'later' && chosenSlot ? { scheduledFor: chosenSlot } : {}),
      ...(sentDiscount ? { discountCode: sentDiscount.code, expectedDiscountCents: sentDiscount.cents } : {}),
      ...(loyalty && loyaltyTick ? { loyaltyOptIn: true } : {}),
      idempotencyKey,
      // The earlier card checkout of this visit: lets the server free the time it still holds for this diner
      ...(checkoutData ? { replacesOrderId: checkoutData.orderId, replacesAccessToken: checkoutData.accessToken } : {}),
      legalRevisions:
        legalData?.terms && legalData?.withdrawal
          ? { terms: legalData.terms.revision, withdrawal: legalData.withdrawal.revision }
          : undefined,
      // Not yet in the generated createOrder type; sent anyway so it persists once the backend accepts it
      ...((hasAgeRestrictedItem && ageConfirmed
        ? { ageConfirmedAt: new Date().toISOString() }
        : {}) as object),
    });
    if ('data' in res && res.data) {
      if (res.data.kind === 'placed') {
        dispatch(clearCart());
        if (switchedFrom) unbind();
        clearCheckoutDetails(slug ?? '');
        addActiveOrder(slug ?? '', {
          orderId: res.data.orderId,
          accessToken: res.data.accessToken,
          createdAt: Date.now(),
        });
        navigate(orderPath(slug, res.data.orderId, res.data.accessToken), { replace: true });
      } else {
        setSentCharges({ deliveryFeeCents: sentFee, discount: sentDiscount });
        setCheckoutData(res.data);
        setStep('payment');
      }
      return;
    }
    const errData = (res.error as { data?: { error?: string; errorCode?: string; minimumCents?: number } } | undefined)?.data;
    const msg = errData?.error;
    if (errData?.errorCode === 'SHOP_OFFLINE') {
      refetchShop();
      setFatalError('offline');
    } else if (errData?.errorCode === 'SHOP_CLOSED') {
      setIdempotencyKey(crypto.randomUUID());
      requote();
      setFatalError('closed');
    } else if (errData?.errorCode === 'BELOW_MINIMUM') {
      setIdempotencyKey(crypto.randomUUID());
      requote();
    } else if (isOrdersPausedError(res.error)) {
      setIdempotencyKey(crypto.randomUUID());
      requote();
      setPausedBySubmit(true);
    } else if (msg === DELIVERY_POSTCODE_NOT_SERVED_ERROR) {
      setIdempotencyKey(crypto.randomUUID());
      clearDelivery();
      setPlaceError(copy.deliveryNotServedNow);
    } else if (msg === DELIVERY_FEE_CHANGED_ERROR) {
      setIdempotencyKey(crypto.randomUUID());
      requote();
      setPlaceError(copy.deliveryFeeChanged);
    } else if (msg === SLOT_UNAVAILABLE_ERROR) {
      setIdempotencyKey(crypto.randomUUID());
      setSlotChoice(null);
      requote();
      setPlaceError(copy.slotGone);
    } else if (msg === DISCOUNT_ALREADY_USED_ERROR) {
      setIdempotencyKey(crypto.randomUUID());
      setAppliedCode(null);
      setCodeInput('');
      setPlaceError(copy.codeAlreadyUsed);
    } else if (msg === DISCOUNT_CHANGED_ERROR) {
      setIdempotencyKey(crypto.randomUUID());
      requote();
      setPlaceError(copy.discountChanged);
    } else if (msg === BASKET_CHANGED_ERROR) {
      setIdempotencyKey(crypto.randomUUID());
      requote();
      setPlaceError(copy.basketChangedTitle);
    } else if (msg === LEGAL_CHANGED_ERROR) {
      setIdempotencyKey(crypto.randomUUID());
      refetchLegal();
      setPlaceError(copy.termsChanged);
    } else if (msg === ADDRESS_REQUIRED_ERROR) {
      setPlaceError(copy.addressNeeded);
    } else if (msg === MODE_NOT_OFFERED_ERROR || msg === TABLE_INVALID_ERROR) {
      setIdempotencyKey(crypto.randomUUID());
      if (mode === 'delivery') {
        clearDelivery();
        setTableNotice(copy.deliveryOff);
      } else {
        unbind();
        setTableNotice(msg === MODE_NOT_OFFERED_ERROR ? copy.dineInOff : copy.tableInvalid);
      }
    } else if (msg === ORDER_LIMIT_REACHED_ERROR) {
      setIdempotencyKey(crypto.randomUUID());
      requote();
      setPausedBySubmit(true);
    } else if (msg === CUSTOMER_PHONE_ERROR) {
      setPlaceError(copy.phoneInvalidError);
    } else {
      setPlaceError(copy.orderFailed);
    }
  }

  // The order page waits for the backend to confirm the reservation, so go there at once.
  function handlePaymentSuccess() {
    if (!checkoutData) return;
    dispatch(clearCart());
    if (switchedFrom) unbind();
    clearCheckoutDetails(slug ?? '');
    addActiveOrder(slug ?? '', {
      orderId: checkoutData.orderId,
      accessToken: checkoutData.accessToken,
      createdAt: Date.now(),
    });
    navigate(orderPath(slug, checkoutData.orderId, checkoutData.accessToken), { replace: true });
  }

  const breakdown = useMemo(
    () => (checkoutData && sentCharges ? paymentBreakdown(checkoutData, sentCharges) : null),
    [checkoutData, sentCharges],
  );

  const stripePromise = useMemo(
    () => (checkoutData ? stripeForAccount(checkoutData.stripeConnectAccountId) : null),
    [checkoutData],
  );

  // Stripe's card form is drawn inside its own frame; this theme makes it match the page
  const stripeAppearance = useMemo(
    () => ({
      theme: 'stripe' as const,
      variables: {
        colorPrimary: resolvedBranding.accentColor,
        colorText: '#1f1a17',
        colorTextSecondary: '#5c524b',
        colorDanger: '#8a1f12',
        borderRadius: '12px',
        fontFamily: '"Roboto", system-ui, sans-serif',
        fontSizeBase: '15px',
        spacingUnit: '4px',
      },
      rules: {
        '.Input': { border: '1.5px solid #e3d9ce', boxShadow: 'none', padding: '12px 14px' },
        '.Input:focus': { borderColor: '#1f1a17', boxShadow: '0 0 0 3px rgba(31, 26, 23, 0.08)' },
        '.Label': { fontWeight: '600', color: '#4a413b', fontSize: '13px' },
        '.Tab': { border: '1.5px solid #e3d9ce', boxShadow: 'none' },
        '.Tab--selected': { borderColor: '#1f1a17', boxShadow: 'none' },
      },
    }),
    [resolvedBranding.accentColor],
  );
  // Each step starts at the top of the page (on a phone the button sits far below the title)
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);
  // Opening the discount code box puts the cursor straight into the field
  useEffect(() => {
    if (codeOpen) codeInputRef.current?.focus();
  }, [codeOpen]);

  if (isShopLoading || !cartLoaded) return <CheckoutPageSkeleton />;

  // A link to a restaurant that isn't there: the same page the menu shows for 404
  if (isShopError && shopError && 'status' in shopError && (shopError as { status?: number }).status === 404) {
    return <NotFound kind="shop" />;
  }

  // The restaurant lookup itself failed (5xx / network): offer a retry instead of an endless "Loading…"
  if (isShopError) {
    return (
      <div className="flex min-h-screen flex-col bg-[#faf6f1]">
        <SkipLink />
        <div className="sticky top-0 z-50">
          <NavBar shopName="Online Ordering" shopId={slug ?? ''} logoUrl={null} />
        </div>
        <main id="main-content" className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-12">
          <div className="flex w-full flex-col items-center gap-4 rounded-[20px] border border-[#efe7de] bg-white p-8 text-center" data-testid="shop-error">
            <h1 className="font-display text-[28px] font-semibold leading-tight text-gray-900">{copy.couldNotLoadShop}</h1>
            <p className="text-[15px] leading-relaxed text-[#5c524b]">{copy.couldNotLoadShopText}</p>
            <button
              type="button"
              data-testid="retry-shop"
              onClick={() => refetchShop()}
              className="flex h-12 items-center justify-center rounded-full bg-gray-900 px-6 text-[15px] font-bold text-white"
            >
              {copy.tryAgain}
            </button>
          </div>
        </main>
      </div>
    );
  }

  // An offline shop takes no orders, whatever is in the basket
  if (isOffline) {
    return (
      <div className="flex min-h-screen flex-col bg-[#faf6f1]" style={brandStyle}>
        <SkipLink />
        <div className="sticky top-0 z-50">
          <NavBar shopName={shopName} shopId={slug ?? ''} logoUrl={resolvedBranding.logoUrl} />
        </div>
        <main id="main-content" className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-12">
          <div className="flex w-full flex-col items-center gap-4 rounded-[20px] border border-[#efe7de] bg-white p-8 text-center" data-testid="shop-offline">
            <h1 className="font-display text-[28px] font-semibold leading-tight text-gray-900">{outsideHours ? copy.noticeClosedTitle : copy.noticeOfflineTitle}</h1>
            {(outsideHours ? closedLines : [copy.noticeOfflineText]).map((line, i) => (
              <p key={i} className="text-[15px] leading-relaxed text-[#5c524b]">{line}</p>
            ))}
            {shopPhone && !outsideHours && (
              <a
                href={telHref(shopPhone)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border-[1.5px] border-gray-900 bg-white px-6 text-[15px] font-bold text-gray-900"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                {copy.noticeCallUs} {shopPhone}
              </a>
            )}
            <Link to={`/shops/${slug}`} className="flex h-12 items-center justify-center rounded-full bg-gray-900 px-6 text-[15px] font-bold text-white">
              {copy.backToMenu}
            </Link>
            {tableSwitchBlock}
          </div>
        </main>
        <Footer slug={slug} />
      </div>
    );
  }

  // Nothing in the basket: no details form, and certainly no "Loading…"
  if (cartItems.length === 0 && step === 'info') {
    return (
      <div className="flex min-h-screen flex-col bg-[#faf6f1]" style={brandStyle}>
        <SkipLink />
        <div className="sticky top-0 z-50">
          <NavBar shopName={shopName} shopId={slug ?? ''} logoUrl={resolvedBranding.logoUrl} />
        </div>
        <main id="main-content" className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-12">
          <div className="flex w-full flex-col items-center gap-4 rounded-[20px] border border-[#efe7de] bg-white p-8 text-center" data-testid="empty-basket">
            <h1 className="font-display text-[28px] font-semibold leading-tight text-gray-900">{copy.checkoutTitle}</h1>
            <p className="text-[15px] leading-relaxed text-[#5c524b]">{copy.basketEmpty}</p>
            <Link to={`/shops/${slug}`} className="flex h-12 items-center justify-center rounded-full bg-gray-900 px-6 text-[15px] font-bold text-white">
              {copy.backToMenu}
            </Link>
            {tableSwitchBlock}
          </div>
        </main>
        <Footer slug={slug} />
      </div>
    );
  }

  const legalWords = legalCopy(pageLanguage);
  const card = 'rounded-[20px] border border-[#efe7de] bg-white p-5 sm:p-6';
  const errorBox = 'rounded-2xl bg-[#fdecea] px-4 py-3 text-sm leading-relaxed text-[#8a1f12]';
  const warnBox = 'rounded-2xl bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900';
  const totalCents = quote ? quote.totalCents ?? quote.subtotalCents : null;
  const submitError = placeError;
  // Show "Loading…" only while a first quote is genuinely in flight, never merely because there is no quote
  const loadingPrices = quoting && !quote;
  const backClass =
    'inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-[#5c524b] hover:text-gray-900';

  return (
    <div className={`flex min-h-screen flex-col bg-[#faf6f1] ${step === 'payment' ? 'pb-48' : 'pb-24'} lg:pb-0`} style={brandStyle}>
      <SkipLink />
      <div className="sticky top-0 z-50">
        <NavBar shopName={shopName} shopId={slug ?? ''} logoUrl={resolvedBranding.logoUrl} />
      </div>

      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 pb-10 pt-5 sm:px-6 lg:pb-16 lg:pt-7">
        {/* Back link, title, steps */}
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4 lg:mb-6">
          <div className="flex flex-col gap-1">
            {step === 'info' ? (
              <Link to={`/shops/${slug}`} className={backClass}>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                {copy.backToMenu}
              </Link>
            ) : (
              <button type="button" onClick={() => setStep('info')} className={backClass}>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                {copy.backToDetails}
              </button>
            )}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h1 className="font-display text-[32px] font-semibold leading-tight text-gray-900 sm:text-[40px]">
                {step === 'info' ? copy.checkoutTitle : copy.paymentTitle}
              </h1>
              {step === 'info' && table && (
                <TableSignBadge
                  size="sm"
                  label={table}
                  kicker={copy.tableBadgeKicker}
                  accessibleLabel={copy.orderingForTable(table)}
                />
              )}
            </div>
          </div>
          <ol aria-label={copy.stepsLabel} className="flex items-center gap-2.5 text-[13px] font-semibold sm:text-sm">
            <li className={`flex items-center gap-2 ${step === 'payment' ? 'text-[#4a413b]' : 'text-gray-900'}`} aria-current={step === 'info' ? 'step' : undefined}>
              {step === 'payment' ? (
                <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-[#e6f3ea] text-[#1d5a32]">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                </span>
              ) : (
                <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-gray-900 text-[13px] text-white">1</span>
              )}
              {copy.stepDetails}
            </li>
            <li aria-hidden="true" className={`h-0.5 w-7 ${step === 'payment' ? 'bg-gray-900' : 'bg-[#e3d9ce]'}`} />
            <li className={`flex items-center gap-2 ${step === 'payment' ? 'text-gray-900' : 'text-[#6b6058]'}`} aria-current={step === 'payment' ? 'step' : undefined}>
              <span
                className={`flex h-[26px] w-[26px] items-center justify-center rounded-full text-[13px] ${
                  step === 'payment' ? 'bg-gray-900 text-white' : 'border-[1.5px] border-[#cfc4b8]'
                }`}
              >
                2
              </span>
              {copy.stepPayment}
            </li>
          </ol>
        </div>

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-6">
          {/* ── Left column ── */}
          <div className="flex min-w-0 flex-col gap-5">
            {/* Step 1. Stays mounted (only hidden) on the payment step, so "back to details" keeps what was typed */}
            <div hidden={step !== 'info'}>
              <div className="flex flex-col gap-5">
                {paused ? (
                  <>
                    <CartSummary
                      slug={slug ?? ''}
                      products={products}
                      copy={copy}
                      limitedIndexes={quote ? limited.map((l) => l.index) : undefined}
                      clashIndexes={clashIndexes}
                      deliveryUnavailableIndexes={deliveryUnavailableIndexes}
                      onSwitchToPickup={switchToPickup}
                      table={table}
                      onLeaveTable={leaveTable}
                      switchedFrom={switchedFrom}
                      onRestoreTable={restoreTable}
                    />
                    <PausedNotice
                      role={pausedRole}
                      title={outsideHours ? copy.noticeClosedTitle : copy.noticePausedTitle}
                      message={outsideHours ? closedLines : pausedMessageText}
                      backAt={outsideHours ? null : pausedBackAt}
                      phone={outsideHours ? null : shopPhone}
                      backToMenuHref={`/shops/${slug}`}
                      copy={copy}
                    />
                  </>
                ) : (
                  <>
                {(tableNotice || (quote && (!allOk || quote.paymentMethods.length === 0 || !quote.openNow || !servedNow))) && (
                  <div className="flex flex-col gap-3">
                    {tableNotice && <p className={warnBox}>{tableNotice}</p>}
                    {quote && !allOk && (
                      <QuoteNotice
                        lines={quote.lines.filter((l) => !deliveryUnavailableIndexes.includes(l.index))}
                        cartItems={cartItems}
                        copy={copy}
                        formatCents={money.cents}
                        onUpdate={applyQuoteChanges}
                      />
                    )}
                    {quote && quote.paymentMethods.length === 0 && <p className={errorBox}>{copy.noOnlinePayment}</p>}
                    {quote && !quote.openNow && !hasSlots && !noTimeFits && (
                      <div className={errorBox}>{closedLines.map((line, i) => <p key={i}>{line}</p>)}</div>
                    )}
                    {quote && !quote.openNow && hasSlots && <p className={warnBox}>{copy.closedOrderLater}</p>}
                    {quote && quote.openNow && !servedNow && hasSlots && <p className={warnBox}>{copy.servedLaterOnly}</p>}
                    {noTimeFits && (
                      <p className={errorBox} data-testid="no-time-fits">
                        {conflictText}
                      </p>
                    )}
                  </div>
                )}

                <CartSummary
                  slug={slug ?? ''}
                  products={products}
                  copy={copy}
                  limitedIndexes={quote ? limited.map((l) => l.index) : undefined}
                  clashIndexes={clashIndexes}
                  deliveryUnavailableIndexes={deliveryUnavailableIndexes}
                  onSwitchToPickup={switchToPickup}
                  table={table}
                  onLeaveTable={leaveTable}
                  switchedFrom={switchedFrom}
                  onRestoreTable={restoreTable}
                />

                {!table && visibleModes.length > 1 && (
                  <section className={`${card} flex flex-col gap-3`} data-testid="fulfilment-choice">
                    <FulfilmentChoiceCard
                      modes={visibleModes}
                      selected={barSelected}
                      onSelect={(m) => {
                        if (m === 'delivery') setAskingPostcode(true);
                        else switchToPickup();
                      }}
                      copy={copy}
                      prepMinutes={fulfilment?.prepMinutes}
                      deliveryFeeText={(() => {
                        const z = deliveryPostcode && fulfilment?.delivery ? zoneFor(fulfilment.delivery.zones, deliveryPostcode) : null;
                        return z ? (z.feeCents === 0 ? null : money.cents(z.feeCents)) : undefined;
                      })()}
                    />
                    {barSelected === 'delivery' && fulfilment?.delivery && (
                      <DeliveryPostcodeBox
                        zones={fulfilment.delivery.zones}
                        postcode={deliveryPostcode}
                        countryCode={(shopData as { countryCode?: string } | undefined)?.countryCode ?? null}
                        onChoose={(p) => {
                          chooseDelivery(p);
                          setAskingPostcode(false);
                        }}
                        onCollect={switchToPickup}
                        copy={copy}
                      />
                    )}
                  </section>
                )}

                {!quote && !quoteFailed && cartItems.length > 0 && mode !== 'dine_in' && (
                  <section className={card} aria-hidden="true" data-testid="when-skeleton">
                    <div className="mb-3 h-6 w-24 animate-pulse rounded bg-gray-200" />
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <div className="h-[68px] animate-pulse rounded-xl bg-gray-200" />
                      <div className="h-[68px] animate-pulse rounded-xl bg-gray-200" />
                    </div>
                  </section>
                )}

                {quote && hasSlots && (
                  <section className={card}>
                    <fieldset className="flex flex-col gap-3" data-testid="when">
                      <legend className="mb-3 text-[19px] font-bold text-gray-900">{copy.whenTitle}</legend>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {(
                          [
                            { value: 'asap' as const, title: copy.whenAsap(quote.prepMinutes), disabled: !asapPossible },
                            { value: 'later' as const, title: copy.whenLater, disabled: false },
                          ]
                        ).map((o) => {
                          const on = when === o.value;
                          return (
                            <label
                              key={o.value}
                              className={`relative flex min-h-[60px] items-center gap-3 rounded-2xl border-[1.5px] px-4 py-2.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--brand-accent)] ${
                                o.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
                              } ${on ? 'border-[var(--brand-accent)]' : 'border-[#e3d9ce] bg-white hover:border-gray-400'}`}
                              style={on ? { backgroundColor: 'color-mix(in srgb, var(--brand-accent) 8%, white)' } : undefined}
                            >
                              <input
                                type="radio"
                                name="when"
                                className="absolute inset-0 m-0 h-full w-full cursor-[inherit] opacity-0"
                                checked={on}
                                disabled={o.disabled}
                                onChange={() => setWhenChoice(o.value)}
                              />
                              <span
                                aria-hidden="true"
                                className={`h-5 w-5 shrink-0 rounded-full ${on ? 'border-[6px] border-[var(--brand-accent)]' : 'border-[1.5px] border-[#b9ada2]'}`}
                              />
                              <span className="text-[15px] font-bold text-gray-900">{o.title}</span>
                            </label>
                          );
                        })}
                      </div>
                      {when === 'later' && (
                        <div className="grid grid-cols-2 gap-2.5 sm:max-w-md">
                          <select
                            aria-label={copy.slotDay}
                            className={inputClass}
                            value={currentDay?.key ?? ''}
                            onChange={(e) => {
                              setWhenChoice('later');
                              setDayChoice(e.target.value);
                              setSlotChoice(null);
                            }}
                          >
                            {days.map((d) => (
                              <option key={d.key} value={d.key}>{d.label}</option>
                            ))}
                          </select>
                          <select
                            aria-label={copy.slotTime}
                            className={inputClass}
                            value={chosenSlot ?? ''}
                            onChange={(e) => {
                              setWhenChoice('later');
                              setSlotChoice(e.target.value || null);
                            }}
                          >
                            <option value="">{copy.slotPick}</option>
                            {(currentDay?.times ?? []).map((t) => (
                              <option key={t.iso} value={t.iso}>{t.label}</option>
                            ))}
                          </select>
                        </div>
                      )}
                      {when === 'later' && (
                        <p className="text-xs text-[#6b6058]">
                          {copy.slotTimeZoneNote(
                            new Intl.DateTimeFormat(pageLanguage === 'de' ? 'de-DE' : 'en-GB', {
                              timeZone,
                              timeZoneName: 'short',
                            })
                              .formatToParts(new Date())
                              .find((p) => p.type === 'timeZoneName')?.value ?? timeZone,
                          )}
                        </p>
                      )}
                      {when === 'later' && !chosenSlot && !quoting && (
                        <p className={warnBox}>{copy.slotRequired}</p>
                      )}
                      {when === 'later' && chosenSlot && quote.slotAvailable === false && !quoting && (
                        <p className={errorBox}>{copy.slotGone}</p>
                      )}
                    </fieldset>
                  </section>
                )}

                <section className={card}>
                  <CustomerDetailsForm
                    formId="checkout-details"
                    onSubmit={handleInfoSubmit}
                    legalCopy={legalWords}
                    copy={copy}
                    slug={slug ?? ''}
                    addressRequired={quote?.addressRequired ?? false}
                    defaultCountry={pageLanguage === 'de' ? 'Deutschland' : 'Germany'}
                    deliveryPostcode={mode === 'delivery' ? deliveryPostcode : null}
                  >
                    {quote && loyalty && (
                      <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-[#3a322d]">
                        <input
                          type="checkbox"
                          className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--brand-accent)]"
                          checked={loyaltyTick}
                          onChange={(e) => setLoyaltyTick(e.target.checked)}
                        />
                        <span>{copy.loyaltyOptIn(money.cents(loyalty.rewardCents), loyalty.everyOrders, shopName)}</span>
                      </label>
                    )}
                    {hasAgeRestrictedItem && (
                      <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-[#3a322d]">
                        <input
                          type="checkbox"
                          data-testid="age-confirmation"
                          className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--brand-accent)]"
                          checked={ageConfirmed}
                          onChange={(e) => setAgeConfirmed(e.target.checked)}
                        />
                        <span>{copy.ageConfirmation}</span>
                      </label>
                    )}
                  </CustomerDetailsForm>
                </section>
                  </>
                )}
              </div>
            </div>

            {/* Step 2: payment */}
            {step === 'payment' && checkoutData && stripePromise && breakdown && (
              <section className={card}>
                <h2 className="mb-4 text-[19px] font-bold text-gray-900">{copy.paymentHeading}</h2>
                <Elements
                  stripe={stripePromise}
                  options={{
                    clientSecret: checkoutData.clientSecret,
                    locale: pageLanguage === 'de' ? 'de' : 'en',
                    appearance: stripeAppearance,
                  }}
                >
                  <PaymentStep
                    breakdown={breakdown}
                    country={(shopData as { countryCode?: string } | undefined)?.countryCode ?? null}
                    currency={checkoutData.currency}
                    onSuccess={handlePaymentSuccess}
                    onError={(msg) => setPaymentError(msg)}
                    error={paymentError}
                    logoUrl={resolvedBranding.logoUrl}
                    shopName={shopName}
                  />
                </Elements>
              </section>
            )}
          </div>

          {/* ── Right column: summary (step 1) / recap (step 2) ── */}
          <aside className={`flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 ${step === 'payment' ? 'order-first lg:order-none' : ''}`}>
            <div hidden={step !== 'info'}>
              <div className="flex flex-col gap-4">
                <section className={`${card} flex flex-col gap-3 shadow-[0_8px_28px_rgba(31,26,23,0.06)]`}>
                  <h2 className="text-[19px] font-bold text-gray-900">{copy.summaryTitle}</h2>

                  {!paused && !quote && !quoteFailed && cartItems.length > 0 && (
                    <div className="flex flex-col gap-2" aria-hidden="true" data-testid="totals-skeleton">
                      <div className="flex justify-between gap-3">
                        <div className="h-5 w-16 animate-pulse rounded bg-gray-200" />
                        <div className="h-5 w-14 animate-pulse rounded bg-gray-200" />
                      </div>
                      <div className="mt-1 flex items-baseline justify-between gap-3 border-t border-[#f1ebe4] pt-3">
                        <div className="h-6 w-28 animate-pulse rounded bg-gray-200" />
                        <div className="h-8 w-20 animate-pulse rounded bg-gray-200" />
                      </div>
                    </div>
                  )}

                  {quote && !deliveryBlocksTotals && (
                    <dl
                      className="flex flex-col gap-2 text-[15px] text-[#3a322d]"
                      data-testid={mode === 'delivery' ? 'delivery-totals' : 'order-totals'}
                    >
                      <div className="flex justify-between gap-3">
                        <dt>{copy.itemsLine}</dt>
                        <dd>{money.cents(quote.subtotalCents)}</dd>
                      </div>
                      {discount && (
                        <div className="flex justify-between gap-3 text-[#1d5a32]">
                          <dt>{copy.discountLine(discount.code)}</dt>
                          <dd>{money.cents(-discount.cents)}</dd>
                        </div>
                      )}
                      {mode === 'delivery' && quote.postcodeServed && (
                        <div className="flex justify-between gap-3">
                          <dt>{quote.deliveryFeeCents === 0 ? copy.freeDelivery : copy.deliveryFeeLine}</dt>
                          <dd>{quote.deliveryFeeCents === 0 ? '' : money.cents(quote.deliveryFeeCents ?? 0)}</dd>
                        </div>
                      )}
                      <div className="mt-1 flex items-baseline justify-between gap-3 border-t border-[#f1ebe4] pt-3 text-gray-900">
                        <dt className="text-[17px] font-bold">
                          {copy.total} <span className="text-xs font-normal text-[#6b6058]">{copy.inclVat}</span>
                        </dt>
                        <dd className="text-2xl font-bold">{money.cents(quote.totalCents ?? quote.subtotalCents)}</dd>
                      </div>
                    </dl>
                  )}

                  {!paused && (
                    <>
                  {quote && showCodeBox && (
                    <div className="flex flex-col gap-2" data-testid="discount">
                      {!codeOpen && !appliedCode ? (
                        <button
                          type="button"
                          className="self-start py-1 text-sm font-bold text-gray-900 underline underline-offset-4"
                          onClick={() => setCodeOpen(true)}
                        >
                          {copy.haveCode}
                        </button>
                      ) : (
                        <div className="flex items-end gap-2">
                          <label className="flex-1">
                            <span className="mb-1.5 block text-[13px] font-semibold text-[#4a413b]">{copy.codeLabel}</span>
                            <input
                              ref={codeInputRef}
                              className={`${inputClass} h-11 uppercase`}
                              value={codeInput}
                              onChange={(e) => {
                                setCodeInput(e.target.value);
                                // Editing after a rejected code drops it, so the guest can pay without one.
                                if (appliedCode !== null && codeProblem !== null) {
                                  setIdempotencyKey(crypto.randomUUID());
                                  setAppliedCode(null);
                                }
                              }}
                              disabled={discountApplied}
                              aria-label={copy.codeLabel}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  if (codeInput.trim() !== '') applyCode();
                                }
                              }}
                            />
                          </label>
                          {!discountApplied ? (
                            <button
                              type="button"
                              className="h-11 rounded-xl border-[1.5px] border-gray-900 bg-white px-4 text-sm font-bold text-gray-900 disabled:opacity-40"
                              onClick={applyCode}
                              disabled={codeInput.trim() === ''}
                            >
                              {copy.codeApply}
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="h-11 rounded-xl border-[1.5px] border-[#e3d9ce] bg-white px-4 text-sm font-bold text-gray-900"
                              onClick={removeCode}
                            >
                              {copy.codeRemove}
                            </button>
                          )}
                        </div>
                      )}
                      {codeProblem && !quoting && (
                        <p className={errorBox}>
                          {discountProblemText(codeProblem, copy, money.cents(quote.discountMinSubtotalCents ?? 0))}
                        </p>
                      )}
                    </div>
                  )}

                  {quote && mode === 'delivery' && quote.postcodeServed === false && (
                    <p className={errorBox} role="alert">
                      {copy.deliveryNotServedNow}
                      <button
                        type="button"
                        onClick={switchToPickup}
                        className="ml-2 min-h-11 font-bold underline underline-offset-4"
                      >
                        {copy.switchToPickup}
                      </button>
                    </p>
                  )}
                  {quote && quote.belowMinimum && (
                    <p className={errorBox}>
                      {copy.belowMinimum(money.cents(quote.minOrderAmountCents))}
                      {mode === 'delivery' && (
                        <button
                        type="button"
                        onClick={switchToPickup}
                        className="ml-2 min-h-11 font-bold underline underline-offset-4"
                      >
                        {copy.switchToPickup}
                      </button>
                      )}
                    </p>
                  )}
                  {quoteFailed && !quotePaused && !quoteShopOffline && !quoteShopClosed && (
                    <div className="flex flex-col items-start gap-2" data-testid="quote-error">
                      <p role="alert" className={errorBox}>{copy.pricesUnavailable}</p>
                      <button
                        type="button"
                        data-testid="retry-quote"
                        onClick={() => requote()}
                        disabled={quoting}
                        className="h-11 rounded-full border-[1.5px] border-gray-900 bg-white px-5 text-sm font-bold text-gray-900 disabled:opacity-40"
                      >
                        {copy.tryAgain}
                      </button>
                    </div>
                  )}
                  {submitError && <p role="alert" className={errorBox}>{submitError}</p>}
                  {(fatalError || quoteShopClosed) && (
                    <div role="alert" data-testid="checkout-fatal-error" className={`${errorBox} flex flex-col items-start gap-2`}>
                      {showClosedFatal
                        ? closedLines.map((line, i) => <p key={i}>{line}</p>)
                        : <p>{copy.noticeOfflineText}</p>}
                      {shopPhone && !showClosedFatal && (
                        <a href={telHref(shopPhone)} className="inline-flex items-center gap-2 font-bold underline">
                          <Phone className="h-4 w-4" aria-hidden="true" />
                          {copy.noticeCallUs} {shopPhone}
                        </a>
                      )}
                    </div>
                  )}

                  {/* Phones: pinned to the bottom of the screen; from lg: in place */}
                  <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#efe7de] bg-white px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-6px_18px_rgba(31,26,23,0.06)] lg:static lg:z-auto lg:mt-1 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
                    <button
                      type="submit"
                      form="checkout-details"
                      className="flex h-14 w-full items-center justify-between gap-3 rounded-full bg-[var(--brand-accent)] px-6 text-base font-bold text-[var(--brand-on-accent)] transition-transform active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={cartItems.length === 0 || isInitiating || !canSubmit}
                    >
                      <span className="truncate">
                        {isInitiating || loadingPrices ? copy.loading : copy.continueToPayment}
                      </span>
                      {totalCents !== null && !deliveryBlocksTotals && <span className="shrink-0">{money.cents(totalCents)}</span>}
                    </button>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-xl bg-[#f6f1eb] px-3 py-2.5 text-[13px] leading-relaxed text-[#4a413b]">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{copy.payOnlineInfo}</span>
                  </div>
                    </>
                  )}
                </section>

                {legalData && (
                  <div className="flex flex-col gap-2 px-1.5 text-xs leading-relaxed text-[#6b6058]">
                    <p className="rounded-xl bg-amber-50 px-3 py-2.5 text-[13px] text-amber-900">
                      {legalData.seller.phone
                        ? legalWords.allergyLine(legalData.seller.legalName, legalData.seller.phone)
                        : legalWords.allergyLineNoPhone}
                    </p>
                    <p data-testid="seller-statement">
                      {legalWords.sellerStatement(legalData.seller.legalName, legalData.platform.name)}
                    </p>
                    <p>
                      {legalWords.acceptPrefix(legalData.seller.legalName)}
                      <Link to={`/shops/${slug}/legal/terms`} className="underline">
                        {legalWords.footerTerms}
                      </Link>
                      {legalWords.acceptMiddle(legalData.seller.legalName)}
                      <Link to={`/shops/${slug}/legal/withdrawal`} className="underline">
                        {legalWords.footerWithdrawal}
                      </Link>
                      {legalWords.acceptAnd}
                      <Link to={`/shops/${slug}/legal/privacy`} className="underline">
                        {legalWords.legalPrivacyNoun}
                      </Link>
                      {legalWords.acceptEnd}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {step === 'payment' && checkoutData && (
              <section className={card} data-testid="payment-recap">
                <div className="flex flex-col gap-3.5">
                  <div className="flex items-baseline justify-between">
                    <h2 className="text-[19px] font-bold text-gray-900">{copy.checkoutTitle}</h2>
                    <button
                      type="button"
                      onClick={() => setStep('info')}
                      className="text-sm font-semibold text-gray-900 underline underline-offset-4"
                    >
                      {copy.recapChange}
                    </button>
                  </div>
                  <ul className="flex flex-col gap-3">
                    {cartItems.map((item) => {
                      const detail = itemDetail(item, products);
                      return (
                        <li key={item.key} className="flex items-center gap-3">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt="" className="hidden h-12 w-12 shrink-0 rounded-[10px] object-cover lg:block" />
                          ) : null}
                          <div className="min-w-0 flex-1">
                            <div className="text-[15px] font-bold text-gray-900">
                              {item.quantity}× {item.name}
                            </div>
                            {detail && <div className="text-[13px] text-[#5c524b]">{detail}</div>}
                          </div>
                          <span className="text-[15px] font-semibold text-gray-900">
                            {money.cents(item.quantity * item.price)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </section>
            )}
            {step === 'payment' && (
              <p className="flex items-start gap-2 px-1.5 text-xs leading-relaxed text-[#6b6058]">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {copy.secureNote}
              </p>
            )}
          </aside>
        </div>
      </main>

      <Footer slug={slug} />
    </div>
  );
};

export default CheckoutPage;
