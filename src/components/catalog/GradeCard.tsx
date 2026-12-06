import type { ReactNode } from 'react';
import { ChevronDown, ChevronLeft, Trophy } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { BidiNumber } from '../ui/BidiNumber';
import { ProgressBar } from '../ui/ProgressBar';

function GradeIllustration({ gradeNum }: { gradeNum: 1 | 5 }) {
  if (gradeNum === 1) {
    return (
      <svg
        viewBox="0 0 72 72"
        className="h-14 w-14 shrink-0 sm:h-16 sm:w-16"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="68" height="68" rx="18" fill="var(--brand-primary-tint)" stroke="var(--brand-primary-border)" strokeWidth="2" />
        {/* Cheerful Counting Blocks & Sprout */}
        <rect x="13" y="38" width="18" height="18" rx="5" fill="#116b55" />
        <rect x="33" y="38" width="18" height="18" rx="5" fill="#c88d21" />
        <rect x="23" y="20" width="18" height="18" rx="5" fill="#2d9d78" />
        <circle cx="52" cy="21" r="7" fill="#fef3c7" stroke="#c88d21" strokeWidth="2" />
        <text x="32" y="33" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">
          1
        </text>
        <text x="22" y="51" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">
          2
        </text>
        <text x="42" y="51" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">
          3
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 72 72"
      className="h-14 w-14 shrink-0 sm:h-16 sm:w-16"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="68" height="68" rx="18" fill="var(--action-info-wash)" stroke="var(--action-info-border)" strokeWidth="2" />
      {/* Geometric Explorer & Place Value Columns */}
      <rect x="14" y="36" width="11" height="22" rx="4" fill="#0f5d84" />
      <rect x="29" y="26" width="11" height="32" rx="4" fill="#2986b3" />
      <rect x="44" y="16" width="11" height="42" rx="4" fill="#116b55" />
      <circle cx="50" cy="18" r="5.5" fill="#fcf5e3" stroke="#c88d21" strokeWidth="2" />
    </svg>
  );
}

export interface GradeCardProps {
  gradeId: 'grade1' | 'grade5';
  gradeNum: 1 | 5;
  title: string;
  subtitle?: string;
  pct: number;
  counterLabel: string;
  isExpanded: boolean;
  isRecommended?: boolean;
  onToggle: () => void;
  children?: ReactNode;
  className?: string;
}

/**
 * Illustrated child-friendly Grade selector card with honest live progress bar,
 * accessible expansion toggle, and crisp full-bordered container.
 */
export function GradeCard({
  gradeId,
  gradeNum,
  title,
  subtitle,
  pct,
  counterLabel,
  isExpanded,
  isRecommended = false,
  onToggle,
  children,
  className,
}: GradeCardProps) {
  const accent = gradeNum === 1 ? 'var(--brand-primary)' : 'var(--action-info)';

  return (
    <div
      data-grade-card={gradeId}
      className={cn(
        'overflow-hidden rounded-[var(--radius-panel)] border-2 bg-[var(--surface-card)] transition-colors',
        isExpanded
          ? gradeNum === 1
            ? 'border-[var(--brand-primary-border)] shadow-[var(--shadow-sm)]'
            : 'border-[var(--action-info-border)] shadow-[var(--shadow-sm)]'
          : isRecommended
            ? 'border-[var(--brand-primary-border)] shadow-[var(--shadow-xs)]'
            : 'border-[var(--border-neutral)]',
        className,
      )}
    >
      <button
        type="button"
        data-open-grade={gradeId}
        aria-expanded={isExpanded}
        aria-controls={`units-drawer-${gradeId}`}
        onClick={onToggle}
        className="flex w-full min-h-[84px] items-center gap-3.5 p-3.5 sm:p-4 text-start transition-colors hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--focus-ring)] cursor-pointer"
      >
        <GradeIllustration gradeNum={gradeNum} />

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <strong className="font-[family-name:var(--font-heading)] text-[var(--text-lg)] sm:text-[var(--text-xl)] font-extrabold text-[var(--ink-dark)]">
                  {title}
                </strong>
                {isRecommended ? (
                  <span className="rounded-[var(--radius-pill)] border border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--brand-primary-dark)]">
                    مسارك النشط
                  </span>
                ) : null}
              </div>
              {subtitle ? (
                <p className="mt-0.5 line-clamp-2 text-[var(--text-xs)] leading-snug text-[var(--muted)]">
                  {subtitle}
                </p>
              ) : null}
            </div>

            <span
              aria-hidden="true"
              className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--ink-slate)]"
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="min-w-0 flex-1">
              <ProgressBar
                value={pct}
                size="sm"
                label={`تقدّم ${title}`}
                accent={accent}
              />
            </div>
            <span className="shrink-0 text-[var(--text-xs)] font-extrabold text-[var(--ink-slate)]">
              <BidiNumber value={counterLabel} />
            </span>
            <Trophy
              aria-hidden="true"
              className={cn(
                'h-4 w-4 shrink-0',
                pct >= 100 ? 'text-[var(--brand-gold)]' : 'text-[var(--border-soft)]',
              )}
            />
          </div>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isExpanded ? (
          <motion.div
            id={`units-drawer-${gradeId}`}
            role="region"
            aria-label={`وحدات ${title}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="space-y-3 border-t-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-3 sm:p-4"
          >
            {children}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
