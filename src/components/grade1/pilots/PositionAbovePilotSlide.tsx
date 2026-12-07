import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnswerCard,
  FeedbackPanel,
  LessonFooter,
  LessonHeader,
  LessonLayout,
  type FeedbackTone,
} from '../../lesson';
import { SmartTeacherBubble } from '../../tutor';
import { LoadingScreen } from '../../ui';
import {
  activateGrade1HostDom,
  loadGrade1LessonBundle,
  syncGrade1MuteFromAudioModule,
  syncGrade1RuntimeFromStore,
} from '../../../grade1/grade1RuntimeAdapter';
import { GRADE1_HOST_CONFIGS } from '../Grade1LessonShell';
import { G1_MUTE_KEY } from '../../../stores/persistence';
import { useBookStore } from '../../../stores/useBookStore';
import { useTutorStore } from '../../../stores/useTutorStore';
import { playFeedbackTone, speakArabicText, stopAllSpeech } from '../../../services/audioService';

type OptionKey = 'branch' | 'ground';
type SlidePhase = 'idle' | 'selected' | 'wrong' | 'correct';

interface G1ArtWindow extends Window {
  G1Art?: {
    renderTreeAboveScene?: () => string;
  };
  G1Audio?: {
    speakPromptOnOpen?: (text: string) => void;
    speakArabic?: (text: string, opts?: Record<string, unknown>) => void;
    playSuccessChime?: () => void;
    playGentleHintCue?: () => void;
    stopSpeech?: () => void;
    setMuted?: (muted: boolean) => void;
    isMuted?: () => boolean;
  };
}

const SLIDE_TEXT = {
  id: 'slide-01-above',
  concept: 'المفهوم · فَوْقَ',
  promptPlain: 'اِلْمَسِ القِرْدَ الَّذي فَوْقَ الغُصْنِ.',
  instruction: 'اضغط على القرد الصحيح في المشهد أو اختر إحدى البطاقتين بالأسفل.',
  success: 'أحسنت! هذا القردُ فَوْقَ الغُصْنِ.',
  hint: 'انظر إلى الغُصْنِ المضيء في الأعلى، ثم اختر القرد الجالس فوقه.',
  needSelectHint: 'اختر أحد القردين أولًا ثم اضغط «تحقّق».',
  tutorShort: 'كلمة «فَوْقَ» تعني في الأعلى على الشيء.',
};

export interface PositionAbovePilotSlideProps {
  onExit: () => void;
  onContinueToNextSlide: () => void;
}

/**
 * Pilot Grade 1 Slide 1 (`فَوْقَ` — Monkey Above the Branch) built natively inside
 * the 3-zone mobile-first `LessonLayout` using `LessonHeader`, `LessonFooter`,
 * `AnswerCard`, `FeedbackPanel`, `HintButton`, `AudioButton`, and `SmartTeacherBubble`,
 * while preserving 100% of original cartoon SVG artwork, sound cues, animations, and Zustand progress.
 */
