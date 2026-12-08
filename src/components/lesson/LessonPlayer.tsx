import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { playFeedbackTone, speakArabicText, stopAllSpeech } from '../../services/audioService';
import { useBookStore } from '../../stores/useBookStore';
import { useTutorStore } from '../../stores/useTutorStore';
import { BidiNumber } from '../ui/BidiNumber';
import { SecondaryButton } from '../ui/Buttons';
import { SmartTeacherBubble } from '../tutor';
import { LessonCompletion } from './LessonCompletion';
import { LessonFooter, type LessonFooterProps } from './LessonFooter';
import { LessonHeader } from './LessonHeader';
import { LessonLayout } from './LessonLayout';

export interface LessonPlayerSlideMeta {
  id: string;
  title: string;
  prompt: string;
  speakText?: string;
  kind?: 'warmup' | 'explore' | 'learn' | 'talk' | 'check' | 'problem' | 'home' | 'exit';
  /** Independent mastery slide: disables all error scaffolding & hints. */
  noHints?: boolean;
}

export interface LessonPlayerProps {
  hostId: string;
  ariaLabel: string;
  lessonTitle: string;
  grade?: 'grade1' | 'grade5';
  g1LessonKey?: string;
  progressLabel: string;
  slides: readonly LessonPlayerSlideMeta[];
  currentIndex: number;
  completedIds: readonly string[];
  /** When true, shows the celebratory LessonCompletion screen instead of a slide. */
  isComplete?: boolean;
  /** Optional custom completion stats */
  completionSubtitle?: string;
  onSelectSlide: (index: number) => void;
  onExit: () => void;
  onRestart?: () => void;
  /** Footer configuration controlled by the active slide */
  footer: LessonFooterProps;
  /** Prefix for compatibility DOM IDs (e.g. `g1n`, `g1n3`, `g1n4`, `g1n5`, `g1p`) */
  domPrefix?: string;
  /** Render the single active slide stage content */
  children: ReactNode;
  /** Optional step navigation controls inside the top prompt strip */
  showStepNav?: boolean;
  /** Optional custom prompt override (e.g. sub-step prompt within a slide) */
  promptOverride?: string;
  /** Extra badge or meta pill next to prompt */
  promptBadge?: ReactNode;
  fillHeight?: boolean;
  className?: string;
  stageClassName?: string;
}

/**
 * Unified single-idea-per-slide LessonPlayer enforcing AGENTS.md Sec 3:
 * - Renders exactly one slide at a time inside the 3-zone mobile-first `LessonLayout`
 * - One unified progression CTA in the sticky thumb-zone footer
 * - Automatic speech teardown on slide change/unmount
 * - Escape key exit (when Smart Teacher is closed)
 * - Live AI Tutor slide context synchronization
 */
