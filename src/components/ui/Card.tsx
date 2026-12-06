import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';

export type CardTone =
  | 'default'
  | 'subtle'
  | 'elevated'
  | 'highlighted'
  | 'success'
  | 'warning'
  | 'danger'
  | 'u2';

const TONE_CLASSES: Record<CardTone, string> = {
  default: 'bg-[var(--surface-card)] border border-[var(--border-muted)]',
  subtle: 'bg-[var(--surface-muted)] border border-[var(--border-neutral)]',
  elevated:
    'bg-[var(--surface-card)] border border-[var(--border-muted)] shadow-[var(--shadow-sm)]',
  highlighted:
    'bg-[var(--brand-primary-tint)] border border-[var(--brand-primary-border)]',
  success:
    'bg-[var(--success-wash)] border border-[var(--success-border)] text-[var(--success-ink)]',
  warning:
    'bg-[var(--warn-wash)] border border-[var(--warn-border)] text-[var(--warn-ink)]',
  danger:
    'bg-[color-mix(in_srgb,var(--red)_8%,var(--surface-card))] border border-[color-mix(in_srgb,var(--red)_35%,var(--surface-card))]',
  u2: 'bg-[var(--u2-primary-tint)] border border-[var(--u2-primary-border)]',
};

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: CardTone;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  selected?: boolean;
  children: ReactNode;
}

const PAD_CLASSES = {
  none: 'p-0',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-5',
};

/**
 * Unified surface container card with balanced 4-side hairline border or wash separation.
 * Strictly avoids single-side colored border strips.
 */
export function Card({
  tone = 'default',
  padding = 'md',
  selected = false,
  className = '',
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={[
        'rounded-[var(--radius-card)]',
        TONE_CLASSES[tone],
        PAD_CLASSES[padding],
        selected
          ? 'ring-2 ring-[var(--brand-primary)] border-[var(--brand-primary-border)]'
          : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface InteractiveCardProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: CardTone;
  padding?: 'sm' | 'md' | 'lg';
  selected?: boolean;
  error?: boolean;
  children: ReactNode;
}

/**
 * Interactive card button enforcing all 8 states and >= 44px touch target sizing.
 */
export function InteractiveCard({
  tone = 'default',
  padding = 'md',
  selected = false,
  error = false,
  className = '',
  type = 'button',
  children,
  ...rest
}: InteractiveCardProps) {
  return (
    <button
      type={type}
      aria-pressed={selected || rest['aria-pressed']}
      className={[
        'w-full text-start rounded-[var(--radius-card)] cursor-pointer min-h-[var(--touch-min)]',
        'transition-[background-color,border-color,transform,box-shadow] duration-[var(--dur-fast)] ease-[var(--ease-out)]',
        'hover:border-[var(--brand-primary-border)] hover:bg-[var(--surface-muted)]',
        'active:scale-[0.99]',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
        'disabled:opacity-55 disabled:cursor-not-allowed disabled:pointer-events-none',
        TONE_CLASSES[tone],
        PAD_CLASSES[padding],
        selected
          ? '!bg-[var(--brand-primary-tint)] !border-[var(--brand-primary)] ring-2 ring-[color-mix(in_srgb,var(--brand-primary)_30%,transparent)]'
          : '',
        error
          ? '!border-[var(--red)] ring-2 ring-[color-mix(in_srgb,var(--red)_28%,transparent)]'
          : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </button>
  );
}
