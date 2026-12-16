export type ControlVariant = 'primary' | 'secondary' | 'ghost';

/** Styles shared by Button and IconButton. Colors come from design tokens. */
export const controlBase =
  'inline-flex items-center justify-center gap-2 rounded-control text-sm font-medium ' +
  'transition-colors duration-(--duration-fast) ' +
  'disabled:pointer-events-none disabled:opacity-50';

export const controlVariants: Record<ControlVariant, string> = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover',
  secondary: 'border border-line-strong bg-surface text-fg hover:bg-panel',
  ghost: 'text-fg hover:bg-panel',
};

/** Touch-friendly sizes below the desktop breakpoint (D-46), compact on desktop. */
export const controlHeight = 'min-h-11 lg:min-h-9';
