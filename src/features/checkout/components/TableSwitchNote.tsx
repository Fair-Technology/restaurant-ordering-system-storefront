import React from 'react';
import type { OrderCopy } from '../../../utils/orderCopy';

interface TableSwitchNoteProps {
  table: string;
  onRestore: () => void;
  copy: OrderCopy;
}

/**
 * The quiet note shown where the "Collect instead" link used to be, once the diner has switched
 * away from their table: says what happened and offers a way back that does not require rescanning.
 * Desktop: text left, action right. Phone (<640px / Tailwind default `sm`): action on its own line below.
 */
const TableSwitchNote: React.FC<TableSwitchNoteProps> = ({ table, onRestore, copy }) => (
  <div
    role="status"
    className="flex w-full flex-col items-start gap-1 rounded-xl bg-[#f6f1eb] px-3 py-2.5 text-left text-xs leading-relaxed text-[#6b6058] sm:flex-row sm:items-center sm:justify-between sm:gap-3"
  >
    <span className="min-w-0 whitespace-normal break-words">{copy.switchedToCollectionNote(table)}</span>
    <button
      type="button"
      onClick={onRestore}
      className="inline-flex min-h-11 shrink-0 items-center px-1 py-2 text-left font-semibold text-[#5c524b] underline underline-offset-2 hover:text-gray-900"
    >
      {copy.backToTable(table)}
    </button>
  </div>
);

export default TableSwitchNote;
