import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, UtensilsCrossed } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
  selectCartItems,
  incrementItem,
  decrementItem,
  removeItem,
  type CartItem,
} from '../../../store/slices/cartSlice';
import { MAX_LINE_QUANTITY } from '../../../utils/cartLimits';
import { useMoney } from '../../../hooks/useMoney';
import type { Product } from '../../../types/Product';
import type { OrderCopy } from '../../../utils/orderCopy';
import ProductModal from '../../menu/ProductModal';
import ComboModal from '../../menu/ComboModal';
import { comboPicksFromChoices } from '../../../utils/combo';
import TableSwitchNote from './TableSwitchNote';
import ConfirmModal from '../../../shared/ConfirmModal';
import DishTimeLine from '../../../shared/DishTimeLine';
import { useDishTimes } from '../../../hooks/useDishTimes';

/** "Rigatoni · Mozzarella, Pinienkerne": the chosen variant and extras of a basket line. */
export function itemDetail(item: CartItem, products: Product[]): string {
  if (item.detail) return item.detail;
  const product = products.find((p) => p.id === item.id);
  const variantName = product?.variantTypes
    ?.flatMap((vt) => vt.variants)
    .find((v) => v.id === item.variantId)?.label;
  const addonNames =
    product?.addons
      ?.flatMap((ag) => ag.options)
      .filter((o) => item.addonOptionIds?.includes(o.id))
      .map((o) => o.label) ?? [];
  return [variantName, addonNames.join(', ')].filter(Boolean).join(' · ');
}

interface CartSummaryProps {
  slug: string;
  products: Product[];
  copy: OrderCopy;
  /** Basket positions the quote calls time-limited; absent (no quote yet) = work it out from the menu */
  limitedIndexes?: number[];
  /** Basket positions that cannot share a time with the rest: their time line turns red */
  clashIndexes?: number[];
  /** Basket positions that cannot be delivered while delivery is chosen: they get a warning and block paying */
  deliveryUnavailableIndexes?: number[];
  /** Switch the order to collection (shown next to a not-deliverable line) */
  onSwitchToPickup?: () => void;
  /** Current table session, if any, and the action that drops it back to collection. */
  table?: string | null;
  onLeaveTable?: () => void;
  switchedFrom?: string | null;
  onRestoreTable?: () => void;
}

/**
 * CartSummary — the editable basket card on the checkout page: photo, name, chosen options,
 * a quantity stepper (the minus becomes a bin at one, asking before it removes), the line
 * total and an Edit link that reopens the dish popup with the current choices.
 */
