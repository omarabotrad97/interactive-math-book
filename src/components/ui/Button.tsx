import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'info' | 'destructive' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  selected?: boolean;
  error?: boolean;
  fullWidth?: boolean;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--action-primary)] text-white border border-[var(--action-primary-border)] shadow-[0_2px_0_0_var(--action-primary-shadow)] hover:bg-[var(--action-primary-hover)] active:translate-y-[1px] active:shadow-none',
  secondary:
    'bg-[var(--surface-card)] text-[var(--ink-dark)] border border-[var(--border-neutral)] shadow-[0_1px_0_0_var(--border-muted)] hover:bg-[var(--surface-muted)] hover:border-[var(--border-soft)] active:translate-y-[1px] active:shadow-none',
  info:
    'bg-[var(--action-info)] text-white border border-[var(--action-info-border)] shadow-[0_2px_0_0_var(--action-info-shadow)] hover:bg-[var(--action-info-hover)] active:translate-y-[1px] active:shadow-none',
  destructive:
    'bg-[var(--red)] text-white border border-[var(--red)] shadow-[var(--shadow-xs)] hover:brightness-95 active:translate-y-[1px]',
  ghost:
    'bg-transparent text-[var(--ink)] border border-transparent hover:bg-[var(--surface-muted)] hover:border-[var(--border-muted)] active:bg-[var(--surface-subtle)]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[var(--touch-min)] px-3.5 py-2 text-[var(--text-sm)] rounded-[var(--radius-sm)] gap-1.5',
  md: 'min-h-[var(--control-md)] px-4 py-2.5 text-[var(--text-md-plus)] rounded-[var(--radius-md)] gap-2',
  lg: 'min-h-[var(--control-lg)] px-5 py-3 text-[var(--text-base)] rounded-[var(--radius-md)] gap-2.5',
  icon: 'min-h-[var(--touch-min)] min-w-[var(--touch-min)] p-2 rounded-[var(--radius-sm)]',
};

/**
 * Unified accessible interactive button implementing all 8 interaction states
 * (default, hover, focus-visible, active, disabled, loading, error, selected)
 * with semantic intent styling and >= 44px mobile touch ergonomics.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    size = 'md',
    loading = false,
    selected = false,
    error = false,
    fullWidth = false,
    startIcon,
    endIcon,
    disabled,
    className = '',
    type = 'button',
    children,
    ...rest
  },
  ref,
) {
  const isDisabled = Boolean(disabled || loading);

  const selectedRing = selected
    ? 'ring-2 ring-[var(--brand-primary)] ring-offset-1 bg-[var(--brand-primary-tint)] text-[var(--brand-primary-dark)] border-[var(--brand-primary-border)]'
    : '';

  const errorRing = error
    ? '!border-[var(--red)] ring-2 ring-[color-mix(in_srgb,var(--red)_28%,transparent)]'
    : '';

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      aria-pressed={selected || rest['aria-pressed']}
      className={[
        'inline-flex items-center justify-center font-bold cursor-pointer select-none',
        'transition-[background-color,border-color,transform,box-shadow] duration-[var(--dur-fast)] ease-[var(--ease-out)]',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
        'disabled:opacity-55 disabled:cursor-not-allowed disabled:pointer-events-none disabled:shadow-none',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        selected ? selectedRing : '',
        errorRing,
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {!loading && startIcon ? <span className="inline-flex shrink-0">{startIcon}</span> : null}
      {children ? <span>{children}</span> : null}
      {!loading && endIcon ? <span className="inline-flex shrink-0">{endIcon}</span> : null}
    </button>
  );
});
