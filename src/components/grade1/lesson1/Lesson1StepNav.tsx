import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SecondaryButton } from '../../ui/Buttons';

export interface Lesson1StepNavProps {
  canGoPrev: boolean;
  canGoNext: boolean;
  onPrevSlide?: () => void;
  onNextSlide?: () => void;
}

/**
 * Compact `>= 44x44px` RTL step controls rendered inside `LessonFooter` on Slides 2-16
 * (or when returning to a previously completed slide) without crowding mobile `LessonHeader`.
 */
export function Lesson1StepNav({
  canGoPrev,
  canGoNext,
  onPrevSlide,
  onNextSlide,
}: Lesson1StepNavProps) {
  if (!canGoPrev && !canGoNext) return null;

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      {canGoPrev && onPrevSlide ? (
        <SecondaryButton
          id="g1-prev-slide"
          size="sm"
          aria-label="الشريحة السابقة"
          title="الشريحة السابقة"
          onClick={onPrevSlide}
          className="min-w-[44px] px-2.5"
        >
          <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
        </SecondaryButton>
      ) : null}

      {canGoNext && onNextSlide ? (
        <SecondaryButton
          id="g1-next-slide"
          size="sm"
          aria-label="الشريحة التالية"
          title="الشريحة التالية"
          onClick={onNextSlide}
          className="min-w-[44px] px-2.5"
        >
          <ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" />
        </SecondaryButton>
      ) : null}
    </div>
  );
}
