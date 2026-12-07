import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { CheckCircle2, CircleAlert, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type AnswerCardState = 'default' | 'selected' | 'correct' | 'wrong' | 'loading';

export interface AnswerCardProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  state?: AnswerCardState;
  badge?: ReactNode;
  badgeClassName?: string;
  title?: string;
  subtitle?: string;
  visual?: ReactNode;
  children?: ReactNode;
}

const STATE_CLASSES: Record<AnswerCardState, string> = {
  default: [
    'bg-[var(--answer-bg)] border-[var(--answer-border)] text-[var(--ink-dark)]',
    'shadow-[0_var(--btn-tactile-lip-sm)_0_0_var(--answer-lip)]',
    'hover:border-[var(--brand-primary-border)] hover:bg-[var(--surface-muted)]',
  ].join(' '),
  selected: [
    'bg-[var(--answer-selected-bg)] border-[var(--answer-selected-border)] text-[var(--answer-selected-ink)]',
    'shadow-[0_var(--btn-tactile-lip-sm)_0_0_var(--answer-selected-lip)]',
    'ring-2 ring-[color-mix(in_srgb,var(--brand-primary)_26%,transparent)]',
  ].join(' '),
  correct: [
    'bg-[var(--answer-correct-bg)] border-[var(--answer-correct-border)] text-[var(--answer-correct-ink)]',
    'shadow-[0_var(--btn-tactile-lip-sm)_0_0_var(--answer-correct-lip)]',
    'ring-2 ring-[color-mix(in_srgb,var(--success-ink)_25%,transparent)]',
  ].join(' '),
  wrong: [
    'bg-[var(--answer-wrong-bg)] border-[var(--answer-wrong-border)] text-[var(--answer-wrong-ink)]',
    'shadow-[0_var(--btn-tactile-lip-sm)_0_0_var(--answer-wrong-lip)]',
    'ring-2 ring-[color-mix(in_srgb,var(--red)_24%,transparent)]',
  ].join(' '),
  loading: [
    'bg-[var(--surface-muted)] border-[var(--border-neutral)] text-[var(--muted)]',
  ].join(' '),
};

/**
 * Tactile Duolingo-inspired interactive answer choice card implementing all 8 states
 * (`default`, `hover`, `focus-visible`, `active`, `selected`, `correct`, `wrong`, `disabled`, `loading`)
 * and dual status cues (icon + color + border) with >= 48px touch ergonomics.
 */
export function AnswerCard({
  state = 'default',
  badge,
  badgeClassName,
  title,
  subtitle,
  visual,
  disabled,
  className,
  type = 'button',
  children,
  ...rest
}: AnswerCardProps) {
  const isDisabled = Boolean(disabled || state === 'loading');

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-pressed={state === 'selected' || state === 'correct' || rest['aria-pressed']}
      aria-busy={state === 'loading' || undefined}
      data-answer-state={state}
      className={cn(
        'group flex min-h-[60px] min-[360px]:min-h-[74px] sm:min-h-[84px] lg:min-h-[90px] [@media(max-height:440px)]:min-h-[54px] min-w-[44px] w-full items-center justify-between gap-2 sm:gap-3 rounded-[var(--radius-card)] border-2 px-2.5 py-2 sm:px-6 sm:py-3.5 [@media(max-height:440px)]:px-2.5 [@media(max-height:440px)]:py-1.5 text-start cursor-pointer select-none',
        'transition-[background-color,border-color,transform,box-shadow] duration-[var(--dur-fast)] ease-[var(--ease-out)]',
        'active:translate-y-[2px] active:shadow-none',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
        'disabled:opacity-60 disabled:cursor-not-allowed',
        STATE_CLASSES[state],
        state === 'selected' && 'ring-[3px] ring-[var(--brand-primary)]/25 shadow-[0_4px_0_0_var(--brand-primary)]',
        className,
      )}
      {...rest}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        {badge ? (
          <span
            aria-hidden="true"
            className={cn(
              'inline-flex h-7 min-w-[28px] sm:h-10 sm:min-w-[40px] [@media(max-height:440px)]:h-7 [@media(max-height:440px)]:min-w-[26px] shrink-0 items-center justify-center rounded-[var(--radius-xs)] border px-1.5 sm:px-2 text-[length:var(--text-sm)] sm:text-[length:var(--text-base)] [@media(max-height:440px)]:text-[length:12px] font-extrabold',
              state === 'correct'
                ? 'border-[var(--answer-correct-border)] bg-white/80 text-[var(--answer-correct-ink)]'
                : state === 'wrong'
                  ? 'border-[var(--answer-wrong-border)] bg-white/80 text-[var(--answer-wrong-ink)]'
                  : state === 'selected'
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                    : 'border-[var(--border-neutral)] bg-[var(--surface-muted)] text-[var(--ink-slate)]',
              badgeClassName,
            )}
          >
            {badge}
          </span>
        ) : null}

        {visual ? <div className="shrink-0">{visual}</div> : null}

        <div className="min-w-0 flex-1">
          {title ? (
            <strong className="block text-[length:14px] min-[380px]:text-[length:15px] sm:text-[length:var(--text-xl)] [@media(max-height:440px)]:text-[length:14px] font-extrabold leading-tight sm:leading-snug">
              {title}
            </strong>
          ) : null}
          {subtitle ? (
            <span className="mt-0.5 block text-[var(--text-xs)] text-[var(--muted)]">
              {subtitle}
            </span>
          ) : null}
          {children}
        </div>
      </div>

      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center" aria-hidden="true">
        {state === 'loading' ? (
          <Loader2 className="h-5 w-5 animate-spin text-[var(--muted)]" />
        ) : state === 'correct' ? (
          <CheckCircle2 className="h-5 w-5 text-[var(--answer-correct-ink)]" />
        ) : state === 'wrong' ? (
          <CircleAlert className="h-5 w-5 text-[var(--answer-wrong-ink)]" />
        ) : (
          <span
            className={cn(
              'h-5 w-5 rounded-full border-2 transition-colors',
              state === 'selected'
                ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] shadow-[inset_0_0_0_3px_#ffffff]'
                : 'border-[var(--border-soft)] bg-transparent group-hover:border-[var(--brand-primary-border)]',
            )}
          />
        )}
      </span>
    </button>
  );
}
