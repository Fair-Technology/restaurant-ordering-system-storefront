interface TableSignBadgeProps {
  label: string; // table name/number, e.g. "7" or "Terrace 2"
  kicker: string; // "TABLE" / "TISCH" — from copy
  accessibleLabel: string; // copy.orderingForTable(label)
  className?: string;
  size?: 'default' | 'sm';
}

export type TableSignBadgeSize = 'default' | 'sm';

/** Pure sizing logic, exported for unit tests. */
export function tableSignBadgeClasses(label: string, size: TableSignBadgeSize = 'default') {
  const long = label.length > 3;
  if (size === 'sm') {
    return {
      container: 'min-h-[52px] min-w-[52px] rounded-xl px-2 py-1.5',
      kicker: 'text-[9px]',
      label: long ? 'text-base' : 'text-2xl',
    };
  }
  return {
    container: 'min-h-[72px] min-w-[72px] rounded-2xl px-3 py-2',
    kicker: 'text-[11px]',
    label: long ? 'text-2xl' : 'text-4xl',
  };
}

/** Square-ish sign in the restaurant's accent colour; grows wider (not taller) for long labels. */
export default function TableSignBadge({ label, kicker, accessibleLabel, className = '', size = 'default' }: TableSignBadgeProps) {
  const c = tableSignBadgeClasses(label, size);
  return (
    <div
      role="img"
      aria-label={accessibleLabel}
      style={{ backgroundColor: 'var(--brand-accent)', color: 'var(--brand-on-accent)' }}
      className={`inline-flex self-start max-w-full flex-col items-center justify-center text-center leading-none shadow-sm ${c.container} ${className}`}
    >
      <span aria-hidden="true" className={`${c.kicker} font-bold uppercase tracking-widest`}>
        {kicker}
      </span>
      <span aria-hidden="true" className={`mt-1 whitespace-nowrap font-extrabold ${c.label}`}>
        {label}
      </span>
    </div>
  );
}
