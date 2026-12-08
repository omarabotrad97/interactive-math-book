import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useScrollSafeTap } from '../../hooks/useScrollSafeTap';

export type TapTargetTone = 'neutral' | 'primary' | 'correct' | 'wrong' | 'hint';
export type TapTargetSize = 'md' | 'lg';

export interface TapTargetProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  children: ReactNode;
  onTap?: () => void;
  selected?: boolean;
  loading?: boolean;
  error?: boolean;
  tone?: TapTargetTone;
  size?: TapTargetSize;
  /**
   * When true, cancels accidental taps caused by vertical touch scrolling
   * (pointer displacement >= 10px or scroll delta >= 4px).
   */
  scrollSafe?: boolean;
}

const TONE_CLASSES: Record<TapTargetTone, string> = {
  neutral:
    'border-[var(--answer-border)] bg-[var(--answer-bg)] text-[var(--ink-dark)] hover:border-[var(--action-primary)] hover:bg-[var(--surface-muted)]',
  primary:
    'border-[var(--action-primary-border)] bg-[var(--action-primary)] text-[var(--surface-card)] hover:bg-[var(--action-primary-hover)]',
  correct:
    'border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)] text-[var(--answer-correct-ink)]',
  wrong:
    'border-[var(--answer-wrong-border)] bg-[var(--answer-wrong-bg)] text-[var(--answer-wrong-ink)]',
  hint:
    'border-[var(--action-gold-border)] bg-[var(--brand-gold-wash)] text-[var(--gold-ink)]',
};

/**
 * Mobile-first RTL interactive tap button enforcing >= 44x44px touch target
 * (48px for `lg`), 8 states (default, hover, focus-visible, active, disabled,
 * loading, error, selected), and optional scroll-safe tap discrimination.
 */
export const TapTarget = forwardRef<HTMLButtonElement, TapTargetProps>(
  function TapTarget(
    {
      children,
      onTap,
      selected = false,
      loading = false,
      error = false,
      disabled = false,
      tone = 'neutral',
      size = 'md',
      scrollSafe = false,
      className,
      type = 'button',
      ...rest
    },
    ref,
  ) {
    const isDisabled = disabled || loading;
    const scrollSafeHandlers = useScrollSafeTap<HTMLButtonElement>(onTap, {
      disabled: isDisabled,
    });

    const effectiveTone: TapTargetTone = error ? 'wrong' : tone;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-pressed={rest['aria-pressed'] ?? (selected ? true : undefined)}
        aria-busy={loading || undefined}
        data-selected={selected ? 'true' : 'false'}
        data-error={error ? 'true' : 'false'}
        onPointerDown={scrollSafe ? scrollSafeHandlers.onPointerDown : rest.onPointerDown}
        onPointerMove={scrollSafe ? scrollSafeHandlers.onPointerMove : rest.onPointerMove}
        onPointerCancel={scrollSafe ? scrollSafeHandlers.onPointerCancel : rest.onPointerCancel}
        onClick={
          scrollSafe
            ? scrollSafeHandlers.onClick
            : () => {
                if (!isDisabled && onTap) onTap();
              }
        }
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] border-2 font-bold select-none',
          'transition-[transform,background-color,border-color,box-shadow] duration-[var(--dur-fast)] ease-[var(--ease-out)]',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
          'active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-55',
          size === 'lg'
            ? 'min-h-[var(--control-md)] min-w-[var(--control-md)] px-4 py-2.5 text-[length:var(--text-md-plus)]'
            : 'min-h-[var(--touch-min)] min-w-[var(--touch-min)] px-3 py-2 text-[length:var(--text-sm)]',
          scrollSafe ? 'touch-pan-y' : 'touch-manipulation',
          TONE_CLASSES[effectiveTone],
          selected &&
            effectiveTone === 'neutral' &&
            'border-[var(--answer-selected-border)] bg-[var(--answer-selected-bg)] text-[var(--answer-selected-ink)] shadow-[0_3px_0_var(--answer-selected-lip)]',
          className,
        )}
        {...rest}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
        ) : null}
        {children}
      </button>
    );
  },
);
