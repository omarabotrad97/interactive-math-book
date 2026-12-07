import type { RefObject } from 'react';
import type { JourneyLessonItem } from '../../data/jordanJourneyData';
import { LessonNode } from './LessonNode';

export interface LessonPathProps {
  lessons: readonly JourneyLessonItem[];
  compactMobile: boolean;
  currentNodeRef?: RefObject<HTMLDivElement | null>;
  onSelectLesson: (lesson: JourneyLessonItem) => void;
}

const DESKTOP_ZIGZAG = [0, -52, 52, -44, 44] as const;
const MOBILE_ZIGZAG = [0, -24, 24, -20, 20] as const;

function getPathOffset(index: number, globalOrder: number, compactMobile: boolean): number {
  const palette = compactMobile ? MOBILE_ZIGZAG : DESKTOP_ZIGZAG;
  const seed = Math.max(0, globalOrder - 1 + index);
  return palette[seed % palette.length];
}

/**
 * Winding vertical lesson trail connecting regional stations with crisp Bezier SVG road paths.
 * Uses CSS logical and physical X alignment cleanly under RTL without horizontal overflow.
 */
export function LessonPath({
  lessons,
  compactMobile,
  currentNodeRef,
  onSelectLesson,
}: LessonPathProps) {
  return (
    <div
      className="relative flex flex-col items-center px-2 py-4 sm:px-4 sm:py-5"
      style={{ backgroundColor: 'var(--jw-ground)' }}
    >
      {lessons.map((lesson, idx) => {
        const offset = getPathOffset(idx, lesson.order, compactMobile);
        const nextLesson = lessons[idx + 1];
        const nextOffset = nextLesson
          ? getPathOffset(idx + 1, nextLesson.order, compactMobile)
          : 0;
        const isCurrent = lesson.lessonStatus === 'current';

        // SVG connector endpoints match `translateX(offset)` symmetrically around x = 120
        const x1 = 120 + offset;
        const x2 = 120 + nextOffset;
        const midY = 22;

        return (
          <div key={lesson.lessonId} className="flex w-full flex-col items-center">
            <div
              ref={isCurrent ? currentNodeRef : undefined}
              style={{ transform: `translateX(${offset}px)` }}
              className="relative z-10 flex flex-col items-center"
            >
              <LessonNode lesson={lesson} onSelect={onSelectLesson} />
            </div>

            {nextLesson ? (
              <svg
                viewBox="0 0 240 44"
                aria-hidden="true"
                className="pointer-events-none my-0.5 h-11 w-[240px] max-w-full overflow-visible"
              >
                <path
                  d={`M ${x1} 2 C ${x1} ${midY}, ${x2} ${midY}, ${x2} 42`}
                  fill="none"
                  stroke="var(--jw-path-edge)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  opacity="0.22"
                />
                <path
                  d={`M ${x1} 2 C ${x1} ${midY}, ${x2} ${midY}, ${x2} 42`}
                  fill="none"
                  stroke="var(--jw-path)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray="7 7"
                />
                <circle
                  cx={(x1 + x2) / 2}
                  cy={midY}
                  r="3.2"
                  fill="var(--surface-card)"
                  stroke="var(--jw-path-edge)"
                  strokeWidth="1.6"
                />
              </svg>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
