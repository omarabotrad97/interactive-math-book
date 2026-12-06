import type { ReactNode } from 'react';
import { ChevronDown, ChevronLeft, Layers, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BidiNumber } from '../ui/BidiNumber';
import { ProgressBar } from '../ui/ProgressBar';

export interface UnitCardProps {
  title: string;
  kicker?: string;
  available: boolean;
  upcoming?: boolean;
  pct?: number;
  availableLessonsCount?: number;
  isExpanded: boolean;
  onToggle: () => void;
  children?: ReactNode;
  className?: string;
}

/**
 * Expandable curriculum Unit card displaying honest unit completion, availability status,
 * and nested `LessonCard` items.
 */
export function UnitCard({
  title,
  kicker,
  available,
  upcoming = false,
  pct = 0,
  availableLessonsCount = 0,
  isExpanded,
  onToggle,
  children,
  className,
}: UnitCardProps) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-[var(--radius-card)] border-2 bg-[var(--surface-card)] transition-colors',
        isExpanded
          ? 'border-[var(--brand-primary-border)]'
          : 'border-[var(--border-muted)]',
        !available && 'opacity-75',
        className,
      )}
    >
      <button
        type="button"
        aria-expanded={available ? isExpanded : undefined}
        onClick={onToggle}
        className="flex w-full min-h-[56px] items-center justify-between gap-3 px-3.5 py-3 text-start transition-colors hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--focus-ring)] cursor-pointer"
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span
            aria-hidden="true"
            className={cn(
              'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border',
              available
                ? 'border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] text-[var(--brand-primary-dark)]'
                : 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--muted)]',
            )}
          >
            {available ? <Layers className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
          </span>

          <div className="min-w-0 flex-1">
            <span className="block line-clamp-2 text-[var(--text-md)] font-extrabold leading-snug text-[var(--ink-dark)]">
              {title}
            </span>
            {kicker ? (
              <small className="mt-0.5 block truncate text-[var(--text-xs)] text-[var(--muted)]">
                {kicker}
              </small>
            ) : null}
            {available && pct > 0 ? (
              <div className="mt-1.5 max-w-[180px]">
                <ProgressBar value={pct} size="sm" label={`تقدّم ${title}`} />
              </div>
            ) : null}
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 text-[var(--text-xs)] font-extrabold">
          {available ? (
            <>
              <span className="rounded-[var(--radius-pill)] border border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] px-2.5 py-1 text-[var(--brand-primary-dark)]">
                {pct > 0 ? (
                  <BidiNumber value={`${pct}%`} />
                ) : (
                  <span>
                    <BidiNumber value={availableLessonsCount} /> دروس
                  </span>
                )}
              </span>
              {isExpanded ? (
                <ChevronDown className="h-4 w-4 text-[var(--ink-slate)]" aria-hidden="true" />
              ) : (
                <ChevronLeft className="h-4 w-4 text-[var(--ink-slate)]" aria-hidden="true" />
              )}
            </>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-[var(--radius-pill)] border border-[var(--border-muted)] bg-[var(--surface-muted)] px-2.5 py-1 text-[var(--muted)]">
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>{upcoming ? 'قريباً' : 'مقفل'}</span>
            </span>
          )}
        </span>
      </button>

      {isExpanded && children ? (
        <div className="space-y-2 border-t border-[var(--border-muted)] bg-[var(--surface-muted)]/60 p-2.5 sm:p-3">
          {children}
        </div>
      ) : null}
    </div>
  );
}
