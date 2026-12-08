import { CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BidiNumber } from '../ui/BidiNumber';

export interface GuidedChoiceOption {
  value: number | string;
  label?: string;
  word?: string;
  ariaLabel?: string;
}

export interface GuidedChoiceChipsProps {
  id?: string;
  options: readonly GuidedChoiceOption[];
  selectedValue: number | string | null;
  invalidValues?: readonly (number | string)[];
  correctValue?: number | string | null;
  disabled?: boolean;
  onSelect: (value: number | string) => void;
  ariaLabel?: string;
  className?: string;
}

/**
 * Guided 3-4 candidate answer chips revealed automatically at Error 2+
 * (AGENTS.md Sec 3.5) or on explicit multiple-choice steps.
 * Enforces >= 48px touch height, tabular BidiNumber isolation, and non-color-only
 * state icons.
 */
export function GuidedChoiceChips({
  id,
  options,
  selectedValue,
  invalidValues = [],
  correctValue = null,
  disabled = false,
  onSelect,
  ariaLabel = 'بطاقات الاختيار الإرشادية',
  className,
}: GuidedChoiceChipsProps) {
  return (
    <div
      id={id}
      role="group"
      aria-label={ariaLabel}
      data-guided-choices="open"
      style={{ gridTemplateColumns: `repeat(${Math.min(4, Math.max(1, options.length))}, minmax(0, 1fr))` }}
      className={cn('grid w-full gap-2', className)}
    >
      {options.map((opt) => {
        const isSelected = selectedValue !== null && String(selectedValue) === String(opt.value);
        const isCorrect = correctValue !== null && String(correctValue) === String(opt.value);
        const isWrong =
          !isCorrect && invalidValues.some((v) => String(v) === String(opt.value));
        const isNumeric = typeof opt.value === 'number' || /^\d+$/.test(String(opt.value));

        return (
          <button
            key={String(opt.value)}
            type="button"
            disabled={disabled}
            data-num-choice={String(opt.value)}
            aria-pressed={isSelected}
            aria-label={
              opt.ariaLabel ||
              (opt.word ? `العدد ${opt.value} (${opt.word})` : `اختيار ${opt.label ?? opt.value}`)
            }
            onClick={() => onSelect(opt.value)}
            className={cn(
              'g1n-num-card inline-flex min-h-[var(--control-md)] min-w-0 w-full flex-col items-center justify-center gap-0.5 rounded-[var(--radius-md)] border-2 px-2 py-2 font-extrabold select-none',
              'transition-[transform,background-color,border-color,box-shadow] duration-[var(--dur-fast)] ease-[var(--ease-out)]',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
              'active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-60',
              isCorrect
                ? 'border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)] text-[var(--answer-correct-ink)] shadow-[0_3px_0_var(--answer-correct-lip)]'
                : isWrong
                  ? 'border-[var(--answer-wrong-border)] bg-[var(--answer-wrong-bg)] text-[var(--answer-wrong-ink)]'
                  : isSelected
                    ? 'border-[var(--answer-selected-border)] bg-[var(--answer-selected-bg)] text-[var(--answer-selected-ink)] shadow-[0_3px_0_var(--answer-selected-lip)]'
                    : 'border-[var(--answer-border)] bg-[var(--answer-bg)] text-[var(--ink-dark)] shadow-[0_3px_0_var(--answer-lip)] hover:border-[var(--action-primary)] hover:bg-[var(--surface-muted)]',
            )}
          >
            <span className="inline-flex items-center gap-1 text-[length:var(--text-xl)] leading-none">
              {isCorrect ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : isWrong ? (
                <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : null}
              {isNumeric ? <BidiNumber value={opt.value} /> : <span>{opt.label ?? opt.value}</span>}
            </span>
            {opt.word ? (
              <span className="text-[length:var(--text-xs)] font-bold opacity-85">
                {opt.word}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
