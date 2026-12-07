import { forwardRef } from 'react';
import { Check, Star } from 'lucide-react';
import type { JourneyLessonItem } from '../../data/jordanJourneyData';
import { LessonStationArt } from './LessonStationArt';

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
 * Layer 4 & 5: Circular 2D game-level medallion node synchronized by percentage
 * coordinates over the world terrain, displaying custom SVG artwork, step badge,
 * and live 0..3 earned stars indicator without bulky permanent title cards.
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
        {isCurrent ? (
          <span
            dir="rtl"
            aria-hidden="true"
            className="mb-1.5 rounded-full bg-[var(--jw-badge-current-bg)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--jw-badge-ink)] shadow-md ring-2 ring-[var(--jw-node-rim-light)] whitespace-nowrap"
          >
            ابدأ هنا
          </span>
        ) : null}

        <div className="relative flex items-center justify-center">
          {isCurrent ? (
            /* Single calm ambient beacon ring centered strictly behind current medallion */
            <span
              aria-hidden="true"
              className="jw-current-halo pointer-events-none absolute h-[calc(var(--jw-node-size)+22px)] w-[calc(var(--jw-node-size)+22px)] rounded-full"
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

            {/* Compact lesson index chip anchored on medallion rim */}
            <span
              aria-hidden="true"
              className={[
                'absolute -top-1.5 -right-1.5 flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-extrabold shadow ring-2 ring-[var(--jw-node-rim-light)]',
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
                className="absolute -bottom-1 -left-1 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--jw-node-completed-ring)] text-white shadow ring-2 ring-white"
              >
                <Check className="h-3.5 w-3.5 stroke-[3]" />
              </span>
            ) : null}
          </button>
        </div>

        {/* Layer 5: 3-star progress pod below unlocked/completed medallions */}
        {!isLocked ? (
          <div
            aria-hidden="true"
            className="mt-2 flex items-center gap-0.5 rounded-full bg-[var(--jw-pill-surface)] px-2 py-0.5 shadow-sm ring-1 ring-[var(--jw-pill-border)]"
          >
            {[1, 2, 3].map((slot) => {
              const earned = slot <= lesson.stars;
              return (
                <Star
                  key={slot}
                  className={
                    earned
                      ? 'h-3.5 w-3.5 fill-[var(--jw-star-fill)] text-[var(--jw-star-stroke)]'
                      : 'h-3.5 w-3.5 fill-[var(--jw-star-empty)] text-[var(--jw-star-empty-stroke)]'
                  }
                />
              );
            })}
          </div>
        ) : null}
      </div>
    );
  },
);
