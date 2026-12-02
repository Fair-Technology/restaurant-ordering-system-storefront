import type { OrderDocument, RejectReason } from '../api/orderEndpoints';
import { PageLanguage, translationLookup } from './languages';

export interface OrderCopy {
  modeCollectionShort: string;
  modeDelivery: string;
  modeDineIn: string;
  fulfilmentChoiceTitle: string;
  readyInMinutesFree: (minutes: number) => string;
  deliveryEtaFeeKnown: (minutes: number, feeText: string | null) => string;
  deliveryEtaFeeUnknown: (minutes: number) => string;
  deliveringTo: (postcode: string) => string;
  basketChangedTitle: string;
  lineUnavailable: (name: string) => string;
  lineInvalidOptions: (name: string) => string;
  linePriceChanged: (name: string, now: string, was: string) => string;
  updateBasket: string;
  closedNow: string;
  belowMinimum: (min: string) => string;
  termsChanged: string;
  orderFailed: string;
  pricesUnavailable: string;
  tryAgain: string;
  couldNotLoadShop: string;
  couldNotLoadShopText: string;
  yourOrder: (ref: string) => string;
  statusPlaced: (shop: string) => string;
  statusPlacedHint: (emailsEnabled: boolean) => string;
  statusAccepted: (time: string) => string;
  statusReady: string;
  statusCompleted: string;
  statusRejected: string;
  statusCancelled: string;
  statusRefunded: string;
  statusRefundedHint: (shop: string) => string;
  statusCancelledByRestaurant: string;
  cancelledByRestaurantRefundHint: (amount: string) => string;
  statusRefundFailed: string;
  notCharged: string;
  paymentHeldNotice: string;
  reservationBankNote: string;
  rejectReason: Record<RejectReason, string>;
  cancelOrder: string;
  cancelConfirm: string;
  cancelFailed: string;
  cancelFailedTransient: string;
  callRestaurant: (phone: string) => string;
  orderNotFound: string;
  orderLoadFailed: string;
  retryLoad: string;
  total: string;
  loading: string;
  continueToPayment: string;
  payOnlineInfo: string;
  placeOrderCard: string;
  paying: string;
  paymentTitle: string;
  backToDetails: string;
  backToCheckout: string;
  paymentFailed: string;
  noOnlinePayment: string;
  addressTitleOptional: string;
  addressTitleRequired: string;
  addressStreet: string;
  addressPostcode: string;
  addressCity: string;
  addressCountry: string;
  addressIncomplete: string;
  addressNeeded: string;
  confirmingPayment: string;
  confirmingSlow: string;
  confirmFailed: string;
  reservePromise: string;
  refundInProgress: (amount: string) => string;
  refunded: (amount: string) => string;
  partlyRefunded: (amount: string) => string;
  refundFailed: (shop: string) => string;
  reservedOnline: string;
  paidOnline: string;
  downloadDocument: Record<OrderDocument['kind'], string>;
  invoiceFailed: string;
  cancelConfirmTitle: string;
  cancelConfirmYes: string;
  cancelConfirmNo: string;
  addonChooseAtLeast: (n: number) => string;
  productAddToOrder: string;
  productUpdateOrder: string;
  productClose: string;
  productCustomise: string;
  productRequired: string;
  productChooseOne: string;
  productChooseUpTo: (n: number) => string;
  productOptional: string;
  productSelected: (n: number) => string;
  productIncluded: string;
  productQuantity: string;
  productDecrease: string;
  productIncrease: string;
  productPerItem: (price: string) => string;
  productStillToChoose: (groups: string) => string;
  dishChooseYour: (group: string) => string;
  dishPleaseChoose: (group: string) => string;
  dishStartByChoosing: (group: string) => string;
  dishStepYour: (group: string) => string;
  dishStepOf: (n: number, total: number, name: string) => string;
  dishStepExtras: string;
  dishStepReview: string;
  dishAnythingExtra: string;
  dishTapToAdd: string;
  dishSkipExtras: string;
  dishNext: string;
  dishBack: string;
  dishReviewTitle: string;
  dishChange: string;
  dishPerDish: (price: string) => string;
  dishNone: string;
  dishTotal: string;
  dishAddExtras: string;
  dishExtrasHint: string;
  dishAdded: string;
  dishContinueOrdering: string;
  dishViewCart: (n: number) => string;
  introOpen: string;
  introOpenUntil: (time: string) => string;
  introOpenOrderBy: (time: string) => string;
  introClosingSoon: (minutes: number) => string;
  introLastOrdersSoon: (minutes: number) => string;
  introOrdersClosed: (time: string) => string;
  introOrdersClosedCanOrderLater: (time: string) => string;
  introClosedNow: string;
  introOffline: string;
  introPaused: string;
  menuOpen: string;
  menuClose: string;
  menuTitle: string;
  menuLanguage: string;
  menuRestaurant: string;
  menuLegal: string;
  cartLabel: string;
  viewCart: string;
  yourOrderPill: string;
  yourOrderPillShort: string;
  cartItems: (n: number) => string;
  addDish: (name: string) => string;
  viewDetailsFor: (name: string) => string;
  categoriesNav: string;
  dishCount: (n: number) => string;
  checkoutTitle: string;
  backToMenu: string;
  stepsLabel: string;
  stepDetails: string;
  stepPayment: string;
  basketTitle: string;
  basketEmpty: string;
  basketEach: (price: string) => string;
  basketEdit: string;
  basketRemove: string;
  basketRemoveItem: (name: string) => string;
  basketMore: (name: string) => string;
  basketLess: (name: string) => string;
  basketAddMore: string;
  basketRemoveTitle: string;
  basketRemoveMessage: (name: string) => string;
  basketKeep: string;
  detailsTitle: string;
  nameLabel: string;
  namePlaceholder: string;
  emailLabel: string;
  emailHint: string;
  emailPlaceholder: string;
  phoneLabel: string;
  phoneHint: string;
  phonePlaceholder: string;
  nameRequiredError: string;
  emailRequiredError: string;
  phoneRequiredError: string;
  phoneInvalidError: string;
  emailInvalidError: string;
  slotRequired: string;
  billingToggle: string;
  summaryTitle: string;
  inclVat: string;
  paymentHeading: string;
  reserveTitle: string;
  reserveNote: string;
  secureNote: string;
  recapChange: string;
  orderSent: string;
  progressLabel: string;
  stepSent: string;
  stepAccepted: string;
  stepReady: string;
  stepOnTheWay: string;
  stepDelivered: string;
  stepPaymentConfirming: string;
  stepPaymentReserved: string;
  stepWaiting: string;
  stepPreparing: string;
  stepPickUpNow: string;
  liveUpdates: string;
  refreshFailed: string;
  timeReadyAt: string;
  timeDeliveryAround: string;
  placeCollection: string;
  placeDelivery: string;
  placeTable: string;
  callButton: (phone: string) => string;
  cancelHint: string;
  orderAgain: string;
  emailedCopy: string;
  tableBadgeKicker: string;
  leaveTableAt: (table: string) => string;
  switchedToCollectionNote: (table: string) => string;
  backToTable: (table: string) => string;
  tableInvalid: string;
  orderingForTable: (label: string) => string;
  tableExpired: string;
  dineInOff: string;
  whenTitle: string;
  whenAsap: (minutes: number) => string;
  whenLater: string;
  slotDay: string;
  slotTime: string;
  slotPick: string;
  slotTimeZoneNote: (tz: string) => string;
  closedOrderLater: string;
  slotGone: string;
  otherTimes: string;
  availableWhen: (when: string) => string;
  servedLaterOnly: string;
  dishesNeverServed: (names: string) => string;
  dishesServedApart: string;
  otherTimesLead: string;
  otherTimesInfoOnly: string;
  otherTimesNothing: string;
  otherTimesPreorderFrom: (date: string) => string;
  otherTimesDates: (from: string | null, until: string | null) => string;
  otherTimesChoose: string;
  otherTimesConfirm: string;
  otherTimesBackToList: string;
  otherTimesClose: string;
  otherTimesBanner: (when: string) => string;
  otherTimesChange: string;
  otherTimesBackToNow: string;
  otherTimesRemoveTitle: string;
  otherTimesRemoveText: (names: string) => string;
  otherTimesRemoveConfirm: string;
  otherTimesKeep: string;
  otherTimesCheckFailed: string;
  otherTimesChecking: string;
  onlyWhen: (when: string) => string;
  scheduledLine: (when: string) => string;
  statusScheduled: (shop: string) => string;
  statusScheduledHint: string;
  statusAcceptedDineIn: (time: string) => string;
  statusReadyDineIn: string;
  statusCompletedDineIn: string;
  noticeOk: string;
  noticePausedTitle: string;
  noticePausedText: string;
  noticePausedBackAt: (time: string) => string;
  noticeOfflineTitle: string;
  noticeOfflineText: string;
  noticeClosedTitle: string;
  noticeClosedToday: string;
  noticeOpensAt: (inDays: number, day: string, time: string) => string;
  noticeOpensOnDate: (date: string, time: string) => string;
  noticeClosedText: (canOrderLater: boolean) => string;
  weekdayLong: Record<'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun', string>;
  deliveryPostcodeLabel: string;
  deliveryCheck: string;
  deliveryNotServed: (postcode: string) => string;
  deliveryPostcodeInvalid: (digits: number) => string;
  collectInstead: string;
  deliveryChange: string;
  deliveryAddressTitle: string;
  deliveryStreet: string;
  deliveryCity: string;
  deliveryPostcodeFixed: (postcode: string) => string;
  itemsLine: string;
  deliveryFeeLine: string;
  freeDelivery: string;
  deliveryNotServedNow: string;
  /** Small menu label on a dish that cannot be delivered */
  notForDelivery: string;
  /** Inline warning on a basket line that cannot be delivered */
  notAvailableForDelivery: string;
  switchToPickup: string;
  /** Suffix after a minutes number, e.g. "20 Min." */
  minutesSuffix: string;
  deliveryFeeChanged: string;
  deliveryOff: string;
  statusAcceptedDelivery: (time: string) => string;
  statusOutForDelivery: string;
  statusCompletedDelivery: string;
  deliverTo: (address: string) => string;
  haveCode: string;
  codeLabel: string;
  codeApply: string;
  codeRemove: string;
  discountLine: (code: string) => string;
  codeUnknown: string;
  codeNotApplied: string;
  codeNotStarted: string;
  codeExpired: string;
  codeUsedUp: string;
  codeAlreadyUsed: string;
  codeMinimum: (minimum: string) => string;
  codeTooSmall: string;
  discountChanged: string;
  loyaltyOptIn: (amount: string, everyOrders: number, shop: string) => string;
  ageConfirmation: string;
  comboBadge: string;
  comboPickOne: string;
  comboAdd: string;
  comboCancel: string;
  comboIncomplete: string;
  infoAddress: string;
  infoRoute: string;
  infoHours: string;
  infoDeliveryHours: string;
  infoPhone: string;
  infoDaily: string;
  infoClosed: string;
  infoAllDay: string;
  infoDayShort: Record<'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun', string>;
  comboTotal: (amount: string) => string;
  comboBuild: string;
  comboProgress: (done: number, total: number) => string;
  comboYours: string;
  comboNotChosen: string;
  comboChosen: string;
  comboIncluded: string;
  comboFor: (dish: string) => string;
  comboOpen: (n: number) => string;
  comboComplete: string;
  cartTitle: string;
  cartEmptyTitle: string;
  cartEmptyText: string;
  cartToMenu: string;
  cartSubtotal: string;
  cartCheckout: string;
  cartClear: string;
  cartClearAsk: string;
  cartClearYes: string;
  cartCollectionLine: (minutes: number | null) => string;
  cartDeliveryLine: (postcode: string, minutes: number | null) => string;
  cartTableLine: (table: string) => string;
  cartMinLeft: (left: string, min: string) => string;
  cartFeeNote: (fee: string) => string;
}

