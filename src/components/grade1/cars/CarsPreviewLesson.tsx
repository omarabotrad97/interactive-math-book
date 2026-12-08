import { useCallback, useEffect, useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { useErrorScaffolding, useReducedMotion, useTimerBag } from '../../../hooks';
import { grade1Audio } from '../../../services/grade1Audio';
import { useBookStore } from '../../../stores/useBookStore';
import { useTutorStore } from '../../../stores/useTutorStore';
import { CountScaffoldStage } from '../../lesson/CountScaffoldStage';
import type { FeedbackTone } from '../../lesson/FeedbackPanel';
import { LessonCompletion } from '../../lesson/LessonCompletion';
import { LessonFooter } from '../../lesson/LessonFooter';
import { LessonHeader } from '../../lesson/LessonHeader';
import { LessonLayout } from '../../lesson/LessonLayout';
import { TapTarget } from '../../lesson/TapTarget';
import { BidiNumber } from '../../ui/BidiNumber';
import { CAR_PALETTES, CarIllustrationSvg, type CarColorKey } from './CarIllustrationSvg';

/* Exact Jordanian Textbook p. 16 Mixed Car Matrix (3 rows x 7 cols, L->R):
   Red = 6, Green = 7, Blue = 8 -> Total = 21 */
const CAR_ROWS: readonly (readonly CarColorKey[])[] = [
  ['red', 'red', 'blue', 'red', 'green', 'blue', 'blue'],
  ['blue', 'red', 'green', 'green', 'green', 'blue', 'red'],
  ['red', 'blue', 'blue', 'green', 'blue', 'green', 'green'],
];

interface CarCell {
  id: string;
  row: number;
  col: number;
  color: CarColorKey;
}

const ALL_CARS: readonly CarCell[] = CAR_ROWS.flatMap((row, r) =>
  row.map((color, c) => ({
    id: `car_r${r + 1}_c${c + 1}`,
    row: r,
    col: c,
    color,
  })),
);

const WARMUP_CARS: readonly { id: string; color: CarColorKey }[] = [
  { id: 'warm_1', color: 'red' },
  { id: 'warm_2', color: 'blue' },
  { id: 'warm_3', color: 'red' },
];

const WARMUP_STEPS: ReadonlyArray<{
  narration: string;
  speech: string;
  feedback: string;
  ctaLabel: string;
  countedIds: readonly string[];
}> = [
  {
    narration: 'نبحث عن السيارات الحمراء فقط، ونترك السيارة الزرقاء في الوسط.',
    speech: 'أبحث عن السيارات الحمراء',
    feedback: 'لاحظ: نبحث عن السيارات الحمراء فقط، ونترك السيارة الزرقاء.',
    ctaLabel: 'عُدَّ الأولى',
    countedIds: [],
  },
  {
    narration: 'واحدة — نضع 1 فوق السيارة الحمراء الأولى.',
    speech: 'واحدة',
    feedback: 'أشرنا إلى السيارة الحمراء الأولى: واحدة (1).',
    ctaLabel: 'عُدَّ الثّانِيَةَ',
    countedIds: ['warm_1'],
  },
  {
    narration: 'اثنتان — هنا سيارتان حمراوان (2)!',
    speech: 'اثنتان! هنا سيارتان حمراوان',
    feedback: 'هنا سيارتان حمراوان! الآن أنت مستعدّ لعدّ السيارات في صورة الكتاب.',
    ctaLabel: 'أَبْدَأُ أَسْتَكْشِفُ',
    countedIds: ['warm_1', 'warm_3'],
  },
];

interface QuestionStep {
  id: string;
  color: CarColorKey;
  targetCount: number;
  prompt: string;
  speakPrompt: string;
  nextLabel: string;
}

const QUESTION_STEPS: readonly QuestionStep[] = [
  {
    id: 'q_red',
    color: 'red',
    targetCount: 6,
    prompt: 'كَمْ سَيّارَةً حَمْراءَ في الصّورَةِ؟',
    speakPrompt: 'كم سيارة حمراء في الصورة؟',
    nextLabel: 'التالي: السيارات الخضراء',
  },
  {
    id: 'q_green',
    color: 'green',
    targetCount: 7,
    prompt: 'كَمْ سَيّارَةً خَضْراءَ في الصّورَةِ؟',
    speakPrompt: 'كم سيارة خضراء في الصورة؟',
    nextLabel: 'التالي: السيارات الزرقاء',
  },
  {
    id: 'q_blue',
    color: 'blue',
    targetCount: 8,
    prompt: 'كَمْ سَيّارَةً زَرْقاءَ في الصّورَةِ؟',
    speakPrompt: 'كم سيارة زرقاء في الصورة؟',
    nextLabel: 'عرض النتيجة',
  },
];

export interface CarsPreviewLessonProps {
  onExit: () => void;
  initialStep?: number;
  skipWarmup?: boolean;
}

/**
 * 100% Native React Grade 1 Cars Explore Preview (zero legacy JS):
 * - Warm-up micro-sequence (3 cars -> 2 red) before full 21-car textbook p.16 matrix
 * - Scroll-safe tap-to-count via `TapTarget scrollSafe` (book-mobile-rtl)
 * - Entry slide & wheel rotation via `useTimerBag` + `useReducedMotion` (book-motion)
 * - Automatic 2-level error scaffolding via `useErrorScaffolding` + `CountScaffoldStage`
 */
export function CarsPreviewLesson({
  onExit,
  initialStep,
  skipWarmup = false,
}: CarsPreviewLessonProps) {
  const muted = useBookStore((s) => s.book.muted);
  const totalPoints = useBookStore((s) => s.totalPoints);
  const setMuted = useBookStore((s) => s.setMuted);
  const openTutor = useTutorStore((s) => s.openTutor);
  const tutorOpen = useTutorStore((s) => s.isOpen);
  const setSlideContext = useTutorStore((s) => s.setSlideContext);

  const reducedMotion = useReducedMotion();
  const bag = useTimerBag();

  // stepIdx: -1 = warmup, 0..2 = red/green/blue questions, 3 = completion
  const resolvedInitialStep =
    typeof initialStep === 'number' && initialStep >= 0 && initialStep <= 2
      ? initialStep
      : skipWarmup
        ? 0
        : -1;
  const [stepIdx, setStepIdx] = useState<number>(resolvedInitialStep);
  const [warmupSub, setWarmupSub] = useState<number>(0);
  const [pickedVal, setPickedVal] = useState<number>(0);
  const [tappedIds, setTappedIds] = useState<string[]>([]);
  const [solved, setSolved] = useState<boolean>(false);
  const [speaking, setSpeaking] = useState<boolean>(false);
  const [feedbackTone, setFeedbackTone] = useState<FeedbackTone>('info');
  const [feedbackMessage, setFeedbackMessage] = useState<string>(WARMUP_STEPS[0].feedback);
  const [entryState, setEntryState] = useState<{ dx: number; rot: number; settled: boolean }>({
    dx: 0,
    rot: 0,
    settled: true,
  });

  const scaffolding = useErrorScaffolding({ noHints: false });
  const activeStep = stepIdx >= 0 && stepIdx < 3 ? QUESTION_STEPS[stepIdx] : null;
  const activeMeta = activeStep ? CAR_PALETTES[activeStep.color] : null;

  // Reset per-question state and run entry animation when moving between questions
  useEffect(() => {
    bag.clearAll();
    grade1Audio.stopSpeech();
    setSpeaking(false);

    if (stepIdx < 0) {
      setFeedbackTone('info');
      setFeedbackMessage(WARMUP_STEPS[warmupSub].feedback);
      setEntryState({ dx: 0, rot: 0, settled: true });
      return;
    }

    if (stepIdx >= 3) {
      setEntryState({ dx: 0, rot: 0, settled: true });
      return;
    }

    const q = QUESTION_STEPS[stepIdx];
    const meta = CAR_PALETTES[q.color];
    setPickedVal(0);
    setTappedIds([]);
    setSolved(false);
    scaffolding.reset();
    setFeedbackTone('idle');
    setFeedbackMessage(`اضغط على كل سيارة ${meta.ar} لعدّها، ثم اضغط تحقّق.`);

    if (reducedMotion) {
      setEntryState({ dx: 0, rot: 0, settled: true });
      return;
    }

    const travelPx = 22;
    const wheelRadius = 6.8;
    const durationMs = 560;
    const t0 = performance.now();
    let cancelled = false;
    setEntryState({ dx: travelPx, rot: (travelPx / wheelRadius) * (180 / Math.PI), settled: false });

    bag.addCleanup(() => {
      cancelled = true;
    });

    const frame = (now: number) => {
      if (cancelled) return;
      const raw = Math.min(1, Math.max(0, (now - t0) / durationMs));
      const eased = 1 - Math.pow(1 - raw, 3);
      const curDx = travelPx * (1 - eased);
      const rotDeg = (curDx / wheelRadius) * (180 / Math.PI);
      if (raw < 1) {
        setEntryState({ dx: curDx, rot: rotDeg, settled: false });
        bag.requestAnimationFrame(frame);
      } else {
        setEntryState({ dx: 0, rot: 0, settled: true });
      }
    };
    bag.requestAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIdx, reducedMotion]);

  // Sync warmup narration feedback
  useEffect(() => {
    if (stepIdx === -1) {
      setFeedbackTone('info');
      setFeedbackMessage(WARMUP_STEPS[warmupSub].feedback);
    }
  }, [stepIdx, warmupSub]);

  // Sync Smart Teacher context
  useEffect(() => {
    const promptText =
      stepIdx < 0
        ? 'تمهيد: نعدّ السيارات الحمراء فقط (2)'
        : activeStep
          ? activeStep.prompt
          : 'أحسنت! أكملت استكشاف السيارات';
    setSlideContext({
      grade: 'grade1',
      g1LessonKey: 'u0Lesson5',
      lessonTitle: 'الأعداد 6، 7، 8 — استكشاف السيارات',
      stationTitle: stepIdx < 0 ? 'تمهيد' : `السؤال ${Math.min(3, stepIdx + 1)} من 3`,
      slideTitle: promptText,
      questionPrompt: promptText,
      stepIndex: Math.max(1, stepIdx + 1),
      totalSteps: 3,
    });
    return () => setSlideContext(null);
  }, [activeStep, setSlideContext, stepIdx]);

  // Escape key exit
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape' && !tutorOpen) {
        ev.preventDefault();
        grade1Audio.stopSpeech();
        onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onExit, tutorOpen]);

  const handleSpeak = useCallback(() => {
    if (muted) return;
    const text =
      stepIdx < 0
        ? WARMUP_STEPS[warmupSub].speech
        : activeStep
          ? activeStep.speakPrompt
          : 'أحسنت! أنهيت عدّ السيارات.';
    setSpeaking(true);
    grade1Audio.setMuted(false);
    grade1Audio.speakArabic(text, { onEnd: () => setSpeaking(false) });
  }, [activeStep, muted, stepIdx, warmupSub]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    grade1Audio.setMuted(nextMuted);
    if (nextMuted) setSpeaking(false);
  }, [muted, setMuted]);

  const handleCarTap = useCallback(
    (car: CarCell) => {
      if (!activeStep || !activeMeta || solved || !entryState.settled) return;

      if (car.color !== activeStep.color) {
        grade1Audio.setMuted(muted);
        grade1Audio.playGentleHintCue();
        setFeedbackTone('hint');
        setFeedbackMessage(
          `هذه سيارة ${CAR_PALETTES[car.color].ar}. نبحث الآن عن السيارات ال${activeMeta.ar} فقط.`,
        );
        return;
      }

      setTappedIds((prev) => {
        const idx = prev.indexOf(car.id);
        const next = idx >= 0 ? prev.filter((id) => id !== car.id) : [...prev, car.id];
        setPickedVal(next.length);
        grade1Audio.setMuted(muted);
        grade1Audio.playStepHop(Math.max(1, next.length));
        return next;
      });
    },
    [activeMeta, activeStep, entryState.settled, muted, solved],
  );

  const handleCheckAnswer = useCallback(() => {
    if (!activeStep || !activeMeta) return;

    if (pickedVal === activeStep.targetCount) {
      setSolved(true);
      grade1Audio.setMuted(muted);
      grade1Audio.playSuccessChime();
      setFeedbackTone('correct');
      setFeedbackMessage(
        `أحسنت! عدد السيارات ال${activeMeta.ar} هو ${activeStep.targetCount}.`,
      );
      return;
    }

    const { level } = scaffolding.recordError({
      invalidValue: pickedVal,
    });
    grade1Audio.setMuted(muted);
    grade1Audio.playGentleHintCue();
    setFeedbackTone('hint');
    if (level === 1) {
      setFeedbackMessage(
        `قريب جدًا! انظر إلى السيارات ال${activeMeta.ar} المحاطة بالإطار الذهبي وعدّها واحدةً واحدة.`,
      );
    } else {
      setFeedbackMessage(
        `استعن بالإطار الذهبي واختر العدد الصحيح للسيارات ال${activeMeta.ar} من البطاقات أدناه.`,
      );
    }
  }, [activeMeta, activeStep, muted, pickedVal, scaffolding]);

  const handlePrimaryClick = useCallback(() => {
    if (stepIdx < 0) {
      grade1Audio.setMuted(muted);
      grade1Audio.playStepHop(warmupSub + 1);
      if (warmupSub < WARMUP_STEPS.length - 1) {
        setWarmupSub((s) => s + 1);
      } else {
        setStepIdx(0);
      }
      return;
    }

    if (solved) {
      setStepIdx((s) => s + 1);
      return;
    }

    handleCheckAnswer();
  }, [handleCheckAnswer, muted, solved, stepIdx, warmupSub]);

  const progressPct = useMemo(() => {
    if (stepIdx < 0) return 12;
    if (stepIdx >= 3) return 100;
    return Math.max(12, Math.round(((stepIdx + (solved ? 1 : 0)) / 3) * 100));
  }, [solved, stepIdx]);

  if (stepIdx >= 3) {
    return (
      <div
        id="g1-l5-cars-preview-view"
        data-g1-ready="true"
        aria-label="إتمام استكشاف السيارات"
        className="flex min-h-[100dvh] w-full flex-col items-center justify-center bg-[var(--canvas-desk)] p-4"
      >
        <LessonCompletion
          title="أحسنت! عدَدْتَ جميع السيارات بنجاح"
          subtitle="6 سيارات حمراء، 7 سيارات خضراء، و8 سيارات زرقاء."
          completedCount={3}
          totalCount={3}
          xpEarned={totalPoints}
          primaryLabel="العودة إلى الدروس"
          onContinue={onExit}
          onReplay={() => {
            setStepIdx(-1);
            setWarmupSub(0);
          }}
        />
      </div>
    );
  }

  return (
    <LessonLayout
      id="g1-l5-cars-preview-view"
      ready
      fillHeight
      ariaLabel="معاينة نشاط استكشاف السيارات: 6 حمراء، 7 خضراء، 8 زرقاء"
      className="g1-unified-lesson g1-unified-lesson-host"
      header={
        <div className="shrink-0">
          <LessonHeader
            currentStep={stepIdx < 0 ? 1 : stepIdx + 1}
            totalSteps={3}
            progressPct={progressPct}
            progressLabel="تقدّم معاينة استكشاف السيارات"
            points={totalPoints}
            onExit={() => {
              grade1Audio.stopSpeech();
              onExit();
            }}
            exitBtnId="g1p-exit-btn"
            progressTrackId="g1p-progress-track"
            progressFillId="g1p-progress-fill"
            slideBadgeId="g1p-slide-badge"
            slideBadgeText={stepIdx < 0 ? 'تمهيد' : undefined}
            speakBtnId="g1p-speak-btn"
            muteBtnId="g1p-mute-btn"
            muted={muted}
            speaking={speaking}
            onSpeak={handleSpeak}
            onToggleMute={handleToggleMute}
            onOpenSmartTeacher={() => openTutor()}
            smartTeacherOpen={tutorOpen}
          />
        </div>
      }
      footer={
        <LessonFooter
          feedbackId="g1p-feedback"
          feedbackTextId="g1p-feedback-text"
          feedbackIconId="g1p-feedback-icon"
          feedbackTone={feedbackTone}
          feedbackMessage={feedbackMessage}
          primaryBtnId="g1p-primary-btn"
          primaryMode={stepIdx < 0 || solved ? 'continue' : 'check'}
          primaryLabel={
            stepIdx < 0
              ? WARMUP_STEPS[warmupSub].ctaLabel
              : solved && activeStep
                ? activeStep.nextLabel
                : 'تحقّق'
          }
          primaryDisabled={stepIdx >= 0 && !entryState.settled}
          onPrimaryClick={handlePrimaryClick}
          showHint={false}
        />
      }
    >
      {stepIdx < 0 ? (
        /* Warm-up ramp (3 concrete cars: 2 red, 1 blue) */
        <section id="g1p-stage" className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-3 py-2">
          <div className="w-full rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-4 text-center shadow-[var(--shadow-sm)]">
            <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--action-gold-border)] bg-[var(--brand-gold-wash)] px-3 py-1 text-[length:var(--text-xs)] font-extrabold text-[var(--gold-ink)]">
              تمهيد سريع قبل البدء
            </span>
            <h1 className="mt-2 font-[family-name:var(--heading)] text-[length:var(--text-lg)] font-extrabold text-[var(--ink-dark)]">
              {WARMUP_STEPS[warmupSub].narration}
            </h1>

            <div
              dir="ltr"
              className="mt-4 grid grid-cols-3 gap-3 rounded-[var(--radius-md)] border border-[var(--border-neutral)] bg-[var(--canvas-desk-deep)] p-3"
            >
              {WARMUP_CARS.map((car) => {
                const countIdx = WARMUP_STEPS[warmupSub].countedIds.indexOf(car.id);
                return (
                  <div
                    key={car.id}
                    className={cn(
                      'flex flex-col items-center justify-center rounded-[var(--radius-sm)] border-2 bg-[var(--surface-card)] p-2',
                      countIdx >= 0
                        ? 'border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)]'
                        : 'border-[var(--border-muted)]',
                    )}
                  >
                    <CarIllustrationSvg
                      color={car.color}
                      countNum={countIdx >= 0 ? countIdx + 1 : 0}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : activeStep && activeMeta ? (
        /* Main Page 16 21-Car Matrix + Count Scaffold */
        <section id="g1p-stage" className="flex w-full flex-1 flex-col items-center gap-2.5">
          {/* Prompt bar with color swatch & live tap counter */}
          <div className="flex w-full flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-muted)] bg-[var(--surface-card)] px-3 py-2 shadow-[var(--shadow-xs)]">
            <h1 className="flex items-center gap-2 font-[family-name:var(--heading)] text-[length:var(--text-base)] font-extrabold text-[var(--ink-dark)] sm:text-[length:var(--text-lg)]">
              <span
                aria-hidden="true"
                className="inline-block h-4 w-4 shrink-0 rounded-full border border-black/20"
                style={{ backgroundColor: activeMeta.swatchHex }}
              />
              <span>{activeStep.prompt}</span>
            </h1>
            <span className="inline-flex items-center gap-1 rounded-[var(--radius-pill)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-2.5 py-1 text-[length:var(--text-xs)] font-extrabold text-[var(--ink-dark)]">
              <span>عدَدْتَ:</span>
              <BidiNumber value={tappedIds.length} />
            </span>
          </div>

          {/* 21-Car Scroll-Safe Responsive Grid (3 cols @320px, 4 cols @380px, 7 cols @768px) */}
          <div
            id="g1p-cars-road"
            data-entering={entryState.settled ? 'false' : 'true'}
            dir="ltr"
            className="grid w-full grid-cols-3 gap-2 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk-deep)] p-2.5 touch-pan-y min-[380px]:grid-cols-4 md:grid-cols-7"
          >
            {ALL_CARS.map((car) => {
              const tapPos = tappedIds.indexOf(car.id);
              const isCounted = tapPos >= 0;
              const isTarget = car.color === activeStep.color;
              const showHalo = scaffolding.helperOpen && isTarget && !isCounted && !solved;

              return (
                <TapTarget
                  key={car.id}
                  scrollSafe
                  disabled={solved}
                  selected={isCounted}
                  tone={isCounted ? 'correct' : 'neutral'}
                  onTap={() => handleCarTap(car)}
                  aria-label={
                    isCounted
                      ? `سيارة ${CAR_PALETTES[car.color].ar} — مرقّمة ${tapPos + 1}`
                      : `سيارة ${CAR_PALETTES[car.color].ar} — اضغط للعد`
                  }
                  className={cn(
                    'min-h-[54px] w-full flex-col p-1.5',
                    showHalo && 'border-[var(--action-gold)] bg-[var(--brand-gold-wash)]',
                  )}
                >
                  <CarIllustrationSvg
                    color={car.color}
                    countNum={isCounted ? tapPos + 1 : 0}
                    showHelperHalo={showHalo}
                    entryDx={entryState.dx}
                    wheelRotDeg={entryState.rot}
                  />
                </TapTarget>
              );
            })}
          </div>

          {/* Counter Dial + 2-Level Error Scaffolding */}
          <CountScaffoldStage
            id={activeStep.id}
            value={pickedVal}
            min={0}
            max={10}
            locked={solved}
            onChange={setPickedVal}
            scaffolding={scaffolding}
            helperTitle={`مساعد العدّ: أَحَطْنا كل سيارة ${activeMeta.ar} لم تُعدَّ بعد بإطار ذهبي.`}
            guidedChoices={activeMeta.choiceOrder}
            correctValue={solved ? activeStep.targetCount : null}
          />
        </section>
      ) : null}
    </LessonLayout>
  );
}
