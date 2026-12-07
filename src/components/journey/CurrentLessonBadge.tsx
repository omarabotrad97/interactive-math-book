import { Compass } from 'lucide-react';

export interface CurrentLessonBadgeProps {
  label?: string;
}

/**
 * Speech-bubble directional pointer badge highlighted in golden-brown & ivory
 * guiding young learners straight to their live active frontier lesson.
 */
export function CurrentLessonBadge({ label = 'ابدأ الآن' }: CurrentLessonBadgeProps) {
  return (
    <div
      dir="rtl"
      aria-hidden="true"
      className="relative mb-2 flex flex-col items-center pointer-events-none select-none"
    >
      <div className="inline-flex items-center gap-1 rounded-full bg-[var(--jw-badge-current-bg)] px-3 py-1 text-[11px] font-extrabold text-[var(--jw-badge-ink)] shadow-[0_4px_12px_rgba(122,75,6,0.38)] ring-2 ring-[var(--jw-ivory)] whitespace-nowrap">
        <Compass className="h-3.5 w-3.5 text-[var(--jw-gold-hi)]" />
        <span>{label}</span>
      </div>
      {/* Crisp speech-bubble pointer arrow down toward the circular medallion */}
      <svg
        width="14"
        height="8"
        viewBox="0 0 14 8"
        className="-mt-[2px] drop-shadow-xs"
        aria-hidden="true"
      >
        <path
          d="M 1 0 L 7 7 L 13 0 Z"
          fill="var(--jw-badge-current-bg)"
          stroke="var(--jw-ivory)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
