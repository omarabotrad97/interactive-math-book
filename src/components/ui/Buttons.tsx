import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  [
    'inline-flex items-center justify-center font-bold cursor-pointer select-none',
    'transition-[background-color,border-color,transform,box-shadow,color] duration-[var(--dur-fast)] ease-[var(--ease-out)]',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
    'disabled:opacity-55 disabled:cursor-not-allowed disabled:pointer-events-none disabled:shadow-none',
  ].join(' '),
  {
    variants: {
      variant: {
        primary: [
          'bg-[var(--action-primary)] text-white border-2 border-[var(--action-primary-border)]',
          'shadow-[0_var(--btn-tactile-lip)_0_0_var(--action-primary-shadow)]',
          'hover:bg-[var(--action-primary-hover)]',
          'active:translate-y-[2px] active:shadow-[0_1px_0_0_var(--action-primary-shadow)]',
        ].join(' '),
        secondary: [
          'bg-[var(--surface-card)] text-[var(--ink-dark)] border-2 border-[var(--border-neutral)]',
          'shadow-[0_var(--btn-tactile-lip-sm)_0_0_var(--surface-lip)]',
          'hover:bg-[var(--surface-muted)] hover:border-[var(--border-soft)]',
          'active:translate-y-[2px] active:shadow-[0_1px_0_0_var(--surface-lip)]',
        ].join(' '),
        info: [
          'bg-[var(--action-info)] text-white border-2 border-[var(--action-info-border)]',
          'shadow-[0_var(--btn-tactile-lip)_0_0_var(--action-info-shadow)]',
          'hover:bg-[var(--action-info-hover)]',
          'active:translate-y-[2px] active:shadow-[0_1px_0_0_var(--action-info-shadow)]',
        ].join(' '),
        gold: [
          'bg-[var(--action-gold)] text-white border-2 border-[var(--action-gold-border)]',
          'shadow-[0_var(--btn-tactile-lip)_0_0_var(--action-gold-shadow)]',
          'hover:bg-[var(--action-gold-hover)]',
          'active:translate-y-[2px] active:shadow-[0_1px_0_0_var(--action-gold-shadow)]',
        ].join(' '),
        destructive: [
          'bg-[var(--action-destructive)] text-white border-2 border-[var(--action-destructive-border)]',
          'shadow-[0_var(--btn-tactile-lip-sm)_0_0_var(--action-destructive-shadow)]',
          'hover:bg-[var(--action-destructive-hover)]',
          'active:translate-y-[2px] active:shadow-[0_1px_0_0_var(--action-destructive-shadow)]',
        ].join(' '),
        ghost: [
          'bg-transparent text-[var(--ink-dark)] border border-transparent',
          'hover:bg-[var(--surface-muted)] hover:border-[var(--border-muted)]',
          'active:bg-[var(--surface-subtle)]',
        ].join(' '),
      },
      size: {
        sm: 'min-h-[var(--touch-min)] px-3.5 py-2 text-[length:var(--text-sm)] rounded-[var(--radius-sm)] gap-1.5',
        md: 'min-h-[var(--control-md)] px-4 py-2.5 text-[length:var(--text-md-plus)] rounded-[var(--radius-md)] gap-2',
        lg: 'min-h-[var(--control-lg)] px-6 py-3 text-[length:var(--text-base)] rounded-[var(--radius-md)] gap-2.5',
        icon: 'min-h-[var(--touch-min)] min-w-[var(--touch-min)] p-2 rounded-[var(--radius-sm)]',
      },
      fullWidth: {
        true: 'w-full',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'secondary',
      size: 'md',
      fullWidth: false,
    },
  },
);

export interface BaseButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  selected?: boolean;
  error?: boolean;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
}

const TactileButton = forwardRef<HTMLButtonElement, BaseButtonProps>(function TactileButton(
  {
    asChild = false,
    variant = 'secondary',
    size = 'md',
    fullWidth = false,
    loading = false,
    selected = false,
    error = false,
    startIcon,
    endIcon,
    disabled,
    className,
    type = 'button',
    children,
    ...rest
  },
  ref,
) {
  const isDisabled = Boolean(disabled || loading);
  const Comp = asChild ? Slot.Root : 'button';

  const classes = cn(
    buttonVariants({ variant, size, fullWidth }),
    selected &&
      'ring-2 ring-[var(--brand-primary)] ring-offset-1 bg-[var(--brand-primary-tint)] text-[var(--brand-primary-dark)] border-[var(--brand-primary)]',
    error &&
      'border-[var(--action-destructive)] ring-2 ring-[color-mix(in_srgb,var(--action-destructive)_26%,transparent)]',
    className,
  );

  if (asChild) {
    return (
      <Comp ref={ref} className={classes} {...rest}>
        {children}
      </Comp>
    );
  }

  return (
    <Comp
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      aria-pressed={selected || rest['aria-pressed']}
      className={classes}
      {...rest}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
      ) : startIcon ? (
        <span className="inline-flex shrink-0">{startIcon}</span>
      ) : null}
      {children ? <span className="truncate">{children}</span> : null}
      {!loading && endIcon ? <span className="inline-flex shrink-0">{endIcon}</span> : null}
    </Comp>
  );
});

export interface PrimaryButtonProps extends Omit<BaseButtonProps, 'variant'> {
  tone?: 'emerald' | 'info' | 'gold' | 'destructive';
}

/**
 * Primary Duolingo-inspired tactile call-to-action button (`تحقّق`, `متابعة`, `ابدأ`).
 */
export const PrimaryButton = forwardRef<HTMLButtonElement, PrimaryButtonProps>(
  function PrimaryButton({ tone = 'emerald', size = 'md', ...rest }, ref) {
    const mappedVariant =
      tone === 'info'
        ? 'info'
        : tone === 'gold'
          ? 'gold'
          : tone === 'destructive'
            ? 'destructive'
            : 'primary';
    return <TactileButton ref={ref} variant={mappedVariant} size={size} {...rest} />;
  },
);

export interface SecondaryButtonProps extends Omit<BaseButtonProps, 'variant'> {
  subtle?: boolean;
}

/**
 * Tactile neutral secondary action button for alternative/helper actions.
 */
export const SecondaryButton = forwardRef<HTMLButtonElement, SecondaryButtonProps>(
  function SecondaryButton({ subtle = false, size = 'md', ...rest }, ref) {
    return (
      <TactileButton
        ref={ref}
        variant={subtle ? 'ghost' : 'secondary'}
        size={size}
        {...rest}
      />
    );
  },
);

export interface IconButtonProps extends Omit<BaseButtonProps, 'size' | 'startIcon' | 'endIcon'> {
  'aria-label': string;
  label?: string;
}

/**
 * Accessible >= 44x44px tactile icon button with mandatory `aria-label`.
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { variant = 'secondary', label, className, children, ...rest },
  ref,
) {
  return (
    <TactileButton
      ref={ref}
      variant={variant}
      size={label ? 'sm' : 'icon'}
      className={cn(
        'min-h-[var(--touch-min)] min-w-[var(--touch-min)]',
        !label && 'px-0',
        className,
      )}
      {...rest}
    >
      {children}
      {label ? <span className="sr-only sm:not-sr-only">{label}</span> : null}
    </TactileButton>
  );
});

export { TactileButton };