const CartSummary: React.FC<CartSummaryProps> = ({ slug, products, copy, limitedIndexes,
  clashIndexes = [],
  deliveryUnavailableIndexes = [],
  onSwitchToPickup,
  table,
  onLeaveTable,
  switchedFrom,
  onRestoreTable,
}) => {
  const dishTimes = useDishTimes();
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector(selectCartItems);
  const money = useMoney();
  const count = cartItems.reduce((n, i) => n + i.quantity, 0);

  const [editingItem, setEditingItem] = useState<CartItem | null>(null);
  const [editingCombo, setEditingCombo] = useState<CartItem | null>(null);
  const [removingItem, setRemovingItem] = useState<CartItem | null>(null);

  // Look up the full product for the item being edited
  const editProduct = editingItem ? products.find((p) => p.id === editingItem.id) : undefined;
  const editComboProduct = editingCombo ? products.find((p) => p.id === editingCombo.id) : undefined;

  return (
    <section className="rounded-[20px] border border-[#efe7de] bg-white p-5 sm:p-6">
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <h2 className="text-[19px] font-bold text-gray-900">{copy.basketTitle}</h2>
        {count > 0 && <span className="text-sm text-[#6b6058]">{copy.cartItems(count)}</span>}
      </div>

      {cartItems.length === 0 ? (
        <div className="space-y-3 py-8 text-center">
          <p className="text-[#5c524b]">{copy.basketEmpty}</p>
          <Link to={`/shops/${slug}`} className="text-sm font-bold text-gray-900 underline underline-offset-4">
            {copy.backToMenu}
          </Link>
          {table && onLeaveTable ? (
            <div>
              <button
                type="button"
                onClick={onLeaveTable}
                className="inline-flex min-h-11 min-w-0 max-w-full items-center whitespace-normal break-words px-1 py-2 text-left text-xs text-[#9a9289] underline underline-offset-2 hover:text-[#5c524b]"
              >
                {copy.leaveTableAt(table)}
              </button>
            </div>
          ) : switchedFrom && onRestoreTable ? (
            <TableSwitchNote table={switchedFrom} onRestore={onRestoreTable} copy={copy} />
          ) : null}
        </div>
      ) : (
        <>
          <ul>
            {cartItems.map((item, index) => {
              const timeText = limitedIndexes && !limitedIndexes.includes(index) ? null : dishTimes(item.id);
              const product = products.find((p) => p.id === item.id);
              const detail = itemDetail(item, products);
              const isOne = item.quantity <= 1;
              return (
                <li key={item.key} className="flex items-start gap-4 border-b border-[#f1ebe4] py-4">
                  <div className="flex h-[60px] w-[60px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f6f1eb] sm:h-[72px] sm:w-[72px]">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <UtensilsCrossed className="h-6 w-6 text-[#b9ada2]" aria-hidden="true" />
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[15px] font-bold text-gray-900 sm:text-base">{item.name}</span>
                      <span className="whitespace-nowrap text-[15px] font-bold text-gray-900 sm:text-base">
                        {money.cents(item.quantity * item.price)}
                      </span>
                    </div>
                    {detail && <span className="text-[13px] leading-relaxed text-[#5c524b]">{detail}</span>}
                    {timeText && <DishTimeLine text={timeText} clash={clashIndexes.includes(index)} />}
                    {deliveryUnavailableIndexes.includes(index) && (
                      <div
                        role="alert"
                        data-testid="delivery-unavailable"
                        className="mt-1 flex flex-col gap-1 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900 ring-1 ring-amber-200"
                      >
                        <span className="font-semibold">{copy.notAvailableForDelivery}.</span>
                        <span className="flex flex-wrap items-center gap-x-4">
                          <button
                            type="button"
                            className="min-h-11 font-bold underline underline-offset-4"
                            onClick={() => setRemovingItem(item)}
                          >
                            {copy.basketRemove}
                          </button>
                          {onSwitchToPickup && (
                            <button
                              type="button"
                              className="min-h-11 font-bold underline underline-offset-4"
                              onClick={onSwitchToPickup}
                            >
                              {copy.switchToPickup}
                            </button>
                          )}
                        </span>
                      </div>
                    )}
                    {item.quantity > 1 && (
                      <span className="text-xs text-[#6b6058]">{copy.basketEach(money.cents(item.price))}</span>
                    )}

                    <div className="flex items-center justify-between gap-3 pt-1.5">
                      <div className="flex h-11 items-center rounded-full border border-[#e3d9ce] px-0.5">
                        <button
                          type="button"
                          className="flex h-10 w-10 items-center justify-center rounded-full text-gray-900 hover:bg-gray-100"
                          aria-label={isOne ? copy.basketRemoveItem(item.name) : copy.basketLess(item.name)}
                          onClick={() =>
                            isOne ? setRemovingItem(item) : dispatch(decrementItem({ key: item.key }))
                          }
                        >
                          {isOne ? (
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Minus className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
                          )}
                        </button>
                        <span className="min-w-[22px] text-center text-[15px] font-bold" aria-live="polite">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="flex h-10 w-10 items-center justify-center rounded-full text-gray-900 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                          disabled={item.quantity >= MAX_LINE_QUANTITY}
                          aria-label={copy.basketMore(item.name)}
                          onClick={() => dispatch(incrementItem({ key: item.key }))}
                        >
                          <Plus className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
                        </button>
                      </div>
                      {product && (
                        <button
                          type="button"
                          className="px-1 py-3 text-sm font-semibold text-gray-900 underline underline-offset-4"
                          onClick={() => (item.comboChoices ? setEditingCombo(item) : setEditingItem(item))}
                        >
                          {copy.basketEdit}
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 flex min-w-0 flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
            <Link
              to={`/shops/${slug}`}
              className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-gray-900"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f4efe9]">
                <Plus className="h-3.5 w-3.5" strokeWidth={2.6} aria-hidden="true" />
              </span>
              {copy.basketAddMore}
            </Link>
            {table && onLeaveTable ? (
              <button
                type="button"
                onClick={onLeaveTable}
                className="inline-flex min-h-11 min-w-0 max-w-full items-center whitespace-normal break-words px-1 py-2 text-left text-xs text-[#9a9289] underline underline-offset-2 hover:text-[#5c524b]"
              >
                {copy.leaveTableAt(table)}
              </button>
            ) : switchedFrom && onRestoreTable ? (
              <TableSwitchNote table={switchedFrom} onRestore={onRestoreTable} copy={copy} />
            ) : null}
          </div>
        </>
      )}

      {/* Edit modal — pre-filled with the item's current selections */}
      {editingItem && editProduct && (
        <ProductModal
          product={editProduct}
          isOpen={true}
          onClose={() => setEditingItem(null)}
          shopId={slug}
          editItemKey={editingItem.key}
          initialVariantId={editingItem.variantId}
          initialAddonIds={editingItem.addonOptionIds}
          initialQuantity={editingItem.quantity}
        />
      )}

      {editingCombo && editComboProduct && (
        <ComboModal
          product={editComboProduct}
          isOpen={true}
          onClose={() => setEditingCombo(null)}
          shopId={slug}
          editItemKey={editingCombo.key}
          initialPicks={comboPicksFromChoices(editingCombo.comboChoices!)}
          initialQuantity={editingCombo.quantity}
        />
      )}

      {/* Remove confirmation modal */}
      <ConfirmModal
        isOpen={removingItem !== null}
        title={copy.basketRemoveTitle}
        message={copy.basketRemoveMessage(removingItem?.name ?? '')}
        confirmLabel={copy.basketRemove}
        cancelLabel={copy.basketKeep}
        onConfirm={() => {
          dispatch(removeItem({ key: removingItem!.key }));
          setRemovingItem(null);
        }}
        onCancel={() => setRemovingItem(null)}
      />
    </section>
  );
};

export default CartSummary;
