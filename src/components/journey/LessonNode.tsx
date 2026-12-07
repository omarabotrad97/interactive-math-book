import type { JourneyLessonItem } from '../../data/jordanJourneyData';
import { BidiNumber, Icon } from '../ui';
import { CompletedLessonNode } from './CompletedLessonNode';
import { CurrentLessonNode } from './CurrentLessonNode';
import { LockedLessonNode } from './LockedLessonNode';
import { RewardBadge } from './RewardBadge';

export interface LessonNodeProps {
  lesson: JourneyLessonItem;
  onSelect: (lesson: JourneyLessonItem) => void;
}

function getKindIcon(kind: JourneyLessonItem['kind']): string {
  switch (kind) {
    case 'project':
      return 'puzzle';
    case 'game':
      return 'dice';
    case 'exam':
      return 'trophy';
    default:
      return 'book';
  }
}

/**
 * Dispatcher component rendering the exact visual state of a lesson station
 * (`locked`, `available`, `current`, `completed`, `perfect`) along the Jordan trail.
 */
export function LessonNode({ lesson, onSelect }: LessonNodeProps) {
  if (lesson.lessonStatus === 'current') {
    return <CurrentLessonNode lesson={lesson} onSelect={onSelect} />;
  }
  if (lesson.lessonStatus === 'locked') {
    return <LockedLessonNode lesson={lesson} onSelect={onSelect} />;
  }
  if (lesson.lessonStatus === 'completed' || lesson.lessonStatus === 'perfect') {
    return <CompletedLessonNode lesson={lesson} onSelect={onSelect} />;
  }

  /* Available unlocked node */
  return (
    <button
      type="button"
      data-lesson-node={lesson.lessonId}
      data-lesson-status="available"
      onClick={() => onSelect(lesson)}
      className="group relative flex max-w-[220px] flex-col items-center gap-1.5 rounded-[var(--radius-card)] p-1.5 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
    >
      <span className="sr-only">متاح للفتح: </span>
      <span
        className="relative inline-flex h-[74px] w-[74px] flex-col items-center justify-center rounded-full border-2 bg-[var(--surface-card)] text-[var(--ink-dark)] transition-transform duration-[var(--dur-fast)] group-hover:scale-105 group-active:translate-y-[2px]"
        style={{
          borderColor: 'var(--jw-node-bg)',
          boxShadow: '0 4px 0 0 var(--jw-border)',
        }}
      >
        <Icon
          name={getKindIcon(lesson.kind)}
          size={22}
          className="text-[var(--ink-dark)]"
        />
        <span
          className="mt-0.5 rounded-[var(--radius-pill)] px-1.5 py-0.5 text-[var(--text-2xs)] font-extrabold"
          style={{
            backgroundColor: 'var(--jw-badge-bg)',
            color: 'var(--jw-badge-ink)',
          }}
        >
          <BidiNumber value={lesson.order} />
        </span>
      </span>

      <span className="w-full rounded-[var(--radius-md)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] px-2.5 py-1.5 shadow-[var(--shadow-xs)] transition-colors group-hover:border-[var(--jw-border)] group-hover:bg-[var(--surface-muted)]">
        <span className="block text-[var(--text-xs)] sm:text-[var(--text-sm)] font-extrabold leading-snug text-[var(--ink-dark)]">
          {lesson.lessonTitle}
        </span>
        <span className="mt-1 flex items-center justify-center gap-1.5 text-[var(--text-2xs)] font-bold text-[var(--muted)]">
          <span>متاح · {lesson.durationLabel}</span>
          {lesson.stars > 0 ? (
            <RewardBadge stars={lesson.stars} maxStars={lesson.maxStars} variant="node" />
          ) : null}
        </span>
      </span>
    </button>
  );
}
