// A fin breaking a waterline: the Shark Bytes mark. Hairline, one accent.
export default function SharkFin({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 40" className={`shark-fin ${className}`} aria-hidden="true">
      <path d="M0 32.5H30M66 32.5H96" stroke="var(--ink)" fill="none" />
      <path d="M30 32.5C40 26 46 15 49 4.5C52 16 58 26 66 32.5Z" fill="var(--accent)" />
      <path d="M8 37.5H22M74 37.5H88" stroke="var(--ink)" fill="none" opacity=".35" />
    </svg>
  );
}
