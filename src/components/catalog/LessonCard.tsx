import { CheckCircle2, ChevronLeft, Lock, Map, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BidiNumber } from '../ui/BidiNumber';
import { ProgressBar } from '../ui/ProgressBar';

export interface LessonCardProps {
  title: string;
  kicker?: string;
  badgeType?: 'lesson' | 'number' | 'project' | 'exam' | 'locked';
  badgeNum?: number | string;
  gradeTag?: number;
  available: boolean;
  pct?: number;
  progressText: string;
  onClick: () => void;
  className?: string;
}

/**
 * Unified interactive Lesson / Project / Exam card enforcing >= 44px touch targets,
 * full-bordered tactile states, bidirectional numeric isolation, and clear completion badges.
 */
export function LessonCard({
  title,
  kicker,
  badgeType = 'number',
  badgeNum = 1,
  gradeTag,
  available,
  pct = 0,
  progressText,
  onClick,
  className,
}: LessonCardProps) {
  const isComplete = pct >= 100;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group flex w-full min-h-[60px] items-center justify-between gap-3 rounded-[var(--radius-card)] border-2 px-3.5 py-2.5 text-start cursor-pointer',
        'transition-[background-color,border-color,transform,box-shadow] duration-[var(--dur-fast)] ease-[var(--ease-out)]',
        'active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
        available
          ? isComplete
            ? 'border-[var(--success-border)] bg-[var(--surface-card)] shadow-[0_2px_0_0_var(--success-border)] hover:bg-[var(--success-wash)]/55'
            : 'border-[var(--border-neutral)] bg-[var(--surface-card)] shadow-[0_2px_0_0_var(--surface-lip)] hover:border-[var(--brand-primary-border)] hover:bg-[var(--surface-muted)]'
          : 'border-[var(--border-muted)] bg-[var(--surface-muted)] opacity-75 hover:opacity-90',
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span
          className={cn(
            'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border text-[length:var(--text-sm)] font-extrabold',
            typeof gradeTag === 'number'
              ? gradeTag === 1
                ? 'border-[var(--action-primary-border)] bg-[var(--brand-primary)] text-white'
                : 'border-[var(--action-info-border)] bg-[var(--action-info)] text-white'
              : isComplete
                ? 'border-[var(--success-border)] bg-[var(--success-wash)] text-[var(--success-ink)]'
                : available
                  ? 'border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] text-[var(--brand-primary-dark)]'
                  : 'border-[var(--border-muted)] bg-[var(--surface-subtle)] text-[var(--muted)]',
          )}
        >
          {typeof gradeTag === 'number' ? (
            <BidiNumber value={gradeTag} />
          ) : isComplete ? (
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          ) : badgeType === 'project' ? (
            <Map className="h-4 w-4" aria-hidden="true" />
          ) : badgeType === 'exam' ? (
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          ) : badgeType === 'locked' || !available ? (
            <Lock className="h-4 w-4" aria-hidden="true" />
          ) : (
            <BidiNumber value={badgeNum} />
          )}
        </span>

        <div className="min-w-0 flex-1">
          <strong className="block line-clamp-2 text-[var(--text-sm)] sm:text-[var(--text-md)] font-extrabold leading-snug text-[var(--ink-dark)]">
            {title}
          </strong>
          {kicker ? (
            <small className="mt-0.5 block line-clamp-1 text-[var(--text-xs)] text-[var(--muted)]">
              {kicker}
            </small>
          ) : null}
          {available && pct > 0 && pct < 100 ? (
            <div className="mt-1.5 max-w-[140px]">
              <ProgressBar value={pct} size="sm" label={`تقدّم ${title}`} />
            </div>
          ) : null}
        </div>
      </div>

      <span className="inline-flex shrink-0 items-center gap-1 text-[var(--text-xs)] font-extrabold">
        <span
          className={cn(
            'rounded-[var(--radius-pill)] border px-2 py-0.5 whitespace-nowrap',
            isComplete
              ? 'border-[var(--success-border)] bg-[var(--success-wash)] text-[var(--success-ink)]'
              : available
                ? 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--ink-slate)]'
                : 'border-[var(--border-muted)] bg-[var(--surface-card)] text-[var(--muted)]',
          )}
        >
          {progressText}
        </span>
        {available ? (
          <ChevronLeft
            className="h-4 w-4 text-[var(--muted)] transition-transform group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
        ) : (
          <Lock className="h-4 w-4 text-[var(--muted)]" aria-hidden="true" />
        )}
      </span>
    </button>
  );
}
