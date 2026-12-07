import type { JourneyLessonItem } from '../../data/jordanJourneyData';
import { Icon } from '../ui';

export interface LockedLessonNodeProps {
  lesson: JourneyLessonItem;
  onSelect: (lesson: JourneyLessonItem) => void;
}

/**
 * Locked/upcoming lesson node along the Jordanian Adventure Path.
 * Tapping or pressing it cleanly explains why it is locked and what unlocks it.
 */
export function LockedLessonNode({ lesson, onSelect }: LockedLessonNodeProps) {
  return (
    <button
      type="button"
      data-lesson-node={lesson.lessonId}
      data-lesson-status="locked"
      onClick={() => onSelect(lesson)}
      className="group relative flex max-w-[216px] flex-col items-center gap-1.5 rounded-[var(--radius-card)] p-1.5 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
    >
      <span className="sr-only">محطة مقفلة، اضغط لمعرفة سبب الإغلاق: </span>
      <span className="relative inline-flex h-[70px] w-[70px] items-center justify-center rounded-full border-2 border-[var(--border-soft)] bg-[var(--surface-subtle)] text-[var(--muted)] shadow-[0_4px_0_0_var(--border-neutral)] transition-transform duration-[var(--dur-fast)] group-hover:scale-105 group-active:translate-y-[2px]">
        <Icon name="lock" size={24} />
        <span className="absolute -bottom-1.5 rounded-[var(--radius-pill)] border border-[var(--border-neutral)] bg-[var(--surface-card)] px-2 py-0.5 text-[var(--text-2xs)] font-bold text-[var(--muted)]">
          مقفل
        </span>
      </span>

      <span className="mt-1.5 w-full rounded-[var(--radius-md)] border border-[var(--border-neutral)] bg-[var(--surface-card)]/90 px-2.5 py-1.5 shadow-[var(--shadow-xs)] group-hover:bg-[var(--surface-card)]">
        <span className="block text-[var(--text-xs)] font-bold leading-snug text-[var(--ink-slate)]">
          {lesson.lessonTitle}
        </span>
        <span className="mt-0.5 block text-[var(--text-2xs)] font-semibold text-[var(--muted)]">
          اضغط لمعرفة متطلب الفتح
        </span>
      </span>
    </button>
  );
}
