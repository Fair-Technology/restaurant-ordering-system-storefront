import type { WeeklyHours } from '../utils/openingHours';
// Hand-written order types and the backend's literal error strings. The order
// endpoints are generated in endpoints.ts; this file only re-exports their hooks.
// Shapes mirror the backend's src/application/order DTOs.
import { api } from './endpoints';
import type { FulfilmentMode } from '../store/slices/shopSlice';

// Literal strings the backend sends as `error`; the storefront compares them.
export const BASKET_CHANGED_ERROR = 'Your basket has changed. Please review it and try again.';
export const DISCOUNT_CHANGED_ERROR = 'Your discount has changed. Please check your order and try again.';
export const DISCOUNT_ALREADY_USED_ERROR = 'You have already used this code.';
export const LEGAL_CHANGED_ERROR =
  'The restaurant has updated its terms. Please review them and order again.';
export const MODE_NOT_OFFERED_ERROR = 'This restaurant is not taking orders this way right now';
export const TABLE_INVALID_ERROR = 'Please scan the QR code on your table again';
export const PAYMENT_CONFIRMING_ERROR = 'Your payment is being confirmed';
export const CUSTOMER_PHONE_ERROR =
  'customerPhone must be a phone number: digits, spaces, and + - ( ) . only, with 6 to 15 digits';
export const ADDRESS_REQUIRED_ERROR = 'An address is required for orders over 250 €';
export const ORDER_LIMIT_REACHED_ERROR = 'This restaurant has paused online ordering for now';
export const DELIVERY_POSTCODE_NOT_SERVED_ERROR = 'This restaurant does not deliver to this postcode';
export const SLOT_UNAVAILABLE_ERROR = 'This time is no longer available. Please choose another.';
export const DELIVERY_FEE_CHANGED_ERROR =
  'The delivery fee has changed. Please check your order and try again.';

/** Extra fields on the public shop, hand-written because endpoints.ts is generated. */
export interface ShopNoticeFields {
  /** Owner or superadmin took the shop offline: no menu is shown and the popup cannot be closed */
  isOffline?: boolean;
  /** The owner paused new orders; the menu stays visible */
  ordersPaused?: boolean;
  /** The owner's own text for the paused popup (up to 280 characters) */
  ordersPausedMessage?: string;
  /** ISO end of a timed pause; null or absent means until the owner switches it back */
  ordersPausedUntil?: string | null;
}

/** The backend's stable code on a 409 when the shop is not taking orders right now */
export const ORDERS_PAUSED_CODE = 'ORDERS_PAUSED';

export type PaymentMethod = 'card';
export type LineStatus = 'ok' | 'price_changed' | 'unavailable' | 'invalid_options';
export type StoredOrderState =
  | 'PLACED'
  | 'ACCEPTED'
  | 'READY'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'OUT_FOR_DELIVERY'
  | 'REFUNDED';
export type PaymentStatus =
  | 'authorized'
  | 'paid'
  | 'partially_refunded'
  | 'refunded'
  | 'canceled'
  | 'not_paid_online';
export type RejectReason =
  | 'too_busy'
  | 'item_unavailable'
  | 'closing_soon'
  | 'other'
  | 'no_response'
  | 'payment_failed'
  | 'payment_unavailable'
  | 'shop_unavailable';

export interface CustomerAddress {
  street: string;
  postcode: string;
  city: string;
  country: string;
}

export interface DeliveryAddress {
  street: string;
  postcode: string;
  city: string;
}

export interface DeliveryZoneDto {
  postcode: string;
  feeCents: number;
  minOrderCents: number;
}

export interface OrderDocument {
  id: string;
  kind: 'invoice' | 'cancellation' | 'correction';
  number: string;
}

export interface InvoiceFileDto {
  fileName: string;
  contentType: 'application/pdf';
  contentBase64: string;
}

export interface ComboChoiceDto {
  groupId: string;
  productId: string;
  selectedVariantOptionId?: string;
  selectedAddonOptionIds?: string[];
}

export interface CheckoutItemDto {
  productId: string;
  quantity: number;
  selectedVariantOptionId?: string;
  selectedAddonOptionIds?: string[];
  expectedUnitPriceCents?: number;
  /** A combo only: one picked dish per group, each with its own size and extras. */
  comboChoices?: ComboChoiceDto[];
}

export type DiscountProblem =
  | 'unknown'
  | 'not_started'
  | 'expired'
  | 'used_up'
  | 'already_used'
  | 'minimum'
  | 'too_small';

export interface AppliedDiscount {
  kind: 'code' | 'voucher';
  code: string;
  cents: number;
}

export interface QuoteBasketRequest {
  shopId: string;
  items: CheckoutItemDto[];
  fulfilmentMode?: FulfilmentMode;
  postcode?: string;
  language?: string;
  scheduledFor?: string;
  discountCode?: string;
}

export interface QuoteLineDto {
  index: number;
  productId: string;
  name: string | null;
  quantity: number;
  status: LineStatus;
  unitPriceCents: number | null;
  expectedUnitPriceCents: number | null;
  lineTotalCents: number | null;
}

/** A basket line that is not served at every time the diner could pick. */
export interface TimeLimitedLine {
  index: number;
  servedNow: boolean;
  /** Served at one or more of the bookable times. */
  servedLater: boolean;
}

