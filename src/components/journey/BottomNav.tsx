import type { JourneyLessonItem } from '../../data/jordanJourneyData';
import { Button, Card, Icon } from '../ui';

export interface BottomNavProps {
  currentLesson: JourneyLessonItem | null;
  onJumpToCurrent: () => void;
  onBackToGrades: () => void;
  onOpenReport: () => void;
}

/**
 * Contextual Journey footer navigation providing 1-tap return to the active frontier node,
 * grade switcher, and skills progress report without conflicting with global `BottomTabs`.
 */
export function BottomNav({
  currentLesson,
  onJumpToCurrent,
  onBackToGrades,
  onOpenReport,
}: BottomNavProps) {
  return (
    <nav aria-label="التنقل السريع في مسار عالم المغامرات">
      <Card
        tone="elevated"
        padding="md"
        className="flex flex-wrap items-center justify-between gap-3"
      >
      <div className="min-w-0 space-y-0.5">
        <strong className="block text-[var(--text-sm)] font-extrabold text-[var(--ink-dark)]">
          {currentLesson ? `محطتك الحالية: ${currentLesson.lessonTitle}` : 'اكتمل المسار المتاح!'}
        </strong>
        <span className="block text-[var(--text-xs)] text-[var(--muted)]">
          {currentLesson
            ? `في منطقة ${currentLesson.worldName}`
            : 'يمكنك مراجعة أي محطة سابقة أو استعراض تقرير مهاراتك.'}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {currentLesson ? (
          <Button
            variant="primary"
            size="sm"
            startIcon={<Icon name="target" size={16} />}
            onClick={onJumpToCurrent}
          >
            انتقل لمحطتي
          </Button>
        ) : null}
        <Button
          variant="secondary"
          size="sm"
          startIcon={<Icon name="chart" size={15} />}
          onClick={onOpenReport}
        >
          تقرير التقدم
        </Button>
        <Button
          variant="secondary"
          size="sm"
          startIcon={<Icon name="book" size={15} />}
          onClick={onBackToGrades}
        >
          جميع الصفوف
        </Button>
      </div>
      </Card>
    </nav>
  );
}
