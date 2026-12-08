import type { ReactNode } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { BidiNumber } from '../ui/BidiNumber';

export interface StagedProblemStep {
  id: string;
  label: string;
  /** Compact summary shown once this stage is completed. */
  completedSummary?: ReactNode;
  /** Interactive content rendered only when this stage is active (or completed if keepMounted). */
  content: ReactNode;
}

export interface StagedProblemProps {
  stages: readonly StagedProblemStep[];
  /** Zero-based index of the currently active stage. Later stages remain hidden. */
  activeStageIndex: number;
  /** Optional stage indices already completed (defaults to all stages < activeStageIndex). */
  completedIndices?: readonly number[];
  /** Keep previous completed stages visually summarized above the active stage. */
  showCompletedSummaries?: boolean;
  className?: string;
}

/**
 * Enforces AGENTS.md Sec 3.4 single-focus staging for multi-step problems:
 * hides Stage N+1's inputs until Stage N is completed, preventing cascading errors
 * and visual overwhelm on compact mobile screens.
 */
export function StagedProblem({
  stages,
  activeStageIndex,
  completedIndices,
  showCompletedSummaries = true,
  className,
}: StagedProblemProps) {
  const safeActive = Math.max(0, Math.min(stages.length - 1, activeStageIndex));
  const completedSet = new Set(
    completedIndices ?? Array.from({ length: safeActive }, (_, idx) => idx),
  );

  return (
    <div className={cn('flex w-full flex-col gap-2.5', className)}>
      {stages.length > 1 ? (
        <ol
          aria-label="خطوات الحل المتتابعة"
          className="flex flex-wrap items-center justify-center gap-2"
        >
          {stages.map((stage, idx) => {
            const done = completedSet.has(idx);
            const active = idx === safeActive;
            return (
              <li
                key={stage.id}
                aria-current={active ? 'step' : undefined}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border px-2.5 py-1 text-[length:var(--text-xs)] font-extrabold',
                  done
                    ? 'border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)] text-[var(--answer-correct-ink)]'
                    : active
                      ? 'border-[var(--answer-selected-border)] bg-[var(--answer-selected-bg)] text-[var(--answer-selected-ink)]'
                      : 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--ink-muted)]',
                )}
              >
                {done ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[var(--surface-card)] text-[11px]">
                    <BidiNumber value={idx + 1} />
                  </span>
                )}
                <span>{stage.label}</span>
              </li>
            );
          })}
        </ol>
      ) : null}

      {showCompletedSummaries
        ? stages.map((stage, idx) => {
            if (idx >= safeActive || !completedSet.has(idx) || !stage.completedSummary) {
              return null;
            }
            return (
              <div
                key={`${stage.id}-summary`}
                data-stage-status="done"
                className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)] px-3 py-2 text-[length:var(--text-sm)] font-bold text-[var(--answer-correct-ink)]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <div className="min-w-0 flex-1">{stage.completedSummary}</div>
              </div>
            );
          })
        : null}

      {stages[safeActive] ? (
        <motion.div
          key={stages[safeActive].id}
          data-stage-id={stages[safeActive].id}
          data-stage-index={safeActive}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="w-full min-w-0"
        >
          {stages[safeActive].content}
        </motion.div>
      ) : null}
    </div>
  );
}
