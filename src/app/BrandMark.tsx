/**
 * The Streetcraft mark: two roads crossing at an intersection, drawn with
 * simple geometry. Decorative; the product name always appears beside it.
 */
export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 32 32"
    >
      <rect width="32" height="32" rx="8" className="fill-accent" />
      <path
        d="M4 12h24M4 20h24M12 4v24M20 4v24"
        className="stroke-on-accent"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
        opacity="0.55"
      />
      <rect x="12" y="12" width="8" height="8" className="fill-on-accent" />
    </svg>
  );
}
