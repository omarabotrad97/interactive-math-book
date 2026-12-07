import { Progress } from 'radix-ui';
import { cn } from '@/lib/utils';
import type { GradeWorldThemeKey } from '../../data/gradeWorldsData';
import { BidiNumber } from '../ui';

export interface UnitProgressBarProps {
  value: number;
  themeKey: GradeWorldThemeKey;
  label: string;
  className?: string;
}

const UNIT_BAR_THEME: Record<GradeWorldThemeKey, { track: string; fill: string; text: string }> = {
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
 * Compact, accessible single-source progress bar for Featured Unit cards,
 * pairing a smooth Radix progress track with one clean percentage readout.
 */
export function UnitProgressBar({
  value,
  themeKey,
  label,
  className,
}: UnitProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  const colors = UNIT_BAR_THEME[themeKey] ?? UNIT_BAR_THEME.emerald;

  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold">
        <span className="text-[var(--ink-slate)]">نسبة الإنجاز</span>
        <span className={cn('font-extrabold', colors.text)}>
          <BidiNumber value={`${clamped}%`} />
        </span>
      </div>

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
    </div>
  );
}
