import type { ReactNode } from 'react';
import { Lightbulb, Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UseErrorScaffoldingReturn } from '../../hooks/useErrorScaffolding';
import { BidiNumber } from '../ui/BidiNumber';
import { ARABIC_NUMBER_WORDS } from './digitDefinitions';
import { GuidedChoiceChips, type GuidedChoiceOption } from './GuidedChoiceChips';

export interface CountScaffoldStageProps {
  id: string;
  value: number;
  min?: number;
  max?: number;
  locked?: boolean;
  onChange: (next: number) => void;
  scaffolding: UseErrorScaffoldingReturn;
  /** Optional visual helper title + body revealed automatically at Error 1 (or manual toggle). */
  helperTitle?: string;
  helperContent?: ReactNode;
  helperButtonLabel?: string;
  /** Guided 3-4 candidate options revealed automatically at Error 2+. */
  guidedChoices?: readonly (number | GuidedChoiceOption)[];
  correctValue?: number | null;
  className?: string;
}

/**
 * Reusable counter dial + 2-level automatic error scaffolding dock:
 * - Attempt 1: Clean horizontal counter dial + unobtrusive optional helper button
 * - Error 1: Auto-opens visual helper panel
 * - Error 2+: Auto-opens 3-4 guided choice chips alongside visual helper
 * - noHints: true (via scaffolding.noHints): Hides optional helper, helper panel, and guided chips
 */
export function CountScaffoldStage({
  id,
  value,
  min = 0,
  max = 10,
  locked = false,
  onChange,
  scaffolding,
  helperTitle,
  helperContent,
  helperButtonLabel = 'تلميح بصري',
  guidedChoices = [0, 1, 2, 3],
  correctValue = null,
  className,
}: CountScaffoldStageProps) {
  const normalizedChoices: GuidedChoiceOption[] = guidedChoices.map((item) => {
    if (typeof item === 'number') {
      const w = ARABIC_NUMBER_WORDS[item];
      return { value: item, word: w?.plain, ariaLabel: `العدد ${item}` };
    }
    return item;
  });

  return (
    <div className={cn('g1z-entry-zone flex w-full flex-col items-center gap-2.5', className)}>
      {/* Horizontal Counter Dial (always single row, RTL-safe tabular readout) */}
      <div className="g1z-dial-row flex flex-row items-center justify-center gap-3">
        <button
          type="button"
          id={`g1z-dial-minus-${id}`}
          aria-label="إنقاص العدد"
          disabled={locked || value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="g1z-dial-btn inline-flex h-[var(--control-md)] w-[var(--control-md)] items-center justify-center rounded-[var(--radius-md)] border-2 border-[var(--answer-border)] bg-[var(--surface-card)] text-[var(--ink-dark)] shadow-[0_3px_0_var(--answer-lip)] transition-transform active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
        >
          <Minus className="h-5 w-5" aria-hidden="true" />
        </button>

        <div
          id={`g1z-dial-readout-${id}`}
          aria-live="polite"
          aria-label={`العدد المختار ${value}`}
          className="g1z-dial-readout inline-flex min-h-[var(--control-md)] min-w-[74px] items-center justify-center rounded-[var(--radius-md)] border-2 border-[var(--answer-selected-border)] bg-[var(--surface-card)] px-4 text-[length:var(--text-2xl)] font-black text-[var(--ink-dark)]"
        >
          <BidiNumber value={value} />
        </div>

        <button
          type="button"
          id={`g1z-dial-plus-${id}`}
          aria-label="زيادة العدد"
          disabled={locked || value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="g1z-dial-btn inline-flex h-[var(--control-md)] w-[var(--control-md)] items-center justify-center rounded-[var(--radius-md)] border-2 border-[var(--answer-border)] bg-[var(--surface-card)] text-[var(--ink-dark)] shadow-[0_3px_0_var(--answer-lip)] transition-transform active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Attempt 1 unobtrusive optional helper button (hidden in noHints exit tickets) */}
      {!locked && scaffolding.showManualHelperButton ? (
        <button
          type="button"
          id={`g1z-opt-help-${id}`}
          onClick={scaffolding.openHelperManually}
          className="g1z-helper-toggle inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--action-gold-border)] bg-[var(--brand-gold-wash)] px-3.5 py-1.5 text-[length:var(--text-xs)] font-extrabold text-[var(--gold-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
        >
          <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{helperButtonLabel}</span>
        </button>
      ) : null}

      {/* Level 1 Scaffolding: Visual Helper (auto-opens on Error 1, never in noHints) */}
      {!scaffolding.noHints && scaffolding.helperOpen ? (
        <div
          id={`g1z-helper-${id}`}
          data-visual-helper="open"
          className="g1z-visual-helper flex w-full max-w-xl flex-col gap-1 rounded-[var(--radius-md)] border-2 border-[var(--action-gold-border)] bg-[var(--brand-gold-wash)] px-3 py-1.5 text-[length:var(--text-xs)] font-bold text-[var(--gold-ink)] sm:text-[length:var(--text-sm)]"
        >
          {helperTitle ? (
            <div className="flex items-center gap-1.5 font-extrabold">
              <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{helperTitle}</span>
            </div>
          ) : null}
          {helperContent ? <div>{helperContent}</div> : null}
        </div>
      ) : null}

      {/* Level 2 Scaffolding: Guided Choice Chips (auto-opens on Error 2+, never in noHints) */}
      {!scaffolding.noHints && scaffolding.guidedChoicesOpen ? (
        <div id={`g1z-guided-cards-${id}`} className="w-full max-w-xl">
          <GuidedChoiceChips
            options={normalizedChoices}
            selectedValue={value}
            invalidValues={scaffolding.invalidValues}
            correctValue={correctValue}
            disabled={locked}
            onSelect={(v) => onChange(Number(v))}
          />
        </div>
      ) : null}
    </div>
  );
}