export function LessonPlayer({
  hostId,
  ariaLabel,
  lessonTitle,
  grade = 'grade1',
  g1LessonKey,
  progressLabel,
  slides,
  currentIndex,
  completedIds,
  isComplete = false,
  completionSubtitle,
  onSelectSlide,
  onExit,
  onRestart,
  footer,
  domPrefix,
  children,
  showStepNav = true,
  promptOverride,
  promptBadge,
  fillHeight = true,
  className,
  stageClassName,
}: LessonPlayerProps) {
  const totalSlides = Math.max(1, slides.length);
  const safeIndex = Math.max(0, Math.min(totalSlides - 1, currentIndex));
  const activeSlide = slides[safeIndex];

  const muted = useBookStore((s) => s.book.muted);
  const totalPoints = useBookStore((s) => s.totalPoints);
  const setMuted = useBookStore((s) => s.setMuted);

  const openTutor = useTutorStore((s) => s.openTutor);
  const tutorOpen = useTutorStore((s) => s.isOpen);
  const setSlideContext = useTutorStore((s) => s.setSlideContext);

  const [speaking, setSpeaking] = useState(false);
  const [showTeacherBubble, setShowTeacherBubble] = useState(false);

  const activePrompt = promptOverride ?? activeSlide?.prompt ?? '';
  const activeSpeakText = activeSlide?.speakText ?? activePrompt;

  // Stop speech cleanly whenever slide changes or player unmounts.
  useEffect(() => {
    stopAllSpeech();
    setSpeaking(false);
    return () => {
      stopAllSpeech();
    };
  }, [safeIndex, isComplete]);

  // Sync active slide into Smart Teacher context.
  useEffect(() => {
    if (!activeSlide) return;
    setSlideContext({
      grade,
      lessonTitle,
      g1LessonKey,
      stationTitle: activeSlide.title,
      slideTitle: activeSlide.title,
      stepIndex: safeIndex + 1,
      totalSteps: totalSlides,
      questionPrompt: activePrompt,
    });
  }, [activePrompt, activeSlide, g1LessonKey, grade, lessonTitle, safeIndex, setSlideContext, totalSlides]);

  // Escape exits cleanly when AI Tutor drawer is closed.
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape' && !tutorOpen) {
        ev.preventDefault();
        stopAllSpeech();
        onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onExit, tutorOpen]);

  const handleSpeak = useCallback(() => {
    if (!activeSpeakText) return;
    if (muted) {
      setMuted(false);
    }
    setSpeaking(true);
    speakArabicText(activeSpeakText, {
      onEnd: () => setSpeaking(false),
    });
  }, [activeSpeakText, muted, setMuted]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (nextMuted) {
      stopAllSpeech();
      setSpeaking(false);
    } else {
      playFeedbackTone(true);
    }
  }, [muted, setMuted]);

  const completedCount = completedIds.length;
  const progressPct = isComplete
    ? 100
    : Math.round((Math.max(completedCount, safeIndex) / totalSlides) * 100);

  if (isComplete) {
    return (
      <div
        id={hostId}
        data-g1-ready="true"
        aria-label={ariaLabel}
        className="flex min-h-[100dvh] w-full flex-col items-center justify-center bg-[var(--canvas-desk)] p-4"
      >
        <LessonCompletion
          title={`أنهيت درس: ${lessonTitle}`}
          subtitle={completionSubtitle ?? 'أحسنت! أكملت جميع الشرائح التفاعلية بنجاح.'}
          completedCount={totalSlides}
          totalCount={totalSlides}
          xpEarned={totalPoints}
          onContinue={onExit}
          onReplay={onRestart}
        />
      </div>
    );
  }

  return (
    <LessonLayout
      id={hostId}
      ready
      ariaLabel={ariaLabel}
      fillHeight={fillHeight}
      className={cn('g1-unified-lesson g1-unified-lesson-host', className)}
      stageClassName={stageClassName}
      header={
        <LessonHeader
          currentStep={safeIndex + 1}
          totalSteps={totalSlides}
          progressPct={progressPct}
          progressLabel={progressLabel}
          points={totalPoints}
          onExit={() => {
            stopAllSpeech();
            onExit();
          }}
          exitBtnId={domPrefix ? `${domPrefix}-exit-btn` : undefined}
          progressTrackId={domPrefix ? `${domPrefix}-progress-track` : undefined}
          progressFillId={domPrefix ? `${domPrefix}-progress-fill` : undefined}
          slideBadgeId={domPrefix ? `${domPrefix}-slide-badge` : undefined}
          speakBtnId={domPrefix ? `${domPrefix}-speak-btn` : undefined}
          muteBtnId={domPrefix ? `${domPrefix}-mute-btn` : undefined}
          muted={muted}
          speaking={speaking}
          onSpeak={handleSpeak}
          onToggleMute={handleToggleMute}
          onOpenSmartTeacher={() => setShowTeacherBubble((v) => !v)}
          smartTeacherOpen={showTeacherBubble || tutorOpen}
        />
      }
      footer={
        <LessonFooter
          {...footer}
          feedbackId={footer.feedbackId ?? (domPrefix ? `${domPrefix}-feedback` : undefined)}
          feedbackTextId={
            footer.feedbackTextId ?? (domPrefix ? `${domPrefix}-feedback-text` : undefined)
          }
          feedbackIconId={
            footer.feedbackIconId ?? (domPrefix ? `${domPrefix}-feedback-icon` : undefined)
          }
          primaryBtnId={
            footer.primaryBtnId ?? (domPrefix ? `${domPrefix}-primary-btn` : undefined)
          }
        />
      }
    >
      {/* Focused Prompt + Optional Step Nav */}
      <div className="mb-1.5 flex w-full flex-col gap-1 [@media(max-height:440px)]:mb-1">
        <div
          className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-muted)] bg-[var(--surface-card)] px-3 py-1.5 shadow-[var(--shadow-xs)] [@media(max-height:440px)]:py-1"
        >
          <div className="min-w-0 flex-1">
            {promptBadge ? <div className="mb-0.5">{promptBadge}</div> : null}
            <h1
              id={domPrefix ? `${domPrefix}-prompt-text` : undefined}
              className="font-[family-name:var(--heading)] text-[length:var(--text-base)] font-extrabold leading-[var(--leading-heading)] text-[var(--ink-dark)] sm:text-[length:var(--text-lg)] [@media(max-height:440px)]:text-[length:var(--text-sm)]"
            >
              {activePrompt}
            </h1>
          </div>

          {showStepNav && totalSlides > 1 ? (
            <div
              className="flex shrink-0 items-center gap-1"
              role="navigation"
              aria-label="التنقل بين الشرائح"
            >
              <SecondaryButton
                id={domPrefix ? `${domPrefix}-prev-slide` : undefined}
                size="sm"
                aria-label="الشاشة السابقة"
                disabled={safeIndex <= 0}
                onClick={() => onSelectSlide(Math.max(0, safeIndex - 1))}
                className="min-h-[var(--touch-min)] min-w-[var(--touch-min)] px-2"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </SecondaryButton>
              <SecondaryButton
                id={domPrefix ? `${domPrefix}-next-slide` : undefined}
                size="sm"
                aria-label="الشاشة التالية"
                disabled={safeIndex >= totalSlides - 1}
                onClick={() => onSelectSlide(Math.min(totalSlides - 1, safeIndex + 1))}
                className="min-h-[var(--touch-min)] min-w-[var(--touch-min)] px-2"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </SecondaryButton>
            </div>
          ) : null}
        </div>

        {showStepNav && totalSlides > 1 ? (
          <div
            id={domPrefix ? `${domPrefix}-step-dots` : undefined}
            className="flex flex-wrap items-center justify-center gap-1 [@media(max-height:440px)]:hidden"
            aria-hidden="true"
          >
            {slides.map((s, idx) => {
              const isDone = completedIds.includes(s.id);
              const isCur = idx === safeIndex;
              return (
                <span
                  key={s.id}
                  className={cn(
                    'h-1.5 rounded-full transition-all duration-[var(--dur-fast)]',
                    isCur
                      ? 'w-5 bg-[var(--action-primary)]'
                      : isDone
                        ? 'w-2 bg-[var(--answer-correct-border)]'
                        : 'w-1.5 bg-[var(--border-neutral)]',
                  )}
                />
              );
            })}
            <span className="sr-only">
              <BidiNumber value={`${safeIndex + 1} / ${totalSlides}`} />
            </span>
          </div>
        ) : null}

        {showTeacherBubble ? (
          <div className="w-full pt-0.5">
            <SmartTeacherBubble
              message="اقرأ التعليمة بتركيز، ويمكنك الضغط على زر السماعة أو طلب شرح مبسّط من المعلم الذكي."
              actionLabel="اسأل المعلم الذكي"
              onAction={() => {
                setShowTeacherBubble(false);
                openTutor('hint');
              }}
            />
          </div>
        ) : null}
      </div>

      {/* Single Active Slide Stage */}
      <div
        id={domPrefix ? `${domPrefix}-stage` : undefined}
        className="my-auto flex min-h-[124px] w-full flex-col items-center justify-center"
      >
        {children}
      </div>
    </LessonLayout>
  );
}
