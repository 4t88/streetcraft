import type { LucideIcon } from 'lucide-react';
import type { ButtonHTMLAttributes } from 'react';
import { cx } from './classNames';
import {
  controlBase,
  controlHeight,
  controlVariants,
  type ControlVariant,
} from './controlStyles';

export interface ButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'aria-label' | 'aria-labelledby'
> {
  /** Visible text. It is also the accessible name, so it is required. */
  children: string;
  variant?: ControlVariant;
  /** Optional decorative icon shown before the text. */
  icon?: LucideIcon;
}

export function Button({
  children,
  variant = 'secondary',
  icon: Icon,
  className,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      className={cx(
        controlBase,
        controlHeight,
        'px-3',
        controlVariants[variant],
        className,
      )}
    >
      {Icon ? <Icon aria-hidden="true" focusable="false" size={18} /> : null}
      {children}
    </button>
  );
}
