import { ArrowRight, Star, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { JordanWorldId } from '../../data/jordanJourneyData';
import { useTutorStore } from '../../stores/useTutorStore';
import { BidiNumber } from '../ui';

export interface FloatingHUDProps {
  worldId?: JordanWorldId;
  worldName: string;
  totalStars: number;
  maxStars: number;
  totalTrophies: number;
  backLabel?: string;
  backAriaLabel?: string;
  onBackToUnits: () => void;
}

function RegionEmblem({ worldId = 'north-forests' }: { worldId?: JordanWorldId }) {
  if (worldId === 'petra-kingdom') {
    // Compact Petra facade emblem
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true" focusable="false">
        <path d="M 4 9 L 12 4 L 20 9 Z" fill="#c76634" />
        <rect x="5" y="9" width="14" height="2" rx="0.8" fill="#9e470f" />
        <rect x="6.5" y="11" width="2" height="8" fill="#d97d4a" />
        <rect x="11" y="11" width="2" height="8" fill="#d97d4a" />
        <rect x="15.5" y="11" width="2" height="8" fill="#d97d4a" />
        <rect x="4" y="19" width="16" height="2.2" rx="1" fill="#9e470f" />
      </svg>
    );
  }

  if (worldId === 'wadi-rum') {
    // Compact desert sandstone arch emblem
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true" focusable="false">
        <path
          d="M 3 19 C 3 10 7 6 12 6 C 17 6 21 10 21 19 H 16.5 C 16.5 14 14.8 11.5 12 11.5 C 9.2 11.5 7.5 14 7.5 19 Z"
          fill="#b8541c"
        />
        <rect x="2" y="18.5" width="20" height="2.2" rx="1" fill="#d98c44" />
      </svg>
    );
  }

  // North Forests pine trees emblem
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true" focusable="false">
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
 * clear Back-to-Units navigation, world/unit indicator, and real star counter.
 */
export function FloatingHUD({
  worldId = 'north-forests',
  worldName,
  totalStars,
  maxStars,
  totalTrophies,
  backLabel = 'الوحدات',
  backAriaLabel = 'العودة إلى قائمة الوحدات',
  onBackToUnits,
}: FloatingHUDProps) {
  const tutorOpen = useTutorStore((s) => s.isOpen);

  return (
    <header
      aria-label="شريط مسار الوحدة العلوي"
      className={cn(
        'pointer-events-none fixed inset-x-0 top-0 z-30 lg:start-[232px]',
        tutorOpen && 'lg:pe-[420px]',
      )}
    >
      <div className="mx-auto flex w-full max-w-[576px] items-center justify-between gap-1 min-[370px]:gap-1.5 px-2 min-[370px]:px-3 pt-[calc(0.6rem+env(safe-area-inset-top,0px))]">
        {/* Back to grade units + World/Unit pill */}
        <div className="pointer-events-auto flex items-center gap-1 min-[370px]:gap-1.5 min-w-0">
          <button
            type="button"
            onClick={onBackToUnits}
            aria-label={backAriaLabel}
            data-back-to-units="true"
            className="jw-floating-pill inline-flex h-[44px] min-h-[44px] shrink-0 items-center gap-1 min-[370px]:gap-1.5 rounded-full px-2.5 min-[370px]:px-3.5 text-[11px] min-[370px]:text-xs sm:text-sm font-extrabold cursor-pointer transition-transform active:scale-95 focus-visible:outline-3 focus-visible:outline-[var(--focus-ring)]"
          >
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-[var(--jw-emerald-dark)]"
            />
            <span>{backLabel}</span>
          </button>

          <div className="jw-floating-pill inline-flex h-[44px] min-h-[44px] min-w-0 items-center gap-1 min-[370px]:gap-1.5 rounded-full px-2.5 min-[370px]:px-3 text-[11px] min-[370px]:text-xs sm:text-sm font-extrabold">
            <RegionEmblem worldId={worldId} />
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
