import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { JordanWorldId } from '../../data/jordanJourneyData';
import { useTutorStore } from '../../stores/useTutorStore';

export interface MapViewportProps {
  worldId?: JordanWorldId;
  children: ReactNode;
  className?: string;
}

/**
 * Full-bleed edge-to-edge Adventure Map viewport container supporting RTL phones,
 * world-matched backdrop tone (emerald forests vs desert canyons), desktop navigation
 * rail clearance (`lg:ps-[232px]`), and Smart Teacher drawer space (`lg:pe-[420px]`).
 */
export function MapViewport({
  worldId = 'north-forests',
  children,
  className,
}: MapViewportProps) {
  const tutorOpen = useTutorStore((s) => s.isOpen);
  const backdropTheme =
    worldId === 'petra-kingdom' || worldId === 'wadi-rum' ? 'desert' : 'forest';

  return (
    <div
      data-world-theme={backdropTheme}
      className={cn(
        'jw-map-viewport',
        'lg:ps-[232px] lg:transition-[padding-inline-end] lg:duration-[var(--dur-normal)] lg:ease-[var(--ease-out)]',
        tutorOpen && 'lg:pe-[420px]',
        className,
      )}
    >
      <a
        href="#map-main-stage"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-[2000] focus:rounded-[var(--radius-sm)] focus:bg-[var(--brand-primary)] focus:px-4 focus:py-2 focus:text-white focus:font-bold"
      >
        انتقل إلى خريطة المغامرات
      </a>
      <main id="map-main-stage" className="w-full pb-0">
        {children}
      </main>
    </div>
  );
}
