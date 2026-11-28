interface TableSignBadgeProps {
  label: string; // table name/number, e.g. "7" or "Terrace 2"
  kicker: string; // "TABLE" / "TISCH" — from copy
  accessibleLabel: string; // copy.orderingForTable(label)
  className?: string;
}

/** Square-ish sign in the restaurant's accent colour; grows wider (not taller) for long labels. */
export default function TableSignBadge({ label, kicker, accessibleLabel, className = '' }: TableSignBadgeProps) {
  const long = label.length > 3;
  return (
    <div
      role="img"
      aria-label={accessibleLabel}
      style={{ backgroundColor: 'var(--brand-accent)', color: 'var(--brand-on-accent)' }}
      className={`inline-flex self-start min-h-[72px] min-w-[72px] max-w-full flex-col items-center justify-center rounded-2xl px-3 py-2 text-center leading-none shadow-sm ${className}`}
    >
      <span aria-hidden="true" className="text-[11px] font-bold uppercase tracking-widest">
        {kicker}
      </span>
      <span
        aria-hidden="true"
        className={`mt-1 whitespace-nowrap font-extrabold ${long ? 'text-2xl' : 'text-4xl'}`}
      >
        {label}
      </span>
    </div>
  );
}
