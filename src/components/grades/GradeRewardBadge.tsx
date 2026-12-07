import { CheckCircle2, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { GradePortalStatus } from '../../data/gradeWorldsData';
import { BidiNumber } from '../ui';

export interface GradeRewardBadgeProps {
  earnedStars: number | null;
  maxStars: number | null;
  status: GradePortalStatus;
  className?: string;
}

/**
 * Displays real earned stars (`0/15` stars) whenever the grade tracks per-lesson stars,
 * and/or a clear completion seal when `status === 'completed'`. Renders nothing if neither applies.
 */
export function GradeRewardBadge({
  earnedStars,
  maxStars,
  status,
  className,
}: GradeRewardBadgeProps) {
  const hasStars = earnedStars !== null && maxStars !== null && maxStars > 0;
  const isCompleted = status === 'completed';

  if (!hasStars && !isCompleted) return null;

  return (
    <div className={cn('flex items-center gap-1.5 shrink-0', className)}>
      {isCompleted ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--jw-emerald-tint)] border border-[var(--jw-emerald-light)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--jw-emerald-dark)]">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>مكتمل</span>
        </span>
      ) : null}

      {hasStars ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--jw-ivory)] border border-[var(--jw-pill-border)] px-2.5 py-1 text-xs sm:text-sm font-extrabold text-[var(--jw-golden-brown)] shadow-xs">
          <span className="sr-only">النجوم المكتسبة:</span>
          <BidiNumber value={`${earnedStars}/${maxStars}`} />
          <Star
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0 fill-[var(--jw-star-fill)] text-[var(--jw-star-stroke)]"
          />
        </span>
      ) : null}
    </div>
  );
}
