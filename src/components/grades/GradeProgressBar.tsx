import { Progress } from 'radix-ui';
import { cn } from '@/lib/utils';
import type { GradeWorldThemeKey } from '../../data/gradeWorldsData';
import { BidiNumber } from '../ui';

export interface GradeProgressBarProps {
  value: number;
  counterLabel: string;
  themeKey: GradeWorldThemeKey;
  label: string;
  className?: string;
}

const TRACK_AND_FILL: Record<GradeWorldThemeKey, { track: string; fill: string; text: string }> = {
  emerald: {
    track: 'bg-[var(--jw-grade-emerald-track)]',
    fill: 'bg-[var(--jw-grade-emerald-btn)]',
    text: 'text-[var(--jw-grade-emerald-title)]',
  },
  petra: {
    track: 'bg-[var(--jw-grade-petra-track)]',
    fill: 'bg-[var(--jw-grade-petra-btn)]',
    text: 'text-[var(--jw-grade-petra-title)]',
  },
  jerash: {
    track: 'bg-[#f4ebd5]',
    fill: 'bg-[#98600d]',
    text: 'text-[#875309]',
  },
  amman: {
    track: 'bg-[#e3eef7]',
    fill: 'bg-[#0f5d84]',
    text: 'text-[#0c4a69]',
  },
  karak: {
    track: 'bg-[#e6eaf0]',
    fill: 'bg-[#41536b]',
    text: 'text-[#314054]',
  },
  rum: {
    track: 'bg-[#f5e5d5]',
    fill: 'bg-[#9e470f]',
    text: 'text-[#843a0a]',
  },
};

/**
 * Clean world-themed student progress bar displaying completion percentage and
 * real completed lesson/station counts without crowding the card layout.
 */
export function GradeProgressBar({
  value,
  counterLabel,
  themeKey,
  label,
  className,
}: GradeProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  const colors = TRACK_AND_FILL[themeKey] ?? TRACK_AND_FILL.emerald;

  return (
    <div className={cn('space-y-2', className)}>
      <Progress.Root
        value={clamped}
        max={100}
        aria-label={label}
        className={cn('relative h-2.5 w-full overflow-hidden rounded-full', colors.track)}
      >
        <Progress.Indicator
          className={cn(
            'block h-full rounded-full transition-[width] duration-300 ease-out',
            colors.fill,
          )}
          style={{ width: `${clamped}%` }}
        />
      </Progress.Root>

      <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
        <span className="text-[var(--ink-slate)]">{counterLabel}</span>
        <span className={cn('font-extrabold', colors.text)}>
          <BidiNumber value={`${clamped}%`} />
        </span>
      </div>
    </div>
  );
}
