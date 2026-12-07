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
 * Custom compact illustrated pine trees emblem representing "غابات الشمال"
 * inside the ivory region pill without relying on generic emoji.
 */
function NorthForestRegionEmblem() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M 10 3 L 4.5 12 H 7.5 L 3.5 18.5 H 16.5 L 12.5 12 H 15.5 Z"
        fill="var(--jw-emerald-dark)"
      />
      <rect x="9" y="18.5" width="2" height="3" rx="0.8" fill="var(--jw-golden-brown)" />
      <path
        d="M 17 7 L 13 13.5 H 15.2 L 12.2 18.5 H 21.8 L 18.8 13.5 H 21 Z"
        fill="var(--jw-emerald-light)"
      />
    </svg>
  );
}

/**
 * Top safe-area floating ivory HUD keeping uniform 44px height, crisp corners,
 * light elevation shadows, and sky corners above the castle unobstructed.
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
      <div className="mx-auto flex w-full max-w-[576px] items-center justify-between gap-1 min-[370px]:gap-1.5 px-2 min-[370px]:px-3 pt-[calc(0.6rem+env(safe-area-inset-top,0px))]">
        {/* Grades switcher + Region pill */}
        <div className="pointer-events-auto flex items-center gap-1 min-[370px]:gap-1.5 min-w-0">
          <button
            type="button"
            onClick={onSwitchGrades}
            data-open-grades-list="true"
            className="jw-floating-pill inline-flex h-[44px] min-h-[44px] shrink-0 items-center gap-1 min-[370px]:gap-1.5 rounded-full px-2.5 min-[370px]:px-3.5 text-[11px] min-[370px]:text-xs sm:text-sm font-extrabold cursor-pointer transition-transform active:scale-95 focus-visible:outline-3 focus-visible:outline-[var(--focus-ring)]"
          >
            <Grid2x2 aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--jw-emerald-dark)]" />
            <span>الصفوف</span>
          </button>

          <div className="jw-floating-pill inline-flex h-[44px] min-h-[44px] min-w-0 items-center gap-1 min-[370px]:gap-1.5 rounded-full px-2.5 min-[370px]:px-3 text-[11px] min-[370px]:text-xs sm:text-sm font-extrabold">
            <NorthForestRegionEmblem />
            <span className="truncate whitespace-nowrap">{worldName}</span>
          </div>
        </div>

        {/* Real student star & optional trophy counter */}
        <div className="pointer-events-auto flex items-center gap-1 min-[370px]:gap-1.5 shrink-0">
          {totalTrophies > 0 ? (
            <div className="jw-floating-pill inline-flex h-[44px] min-h-[44px] items-center gap-1 rounded-full px-2 min-[370px]:px-2.5 text-[11px] min-[370px]:text-xs sm:text-sm font-extrabold">
              <Trophy
                aria-hidden="true"
                className="h-4 w-4 shrink-0 fill-[var(--jw-star-fill)] text-[var(--jw-star-stroke)]"
              />
              <span className="sr-only">الكؤوس المكتسبة</span>
              <BidiNumber value={totalTrophies} />
            </div>
          ) : null}

          <div className="jw-floating-pill inline-flex h-[44px] min-h-[44px] items-center gap-1 min-[370px]:gap-1.5 rounded-full px-2.5 min-[370px]:px-3 text-[11px] min-[370px]:text-xs sm:text-sm font-extrabold">
            <Star
              aria-hidden="true"
              className="h-4 w-4 shrink-0 fill-[var(--jw-star-fill)] text-[var(--jw-star-stroke)]"
            />
            <span className="sr-only">مجموع النجوم المكتسبة</span>
            <BidiNumber value={`${totalStars}/${maxStars}`} />
          </div>
        </div>
      </div>
    </header>
  );
}
