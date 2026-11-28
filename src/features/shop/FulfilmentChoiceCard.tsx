import React from 'react';
import type { FulfilmentMode } from '../../store/slices/shopSlice';
import type { OrderCopy } from '../../utils/orderCopy';

interface FulfilmentChoiceCardProps {
  modes: FulfilmentMode[];
  selected: FulfilmentMode;
  onSelect: (mode: FulfilmentMode) => void;
  copy: OrderCopy;
  prepMinutes?: Partial<Record<FulfilmentMode, number>>;
  /** Delivery fee once a postcode has matched a zone: formatted text, or null for a verified free zone. Undefined = not known yet. */
  deliveryFeeText?: string | null;
}

const FulfilmentChoiceCard: React.FC<FulfilmentChoiceCardProps> = ({
  modes,
  selected,
  onSelect,
  copy,
  prepMinutes,
  deliveryFeeText,
}) => {
  // One way to get the food: nothing to choose, so nothing is shown
  if (modes.length <= 1) return null;

  const label: Record<FulfilmentMode, string> = {
    collection: copy.modeCollectionShort,
    delivery: copy.modeDelivery,
    dine_in: copy.modeDineIn,
  };

  const subLine = (mode: FulfilmentMode): string | null => {
    const m = prepMinutes?.[mode];
    if (!m) return null;
    if (mode === 'collection') return copy.readyInMinutesFree(m);
    if (mode === 'delivery') {
      return deliveryFeeText === undefined ? copy.deliveryEtaFeeUnknown(m) : copy.deliveryEtaFeeKnown(m, deliveryFeeText);
    }
    return null;
  };

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 text-[19px] font-bold text-gray-900">{copy.fulfilmentChoiceTitle}</legend>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {modes.map((mode) => {
          const on = selected === mode;
          const sub = subLine(mode);
          return (
            <label
              key={mode}
              className={`relative flex min-h-[60px] cursor-pointer items-center gap-3 rounded-2xl border-[1.5px] px-4 py-2.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--brand-accent)] ${
                on ? 'border-[var(--brand-accent)]' : 'border-[#e3d9ce] bg-white hover:border-gray-400'
              }`}
              style={on ? { backgroundColor: 'color-mix(in srgb, var(--brand-accent) 8%, white)' } : undefined}
            >
              <input
                type="radio"
                name="fulfilmentMode"
                className="absolute inset-0 m-0 h-full w-full cursor-[inherit] opacity-0"
                checked={on}
                onChange={() => onSelect(mode)}
                // Re-clicking the already-selected box (e.g. Delivery after "Change") still reopens the question
                onClick={() => {
                  if (on) onSelect(mode);
                }}
              />
              <span
                aria-hidden="true"
                className={`h-5 w-5 shrink-0 rounded-full ${on ? 'border-[6px] border-[var(--brand-accent)]' : 'border-[1.5px] border-[#b9ada2]'}`}
              />
              <span className="flex min-w-0 flex-col">
                <span className="text-[15px] font-bold text-gray-900">{label[mode]}</span>
                {sub && (
                  <span className="text-[13px] text-gray-500" data-testid={`mode-sub-${mode}`}>
                    {sub}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
};

export default FulfilmentChoiceCard;
