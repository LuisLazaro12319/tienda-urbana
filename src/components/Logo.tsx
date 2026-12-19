/**
 * Isotipo geométrico genérico para la demo "TIENDA" en dorado sobre superficie oscura.
 */
export function Logo({ alto = 40 }: { alto?: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center border border-acento/40 bg-superficie text-acento"
      style={{ height: alto, width: alto }}
      aria-hidden="true"
    >
      <svg
        width={Math.round(alto * 0.58)}
        height={Math.round(alto * 0.58)}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="square"
      >
        <path d="M4 6h16" />
        <path d="M12 6v13" />
        <path d="M7 19h10" />
      </svg>
    </span>
  );
}
