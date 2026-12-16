import type { LucideIcon } from 'lucide-react';
import { useId } from 'react';
import { cx } from './classNames';

export interface SegmentedOption<T extends string> {
  value: T;
  /** Visible text and accessible name of the option. Required. */
  label: string;
  icon?: LucideIcon;
}

export interface SegmentedControlProps<T extends string> {
  /** Names the group for assistive technology. It is not shown. Required. */
  legend: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /**
   * Visually hides the option text below the tablet breakpoint (D-46) while
   * keeping it as the accessible name. Options should then have icons.
   */
  collapseLabels?: boolean;
}

/**
 * A single-choice control built on native radio inputs: arrow keys move the
 * selection, Tab enters and leaves the group, and every option is named by its
 * label.
 */
export function SegmentedControl<T extends string>({
  legend,
  options,
  value,
  onChange,
  collapseLabels = false,
}: SegmentedControlProps<T>) {
  const name = useId();
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="sr-only">{legend}</legend>
      <div className="inline-flex rounded-control border border-line-strong bg-surface p-0.5">
        {options.map((option) => {
          const Icon = option.icon;
          return (
            <label key={option.value} className="relative flex cursor-pointer">
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={option.value === value}
                onChange={() => {
                  onChange(option.value);
                }}
                className="peer sr-only"
              />
              <span
                className={cx(
                  'flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-[calc(var(--radius-control)-2px)] px-2.5 text-sm font-medium text-fg',
                  'transition-colors duration-(--duration-fast)',
                  'hover:bg-panel peer-checked:bg-accent peer-checked:text-on-accent peer-checked:hover:bg-accent-hover',
                  'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus',
                  // Forced-colors mode (Windows High Contrast) replaces the theme
                  // colors, so the checked option uses the Highlight system colors to
                  // stay visible, also while hovered. forced-color-adjust-none stops
                  // the browser drawing a Canvas backplate over the label text.
                  'forced-colors:peer-checked:bg-[Highlight] forced-colors:peer-checked:text-[HighlightText] forced-colors:peer-checked:hover:bg-[Highlight] forced-colors:peer-checked:forced-color-adjust-none',
                  'forced-colors:peer-focus-visible:outline-[CanvasText]',
                  'lg:min-h-8 lg:min-w-8',
                )}
              >
                {Icon ? (
                  <Icon aria-hidden="true" focusable="false" size={18} />
                ) : null}
                <span className={cx(collapseLabels && 'max-md:sr-only')}>
                  {option.label}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
