import { forwardRef } from 'react';
import { TactileButton, type BaseButtonProps } from './Buttons';

export type ButtonVariant = 'primary' | 'secondary' | 'info' | 'gold' | 'destructive' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends Omit<BaseButtonProps, 'variant' | 'size'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

/**
 * Unified interactive Button built on shadcn/ui + cva + tailwind-merge,
 * implementing all 8 interaction states and >= 44px touch ergonomics.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'md', ...rest },
  ref,
) {
  return <TactileButton ref={ref} variant={variant} size={size} {...rest} />;
});