export function PositionAbovePilotSlide({
  onExit,
  onContinueToNextSlide,
}: PositionAbovePilotSlideProps) {
  const config = GRADE1_HOST_CONFIGS['u0-lesson1'];
  const book = useBookStore((s) => s.book);
  const totalPoints = useBookStore((s) => s.totalPoints);
  const setBookState = useBookStore((s) => s.setBookState);
  const setMuted = useBookStore((s) => s.setMuted);
  const setGrade1LastActive = useBookStore((s) => s.setGrade1LastActive);
  const openTutor = useTutorStore((s) => s.openTutor);
  const tutorOpen = useTutorStore((s) => s.isOpen);
  const setSlideContext = useTutorStore((s) => s.setSlideContext);

  const [assetsReady, setAssetsReady] = useState(() =>
    Boolean((window as G1ArtWindow).G1Art?.renderTreeAboveScene),
  );
  const [selected, setSelected] = useState<OptionKey | null>(null);
  const [phase, setPhase] = useState<SlidePhase>('idle');
  const [feedbackTone, setFeedbackTone] = useState<FeedbackTone>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [hintUsed, setHintUsed] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [showTeacherBubble, setShowTeacherBubble] = useState(false);

  const sceneStageRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const completedSlides = book.grade1?.u0Lesson1?.completedSlides ?? [];
  const muted = book.muted;

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const speakLine = useCallback(
    (text: string, autoMode = false) => {
      if (muted || !text) return;
      const gWin = window as G1ArtWindow;
      setSpeaking(true);
      scheduleTimer(() => setSpeaking(false), 1800);
      if (autoMode && gWin.G1Audio?.speakPromptOnOpen) {
        gWin.G1Audio.speakPromptOnOpen(text);
        return;
      }
      if (gWin.G1Audio?.speakArabic) {
        gWin.G1Audio.speakArabic(text, { interrupt: true });
        return;
      }
      speakArabicText(text, { muted });
    },
    [muted, scheduleTimer],
  );

  // Sync active slide index (`0`), runtime assets, AI Tutor context, and Escape exit key
  useEffect(() => {
    let cancelled = false;
    setBookState((prev) => {
      const existing = prev.grade1?.u0Lesson1 ?? {
        completedSlides: [],
        lastSlideIndex: 0,
        started: false,
      };
      if (existing.lastSlideIndex === 0 && existing.started === true) {
        return prev;
      }
      return {
        ...prev,
        activeGrade: 'grade1',
        mapSubView: 'g1_u0_sections',
        grade1: {
          ...prev.grade1,
          lastActiveLesson: 'u0Lesson1',
          u0Lesson1: {
            ...existing,
            started: true,
            lastSlideIndex: 0,
          },
        },
      };
    });
    activateGrade1HostDom(config);
    setGrade1LastActive('u0Lesson1');

    setSlideContext({
      grade: 'grade1',
      g1LessonKey: 'u0Lesson1',
      lesson: 1,
      lessonTitle: 'الدرس الأول: الموقع والاتجاه',
      stationTitle: 'الشريحة 1: مفهوم فَوْقَ',
      slideTitle: SLIDE_TEXT.promptPlain,
      questionPrompt: SLIDE_TEXT.promptPlain,
    });

    loadGrade1LessonBundle('u0-lesson1')
      .then(() => {
        if (!cancelled) {
          setAssetsReady(true);
          syncGrade1MuteFromAudioModule();
        }
      })
      .catch((err) => {
        console.error('Failed to load Grade 1 pilot art bundle:', err);
        if (!cancelled) setAssetsReady(true);
      });

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape' && !useTutorStore.getState().isOpen) {
        ev.preventDefault();
        onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelled = true;
      clearAllTimers();
      window.removeEventListener('keydown', onKeyDown);
      stopAllSpeech();
      (window as G1ArtWindow).G1Audio?.stopSpeech?.();
      delete document.body.dataset.view;
      setSlideContext(null);
    };
  }, [clearAllTimers, config, onExit, setBookState, setGrade1LastActive, setSlideContext]);

  const getSceneEls = useCallback(() => {
    const root = sceneStageRef.current;
    if (!root) return { svg: null, branchMonkey: null, groundMonkey: null };
    return {
      svg: root.querySelector('#g1-scene-svg') as SVGSVGElement | null,
      branchMonkey: root.querySelector('#g1-monkey-branch') as SVGGElement | null,
      groundMonkey: root.querySelector('#g1-monkey-ground') as SVGGElement | null,
    };
  }, []);

  const triggerBranchCue = useCallback(
    (mode: 'none' | 'hint' | 'success', durationMs = 0) => {
      const { svg } = getSceneEls();
      if (!svg) return;
      svg.setAttribute('data-branch-cue', 'none');
      void svg.getBoundingClientRect();
      svg.setAttribute('data-branch-cue', mode);
      if (durationMs > 0) {
        scheduleTimer(() => {
          if (svg.getAttribute('data-branch-cue') === mode) {
            svg.setAttribute('data-branch-cue', 'none');
          }
        }, durationMs);
      }
    },
    [getSceneEls, scheduleTimer],
  );

  const handleSelectOption = useCallback(
    (option: OptionKey) => {
      const { branchMonkey, groundMonkey } = getSceneEls();
      if (phase === 'correct') {
        if (option === 'branch' && branchMonkey) {
          branchMonkey.setAttribute('data-wave', 'idle');
          void branchMonkey.getBoundingClientRect();
          branchMonkey.setAttribute('data-wave', 'play');
          triggerBranchCue('success', 1200);
          speakLine(SLIDE_TEXT.success);
        }
        return;
      }

      setSelected(option);
      setPhase('selected');
      if (feedbackTone === 'wrong' || feedbackTone === 'hint') {
        setFeedbackTone('idle');
        setFeedbackMessage('');
      }

      branchMonkey?.setAttribute('data-selected', option === 'branch' ? 'true' : 'false');
      groundMonkey?.setAttribute('data-selected', option === 'ground' ? 'true' : 'false');
    },
    [feedbackTone, getSceneEls, phase, speakLine, triggerBranchCue],
  );

  const selectOptionRef = useRef(handleSelectOption);
  selectOptionRef.current = handleSelectOption;

  // Inject original cartoon SVG scene once when assets are ready and bind monkey hit targets
  useEffect(() => {
    if (!assetsReady || !sceneStageRef.current) return;
    const gWin = window as G1ArtWindow;
    const svgHtml = gWin.G1Art?.renderTreeAboveScene?.();
    if (!svgHtml) return;

    sceneStageRef.current.innerHTML = svgHtml;
    const { svg, branchMonkey, groundMonkey } = getSceneEls();

    if (svg) {
      // Tighten scene framing cleanly on Pilot Slide 1 so the tree, sun, and monkeys fill the stage larger without clipping
      svg.setAttribute('viewBox', '68 24 504 390');
      svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      svg.style.position = 'absolute';
      svg.style.inset = '0';
      svg.style.width = '100%';
      svg.style.height = '100%';
      svg.style.display = 'block';

      // Extend meadow below original y=418 seam when tall portrait containers stretch above 4:3
      const ns = 'http://www.w3.org/2000/svg';
      const meadowFill =
        svg.querySelector('path[fill*="meadow"], rect[fill*="meadow"], defs [id*="meadow"] stop:last-child')?.getAttribute('fill') ||
        svg.querySelector('defs [id*="grass"] stop:last-child')?.getAttribute('stop-color') ||
        svg.querySelector('defs [id*="hill"] stop:first-child')?.getAttribute('stop-color') ||
        'var(--g1-art-hill-front, #7bc748)';
      const bottomExt = document.createElementNS(ns, 'rect');
      bottomExt.setAttribute('x', '-2500');
      bottomExt.setAttribute('y', '412');
      bottomExt.setAttribute('width', '6000');
      bottomExt.setAttribute('height', '1800');
      bottomExt.setAttribute('fill', meadowFill);
      const defsEl = svg.querySelector('defs');
      const groundTarget = branchMonkey || svg.lastElementChild;
      if (groundTarget && defsEl) {
        const firstBgHill = svg.querySelector('rect + path, rect + g + path');
        if (firstBgHill) {
          svg.insertBefore(bottomExt, firstBgHill);
        }
      }

      if (branchMonkey) {
        branchMonkey.setAttribute('transform', 'translate(204, 236) scale(1.16)');
      }
      if (groundMonkey) {
        groundMonkey.setAttribute('transform', 'translate(500, 392) scale(1.16)');
      }

      svg.setAttribute('data-intro', 'idle');
      scheduleTimer(() => {
        void svg.getBoundingClientRect();
        svg.setAttribute('data-intro', 'play');
        scheduleTimer(() => {
          svg.setAttribute('data-intro', 'settled');
        }, 1220);
      }, 120);
    }

    const bindSvgControl = (el: SVGGElement | null, key: OptionKey) => {
      if (!el) return () => {};
      const onClick = (ev: Event) => {
        ev.preventDefault();
        selectOptionRef.current(key);
      };
      const onKey = (ev: KeyboardEvent) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectOptionRef.current(key);
        }
      };
      el.addEventListener('click', onClick);
      el.addEventListener('keydown', onKey);
      return () => {
        el.removeEventListener('click', onClick);
        el.removeEventListener('keydown', onKey);
      };
    };

    const unbindBranch = bindSvgControl(branchMonkey, 'branch');
    const unbindGround = bindSvgControl(groundMonkey, 'ground');

    return () => {
      unbindBranch();
      unbindGround();
    };
  }, [assetsReady, getSceneEls, scheduleTimer]);

  const markSlideCompletedInStore = useCallback(() => {
    setBookState((prev) => {
      const existing = prev.grade1?.u0Lesson1 ?? {
        completedSlides: [],
        lastSlideIndex: 0,
        started: true,
      };
      const nextSet = new Set(existing.completedSlides || []);
      nextSet.add(SLIDE_TEXT.id);
      return {
        ...prev,
        activeGrade: 'grade1',
        mapSubView: 'g1_u0_sections',
        grade1: {
          ...prev.grade1,
          lastActiveLesson: 'u0Lesson1',
          u0Lesson1: {
            ...existing,
            started: true,
            lastSlideIndex: 0,
            completedSlides: Array.from(nextSet),
          },
        },
      };
    });
    syncGrade1RuntimeFromStore();
  }, [setBookState]);

  const handleCheckAnswer = () => {
    if (phase === 'correct') {
      onContinueToNextSlide();
      return;
    }

    if (!selected) {
      setFeedbackTone('hint');
      setFeedbackMessage(SLIDE_TEXT.needSelectHint);
      speakLine(SLIDE_TEXT.needSelectHint);
      return;
    }

    const { branchMonkey, groundMonkey } = getSceneEls();
    const gWin = window as G1ArtWindow;

    if (selected === 'branch') {
      clearAllTimers();
      setPhase('correct');
      setFeedbackTone('correct');
      setFeedbackMessage(SLIDE_TEXT.success);
      if (branchMonkey) {
        branchMonkey.setAttribute('data-mood', 'happy');
        branchMonkey.setAttribute('data-selected', 'true');
        branchMonkey.setAttribute('data-wave', 'idle');
        void branchMonkey.getBoundingClientRect();
        branchMonkey.setAttribute('data-wave', 'play');
      }
      groundMonkey?.setAttribute('data-selected', 'false');
      triggerBranchCue('success', 1400);

      if (gWin.G1Audio?.playSuccessChime) {
        if (!muted) gWin.G1Audio.playSuccessChime();
      } else {
        playFeedbackTone(true, undefined, 1, muted);
      }

      markSlideCompletedInStore();
      speakLine(SLIDE_TEXT.success);
      return;
    }

    // Wrong option -> calm hint + monkey nudge + branch glow cue
    setPhase('wrong');
    setFeedbackTone('hint');
    setFeedbackMessage(SLIDE_TEXT.hint);
    setHintUsed(true);
    setShowTeacherBubble(true);

    if (groundMonkey) {
      groundMonkey.setAttribute('data-nudge', 'idle');
      void groundMonkey.getBoundingClientRect();
      groundMonkey.setAttribute('data-nudge', 'play');
      scheduleTimer(() => groundMonkey.setAttribute('data-nudge', 'idle'), 620);
    }
    triggerBranchCue('hint', 2600);

    if (gWin.G1Audio?.playGentleHintCue) {
      if (!muted) gWin.G1Audio.playGentleHintCue();
    } else {
      playFeedbackTone(false, undefined, 1, muted);
    }
    speakLine(SLIDE_TEXT.hint);
  };

  const handleResetSlide = () => {
    clearAllTimers();
    stopAllSpeech();
    (window as G1ArtWindow).G1Audio?.stopSpeech?.();
    setSelected(null);
    setPhase('idle');
    setFeedbackTone('idle');
    setFeedbackMessage('');
    setHintUsed(false);

    const { svg, branchMonkey, groundMonkey } = getSceneEls();
    if (branchMonkey) {
      branchMonkey.setAttribute('data-mood', 'idle');
      branchMonkey.setAttribute('data-wave', 'idle');
      branchMonkey.setAttribute('data-nudge', 'idle');
      branchMonkey.setAttribute('data-selected', 'false');
    }
    if (groundMonkey) {
      groundMonkey.setAttribute('data-mood', 'idle');
      groundMonkey.setAttribute('data-wave', 'idle');
      groundMonkey.setAttribute('data-nudge', 'idle');
      groundMonkey.setAttribute('data-selected', 'false');
    }
    if (svg) {
      svg.setAttribute('data-branch-cue', 'none');
    }
    speakLine(SLIDE_TEXT.promptPlain);
  };

  const handleTriggerHint = () => {
    setHintUsed(true);
    setShowTeacherBubble(true);
    setFeedbackTone('hint');
    setFeedbackMessage(SLIDE_TEXT.hint);
    triggerBranchCue('hint', 2600);
    speakLine(SLIDE_TEXT.hint);
  };

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    try {
      localStorage.setItem(G1_MUTE_KEY, nextMuted ? 'true' : 'false');
    } catch {}
    (window as G1ArtWindow).G1Audio?.setMuted?.(nextMuted);
  };

  if (!assetsReady) {
    return (
      <LoadingScreen
        title="جارٍ تجهيز شريحة «فَوْقَ»..."
        subtitle="الدرس الأول · الموقع والاتجاه"
        onCancel={onExit}
        cancelLabel="العودة للدروس"
      />
    );
  }

  const lessonProgressPct = Math.max(
    phase === 'correct' ? 7 : 3,
    Math.round((completedSlides.length / 16) * 100),
  );

  return (
    <LessonLayout
      id={config.hostId}
      ready={assetsReady}
      ariaLabel={config.ariaLabel}
      fillHeight
      header={
        <LessonHeader
          currentStep={1}
          totalSteps={16}
          progressPct={lessonProgressPct}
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
          onSpeak={() => speakLine(SLIDE_TEXT.promptPlain)}
          onToggleMute={handleToggleMute}
          smartTeacherOpen={tutorOpen || showTeacherBubble}
          onOpenSmartTeacher={() => {
            setShowTeacherBubble((v) => !v);
          }}
        />
      }
      footer={
        <LessonFooter
          feedbackId="g1-feedback"
          feedbackTextId="g1-feedback-text"
          feedbackIconId="g1-feedback-icon"
          feedbackTone={feedbackTone}
          feedbackMessage={feedbackMessage}
          primaryLabel={phase === 'correct' ? 'متابعة' : 'تحقّق'}
          primaryMode={phase === 'correct' ? 'continue' : 'check'}
          primaryBtnId={phase === 'correct' ? 'g1-next-action-btn' : 'g1-primary-check-btn'}
          onPrimaryClick={handleCheckAnswer}
          showRetry={phase === 'correct' || phase === 'wrong'}
          retryBtnId="g1-retry-btn"
          onRetryClick={handleResetSlide}
          showHint={phase !== 'correct'}
          hintActive={hintUsed}
          onHintClick={handleTriggerHint}
        />
      }
    >
      <div className="g1-pilot-body flex w-full flex-1 min-h-0 flex-col justify-between gap-2 sm:gap-3 py-0.5 [@media(min-height:441px)]:h-full">
        {/* Interactive Storybook Illustration Canvas */}
        <div className="g1-pilot-right-col shrink-0 space-y-1 sm:space-y-1.5 order-1 sm:order-none">
          {/* Single-Goal Concept Header + Prompt */}
          <div className="space-y-0.5 text-center">
            <span className="inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] px-2.5 py-0.5 text-[length:11px] sm:text-[length:var(--text-xs)] font-extrabold text-[var(--brand-primary-dark)]">
              {SLIDE_TEXT.concept}
            </span>
            <h1
              id="g1-prompt"
              className="font-[family-name:var(--font-heading)] text-[length:17px] min-[360px]:text-[length:var(--text-xl)] sm:text-[length:var(--text-2xl)] [@media(max-height:440px)]:text-[length:var(--text-base)] font-extrabold leading-tight sm:leading-snug text-[var(--ink-dark)]"
            >
              اِلْمَسِ القِرْدَ الَّذي{' '}
              <mark className="rounded-[var(--radius-xs)] border border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] px-1.5 sm:px-2 py-0.5 text-[var(--gold-ink)]">
                فَوْقَ
              </mark>{' '}
              الغُصْنِ.
            </h1>
            <p className="hidden [@media(min-height:820px)]:block text-[length:var(--text-xs)] text-[var(--muted)]">
              {SLIDE_TEXT.instruction}
            </p>
          </div>

          {/* Non-blocking Compact SmartTeacher Speech Bubble */}
          {showTeacherBubble ? (
            <SmartTeacherBubble
              message={SLIDE_TEXT.tutorShort}
              actionLabel="اسأل المعلم الذكي"
              onAction={() => openTutor('hint')}
            />
          ) : null}
        </div>

        {/* Storybook Illustration Card — expands dynamically to occupy 55-65% of viewport */}
        <div className="g1-pilot-scene-wrap flex flex-1 min-h-[160px] [@media(min-height:441px)]:min-h-[210px] w-full flex-col overflow-hidden rounded-[var(--radius-panel)] border-2 border-[var(--border-neutral)] bg-[var(--g1-art-sky-mid,var(--surface-card))] shadow-[var(--shadow-xs)] order-2">
          <div
            ref={sceneStageRef}
            id="g1-scene-stage"
            role="region"
            aria-label="المشهد التفاعلي: القردان والشجرة"
            className="g1-pilot-scene-box relative h-full w-full flex-1 min-h-0 overflow-hidden"
          />
        </div>

        {/* Tactile AnswerCard Options synced with Scene Selection */}
        <div
          className="g1-pilot-choices grid w-full shrink-0 grid-cols-2 gap-2.5 sm:gap-4 order-3"
          role="group"
          aria-label="خيارات الإجابة"
        >
          <AnswerCard
            badge="أ"
            badgeClassName="hidden min-[360px]:inline-flex"
            title="فوق الغصن"
            aria-label="القرد فوق الغصن"
            className="px-3 sm:px-5"
            state={
              phase === 'correct'
                ? 'correct'
                : selected === 'branch'
                  ? 'selected'
                  : 'default'
            }
            onClick={() => handleSelectOption('branch')}
          />
          <AnswerCard
            badge="ب"
            badgeClassName="hidden min-[360px]:inline-flex"
            title="على الأرض"
            aria-label="القرد على الأرض"
            className="px-3 sm:px-5"
            state={
              phase === 'wrong' && selected === 'ground'
                ? 'wrong'
                : selected === 'ground'
                  ? 'selected'
                  : 'default'
            }
            onClick={() => handleSelectOption('ground')}
          />
        </div>
      </div>
    </LessonLayout>
  );
}
