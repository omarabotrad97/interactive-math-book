import { Lock, Play, RotateCcw, Star, Trophy } from 'lucide-react';
import type { JourneyLessonItem } from '../../data/jordanJourneyData';
import { BidiNumber, DialogModal, PrimaryButton, ProgressBar, SecondaryButton } from '../ui';
import { LessonStationArt } from './LessonStationArt';

export interface LessonDetailsSheetProps {
  lesson: JourneyLessonItem | null;
  onClose: () => void;
  onStartLesson: (lesson: JourneyLessonItem) => void;
}

/**
 * Accessible Radix bottom sheet displaying complete lesson title, slide progress bar,
 * real earned stars, and primary start/continue/review button on station tap.
 */
export function LessonDetailsSheet({
  lesson,
  onClose,
  onStartLesson,
}: LessonDetailsSheetProps) {
  if (!lesson) return null;

  const isLocked = lesson.lessonStatus === 'locked';
  const isCompleted =
    lesson.lessonStatus === 'completed' || lesson.lessonStatus === 'perfect';

  const ctaLabel = isLocked
    ? 'مغلق حاليًا'
    : isCompleted
      ? 'مراجعة الدرس'
      : lesson.doneSlides > 0
        ? 'متابعة التعلم'
        : 'ابدأ الدرس';

  const statusTag =
    lesson.lessonStatus === 'perfect'
      ? 'مكتمل بتفوق'
      : lesson.lessonStatus === 'completed'
        ? 'مكتمل'
        : lesson.lessonStatus === 'current'
          ? 'المحطة الحالية'
          : lesson.lessonStatus === 'available'
            ? 'متاح'
            : 'قيد الإعداد';

  const footer = isLocked ? (
    <SecondaryButton className="w-full" onClick={onClose}>
      حسناً
    </SecondaryButton>
  ) : (
    <div className="flex w-full items-center gap-2.5">
      <PrimaryButton
        className="flex-1 text-base gap-2"
        onClick={() => onStartLesson(lesson)}
        startIcon={
          isCompleted ? (
            <RotateCcw aria-hidden="true" className="h-5 w-5" />
          ) : (
            <Play aria-hidden="true" className="h-5 w-5" />
          )
        }
      >
        {ctaLabel}
      </PrimaryButton>
      <SecondaryButton onClick={onClose}>إغلاق</SecondaryButton>
    </div>
  );

  return (
    <DialogModal
      open={Boolean(lesson)}
      onClose={onClose}
      title={lesson.lessonTitle}
      subtitle={`${lesson.worldName} · ${lesson.lessonNumberLabel}`}
      variant="sheet"
      maxWidthClass="max-w-lg"
      footer={footer}
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3.5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-muted)] bg-[var(--surface-soft)] shadow-xs">
            <LessonStationArt
              kind={lesson.iconKind}
              isLocked={isLocked}
              className="h-12 w-12"
            />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-[var(--brand-primary-tint)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--brand-primary-dark)]">
                {statusTag}
              </span>
              {lesson.durationLabel ? (
                <span className="inline-flex items-center rounded-full border border-[var(--border-muted)] bg-[var(--surface-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--ink-slate)]">
                  {lesson.durationLabel}
                </span>
              ) : lesson.totalSlides > 0 ? (
                <span className="inline-flex items-center rounded-full border border-[var(--border-muted)] bg-[var(--surface-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--ink-slate)]">
                  <BidiNumber value={lesson.totalSlides} /> شريحة
                </span>
              ) : null}
            </div>
            <p className="text-sm leading-relaxed text-[var(--ink-slate)]">
              {lesson.lessonSubtitle}
            </p>
          </div>
        </div>

        {isLocked ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-[var(--border-muted)] bg-[var(--surface-soft)] p-3 text-sm text-[var(--ink-slate)]">
            <Lock aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--muted)]" />
            <span>{lesson.unlockReason}</span>
          </div>
        ) : (
          <div className="rounded-xl border border-[var(--border-muted)] bg-[var(--surface-soft)] p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-[var(--ink-dark)]">
              <span>تقدمك في هذا الدرس</span>
              <span className="text-[var(--brand-primary-dark)]">
                <BidiNumber value={`${lesson.doneSlides} / ${lesson.totalSlides}`} />{' '}
                (<BidiNumber value={`${lesson.pct}%`} />)
              </span>
            </div>

            <ProgressBar
              value={lesson.pct}
              label={`تقدم ${lesson.lessonTitle}`}
            />

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-1">
                {[1, 2, 3].map((slot) => {
                  const earned = slot <= lesson.stars;
                  return (
                    <Star
                      key={slot}
                      aria-hidden="true"
                      className={
                        earned
                          ? 'h-5 w-5 fill-[var(--jw-star-fill)] text-[var(--jw-star-stroke)]'
                          : 'h-5 w-5 fill-[var(--jw-star-empty)] text-[var(--jw-star-empty-stroke)]'
                      }
                    />
                  );
                })}
                <span className="ms-1.5 text-xs font-bold text-[var(--ink-slate)]">
                  <BidiNumber value={`${lesson.stars}/${lesson.maxStars}`} /> نجوم
                </span>
              </div>

              {lesson.trophies > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-primary-tint)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--brand-primary-dark)]">
                  <Trophy aria-hidden="true" className="h-3.5 w-3.5 text-[var(--jw-star-stroke)]" />
                  <span>كأس الإتقان</span>
                </span>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </DialogModal>
  );
}
