import { CheckCircle2, ChevronLeft, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { GradeUnitCardModel } from '../../data/gradeUnitsData';
import { BidiNumber } from '../ui';
import { UnitTopicIcon } from './UnitTopicIcon';

export interface CompactUnitCardProps {
  unit: GradeUnitCardModel;
  onSelect: (unit: GradeUnitCardModel) => void;
  className?: string;
}

/**
 * Compact, uncluttered card for secondary units of the chosen grade:
 * shows only topic icon, unit number, clean unit name, and calm status pill
 * (`قريبًا` / `مقفلة` / completion percentage) with >= 44px touch ergonomics.
 */
export function CompactUnitCard({
  unit,
  onSelect,
  className,
}: CompactUnitCardProps) {
  const isAvailable = unit.available && !unit.locked && !unit.upcoming;
  const isCompleted = unit.status === 'completed';

  return (
    <button
      type="button"
      data-compact-unit={unit.unitId}
      data-unit-status={unit.status}
      onClick={() => onSelect(unit)}
      aria-label={`${unit.fullTitle} - ${unit.statusLabel}`}
      className={cn(
        'flex w-full min-h-[68px] items-center justify-between gap-3 rounded-[18px] border px-3.5 py-3 text-start transition-colors cursor-pointer',
        'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
        isAvailable
          ? 'border-[rgba(11,96,73,0.18)] bg-[var(--jw-portal-card-bg)] hover:border-[rgba(11,96,73,0.34)] hover:bg-[var(--jw-ivory)] shadow-xs'
          : 'border-[rgba(11,96,73,0.11)] bg-[rgba(255,252,245,0.72)] text-[var(--muted)] hover:bg-[rgba(255,252,245,0.94)]',
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <UnitTopicIcon
          topicKey={unit.topicKey}
          themeKey={unit.themeKey}
          muted={!isAvailable}
        />

        <div className="min-w-0 flex-1">
          <span className="block text-[11px] sm:text-xs font-extrabold text-[var(--muted)] leading-tight">
            {unit.unitNumberLabel}
          </span>
          <strong
            className={cn(
              'mt-0.5 block break-words font-[family-name:var(--font-heading)] text-sm sm:text-base font-extrabold leading-snug',
              isAvailable ? 'text-[var(--jw-ink-primary)]' : 'text-[var(--ink-slate)]',
            )}
          >
            {unit.title}
          </strong>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {isAvailable ? (
          <>
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-extrabold',
                isCompleted
                  ? 'border-[rgba(11,96,73,0.22)] bg-[var(--jw-emerald-tint)] text-[var(--jw-emerald-dark)]'
                  : 'border-[rgba(154,69,12,0.2)] bg-[#fdf1e6] text-[var(--jw-grade-petra-title)]',
              )}
            >
              {isCompleted ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>مكتملة</span>
                </>
              ) : unit.pct > 0 ? (
                <BidiNumber value={`${unit.pct}%`} />
              ) : (
                <span>متاحة</span>
              )}
            </span>
            <ChevronLeft
              className="h-4 w-4 shrink-0 text-[var(--ink-slate)]"
              aria-hidden="true"
            />
          </>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full border border-[rgba(11,96,73,0.12)] bg-[#eef2ef] px-2.5 py-1 text-xs font-bold text-[#52655d]">
            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{unit.statusLabel}</span>
          </span>
        )}
      </div>
    </button>
  );
}
