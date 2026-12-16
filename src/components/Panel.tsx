import { useId, type ReactNode } from 'react';
import { cx } from './classNames';

export interface PanelProps {
  /** Visible heading. It also names the panel region, so it is required. */
  title: string;
  children?: ReactNode;
  /**
   * Background: "surface" for interface panels, "map" for the map area. A prop
   * rather than a class override, because Tailwind decides which of two
   * conflicting utilities wins by stylesheet order, not by class order.
   */
  tone?: 'surface' | 'map';
  className?: string;
}

// Background and border belong to the tone so they never conflict: the map
// tone is a dashed, clearly visible outline that marks a placeholder area.
const tones = {
  surface: 'bg-surface border-line',
  map: 'bg-map-bg border-dashed border-line-strong',
} as const;

export function Panel({
  title,
  children,
  tone = 'surface',
  className,
}: PanelProps) {
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className={cx('rounded-panel border p-4 text-fg', tones[tone], className)}
    >
      <h2 id={headingId} className="text-lg font-semibold">
        {title}
      </h2>
      {children ? (
        <div className="mt-2 text-fg-secondary">{children}</div>
      ) : null}
    </section>
  );
}
