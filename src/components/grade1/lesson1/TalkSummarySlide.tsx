import { useCallback, useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import {
  LessonFooter,
  LessonHeader,
  LessonLayout,
  type FeedbackTone,
} from '../../lesson';
import { SmartTeacherBubble } from '../../tutor';
import { LoadingScreen } from '../../ui';
import { cn } from '@/lib/utils';
import { Lesson1StepNav } from './Lesson1StepNav';
import { useG1Lesson1Lifecycle, type G1ArtWindow } from './useG1Lesson1Lifecycle';

interface TalkConcept {
  key: 'above' | 'under' | 'front' | 'behind' | 'right' | 'left';
  label: string;
  birdX: number;
  birdY: number;
  boxY: number;
  behind: boolean;
  sentence: string;
}

const CONCEPTS: readonly TalkConcept[] = [
  {
    key: 'above',
    label: 'فَوْقَ',
    birdX: 321,
    birdY: 236,
    boxY: 0,
    behind: false,
    sentence: 'فَوْقَ: الطَّيْرُ يَقِفُ فَوْقَ الصُّنْدوقِ.',
  },
  {
    key: 'under',
    label: 'تَحْتَ',
    birdX: 320,
    birdY: 354,
    boxY: -124,
    behind: false,
    sentence: 'تَحْتَ: الطَّيْرُ يَقِفُ تَحْتَ الصُّنْدوقِ.',
  },
  {
    key: 'front',
    label: 'أَمامَ',
    birdX: 314,
    birdY: 372,
    boxY: 0,
    behind: false,
    sentence: 'أَمامَ: الطَّيْرُ يَقِفُ أَمامَ الصُّنْدوقِ.',
  },
  {
    key: 'behind',
    label: 'خَلْفَ',
    birdX: 322,
    birdY: 286,
    boxY: 0,
    behind: true,
    sentence: 'خَلْفَ: الطَّيْرُ يَقِفُ خَلْفَ الصُّنْدوقِ.',
  },
  {
    key: 'right',
    label: 'يَمينٌ',
    birdX: 464,
    birdY: 354,
    boxY: 0,
    behind: false,
    sentence: 'يَمينٌ: الطَّيْرُ يَتَحَرَّكُ إِلى يَمينِ الصُّنْدوقِ.',
  },
  {
    key: 'left',
    label: 'يَسارٌ',
    birdX: 176,
    birdY: 354,
    boxY: 0,
    behind: false,
    sentence: 'يَسارٌ: الطَّيْرُ يَتَحَرَّكُ إِلى يَسارِ الصُّنْدوقِ.',
  },
];

const TEXT = {
  allExplored: 'أحسنت! عَرَفْتَ جَميعَ كَلِماتِ الْمَوْقِعِ وَالِاتِّجاهِ السِّتِّ!',
  hint: 'اضْغَطْ عَلى أَيِّ كَلِمَةٍ مِنَ الْكَلِماتِ السِّتِّ لِتَشاهِدَ مَوْقِعَ الطَّيْرِ وَتَسْمَعَهُ.',
};

function prefersReducedMotion() {
  return Boolean(
    typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
}

export interface TalkSummarySlideProps {
  onExit: () => void;
  onGoToSlide: (slideIndex: number) => void;
}

/**
 * Native React Slide 15 (`أتحدث` — oral reflection stage), rendering the interactive owl-bird
 * and 3D box SVG stage cleanly in `LessonLayout fillHeight` with 6 tactile concept chips below.
 */
export function TalkSummarySlide({ onExit, onGoToSlide }: TalkSummarySlideProps) {
  const {
    config,
    meta,
    assetsReady,
    totalPoints,
    muted,
    speaking,
    tutorOpen,
    openTutor,
    scheduleTimer,
    scheduleRaf,
    clearAllTimers,
    speakLine,
    playSuccessSound,
    markSlideCompleted,
    handleToggleMute,
    computeProgressPct,
  } = useG1Lesson1Lifecycle({
    slideId: 'slide-15-talk-summary',
    slideIndex: 14,
    onExit,
  });

  const [activeKey, setActiveKey] = useState<TalkConcept['key'] | 'idle'>('idle');
  const [explored, setExplored] = useState<Set<TalkConcept['key']>>(() => new Set());
  const [completedAll, setCompletedAll] = useState(false);
  const [feedbackTone, setFeedbackTone] = useState<FeedbackTone>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [showTeacherBubble, setShowTeacherBubble] = useState(false);

  const sceneStageRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef({ bx: 321, by: 236, boxY: 0, moveRaf: null as number | null });
  const activeKeyRef = useRef(activeKey);
  activeKeyRef.current = activeKey;

  const getSceneEls = useCallback(() => {
    const root = sceneStageRef.current;
    if (!root) return { svg: null, boxPos: null, frontSlot: null, frontBird: null, behindBird: null };
    return {
      svg: root.querySelector('#g1-scene-svg') as SVGSVGElement | null,
      boxPos: root.querySelector('#g1-talk-box-pos') as SVGGElement | null,
      frontSlot: root.querySelector('#g1-talk-bird-front-slot') as SVGGElement | null,
      frontBird: root.querySelector('#g1-talk-bird-front') as SVGGElement | null,
      behindBird: root.querySelector('#g1-talk-bird-behind') as SVGGElement | null,
    };
  }, []);

  const applyPositions = useCallback(
    (bx: number, by: number, boxY: number) => {
      posRef.current.bx = bx;
      posRef.current.by = by;
      posRef.current.boxY = boxY;
      const { frontSlot, boxPos } = getSceneEls();
      frontSlot?.setAttribute('transform', `translate(${bx.toFixed(1)} ${by.toFixed(1)})`);
      boxPos?.setAttribute('transform', `translate(0 ${boxY.toFixed(1)})`);
    },
    [getSceneEls],
  );

  const triggerBirdJoy = useCallback(
    (birdEl: SVGGElement | null) => {
      if (!birdEl) return;
      birdEl.setAttribute('data-mood', 'happy');
      birdEl.setAttribute('data-wave', 'idle');
      void birdEl.getBoundingClientRect();
      birdEl.setAttribute('data-wave', 'play');
      scheduleTimer(() => birdEl.setAttribute('data-wave', 'idle'), 1360);
    },
    [scheduleTimer],
  );

  const selectConcept = useCallback(
    (conceptKey: TalkConcept['key']) => {
      const concept = CONCEPTS.find((c) => c.key === conceptKey);
      if (!concept) return;

      const { svg, frontBird, behindBird } = getSceneEls();
      setActiveKey(concept.key);
      const nextExplored = new Set(explored);
      nextExplored.add(concept.key);
      setExplored(nextExplored);

      const justCompletedAll = !completedAll && nextExplored.size === CONCEPTS.length;
      if (justCompletedAll) {
        setCompletedAll(true);
        markSlideCompleted('slide-15-talk-summary');
        playSuccessSound();
        setFeedbackTone('correct');
        setFeedbackMessage(TEXT.allExplored);
      } else {
        if (!muted) (window as G1ArtWindow).G1Audio?.playStepHop?.(nextExplored.size);
        setFeedbackTone('correct');
        setFeedbackMessage(concept.sentence);
      }

      if (posRef.current.moveRaf !== null) {
        window.cancelAnimationFrame(posRef.current.moveRaf);
        posRef.current.moveRaf = null;
      }

      const startX = posRef.current.bx;
      const startY = posRef.current.by;
      const startBoxY = posRef.current.boxY;

      const onArrived = () => {
        triggerBirdJoy(concept.behind ? behindBird : frontBird);
      };

      if (prefersReducedMotion()) {
        applyPositions(concept.birdX, concept.birdY, concept.boxY);
        svg?.setAttribute('data-talk-pose', concept.key);
        onArrived();
      } else {
        if (svg && !concept.behind) svg.setAttribute('data-talk-pose', concept.key);
        const startTime = performance.now();
        const duration = 380;
        const frame = (now: number) => {
          const t = Math.min(1, (now - startTime) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          applyPositions(
            startX + (concept.birdX - startX) * eased,
            startY + (concept.birdY - startY) * eased - 20 * Math.sin(Math.PI * t),
            startBoxY + (concept.boxY - startBoxY) * eased,
          );
          if (t < 1) {
            posRef.current.moveRaf = scheduleRaf(frame);
          } else {
            posRef.current.moveRaf = null;
            applyPositions(concept.birdX, concept.birdY, concept.boxY);
            svg?.setAttribute('data-talk-pose', concept.key);
            onArrived();
          }
        };
        posRef.current.moveRaf = scheduleRaf(frame);
      }

      speakLine(justCompletedAll ? TEXT.allExplored : concept.sentence);
    },
    [
      applyPositions,
      completedAll,
      explored,
      getSceneEls,
      markSlideCompleted,
      muted,
      playSuccessSound,
      scheduleRaf,
      speakLine,
      triggerBirdJoy,
    ],
  );

  const birdInteractRef = useRef(() => {
    const { frontBird, behindBird } = getSceneEls();
    const concept = CONCEPTS.find((c) => c.key === activeKeyRef.current);
    if (concept) {
      triggerBirdJoy(concept.behind ? behindBird : frontBird);
      if (!muted) (window as G1ArtWindow).G1Audio?.playStepHop?.(3);
      speakLine(concept.sentence);
    } else {
      triggerBirdJoy(frontBird);
      if (!muted) (window as G1ArtWindow).G1Audio?.playStepHop?.(2);
      speakLine(meta.promptPlain);
    }
  });
  birdInteractRef.current = () => {
    const { frontBird, behindBird } = getSceneEls();
    const concept = CONCEPTS.find((c) => c.key === activeKeyRef.current);
    if (concept) {
      triggerBirdJoy(concept.behind ? behindBird : frontBird);
      if (!muted) (window as G1ArtWindow).G1Audio?.playStepHop?.(3);
      speakLine(concept.sentence);
    } else {
      triggerBirdJoy(frontBird);
      if (!muted) (window as G1ArtWindow).G1Audio?.playStepHop?.(2);
      speakLine(meta.promptPlain);
    }
  };

  useEffect(() => {
    if (!assetsReady || !sceneStageRef.current) return;
    const gWin = window as G1ArtWindow;
    const svgHtml = gWin.G1Art?.renderTalkSummaryScene?.();
    if (!svgHtml) return;

    sceneStageRef.current.innerHTML = svgHtml;
    const { svg, frontBird, behindBird } = getSceneEls();

    if (svg) {
      svg.setAttribute('viewBox', '84 26 488 386');
      svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      svg.style.position = 'absolute';
      svg.style.inset = '0';
      svg.style.width = '100%';
      svg.style.height = '100%';
      svg.style.display = 'block';

      svg.setAttribute('data-intro', 'idle');
      scheduleTimer(() => {
        void svg.getBoundingClientRect();
        svg.setAttribute('data-intro', 'play');
        scheduleTimer(() => svg.setAttribute('data-intro', 'settled'), 1220);
      }, 120);
    }

    const cleanups: Array<() => void> = [];
    [frontBird, behindBird].forEach((b) => {
      if (!b) return;
      const onClick = (ev: Event) => {
        ev.preventDefault();
        birdInteractRef.current();
      };
      const onKey = (ev: KeyboardEvent) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          birdInteractRef.current();
        }
      };
      b.addEventListener('click', onClick);
      b.addEventListener('keydown', onKey);
      cleanups.push(() => {
        b.removeEventListener('click', onClick);
        b.removeEventListener('keydown', onKey);
      });
    });

    return () => {
      if (posRef.current.moveRaf !== null) window.cancelAnimationFrame(posRef.current.moveRaf);
      cleanups.forEach((fn) => fn());
    };
  }, [assetsReady, getSceneEls, scheduleTimer]);

  const handleReset = () => {
    clearAllTimers();
    (window as G1ArtWindow).G1Audio?.stopSpeech?.();
    setActiveKey('idle');
    setExplored(new Set());
    setCompletedAll(false);
    setFeedbackTone('idle');
    setFeedbackMessage('');
    applyPositions(321, 236, 0);
    const { svg, frontBird, behindBird } = getSceneEls();
    svg?.setAttribute('data-talk-pose', 'idle');
    [frontBird, behindBird].forEach((b) => {
      b?.setAttribute('data-mood', 'idle');
      b?.setAttribute('data-wave', 'idle');
    });
    speakLine(meta.promptPlain);
  };

  if (!assetsReady) {
    return (
      <LoadingScreen
        title="جارٍ تجهيز مسرح أتحدث..."
        subtitle="الدرس الأول · الموقع والاتجاه"
        onCancel={onExit}
        cancelLabel="العودة للدروس"
      />
    );
  }

  return (
    <LessonLayout
      id={config.hostId}
      ready={assetsReady}
      ariaLabel={config.ariaLabel}
      fillHeight
      header={
        <LessonHeader
          currentStep={15}
          totalSteps={16}
          progressPct={computeProgressPct(completedAll)}
          progressLabel={config.progressLabel}
          points={totalPoints}
          onExit={onExit}
          exitLabel="الدروس"
          exitBtnId="g1-exit-btn"
          progressTrackId="g1-progress-track"
          progressFillId="g1-progress-fill"
          slideBadgeId="g1-slide-badge"
          speakBtnId="g1-speak-btn"
          muteBtnId="g1-mute-btn"
          muted={muted}
          speaking={speaking}
          onSpeak={() => speakLine(meta.promptPlain)}
          onToggleMute={handleToggleMute}
          smartTeacherOpen={tutorOpen || showTeacherBubble}
          onOpenSmartTeacher={() => setShowTeacherBubble((v) => !v)}
        />
      }
      footer={
        <LessonFooter
          feedbackId="g1-feedback"
          feedbackTextId="g1-feedback-text"
          feedbackIconId="g1-feedback-icon"
          feedbackTone={feedbackTone}
          feedbackMessage={feedbackMessage}
          primaryLabel="متابعة"
          primaryMode="continue"
          primaryBtnId="g1-next-action-btn"
          onPrimaryClick={() => {
            markSlideCompleted('slide-15-talk-summary');
            onGoToSlide(15);
          }}
          showRetry={completedAll || explored.size > 0}
          retryBtnId="g1-retry-btn"
          onRetryClick={handleReset}
          showHint={!completedAll}
          onHintClick={() => {
            setShowTeacherBubble(true);
            setFeedbackTone('hint');
            setFeedbackMessage(TEXT.hint);
            speakLine(TEXT.hint);
          }}
          extraActions={
            <Lesson1StepNav
              canGoPrev
              canGoNext={false}
              onPrevSlide={() => onGoToSlide(13)}
            />
          }
        />
      }
    >
      <div className="g1-pilot-body flex w-full flex-1 min-h-0 flex-col justify-between gap-2 sm:gap-3 py-0.5 [@media(min-height:441px)]:h-full">
        <div className="g1-pilot-right-col shrink-0 space-y-1 order-1 sm:order-none">
          <div className="space-y-1.5 text-center">
            <span className="inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] px-2.5 py-0.5 text-[length:11px] sm:text-[length:var(--text-xs)] font-extrabold text-[var(--brand-primary-dark)]">
              {meta.concept}
            </span>
            <h1
              id="g1-prompt"
              className="font-[family-name:var(--font-heading)] text-[length:16px] min-[360px]:text-[length:var(--text-lg)] sm:text-[length:var(--text-2xl)] [@media(max-height:440px)]:text-[length:var(--text-base)] font-extrabold leading-tight text-[var(--ink-dark)]"
            >
              أَتَحَدَّثُ: كَيْفَ أَسْتَطيعُ تَحْديدَ{' '}
              <mark className="inline-block rounded-[var(--radius-xs)] border border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] px-1.5 sm:px-2 py-0 leading-[1.35] text-[var(--gold-ink)]">
                مَواقِعِ
              </mark>{' '}
              الأَشْياءِ؟
            </h1>
          </div>

          {showTeacherBubble ? (
            <SmartTeacherBubble
              message={meta.tutorShort}
              actionLabel="اسأل المعلم الذكي"
              onAction={() => openTutor('hint')}
            />
          ) : null}
        </div>

        <div className="g1-pilot-scene-wrap flex flex-1 min-h-[160px] [@media(min-height:441px)]:min-h-[200px] w-full flex-col overflow-hidden rounded-[var(--radius-panel)] border-2 border-[var(--border-neutral)] bg-[var(--g1-art-sky-mid,var(--surface-card))] shadow-[var(--shadow-xs)] order-2">
          <div
            ref={sceneStageRef}
            id="g1-scene-stage"
            role="region"
            aria-label="مسرح تفاعلي يوضح مواقع الطائر الست بالنسبة إلى الصندوق"
            className="g1-pilot-scene-box relative h-full w-full flex-1 min-h-0 overflow-hidden"
          />
        </div>

        <div
          className="g1-pilot-choices grid w-full shrink-0 grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-2.5 order-3"
          role="group"
          aria-label="كلمات الموقع والاتجاه الست"
        >
          {CONCEPTS.map((c) => {
            const isPressed = activeKey === c.key;
            const isSeen = explored.has(c.key);
            return (
              <button
                key={c.key}
                id={`g1-talk-${c.key}`}
                type="button"
                data-pose={c.key}
                data-explored={isSeen ? 'true' : 'false'}
                aria-pressed={isPressed}
                onClick={() => selectConcept(c.key)}
                className={cn(
                  'g1-talk-btn flex min-h-[48px] sm:min-h-[60px] [@media(max-height:440px)]:min-h-[44px] items-center justify-center gap-1.5 rounded-[var(--radius-card)] border-2 px-2 py-1.5 font-extrabold cursor-pointer select-none transition-all',
                  isPressed
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary-tint)] text-[var(--brand-primary-dark)] ring-2 ring-[var(--brand-primary)]/25'
                    : isSeen
                      ? 'border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)] text-[var(--answer-correct-ink)]'
                      : 'border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)] hover:border-[var(--brand-primary-border)]',
                )}
              >
                {isSeen ? (
                  <Check className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                ) : null}
                <span className="text-[length:var(--text-base)] sm:text-[length:var(--text-lg)]">
                  {c.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </LessonLayout>
  );
}
