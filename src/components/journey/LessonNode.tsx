import { forwardRef } from 'react';
import { Check } from 'lucide-react';
import type { JourneyLessonItem } from '../../data/jordanJourneyData';
import { CurrentLessonBadge } from './CurrentLessonBadge';
import { LessonStationArt } from './LessonStationArt';
import { RewardStars } from './RewardStars';

export interface LessonNodeProps {
  lesson: JourneyLessonItem;
  onSelect: (lesson: JourneyLessonItem) => void;
}

function getStatusArabicLabel(lesson: JourneyLessonItem): string {
  if (lesson.lessonStatus === 'locked') return 'محطة مقفلة';
  if (lesson.lessonStatus === 'current') return 'الدرس الحالي';
  if (lesson.lessonStatus === 'perfect') return `مكتمل بتفوق (${lesson.stars} من 3 نجوم)`;
  if (lesson.lessonStatus === 'completed') return `مكتمل (${lesson.stars} من 3 نجوم)`;
  return 'درس متاح';
}

/**
 * Multi-layered circular game-level medallion positioned in shared terrain `%` coordinates:
 * - Soft radial inner face with large crisp cartoon SVG artwork
 * - Tactile bevel bottom depth pressing down on tap
 * - Top centered numeric circle chip + bottom `RewardStars` bar
 * - Elevated golden halo & `CurrentLessonBadge` strictly for active live lesson
 */
export const LessonNode = forwardRef<HTMLButtonElement, LessonNodeProps>(
  function LessonNode({ lesson, onSelect }, ref) {
    const isCurrent = lesson.lessonStatus === 'current';
    const isLocked = lesson.lessonStatus === 'locked';
    const isDone =
      lesson.lessonStatus === 'completed' || lesson.lessonStatus === 'perfect';

    const statusLabel = getStatusArabicLabel(lesson);
    const accessibleLabel = `${lesson.lessonNumberLabel}: ${lesson.lessonTitle} - ${statusLabel}`;

    return (
      <div
        className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
        style={{
          left: `${lesson.xPct}%`,
          top: `${lesson.yPct}%`,
        }}
      >
        {isCurrent ? <CurrentLessonBadge label="ابدأ الآن" /> : null}

        <div className="relative flex items-center justify-center">
          {isCurrent ? (
            <span
              aria-hidden="true"
              className="jw-current-halo pointer-events-none absolute h-[calc(var(--jw-node-size)+26px)] w-[calc(var(--jw-node-size)+26px)] rounded-full"
            />
          ) : null}

          <button
            ref={ref}
            type="button"
            onClick={() => onSelect(lesson)}
            data-lesson-node={lesson.lessonId}
            data-lesson-status={lesson.lessonStatus}
            aria-current={isCurrent ? 'step' : undefined}
            className="jw-node-button relative flex items-center justify-center cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--focus-ring)]"
          >
            <span className="sr-only">{accessibleLabel}</span>

            <LessonStationArt kind={lesson.iconKind} isLocked={isLocked} />

            {/* Top centered lesson index circle badge */}
            <span
              aria-hidden="true"
              className={[
                'absolute -top-2.5 left-1/2 -translate-x-1/2 flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-extrabold shadow-sm ring-2 ring-[var(--jw-ivory)]',
                isLocked
                  ? 'bg-[var(--jw-badge-locked-bg)] text-[var(--jw-badge-ink)]'
                  : isCurrent
                    ? 'bg-[var(--jw-badge-current-bg)] text-[var(--jw-badge-ink)]'
                    : 'bg-[var(--jw-badge-bg)] text-[var(--jw-badge-ink)]',
              ].join(' ')}
            >
              {lesson.shortBadge}
            </span>

            {/* Completion seal */}
            {isDone ? (
              <span
                aria-hidden="true"
                className="absolute -bottom-1 -left-1 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--jw-emerald-light)] text-white shadow ring-2 ring-[var(--jw-ivory)]"
              >
                <Check className="h-3.5 w-3.5 stroke-[3]" />
              </span>
            ) : null}
          </button>
        </div>

        {!isLocked ? (
          <RewardStars stars={lesson.stars} maxStars={lesson.maxStars} variant="map" />
        ) : null}
      </div>
    );
  },
);