export interface BasketQuoteDto {
  currency: string;
  fulfilmentMode: FulfilmentMode;
  lines: QuoteLineDto[];
  subtotalCents: number;
  taxCents: number;
  minOrderAmountCents: number;
  belowMinimum: boolean;
  openNow: boolean;
  paymentMethods: PaymentMethod[];
  addressRequired: boolean;
  prepMinutes: number;
  orderLimitReached?: boolean;
  /** How many calendar days ahead a diner may book (1-6, platform setting); never assume a number. */
  scheduleHorizonDays: number;
  deliveryFeeCents?: number | null;
  totalCents?: number;
  postcodeServed?: boolean | null;
  // Absent on a backend from before scheduled orders; absent slots mean "When?" is hidden.
  slots?: string[];
  scheduledFor?: string | null;
  slotAvailable?: boolean | null;
  // Absent on a backend from before discount codes; absent means no code box and no loyalty tick.
  acceptsCodes?: boolean;
  discount?: AppliedDiscount | null;
  discountProblem?: DiscountProblem | null;
  discountMinSubtotalCents?: number | null;
  loyalty?: { everyOrders: number; rewardCents: number } | null;
  // Absent on a backend from before timed categories; absent = served now, nothing limited.
  servedNow?: boolean;
  timeLimited?: TimeLimitedLine[];
}

export interface PlaceOrderRequest {
  shopId: string;
  items: CheckoutItemDto[];
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerNotes?: string;
  fulfilmentMode?: FulfilmentMode;
  paymentMethod?: PaymentMethod;
  customerAddress?: CustomerAddress;
  deliveryAddress?: DeliveryAddress;
  expectedDeliveryFeeCents?: number;
  table?: string;
  idempotencyKey?: string;
  language?: string;
  legalRevisions?: { terms: number; withdrawal: number };
  scheduledFor?: string;
  discountCode?: string;
  expectedDiscountCents?: number;
  loyaltyOptIn?: boolean;
  // The diner's earlier card checkout in this visit (both or neither): lets the server free the time it still holds.
  replacesOrderId?: string;
  replacesAccessToken?: string;
}

export interface CardCheckoutResult {
  kind: 'card';
  sessionId: string;
  orderId: string;
  accessToken: string;
  clientSecret: string;
  subtotalCents: number;
  totalCents?: number;
  currency: string;
  stripeConnectAccountId: string;
}

export interface PlacedCheckoutResult {
  kind: 'placed';
  orderId: string;
  orderRef: string;
  accessToken: string;
  subtotalCents: number;
  totalCents?: number;
  currency: string;
}

export type PlaceOrderResult = CardCheckoutResult | PlacedCheckoutResult;

export interface CustomerOrderDto {
  emailsEnabled: boolean;
  orderId: string;
  orderRef: string;
  shopSlug: string;
  shopName: string;
  sellerPhone: string | null;
  timezone: string;
  language: 'de' | 'en';
  state: StoredOrderState;
  displayState: string;
  fulfilmentMode: FulfilmentMode;
  table?: { label: string } | null;
  scheduledFor?: string | null;
  paymentStatus: PaymentStatus;
  refundedCents: number;
  refundFailed?: boolean; // absent on a backend from before refund-failure reopening
  documents: OrderDocument[];
  readyAt: string | null;
  items: Array<{
    productName: string;
    quantity: number;
    unitPriceCents: number;
    lineTotalCents: number;
    selectedVariantOptionName: string | null;
    selectedAddonOptionNames: string[];
    /** Set when the item is a component of a combo; items sharing `line` are one combo instance. Absent on older backends. */
    combo?: { line: number; productId: string; name: string } | null;
  }>;
  subtotalCents: number;
  totalCents?: number;
  deliveryFeeCents?: number | null;
  discount?: AppliedDiscount | null;
  deliveryAddress?: DeliveryAddress | null;
  currency: string;
  createdAt: string;
  canCancel: boolean;
  paymentHeld?: boolean; // absent on a backend from before the held-payment flag
  rejectionReason: RejectReason | null;
  cancellationReason: RejectReason | null; // null unless staff cancelled an in-progress order with a refund
}

export interface CustomerOrderArg {
  orderId: string;
  token: string;
}

export interface CustomerDocumentArg extends CustomerOrderArg {
  documentId: string;
}

/** What GET /shops/slug/{slug} adds for ordering; absent on older backends. */
export interface ShopFulfilment {
  modes: FulfilmentMode[];
  prepMinutes: Record<FulfilmentMode, number>;
  lastOrdersMinutes?: number;
  delivery?: { zones: DeliveryZoneDto[]; hours?: WeeklyHours | null } | null;
}

// The order endpoints themselves are generated (endpoints.ts): quoteBasket,
// createOrder, viewCustomerOrder, viewCustomerDocument, cancelCustomerOrder.
// Do not re-declare them here — injecting a second endpoint with the same name
// is silently ignored by RTK, so the first definition wins.
//
// The order page does not rely on evicting the cache entry: it refetches on mount
// (refetchOnMountOrArgChange), so a diner never sees another order's cached data. The cache
// key already includes orderId + token, so entries never collide across links.
export const {
  useQuoteBasketQuery,
  useCreateOrderMutation,
  useViewCustomerOrderQuery,
  useViewCustomerDocumentMutation,
  useCancelCustomerOrderMutation,
} = api;
