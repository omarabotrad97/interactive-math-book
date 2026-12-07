import { Grid2x2, Star, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTutorStore } from '../../stores/useTutorStore';
import { BidiNumber } from '../ui';

export interface FloatingHUDProps {
  worldName: string;
  totalStars: number;
  maxStars: number;
  totalTrophies: number;
  onSwitchGrades: () => void;
}

/**
 * Layer 6: Minimal floating HUD anchored near the top safe-area without a bulky
 * header banner, keeping sky corners crisp and the Jordan castle unobstructed.
 */
export function FloatingHUD({
  worldName,
  totalStars,
  maxStars,
  totalTrophies,
  onSwitchGrades,
}: FloatingHUDProps) {
  const tutorOpen = useTutorStore((s) => s.isOpen);

  return (
    <header
      aria-label="شريط التقدم العلوي"
      className={cn(
        'pointer-events-none fixed inset-x-0 top-0 z-30 lg:start-[232px]',
        tutorOpen && 'lg:pe-[420px]',
      )}
    >
      <div className="mx-auto flex w-full max-w-[576px] items-center justify-between gap-2 px-3 pt-[calc(0.6rem+env(safe-area-inset-top,0px))]">
        {/* Real student star & trophy totals */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <div className="jw-floating-pill inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-xs sm:text-sm font-extrabold">
            <Star
              aria-hidden="true"
              className="h-4 w-4 shrink-0 fill-[var(--jw-star-fill)] text-[var(--jw-star-stroke)]"
            />
            <span className="sr-only">مجموع النجوم المكتسبة</span>
            <BidiNumber value={`${totalStars}/${maxStars}`} />
          </div>

          {totalTrophies > 0 ? (
            <div className="jw-floating-pill inline-flex min-h-[44px] items-center gap-1 rounded-full px-2.5 text-xs sm:text-sm font-extrabold">
              <Trophy
                aria-hidden="true"
                className="h-4 w-4 shrink-0 fill-[var(--jw-star-fill)] text-[var(--jw-star-stroke)]"
              />
              <span className="sr-only">الكؤوس المكتسبة</span>
              <BidiNumber value={totalTrophies} />
            </div>
          ) : null}
        </div>

        {/* Compact region indicator & grade switcher button */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <span className="hidden min-[380px]:inline-flex jw-floating-pill min-h-[44px] items-center rounded-full px-3 text-xs font-extrabold">
            {worldName}
          </span>
          <button
            type="button"
            onClick={onSwitchGrades}
            data-open-grades-list="true"
            className="jw-floating-pill inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 text-xs sm:text-sm font-extrabold cursor-pointer transition-transform active:scale-95 focus-visible:outline-3 focus-visible:outline-[var(--focus-ring)]"
          >
            <Grid2x2 aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--jw-badge-bg)]" />
            <span>الصفوف</span>
          </button>
        </div>
      </div>
    </header>
  );
}
