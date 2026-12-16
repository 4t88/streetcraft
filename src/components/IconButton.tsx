import type { LucideIcon } from 'lucide-react';
import type { ButtonHTMLAttributes } from 'react';
import { cx } from './classNames';
import {
  controlBase,
  controlVariants,
  type ControlVariant,
} from './controlStyles';

export interface IconButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'aria-label' | 'aria-labelledby' | 'aria-pressed'
> {
  /** Accessible name. An icon-only button has no visible text, so it is required. */
  label: string;
  icon: LucideIcon;
  variant?: ControlVariant;
  /** For toggle buttons: whether the button is currently on. */
  pressed?: boolean;
}

export function IconButton({
  label,
  icon: Icon,
  variant = 'ghost',
  pressed,
  className,
  type = 'button',
  ...rest
}: IconButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      aria-label={label}
      aria-pressed={pressed}
      className={cx(
        controlBase,
        'size-11 lg:size-9',
        controlVariants[variant],
        className,
      )}
    >
      <Icon aria-hidden="true" focusable="false" size={20} />
    </button>
  );
}
