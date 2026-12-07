import type { JourneyLessonItem } from '../../data/jordanJourneyData';
import { Icon } from '../ui';
import { RewardBadge } from './RewardBadge';

export interface CompletedLessonNodeProps {
  lesson: JourneyLessonItem;
  onSelect: (lesson: JourneyLessonItem) => void;
}

/**
 * Completed & Perfect lesson node variants displaying emerald mastery checkmarks,
 * golden crown/trophy celebration for Perfect lessons, and earned Star RewardBadge.
 */
export function CompletedLessonNode({ lesson, onSelect }: CompletedLessonNodeProps) {
  const isPerfect = lesson.lessonStatus === 'perfect';

  return (
    <button
      type="button"
      data-lesson-node={lesson.lessonId}
      data-lesson-status={lesson.lessonStatus}
      onClick={() => onSelect(lesson)}
      className="group relative flex max-w-[220px] flex-col items-center gap-1.5 rounded-[var(--radius-card)] p-1.5 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
    >
      <span className="sr-only">
        {`${isPerfect ? 'مكتمل بإتقان مثالي' : 'مكتمل'}، ${lesson.stars} من ${lesson.maxStars} نجوم: `}
      </span>
      <span
        className="relative inline-flex h-[74px] w-[74px] items-center justify-center rounded-full border-2 transition-transform duration-[var(--dur-fast)] group-hover:scale-105 group-active:translate-y-[2px]"
        style={
          isPerfect
            ? {
                backgroundColor: 'var(--jw-perfect-bg)',
                borderColor: 'var(--jw-perfect-border)',
                color: 'var(--jw-perfect-ink)',
                boxShadow: '0 4px 0 0 var(--jw-perfect-shadow)',
              }
            : {
                backgroundColor: 'var(--success-wash)',
                borderColor: 'var(--success-border)',
                color: 'var(--success-ink)',
                boxShadow: '0 4px 0 0 var(--action-primary-shadow)',
              }
        }
      >
        <Icon name={isPerfect ? 'trophy' : 'check'} size={28} />
        <span className="absolute -bottom-2.5">
          <RewardBadge
            stars={lesson.stars}
            maxStars={lesson.maxStars}
            trophies={lesson.trophies}
            variant="node"
          />
        </span>
      </span>

      <span
        className={[
          'mt-2.5 w-full rounded-[var(--radius-md)] border px-2.5 py-1.5 shadow-[var(--shadow-xs)] transition-colors',
          isPerfect
            ? 'border-[var(--jw-perfect-border)] bg-[var(--jw-perfect-bg)]/85 group-hover:bg-[var(--jw-perfect-bg)]'
            : 'border-[var(--success-border)] bg-[var(--surface-card)] group-hover:bg-[var(--success-wash)]',
        ].join(' ')}
      >
        <span className="block text-[var(--text-xs)] sm:text-[var(--text-sm)] font-extrabold leading-snug text-[var(--ink-dark)]">
          {lesson.lessonTitle}
        </span>
        <span
          className="mt-0.5 block text-[var(--text-2xs)] font-bold"
          style={{
            color: isPerfect ? 'var(--jw-perfect-ink)' : 'var(--success-ink)',
          }}
        >
          {isPerfect ? 'إتقان كامل · مراجعة' : 'مكتمل · مراجعة'}
        </span>
      </span>
    </button>
  );
}