const en: OrderCopy = {
  modeCollectionShort: 'Collection',
  modeDelivery: 'Delivery',
  modeDineIn: 'Dine in',
  fulfilmentChoiceTitle: 'How would you like it?',
  readyInMinutesFree: (m) => `Ready in about ${m} min · free`,
  deliveryEtaFeeKnown: (m, feeText) => (feeText === null ? `About ${m} min · free` : `About ${m} min · ${feeText}`),
  deliveryEtaFeeUnknown: (m) => `About ${m} min · fee depends on postcode`,
  deliveringTo: (pc) => `Delivering to ${pc}`,
  basketChangedTitle: 'Your basket has changed',
  lineUnavailable: (n) => `${n} is no longer available and will be removed.`,
  lineInvalidOptions: (n) => `${n} needs a different choice of extras — please add it again.`,
  linePriceChanged: (n, now, was) => `${n} now costs ${now} (was ${was}).`,
  updateBasket: 'Update my basket',
  closedNow: 'The restaurant is closed right now.',
  belowMinimum: (m) => `The minimum order is ${m}.`,
  termsChanged:
    'The restaurant has updated its terms. Please read them again, then place your order.',
  orderFailed: 'Your order could not be sent. Please try again.',
  pricesUnavailable: "We couldn't load the prices for your order. Please try again.",
  tryAgain: 'Try again',
  couldNotLoadShop: 'We can’t load this restaurant',
  couldNotLoadShopText: 'Something went wrong while loading the restaurant. Please try again.',
  yourOrder: (r) => `Order ${r}`,
  statusPlaced: (s) => `Waiting for ${s} to confirm your order`,
  statusPlacedHint: (emailsEnabled) =>
    emailsEnabled
      ? 'We have emailed you a copy. You can cancel until the restaurant confirms.'
      : 'You can cancel until the restaurant confirms.',
  statusAccepted: (t) => `Confirmed — ready for collection at ${t}`,
  statusReady: 'Ready for collection',
  statusCompleted: 'Collected — enjoy your meal!',
  statusRejected: 'Your order was declined',
  statusCancelled: 'Cancelled',
  statusRefunded: 'Order refunded',
  statusRefundedHint: (s) => `${s} has refunded the full amount. This order is closed.`,
  statusCancelledByRestaurant: 'Your order was cancelled by the restaurant',
  cancelledByRestaurantRefundHint: (a) => `The full amount of ${a} is being refunded to you.`,
  statusRefundFailed: 'Refund did not go through',
  notCharged: 'You have not been charged. The reservation on your card has been released.',
  paymentHeldNotice:
    'We cannot complete your payment right now because of a technical problem on our side — it is not your card and not the restaurant. Your card is only on hold and nothing has been charged. You don’t need to do anything: if the payment still cannot be completed, your order is declined automatically and the hold is released.',
  reservationBankNote: 'Depending on your bank, the reservation may still show as pending for a few days.',
  rejectReason: {
    too_busy: 'The restaurant is too busy right now.',
    item_unavailable: 'An item in your order is no longer available.',
    closing_soon: 'The restaurant is about to close.',
    other: 'The restaurant could not take your order.',
    no_response: 'The restaurant did not confirm your order in time.',
    payment_failed: 'The payment could not be completed when the restaurant accepted.',
    payment_unavailable:
      'We had a technical problem completing your payment — it is not your card and not the restaurant. You have not been charged; the amount reserved on your card is released.',
    shop_unavailable: 'The restaurant is not taking orders right now.',
  },
  cancelOrder: 'Cancel order',
  cancelConfirm: 'This cannot be undone. Nothing is charged.',
  cancelFailed: 'This order can no longer be cancelled. Please call the restaurant.',
  cancelFailedTransient: 'We could not cancel your order, please try again.',
  callRestaurant: (p) => `Questions? Call ${p}.`,
  orderNotFound: 'We could not find this order. Please use the link from your email.',
  orderLoadFailed:
    'We could not load your order. This is usually temporary — please try again.',
  retryLoad: 'Try again',
  total: 'Total',
  loading: 'Loading…',
  continueToPayment: 'Continue to payment',
  payOnlineInfo:
    'You pay online now — by card, Apple Pay or Google Pay. You are only charged if your order goes ahead.',
  placeOrderCard: 'Order with obligation to pay',
  paying: 'Processing payment…',
  paymentTitle: 'Payment',
  backToDetails: 'Back to details',
  backToCheckout: 'Back to checkout',
  paymentFailed: 'The payment did not go through. You have not been charged — please try again.',
  noOnlinePayment: 'This restaurant cannot take online orders yet.',
  addressTitleOptional: 'Billing address (optional, printed on your invoice)',
  addressTitleRequired: 'Billing address (required for orders over €250)',
  addressStreet: 'Street and number',
  addressPostcode: 'Postcode',
  addressCity: 'City',
  addressCountry: 'Country',
  addressIncomplete: 'Please fill in the whole address or leave it empty.',
  addressNeeded: 'For orders over €250 we need your billing address for the invoice.',
  confirmingPayment: 'Your payment is being confirmed…',
  confirmingSlow: 'This is taking longer than usual. Please keep this page open — we are still checking your payment with the card provider. If your order cannot be confirmed, the reserved amount is released and you are not charged.',
  confirmFailed: 'We could not confirm your order. You have not been charged — if an amount was reserved on your card, it is released automatically. Please contact the restaurant or order again.',
  reservePromise:
    'The amount is reserved on your card. You are only charged when the restaurant accepts — if it declines or you cancel, the reservation is released.',
  refundInProgress: (a) => `We are refunding the full amount of ${a}.`,
  refunded: (a) => `The full amount of ${a} has been refunded.`,
  partlyRefunded: (a) => `${a} has been refunded to you.`,
  refundFailed: (s) => `Your refund did not go through, so the money has not come back to your card. Please contact ${s}.`,
  reservedOnline: 'Reserved online',
  paidOnline: 'Paid online',
  downloadDocument: {
    invoice: 'Download invoice',
    cancellation: 'Download cancellation invoice',
    correction: 'Download correction invoice',
  },
  invoiceFailed: 'The document could not be downloaded.',
  cancelConfirmTitle: 'Cancel this order?',
  cancelConfirmYes: 'Yes, cancel order',
  cancelConfirmNo: 'Keep order',
  addonChooseAtLeast: (n) => `Choose at least ${n}`,
  productAddToOrder: 'Add to order',
  productUpdateOrder: 'Update order',
  productClose: 'Close',
  productCustomise: 'Customise your dish',
  productRequired: 'Required',
  productChooseOne: 'Choose 1',
  productChooseUpTo: (n) => `up to ${n}`,
  productOptional: 'Optional',
  productSelected: (n) => `${n} selected`,
  productIncluded: 'included',
  productQuantity: 'Quantity',
  productDecrease: 'Decrease quantity',
  productIncrease: 'Increase quantity',
  productPerItem: (p) => `${p} each`,
  productStillToChoose: (g) => `Still to choose: ${g}`,
  dishChooseYour: (g) => `Choose your ${g.toLowerCase()}`,
  dishPleaseChoose: (g) => `Please choose a ${g.toLowerCase()} to continue.`,
  dishStartByChoosing: (g) => `Start by choosing your ${g.toLowerCase()}`,
  dishStepYour: (g) => `Your ${g.toLowerCase()}`,
  dishStepOf: (n, t, name) => `Step ${n} of ${t} · ${name}`,
  dishStepExtras: 'Extras',
  dishStepReview: 'Review',
  dishAnythingExtra: 'Anything extra?',
  dishTapToAdd: 'Tap to add. You can skip this step.',
  dishSkipExtras: 'Skip extras',
  dishNext: 'Next',
  dishBack: 'Back',
  dishReviewTitle: 'Review your dish',
  dishChange: 'Change',
  dishPerDish: (p) => `Per dish ${p}`,
  dishNone: 'None',
  dishTotal: 'Total',
  dishAddExtras: 'Add extras',
  dishExtrasHint: 'Cheese, protein, toppings and sides',
  dishAdded: 'Added to your order',
  dishContinueOrdering: 'Continue ordering',
  dishViewCart: (n) => `View cart (${n})`,
  introOpen: 'Open now · 24 hours',
  introOpenUntil: (t) => `Open now · until ${t}`,
  introOpenOrderBy: (t) => `Open now · order by ${t}`,
  introClosingSoon: (n) => `Closing in ${n} min`,
  introLastOrdersSoon: (n) => `Last orders in ${n} min`,
  introOrdersClosed: (t) => `Not taking orders · closes ${t}`,
  introOrdersClosedCanOrderLater: (t) => `Not orderable right now · closes ${t}`,
  introClosedNow: 'Closed right now',
  introOffline: 'Offline',
  introPaused: 'Ordering paused',
  menuOpen: "Open menu",
  menuClose: "Close menu",
  menuTitle: "Menu",
  menuLanguage: "Language",
  menuRestaurant: "Restaurant",
  menuLegal: "Legal",
  cartLabel: 'Cart',
  viewCart: 'View cart',
  yourOrderPill: 'Your order · View',
  yourOrderPillShort: 'Order',
  cartItems: (n) => (n === 1 ? '1 item' : `${n} items`),
  addDish: (name) => `Add ${name}`,
  viewDetailsFor: (n) => `View details for ${n}`,
  categoriesNav: 'Categories',
  dishCount: (n) => (n === 1 ? '1 dish' : `${n} dishes`),
  checkoutTitle: 'Your order',
  backToMenu: 'Back to the menu',
  stepsLabel: 'Checkout steps',
  stepDetails: 'Order & details',
  stepPayment: 'Payment',
  basketTitle: 'Basket',
  basketEmpty: 'Your basket is empty.',
  basketEach: (p) => `${p} each`,
  basketEdit: 'Edit',
  basketRemove: 'Remove',
  basketRemoveItem: (n) => `Remove ${n}`,
  basketMore: (n) => `One more ${n}`,
  basketLess: (n) => `One less ${n}`,
  basketAddMore: 'Add more dishes',
  basketRemoveTitle: 'Remove item?',
  basketRemoveMessage: (n) => `Remove "${n}" from your order?`,
  basketKeep: 'Keep',
  detailsTitle: 'Your details',
  nameLabel: 'Name',
  namePlaceholder: 'Your full name',
  emailLabel: 'Email',
  emailHint: 'for your confirmation and invoice',
  emailPlaceholder: 'your@email.com',
  phoneLabel: 'Phone',
  phoneHint: 'in case the restaurant has a question',
  phonePlaceholder: '0151 2345678',
  nameRequiredError: 'Please enter your name.',
  emailRequiredError: 'Please enter your email address.',
  phoneRequiredError: 'Please enter your phone number.',
  phoneInvalidError: 'Please enter a valid phone number (digits, spaces, and + - ( ) . only, 6 to 15 digits).',
  emailInvalidError: 'Please enter a valid email address.',
  slotRequired: 'Please choose a time to continue.',
  billingToggle: 'Add a billing address (optional)',
  summaryTitle: 'Summary',
  inclVat: 'incl. VAT',
  paymentHeading: 'How would you like to pay?',
  reserveTitle: 'You are only charged if your order goes ahead.',
  reserveNote: '',
  secureNote: 'Payments are handled securely by Stripe. Neither the restaurant nor the ordering platform sees your card details.',
  recapChange: 'Change',
  orderSent: 'Order sent!',
  progressLabel: 'Order progress',
  stepSent: 'Sent',
  stepAccepted: 'Accepted',
  stepReady: 'Ready',
  stepOnTheWay: 'On the way',
  stepDelivered: 'Delivered',
  stepPaymentConfirming: 'Confirming payment…',
  stepPaymentReserved: 'Payment reserved',
  stepWaiting: 'Waiting for the restaurant…',
  stepPreparing: 'Being prepared',
  stepPickUpNow: 'Pick it up now',
  liveUpdates: 'This page updates by itself',
  refreshFailed: "We can't refresh this page right now, so the status below may be out of date. Please reload the page, or check your email for updates.",
  timeReadyAt: 'Ready at',
  timeDeliveryAround: 'Delivery around',
  placeCollection: 'Collection',
  placeDelivery: 'Delivery',
  placeTable: 'At your table',
  callButton: (p) => `Call ${p}`,
  cancelHint: 'Changed your mind? You can cancel until the restaurant accepts.',
  orderAgain: 'Order again',
  emailedCopy: 'We have emailed you a confirmation.',
  tableBadgeKicker: 'TABLE',
  leaveTableAt: (t) => `Not at table ${t}? Collect instead`,
  switchedToCollectionNote: (t) => `Changed to collection. This order is no longer for table ${t}.`,
  backToTable: (t) => `Back to table ${t}`,
  tableInvalid: 'This table QR code is not valid. Please ask a member of staff.',
  orderingForTable: (l) => `Ordering for table ${l}`,
  tableExpired: 'Your table session has expired. Please scan the QR code on your table again.',
  dineInOff: 'This restaurant is not taking table orders right now. You can order for collection.',
  whenTitle: 'When?',
  whenAsap: (m) => `As soon as possible (about ${m} min)`,
  whenLater: 'Later',
  slotDay: 'Day',
  slotTime: 'Time',
  slotPick: 'Choose a time',
  slotTimeZoneNote: (tz) => `Times shown in ${tz}.`,
  closedOrderLater: 'The restaurant is closed right now. You can order for later.',
  slotGone: 'This time is no longer available. Please choose another.',
  otherTimes: 'Other times',
  availableWhen: (when) => `Available ${when}`,
  servedLaterOnly: 'Some dishes in your basket are only served later. Please choose a time.',
  dishesNeverServed: (names) => `${names}: not on offer at any time you can order for. Please remove it to continue.`,
  dishesServedApart: 'These dishes are served at different times. Remove one to continue.',
  otherTimesLead: 'Pick one, then the day and time you want it.',
  otherTimesInfoOnly: 'These are served at the times shown. This restaurant is not taking orders for later, so they can only be ordered while they are served.',
  otherTimesNothing: 'Nothing else is served at other times.',
  otherTimesPreorderFrom: (date) => `Pre-order from ${date}`,
  otherTimesDates: (from, until) => (from && until ? `${from} – ${until}` : from ? `from ${from}` : until ? `until ${until}` : ''),
  otherTimesChoose: 'Choose a day and time',
  otherTimesConfirm: 'Order for this time',
  otherTimesBackToList: 'Back',
  otherTimesClose: 'Close',
  otherTimesBanner: (when) => `Ordering for ${when}`,
  otherTimesChange: 'Change',
  otherTimesBackToNow: 'Back to now',
  otherTimesRemoveTitle: 'Some items are not served then',
  otherTimesRemoveText: (names) => `${names} will be removed from your basket if you change the time.`,
  otherTimesRemoveConfirm: 'Remove and change time',
  otherTimesKeep: 'Keep current time',
  otherTimesCheckFailed: 'We could not check your basket. Please try again.',
  otherTimesChecking: 'Checking your basket…',
  onlyWhen: (when) => `Only ${when}`,
  scheduledLine: (w) => `For: ${w}`,
  statusScheduled: (s) => `Booked — ${s} confirms it shortly before.`,
  statusScheduledHint:
    'You can cancel until the restaurant confirms. Your card is only charged then.',
  statusAcceptedDineIn: (t) => `Confirmed — ready at ${t}`,
  statusReadyDineIn: 'Your order is ready',
  statusCompletedDineIn: 'Enjoy your meal!',
  deliveryPostcodeLabel: 'Your postcode',
  deliveryCheck: 'Check',
  deliveryNotServed: (pc) => `We don't deliver to ${pc}. You can collect your order instead.`,
  deliveryPostcodeInvalid: (d) => `Please enter a ${d}-digit postcode.`,
  collectInstead: 'Collect instead',
  deliveryChange: 'Change postcode',
  deliveryAddressTitle: 'Delivery address',
  deliveryStreet: 'Delivery street and number',
  deliveryCity: 'Delivery town or city',
  deliveryPostcodeFixed: (pc) => `Postcode ${pc} – change it above`,
  itemsLine: 'Items',
  deliveryFeeLine: 'Delivery fee',
  freeDelivery: 'Free delivery',
  deliveryNotServedNow:
    'The restaurant no longer delivers to this postcode. Choose collection or a different postcode.',
  notForDelivery: 'Not for delivery',
  notAvailableForDelivery: 'Not available for delivery',
  switchToPickup: 'Switch to Collection',
  minutesSuffix: 'Min.',
  deliveryFeeChanged: 'The delivery fee has changed. Please check the new total.',
  deliveryOff: 'The restaurant is not delivering right now. You can collect your order instead.',
  statusAcceptedDelivery: (t) => `Confirmed — delivery around ${t}`,
  statusOutForDelivery: 'On its way to you',
  statusCompletedDelivery: 'Delivered — enjoy your meal!',
  deliverTo: (a) => `Delivery to: ${a}`,
  haveCode: 'Have a discount code?',
  codeLabel: 'Discount code',
  codeApply: 'Apply',
  codeRemove: 'Remove',
  discountLine: (code) => `Discount (${code})`,
  codeUnknown: 'This code is not valid.',
  codeNotApplied: 'Please apply your discount code first.',
  codeNotStarted: 'This code is not valid yet.',
  codeExpired: 'This code has expired.',
  codeUsedUp: 'This code has been used up.',
  codeAlreadyUsed: 'You have already used this code.',
  codeMinimum: (m) => `This code applies from ${m}.`,
  codeTooSmall: 'This order is too small for this code.',
  discountChanged: 'Your discount has changed. Please check the total and try again.',
  loyaltyOptIn: (amount, n, shop) => `Email me a voucher worth ${amount} after every ${n}th order at ${shop}.`,
  ageConfirmation: 'I confirm I am 18 or older and understand this order contains alcohol.',
  noticeOk: 'OK',
  noticePausedTitle: 'Online ordering is paused',
  noticePausedText: "We can't take orders right now. Please try again later.",
  noticePausedBackAt: (t) => `We take orders again from ${t}.`,
  noticeOfflineTitle: 'This restaurant is offline',
  noticeOfflineText: "It isn't taking orders online at the moment.",
  noticeClosedTitle: 'Closed right now',
  noticeClosedToday: 'We are closed today.',
  noticeOpensAt: (n, d, t) =>
    n === 0 ? `We open again today at ${t}.` : n === 1 ? `We open again tomorrow at ${t}.` : `We open again on ${d} at ${t}.`,
  noticeOpensOnDate: (d, t) => `We open again on ${d} at ${t}.`,
  noticeClosedText: (canOrderLater) =>
    canOrderLater
      ? 'You can still look through the menu and choose a later time at checkout.'
      : 'You can still look through the menu.',
  weekdayLong: { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' },
  comboBadge: 'Combo',
  comboPickOne: 'Choose one',
  comboAdd: 'Add to order',
  comboCancel: 'Cancel',
  comboIncomplete: 'Choose one dish in every group.',
  comboTotal: (a) => `Total ${a}`,
  comboBuild: 'Build your combo',
  comboProgress: (d, t) => `${d} of ${t} chosen`,
  comboYours: 'Your combo',
  comboNotChosen: 'Not chosen yet',
  comboChosen: 'Chosen',
  comboIncluded: 'Included',
  comboFor: (d) => `For ${d}`,
  comboOpen: (n) => `${n} still open`,
  comboComplete: 'Your combo is complete.',
  cartTitle: 'Your order',
  cartEmptyTitle: 'Your cart is empty',
  cartEmptyText: 'Pick a dish from the menu and it will show up here.',
  cartToMenu: 'Back to the menu',
  cartSubtotal: 'Subtotal',
  cartCheckout: 'Checkout',
  cartClear: 'Empty cart',
  cartClearAsk: 'Remove everything?',
  cartClearYes: 'Yes, empty it',
  cartCollectionLine: (m) => (m ? `Collection · ready in about ${m} min` : 'Collection'),
  cartDeliveryLine: (pc, m) => `Delivery to ${pc}` + (m ? ` · about ${m} min` : ''),
  cartTableLine: (t) => `Table ${t}`,
  cartMinLeft: (left, min) => `${left} to go until the minimum order for delivery (${min})`,
  cartFeeNote: (fee) => `The delivery fee of ${fee} is added at checkout.`,
  infoAddress: 'Address',
  infoRoute: 'Get directions',
  infoHours: 'Opening hours',
  infoDeliveryHours: 'Delivery',
  infoPhone: 'Phone',
  infoDaily: 'Daily',
  infoClosed: 'Closed',
  infoAllDay: 'Open 24 hours',
  infoDayShort: { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' },
};

const de: OrderCopy = {
  modeCollectionShort: 'Abholung',
  modeDelivery: 'Lieferung',
  modeDineIn: 'Vor Ort',
  fulfilmentChoiceTitle: 'Wie möchten Sie bestellen?',
  readyInMinutesFree: (m) => `Fertig in etwa ${m} Min. · kostenlos`,
  deliveryEtaFeeKnown: (m, feeText) => (feeText === null ? `Etwa ${m} Min. · kostenlos` : `Etwa ${m} Min. · ${feeText}`),
  deliveryEtaFeeUnknown: (m) => `Etwa ${m} Min. · Gebühr je nach Postleitzahl`,
  deliveringTo: (pc) => `Lieferung an ${pc}`,
  basketChangedTitle: 'Ihr Warenkorb hat sich geändert',
  lineUnavailable: (n) => `${n} ist nicht mehr verfügbar und wird entfernt.`,
  lineInvalidOptions: (n) => `Für ${n} ist eine andere Auswahl nötig – bitte erneut hinzufügen.`,
  linePriceChanged: (n, now, was) => `${n} kostet jetzt ${now} (vorher ${was}).`,
  updateBasket: 'Warenkorb aktualisieren',
  closedNow: 'Das Restaurant ist gerade geschlossen.',
  belowMinimum: (m) => `Der Mindestbestellwert beträgt ${m}.`,
  termsChanged:
    'Das Restaurant hat seine Bedingungen aktualisiert. Bitte lesen Sie sie erneut und bestellen Sie dann.',
  orderFailed: 'Ihre Bestellung konnte nicht gesendet werden. Bitte versuchen Sie es erneut.',
  pricesUnavailable: 'Die Preise für Ihre Bestellung konnten nicht geladen werden. Bitte versuchen Sie es erneut.',
  tryAgain: 'Erneut versuchen',
  couldNotLoadShop: 'Dieses Restaurant kann nicht geladen werden',
  couldNotLoadShopText: 'Beim Laden des Restaurants ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut.',
  yourOrder: (r) => `Bestellung ${r}`,
  statusPlaced: (s) => `Warten auf Bestätigung durch ${s}`,
  statusPlacedHint: (emailsEnabled) =>
    emailsEnabled
      ? 'Wir haben Ihnen eine Kopie per E-Mail geschickt. Bis zur Bestätigung können Sie stornieren.'
      : 'Bis zur Bestätigung können Sie stornieren.',
  statusAccepted: (t) => `Bestätigt – abholbereit um ${t}`,
  statusReady: 'Abholbereit',
  statusCompleted: 'Abgeholt – guten Appetit!',
  statusRejected: 'Ihre Bestellung wurde abgelehnt',
  statusCancelled: 'Storniert',
  statusRefunded: 'Bestellung erstattet',
  statusRefundedHint: (s) => `${s} hat den vollen Betrag erstattet. Die Bestellung ist damit beendet.`,
  statusCancelledByRestaurant: 'Ihre Bestellung wurde vom Restaurant storniert',
  cancelledByRestaurantRefundHint: (a) => `Der volle Betrag von ${a} wird Ihnen erstattet.`,
  statusRefundFailed: 'Erstattung fehlgeschlagen',
  notCharged: 'Es wurde nichts abgebucht. Die Reservierung auf Ihrer Karte wurde aufgehoben.',
  paymentHeldNotice:
    'Wir können Ihre Zahlung derzeit wegen eines technischen Problems auf unserer Seite nicht abschließen — es liegt nicht an Ihrer Karte und nicht am Restaurant. Ihre Karte ist nur reserviert; es wurde nichts abgebucht. Sie müssen nichts tun: Kann die Zahlung weiterhin nicht abgeschlossen werden, wird Ihre Bestellung automatisch abgelehnt und die Reservierung freigegeben.',
  reservationBankNote:
    'Je nach Bank kann die Reservierung noch einige Tage als vorgemerkt angezeigt werden.',
  rejectReason: {
    too_busy: 'Das Restaurant ist gerade zu ausgelastet.',
    item_unavailable: 'Ein Artikel Ihrer Bestellung ist nicht mehr verfügbar.',
    closing_soon: 'Das Restaurant schließt in Kürze.',
    other: 'Das Restaurant konnte Ihre Bestellung nicht annehmen.',
    no_response: 'Das Restaurant hat Ihre Bestellung nicht rechtzeitig bestätigt.',
    payment_failed: 'Die Zahlung konnte bei der Annahme nicht abgeschlossen werden.',
    payment_unavailable:
      'Beim Abschluss Ihrer Zahlung ist ein technisches Problem aufgetreten — es liegt nicht an Ihrer Karte und nicht am Restaurant. Es wurde nichts abgebucht; die reservierte Summe wird freigegeben.',
    shop_unavailable: 'Das Restaurant nimmt gerade keine Bestellungen an.',
  },
  cancelOrder: 'Bestellung stornieren',
  cancelConfirm: 'Das kann nicht rückgängig gemacht werden. Es wird nichts abgebucht.',
  cancelFailed:
    'Diese Bestellung kann nicht mehr storniert werden. Bitte rufen Sie das Restaurant an.',
  cancelFailedTransient:
    'Ihre Bestellung konnte nicht storniert werden. Bitte versuchen Sie es erneut.',
  callRestaurant: (p) => `Fragen? Rufen Sie ${p} an.`,
  orderNotFound:
    'Diese Bestellung wurde nicht gefunden. Bitte nutzen Sie den Link aus Ihrer E-Mail.',
  orderLoadFailed:
    'Ihre Bestellung konnte nicht geladen werden. Das ist meist nur vorübergehend — bitte versuchen Sie es erneut.',
  retryLoad: 'Erneut versuchen',
  total: 'Summe',
  loading: 'Wird geladen…',
  continueToPayment: 'Weiter zur Zahlung',
  payOnlineInfo:
    'Sie bezahlen jetzt online – mit Karte, Apple Pay oder Google Pay. Abgebucht wird nur, wenn Ihre Bestellung zustande kommt.',
  placeOrderCard: 'Zahlungspflichtig bestellen',
  paying: 'Zahlung läuft…',
  paymentTitle: 'Zahlung',
  backToDetails: 'Zurück zu den Angaben',
  backToCheckout: 'Zurück zur Kasse',
  paymentFailed:
    'Die Zahlung hat nicht geklappt. Es wurde nichts abgebucht – bitte versuchen Sie es erneut.',
  noOnlinePayment: 'Dieses Restaurant kann noch keine Online-Bestellungen annehmen.',
  addressTitleOptional: 'Rechnungsadresse (optional, steht auf Ihrer Rechnung)',
  addressTitleRequired: 'Rechnungsadresse (bei Bestellungen über 250 € erforderlich)',
  addressStreet: 'Straße und Hausnummer',
  addressPostcode: 'PLZ',
  addressCity: 'Ort',
  addressCountry: 'Land',
  addressIncomplete: 'Bitte füllen Sie die Adresse vollständig aus oder lassen Sie sie leer.',
  addressNeeded: 'Für Bestellungen über 250 € benötigen wir Ihre Rechnungsadresse.',
  confirmingPayment: 'Ihre Zahlung wird bestätigt…',
  confirmingSlow: 'Das dauert länger als üblich. Bitte lassen Sie diese Seite geöffnet – wir prüfen Ihre Zahlung noch beim Kartenanbieter. Kann Ihre Bestellung nicht bestätigt werden, wird der reservierte Betrag freigegeben und nichts abgebucht.',
  confirmFailed: 'Wir konnten Ihre Bestellung nicht bestätigen. Es wurde nichts abgebucht – ein auf Ihrer Karte reservierter Betrag wird automatisch freigegeben. Bitte wenden Sie sich an das Restaurant oder bestellen Sie erneut.',
  reservePromise:
    'Der Betrag ist auf Ihrer Karte reserviert. Abgebucht wird erst, wenn das Restaurant annimmt – lehnt es ab oder stornieren Sie, wird die Reservierung aufgehoben.',
  refundInProgress: (a) => `Wir erstatten Ihnen den vollen Betrag von ${a}.`,
  refunded: (a) => `Der volle Betrag von ${a} wurde erstattet.`,
  partlyRefunded: (a) => `${a} wurde Ihnen erstattet.`,
  refundFailed: (s) => `Ihre Erstattung ist fehlgeschlagen – das Geld ist nicht auf Ihre Karte zurückgegangen. Bitte wenden Sie sich an ${s}.`,
  reservedOnline: 'Online reserviert',
  paidOnline: 'Online bezahlt',
  downloadDocument: {
    invoice: 'Rechnung herunterladen',
    cancellation: 'Stornorechnung herunterladen',
    correction: 'Rechnungskorrektur herunterladen',
  },
  invoiceFailed: 'Das Dokument konnte nicht heruntergeladen werden.',
  cancelConfirmTitle: 'Bestellung stornieren?',
  cancelConfirmYes: 'Ja, stornieren',
  cancelConfirmNo: 'Bestellung behalten',
  addonChooseAtLeast: (n) => `Mindestens ${n} wählen`,
  productAddToOrder: 'In den Warenkorb',
  productUpdateOrder: 'Bestellung aktualisieren',
  productClose: 'Schließen',
  productCustomise: 'Gericht anpassen',
  productRequired: 'Pflicht',
  productChooseOne: '1 wählen',
  productChooseUpTo: (n) => `bis zu ${n}`,
  productOptional: 'Optional',
  productSelected: (n) => `${n} gewählt`,
  productIncluded: 'inklusive',
  productQuantity: 'Menge',
  productDecrease: 'Menge verringern',
  productIncrease: 'Menge erhöhen',
  productPerItem: (p) => `${p} pro Portion`,
  productStillToChoose: (g) => `Noch auswählen: ${g}`,
  dishChooseYour: (g) => `${g} wählen`,
  dishPleaseChoose: (g) => `Bitte wähle: ${g}, um fortzufahren.`,
  dishStartByChoosing: (g) => `Beginne mit: ${g}`,
  dishStepYour: (g) => g,
  dishStepOf: (n, t, name) => `Schritt ${n} von ${t} · ${name}`,
  dishStepExtras: 'Extras',
  dishStepReview: 'Übersicht',
  dishAnythingExtra: 'Noch etwas dazu?',
  dishTapToAdd: 'Antippen zum Hinzufügen. Du kannst diesen Schritt überspringen.',
  dishSkipExtras: 'Extras überspringen',
  dishNext: 'Weiter',
  dishBack: 'Zurück',
  dishReviewTitle: 'Gericht prüfen',
  dishChange: 'Ändern',
  dishPerDish: (p) => `Pro Gericht ${p}`,
  dishNone: 'Keine',
  dishTotal: 'Gesamt',
  dishAddExtras: 'Extras hinzufügen',
  dishExtrasHint: 'Käse, Protein, Toppings und Beilagen',
  dishAdded: 'Zu deiner Bestellung hinzugefügt',
  dishContinueOrdering: 'Weiter bestellen',
  dishViewCart: (n) => `Warenkorb ansehen (${n})`,
  introOpen: 'Jetzt geöffnet · rund um die Uhr',
  introOpenUntil: (t) => `Jetzt geöffnet · bis ${t} Uhr`,
  introOpenOrderBy: (t) => `Jetzt geöffnet · Bestellung bis ${t} Uhr`,
  introClosingSoon: (n) => `Schließt in ${n} Min.`,
  introLastOrdersSoon: (n) => `Letzte Bestellung in ${n} Min.`,
  introOrdersClosed: (t) => `Bestellungen geschlossen · schließt um ${t}`,
  introOrdersClosedCanOrderLater: (t) => `Jetzt bestellen nicht mehr möglich · schließt um ${t}`,
  introClosedNow: 'Gerade geschlossen',
  introOffline: 'Offline',
  introPaused: 'Bestellungen pausiert',
  menuOpen: "Menü öffnen",
  menuClose: "Menü schließen",
  menuTitle: "Menü",
  menuLanguage: "Sprache",
  menuRestaurant: "Restaurant",
  menuLegal: "Rechtliches",
  cartLabel: 'Warenkorb',
  viewCart: 'Warenkorb ansehen',
  yourOrderPill: 'Ihre Bestellung · Ansehen',
  yourOrderPillShort: 'Bestellung',
  cartItems: (n) => `${n} Artikel`,
  addDish: (name) => `${name} hinzufügen`,
  viewDetailsFor: (n) => `Details zu ${n} ansehen`,
  categoriesNav: 'Kategorien',
  dishCount: (n) => (n === 1 ? '1 Gericht' : `${n} Gerichte`),
  checkoutTitle: 'Ihre Bestellung',
  backToMenu: 'Zurück zur Speisekarte',
  stepsLabel: 'Schritte',
  stepDetails: 'Bestellung & Angaben',
  stepPayment: 'Zahlung',
  basketTitle: 'Warenkorb',
  basketEmpty: 'Ihr Warenkorb ist leer.',
  basketEach: (p) => `je ${p}`,
  basketEdit: 'Ändern',
  basketRemove: 'Entfernen',
  basketRemoveItem: (n) => `${n} entfernen`,
  basketMore: (n) => `${n}: eins mehr`,
  basketLess: (n) => `${n}: eins weniger`,
  basketAddMore: 'Weitere Gerichte hinzufügen',
  basketRemoveTitle: 'Artikel entfernen?',
  basketRemoveMessage: (n) => `„${n}“ aus Ihrer Bestellung entfernen?`,
  basketKeep: 'Behalten',
  detailsTitle: 'Ihre Angaben',
  nameLabel: 'Name',
  namePlaceholder: 'Vor- und Nachname',
  emailLabel: 'E-Mail',
  emailHint: 'für Bestätigung und Rechnung',
  emailPlaceholder: 'name@beispiel.de',
  phoneLabel: 'Telefon',
  phoneHint: 'für Rückfragen des Restaurants',
  phonePlaceholder: '0170 1234567',
  nameRequiredError: 'Bitte geben Sie Ihren Namen ein.',
  emailRequiredError: 'Bitte geben Sie Ihre E-Mail-Adresse ein.',
  phoneRequiredError: 'Bitte geben Sie Ihre Telefonnummer ein.',
  phoneInvalidError: 'Bitte geben Sie eine gültige Telefonnummer ein (Ziffern, Leerzeichen und + - ( ) ., 6 bis 15 Ziffern).',
  emailInvalidError: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
  slotRequired: 'Bitte wählen Sie eine Uhrzeit, um fortzufahren.',
  billingToggle: 'Rechnungsadresse hinzufügen (optional)',
  summaryTitle: 'Übersicht',
  inclVat: 'inkl. MwSt.',
  paymentHeading: 'Wie möchten Sie bezahlen?',
  reserveTitle: 'Abgebucht wird nur, wenn Ihre Bestellung zustande kommt.',
  reserveNote: '',
  secureNote: 'Zahlungen werden sicher über Stripe abgewickelt. Ihre Kartendaten sieht weder das Restaurant noch die Bestellplattform.',
  recapChange: 'Ändern',
  orderSent: 'Bestellung gesendet!',
  progressLabel: 'Fortschritt der Bestellung',
  stepSent: 'Gesendet',
  stepAccepted: 'Angenommen',
  stepReady: 'Fertig',
  stepOnTheWay: 'Unterwegs',
  stepDelivered: 'Geliefert',
  stepPaymentConfirming: 'Zahlung wird bestätigt…',
  stepPaymentReserved: 'Zahlung reserviert',
  stepWaiting: 'Wartet auf das Restaurant…',
  stepPreparing: 'Wird zubereitet',
  stepPickUpNow: 'Jetzt abholen',
  liveUpdates: 'Diese Seite aktualisiert sich automatisch',
  refreshFailed: 'Diese Seite kann gerade nicht aktualisiert werden – der angezeigte Status ist möglicherweise nicht aktuell. Bitte laden Sie die Seite neu oder prüfen Sie Ihre E-Mails.',
  timeReadyAt: 'Fertig um',
  timeDeliveryAround: 'Lieferung gegen',
  placeCollection: 'Abholung',
  placeDelivery: 'Lieferung',
  placeTable: 'An Ihrem Tisch',
  callButton: (p) => `${p} anrufen`,
  cancelHint: 'Doch anders entschieden? Stornieren ist möglich, bis das Restaurant annimmt.',
  orderAgain: 'Erneut bestellen',
  emailedCopy: 'Wir haben Ihnen eine Bestätigung per E-Mail geschickt.',
  tableBadgeKicker: 'TISCH',
  leaveTableAt: (t) => `Nicht an Tisch ${t}? Zur Abholung`,
  switchedToCollectionNote: (t) => `Auf Abholung umgestellt. Diese Bestellung ist nicht mehr für Tisch ${t}.`,
  backToTable: (t) => `Zurück zu Tisch ${t}`,
  tableInvalid: 'Dieser Tisch-QR-Code ist ungültig. Bitte wenden Sie sich an das Personal.',
  orderingForTable: (l) => `Bestellung für Tisch ${l}`,
  tableExpired: 'Ihre Tischsitzung ist abgelaufen. Bitte scannen Sie den QR-Code auf Ihrem Tisch erneut.',
  dineInOff: 'Dieses Restaurant nimmt gerade keine Tischbestellungen an. Sie können zur Abholung bestellen.',
  whenTitle: 'Wann?',
  whenAsap: (m) => `So bald wie möglich (ca. ${m} Min.)`,
  whenLater: 'Später',
  slotDay: 'Tag',
  slotTime: 'Uhrzeit',
  slotPick: 'Uhrzeit wählen',
  slotTimeZoneNote: (tz) => `Zeiten in ${tz}.`,
  closedOrderLater: 'Das Restaurant hat gerade geschlossen. Sie können für später bestellen.',
  slotGone: 'Diese Uhrzeit ist nicht mehr frei. Bitte wählen Sie eine andere.',
  otherTimes: 'Andere Zeiten',
  availableWhen: (when) => `Erhältlich ${when}`,
  servedLaterOnly: 'Einige Gerichte in Ihrem Warenkorb gibt es erst später. Bitte wählen Sie eine Uhrzeit.',
  dishesNeverServed: (names) => `${names}: zu keiner bestellbaren Zeit erhältlich. Bitte entfernen, um fortzufahren.`,
  dishesServedApart: 'Diese Gerichte gibt es zu unterschiedlichen Zeiten. Entfernen Sie eines, um fortzufahren.',
  otherTimesLead: 'Wählen Sie eines aus, dann Tag und Uhrzeit.',
  otherTimesInfoOnly: 'Diese gibt es zu den angegebenen Zeiten. Das Restaurant nimmt keine Bestellungen für später an, sie können also nur bestellt werden, während sie angeboten werden.',
  otherTimesNothing: 'Zu anderen Zeiten gibt es nichts weiter.',
  otherTimesPreorderFrom: (date) => `Vorbestellen ab ${date}`,
  otherTimesDates: (from, until) => (from && until ? `${from} – ${until}` : from ? `ab ${from}` : until ? `bis ${until}` : ''),
  otherTimesChoose: 'Tag und Uhrzeit wählen',
  otherTimesConfirm: 'Für diese Zeit bestellen',
  otherTimesBackToList: 'Zurück',
  otherTimesClose: 'Schließen',
  otherTimesBanner: (when) => `Bestellung für ${when}`,
  otherTimesChange: 'Ändern',
  otherTimesBackToNow: 'Zurück zu jetzt',
  otherTimesRemoveTitle: 'Einige Artikel gibt es dann nicht',
  otherTimesRemoveText: (names) => `${names} wird aus Ihrem Warenkorb entfernt, wenn Sie die Zeit ändern.`,
  otherTimesRemoveConfirm: 'Entfernen und Zeit ändern',
  otherTimesKeep: 'Aktuelle Zeit behalten',
  otherTimesCheckFailed: 'Wir konnten Ihren Warenkorb nicht prüfen. Bitte versuchen Sie es erneut.',
  otherTimesChecking: 'Warenkorb wird geprüft…',
  onlyWhen: (when) => `Nur ${when}`,
  scheduledLine: (w) => `Für: ${w}`,
  statusScheduled: (s) => `Vorbestellt – ${s} bestätigt kurz vorher.`,
  statusScheduledHint:
    'Sie können stornieren, bis das Restaurant bestätigt. Erst dann wird Ihre Karte belastet.',
  statusAcceptedDineIn: (t) => `Bestätigt – fertig um ${t}`,
  statusReadyDineIn: 'Ihre Bestellung ist fertig',
  statusCompletedDineIn: 'Guten Appetit!',
  deliveryPostcodeLabel: 'Ihre Postleitzahl',
  deliveryCheck: 'Prüfen',
  deliveryNotServed: (pc) => `Wir liefern leider nicht nach ${pc}. Sie können Ihre Bestellung stattdessen abholen.`,
  deliveryPostcodeInvalid: (d) => `Bitte geben Sie eine ${d}-stellige Postleitzahl ein.`,
  collectInstead: 'Stattdessen abholen',
  deliveryChange: 'Postleitzahl ändern',
  deliveryAddressTitle: 'Lieferadresse',
  deliveryStreet: 'Lieferadresse: Straße und Hausnummer',
  deliveryCity: 'Lieferadresse: Ort',
  deliveryPostcodeFixed: (pc) => `Postleitzahl ${pc} – oben änderbar`,
  itemsLine: 'Artikel',
  deliveryFeeLine: 'Liefergebühr',
  freeDelivery: 'Kostenlose Lieferung',
  deliveryNotServedNow:
    'Das Restaurant liefert nicht mehr an diese Postleitzahl. Wählen Sie Abholung oder eine andere Postleitzahl.',
  notForDelivery: 'Keine Lieferung',
  notAvailableForDelivery: 'Nicht für Lieferung',
  switchToPickup: 'Stattdessen abholen',
  minutesSuffix: 'Min.',
  deliveryFeeChanged: 'Die Liefergebühr hat sich geändert. Bitte prüfen Sie die neue Summe.',
  deliveryOff: 'Das Restaurant liefert gerade nicht. Sie können Ihre Bestellung stattdessen abholen.',
  statusAcceptedDelivery: (t) => `Bestätigt – Lieferung gegen ${t}`,
  statusOutForDelivery: 'Unterwegs zu Ihnen',
  statusCompletedDelivery: 'Geliefert – guten Appetit!',
  deliverTo: (a) => `Lieferung an: ${a}`,
  haveCode: 'Rabattcode?',
  codeLabel: 'Rabattcode',
  codeApply: 'Einlösen',
  codeRemove: 'Entfernen',
  discountLine: (code) => `Rabatt (${code})`,
  codeUnknown: 'Dieser Code ist ungültig.',
  codeNotApplied: 'Bitte lösen Sie Ihren Rabattcode zuerst ein.',
  codeNotStarted: 'Dieser Code gilt noch nicht.',
  codeExpired: 'Dieser Code ist abgelaufen.',
  codeUsedUp: 'Dieser Code ist aufgebraucht.',
  codeAlreadyUsed: 'Sie haben diesen Code bereits eingelöst.',
  codeMinimum: (m) => `Dieser Code gilt ab ${m}.`,
  codeTooSmall: 'Diese Bestellung ist für den Code zu klein.',
  discountChanged: 'Ihr Rabatt hat sich geändert. Bitte prüfen Sie die Summe und versuchen Sie es erneut.',
  loyaltyOptIn: (amount, n, shop) =>
    `Schicken Sie mir nach jeder ${n}. Bestellung bei ${shop} einen Gutschein über ${amount} per E-Mail.`,
  ageConfirmation: 'Ich bestätige, dass ich mindestens 18 Jahre alt bin und dass diese Bestellung Alkohol enthält.',
  noticeOk: 'OK',
  noticePausedTitle: 'Online-Bestellungen pausiert',
  noticePausedText: 'Wir können gerade keine Bestellungen annehmen. Bitte versuchen Sie es später noch einmal.',
  noticePausedBackAt: (t) => `Ab ${t} Uhr nehmen wir wieder Bestellungen an.`,
  noticeOfflineTitle: 'Dieses Restaurant ist offline',
  noticeOfflineText: 'Es nimmt im Moment keine Online-Bestellungen an.',
  noticeClosedTitle: 'Gerade geschlossen',
  noticeClosedToday: 'Wir haben heute geschlossen.',
  noticeOpensAt: (n, d, t) =>
    n === 0 ? `Wir öffnen heute wieder um ${t} Uhr.` : n === 1 ? `Wir öffnen morgen wieder um ${t} Uhr.` : `Wir öffnen wieder am ${d} um ${t} Uhr.`,
  noticeOpensOnDate: (d, t) => `Wir öffnen wieder am ${d} um ${t} Uhr.`,
  noticeClosedText: (canOrderLater) =>
    canOrderLater
      ? 'Sie können sich die Speisekarte ansehen und an der Kasse eine spätere Zeit wählen.'
      : 'Sie können sich die Speisekarte trotzdem ansehen.',
  weekdayLong: { mon: 'Montag', tue: 'Dienstag', wed: 'Mittwoch', thu: 'Donnerstag', fri: 'Freitag', sat: 'Samstag', sun: 'Sonntag' },
  comboBadge: 'Menü',
  comboPickOne: 'Bitte eins wählen',
  comboAdd: 'Zur Bestellung',
  comboCancel: 'Abbrechen',
  comboIncomplete: 'Bitte wählen Sie in jeder Gruppe ein Gericht.',
  comboTotal: (a) => `Gesamt ${a}`,
  comboBuild: 'Menü zusammenstellen',
  comboProgress: (d, t) => `${d} von ${t} gewählt`,
  comboYours: 'Ihr Menü',
  comboNotChosen: 'Noch nicht gewählt',
  comboChosen: 'Gewählt',
  comboIncluded: 'Inklusive',
  comboFor: (d) => `Für ${d}`,
  comboOpen: (n) => `Noch ${n} offen`,
  comboComplete: 'Ihr Menü ist vollständig.',
  cartTitle: 'Ihre Bestellung',
  cartEmptyTitle: 'Ihr Warenkorb ist leer',
  cartEmptyText: 'Wählen Sie ein Gericht aus der Speisekarte – es erscheint dann hier.',
  cartToMenu: 'Zur Speisekarte',
  cartSubtotal: 'Zwischensumme',
  cartCheckout: 'Zur Kasse',
  cartClear: 'Warenkorb leeren',
  cartClearAsk: 'Alles entfernen?',
  cartClearYes: 'Ja, leeren',
  cartCollectionLine: (m) => (m ? `Abholung · fertig in ca. ${m} Min.` : 'Abholung'),
  cartDeliveryLine: (pc, m) => `Lieferung nach ${pc}` + (m ? ` · ca. ${m} Min.` : ''),
  cartTableLine: (t) => `Tisch ${t}`,
  cartMinLeft: (left, min) => `Noch ${left} bis zum Mindestbestellwert für Lieferung (${min})`,
  cartFeeNote: (fee) => `Die Liefergebühr von ${fee} kommt an der Kasse dazu.`,
  infoAddress: 'Adresse',
  infoRoute: 'Route planen',
  infoHours: 'Öffnungszeiten',
  infoDeliveryHours: 'Lieferung',
  infoPhone: 'Telefon',
  infoDaily: 'Täglich',
  infoClosed: 'Ruhetag',
  infoAllDay: 'durchgehend geöffnet',
  infoDayShort: { mon: 'Mo', tue: 'Di', wed: 'Mi', thu: 'Do', fri: 'Fr', sat: 'Sa', sun: 'So' },
};

const TRANSLATIONS: Record<PageLanguage, OrderCopy> = { en, de };
export const orderCopy = translationLookup(TRANSLATIONS);
