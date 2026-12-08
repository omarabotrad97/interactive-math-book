import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnswerCard,
  LessonFooter,
  LessonHeader,
  LessonLayout,
  type FeedbackTone,
} from '../../lesson';
import { SmartTeacherBubble } from '../../tutor';
import { LoadingScreen } from '../../ui';
import { Lesson1StepNav } from './Lesson1StepNav';
import type { U0Lesson1SlideId } from './lesson1Data';
import { grade1Audio } from '../../../services/grade1Audio';
import { lesson1Art } from './lesson1Art';
import { useG1Lesson1Lifecycle } from './useG1Lesson1Lifecycle';

type OptionKey = 'correct' | 'distractor';
type SlidePhase = 'idle' | 'selected' | 'wrong' | 'correct';

interface PositionalSlideConfig {
  slideId: 'slide-01-above' | 'slide-02-under' | 'slide-03-infront' | 'slide-04-behind';
  slideIndex: number;
  renderFn:
    | 'renderTreeAboveScene'
    | 'renderTreeUnderScene'
    | 'renderBirdBoxFrontScene'
    | 'renderBirdBoxBehindScene';
  viewBox: string;
  extendMeadow?: boolean;
  introSettleMs: number;
  cueAttr: 'data-branch-cue' | 'data-box-cue';
  celebrateAttr: 'data-wave' | 'data-flap';
  celebrateDurationMs: number;
  correctElId: string;
  distractorElId: string;
  correctScaleTransform?: string;
  distractorScaleTransform?: string;
  ariaRegionLabel: string;
  promptPrefix: string;
  keyword: string;
  promptSuffix: string;
  instruction: string;
  successMsg: string;
  hintMsg: string;
  needSelectMsg: string;
  options: [
    { key: OptionKey; badge: string; title: string; ariaLabel: string },
    { key: OptionKey; badge: string; title: string; ariaLabel: string },
  ];
}

const POSITIONAL_CONFIGS: Record<PositionalSlideConfig['slideId'], PositionalSlideConfig> = {
  'slide-01-above': {
    slideId: 'slide-01-above',
    slideIndex: 0,
    renderFn: 'renderTreeAboveScene',
    viewBox: '68 24 504 390',
    extendMeadow: true,
    introSettleMs: 1220,
    cueAttr: 'data-branch-cue',
    celebrateAttr: 'data-wave',
    celebrateDurationMs: 1360,
    correctElId: 'g1-monkey-branch',
    distractorElId: 'g1-monkey-ground',
    correctScaleTransform: 'translate(204, 236) scale(1.16)',
    distractorScaleTransform: 'translate(500, 392) scale(1.16)',
    ariaRegionLabel: 'المشهد التفاعلي: القردان والشجرة',
    promptPrefix: 'اِلْمَسِ القِرْدَ الَّذي',
    keyword: 'فَوْقَ',
    promptSuffix: 'الغُصْنِ.',
    instruction: 'اضغط على القرد الصحيح في المشهد أو اختر إحدى البطاقتين بالأسفل.',
    successMsg: 'أحسنت! هذا القردُ فَوْقَ الغُصْنِ.',
    hintMsg: 'انظر إلى الغُصْنِ المضيء في الأعلى، ثم اختر القرد الجالس فوقه.',
    needSelectMsg: 'اختر أحد القردين أولًا ثم اضغط «تحقّق».',
    options: [
      { key: 'correct', badge: 'أ', title: 'فوق الغصن', ariaLabel: 'القرد فوق الغصن' },
      { key: 'distractor', badge: 'ب', title: 'على الأرض', ariaLabel: 'القرد على الأرض' },
    ],
  },
  'slide-02-under': {
    slideId: 'slide-02-under',
    slideIndex: 1,
    renderFn: 'renderTreeUnderScene',
    viewBox: '68 24 504 390',
    extendMeadow: true,
    introSettleMs: 1220,
    cueAttr: 'data-branch-cue',
    celebrateAttr: 'data-wave',
    celebrateDurationMs: 1360,
    correctElId: 'g1-monkey-under',
    distractorElId: 'g1-monkey-top',
    correctScaleTransform: 'translate(248, 394) scale(1.06)',
    distractorScaleTransform: 'translate(248, 214) scale(1.06)',
    ariaRegionLabel: 'المشهد التفاعلي: القرد تحت الغصن والقرد فوق الغصن',
    promptPrefix: 'اِلْمَسِ القِرْدَ الَّذي',
    keyword: 'تَحْتَ',
    promptSuffix: 'الغُصْنِ.',
    instruction: 'اضغط على القرد أسفل الغصن أو اختر البطاقة المناسبة بالأسفل.',
    successMsg: 'أحسنت! هذا القردُ تَحْتَ الغُصْنِ.',
    hintMsg: 'انظر أَسْفَلَ الغُصْنِ، ثم جرّب مرّةً أخرى.',
    needSelectMsg: 'اختر أحد القردين أولًا ثم اضغط «تحقّق».',
    options: [
      { key: 'correct', badge: 'أ', title: 'تحت الغصن', ariaLabel: 'القرد تحت الغصن' },
      { key: 'distractor', badge: 'ب', title: 'فوق الغصن', ariaLabel: 'القرد فوق الغصن' },
    ],
  },
  'slide-03-infront': {
    slideId: 'slide-03-infront',
    slideIndex: 2,
    renderFn: 'renderBirdBoxFrontScene',
    viewBox: '94 28 478 382',
    extendMeadow: false,
    introSettleMs: 1340,
    cueAttr: 'data-box-cue',
    celebrateAttr: 'data-flap',
    celebrateDurationMs: 1360,
    correctElId: 'g1-bird-front',
    distractorElId: 'g1-bird-behind',
    ariaRegionLabel: 'المشهد التفاعلي: الطائر أمام الصندوق وخلف الصندوق',
    promptPrefix: 'اِلْمَسِ الطَّيْرَ الَّذي',
    keyword: 'أَمامَ',
    promptSuffix: 'الصُّنْدوقِ.',
    instruction: 'اضغط على الطائر الظاهر أمام الصندوق أو اختر البطاقة المناسبة.',
    successMsg: 'أحسنت! هذا الطَّيْرُ أَمامَ الصُّنْدوقِ.',
    hintMsg: 'انظر أَمامَ الصُّنْدوقِ، ثم جرّب مرّةً أخرى.',
    needSelectMsg: 'اختر أحد الطائرين أولًا ثم اضغط «تحقّق».',
    options: [
      { key: 'correct', badge: 'أ', title: 'أمام الصندوق', ariaLabel: 'الطائر أمام الصندوق' },
      { key: 'distractor', badge: 'ب', title: 'خلف الصندوق', ariaLabel: 'الطائر خلف الصندوق' },
    ],
  },
  'slide-04-behind': {
    slideId: 'slide-04-behind',
    slideIndex: 3,
    renderFn: 'renderBirdBoxBehindScene',
    viewBox: '94 28 478 382',
    extendMeadow: false,
    introSettleMs: 1340,
    cueAttr: 'data-box-cue',
    celebrateAttr: 'data-flap',
    celebrateDurationMs: 1360,
    correctElId: 'g1-bird-behind',
    distractorElId: 'g1-bird-front',
    ariaRegionLabel: 'المشهد التفاعلي: الطائر خلف الصندوق والطائر أمام الصندوق',
    promptPrefix: 'اِلْمَسِ الطَّيْرَ الَّذي',
    keyword: 'خَلْفَ',
    promptSuffix: 'الصُّنْدوقِ.',
    instruction: 'اضغط على الطائر الموجود وراء الصندوق أو اختر البطاقة المناسبة.',
    successMsg: 'أحسنت! هذا الطَّيْرُ خَلْفَ الصُّنْدوقِ.',
    hintMsg: 'انظر خَلْفَ الصُّنْدوقِ، ثم جرّب مرّةً أخرى.',
    needSelectMsg: 'اختر أحد الطائرين أولًا ثم اضغط «تحقّق».',
    options: [
      { key: 'correct', badge: 'أ', title: 'خلف الصندوق', ariaLabel: 'الطائر خلف الصندوق' },
      { key: 'distractor', badge: 'ب', title: 'أمام الصندوق', ariaLabel: 'الطائر أمام الصندوق' },
    ],
  },
};

export interface PositionalSceneSlideProps {
  slideId: PositionalSlideConfig['slideId'];
  onExit: () => void;
  onGoToSlide: (slideIndex: number) => void;
}

/**
 * Shared native React component for Lesson 1 discovery slides 1-4 (`فوق`, `تحت`, `أمام`, `خلف`),
 * built inside `LessonLayout fillHeight` with enlarged storybook SVG, big tactile `AnswerCard`s,
 * single-row `LessonFooter`, `SmartTeacherBubble`, and preserved original SVG characters & sounds.
 */
export function PositionalSceneSlide({
  slideId,
  onExit,
  onGoToSlide,
}: PositionalSceneSlideProps) {
  const slideCfg = POSITIONAL_CONFIGS[slideId];
  const {
    config,
    meta,
    assetsReady,
    totalPoints,
    isCompletedBefore,
    muted,
    speaking,
    tutorOpen,
    openTutor,
    scheduleTimer,
    clearAllTimers,
    speakLine,
    playSuccessSound,
    playHintSound,
    markSlideCompleted,
    handleToggleMute,
    computeProgressPct,
  } = useG1Lesson1Lifecycle({
    slideId,
    slideIndex: slideCfg.slideIndex,
    onExit,
  });

  const [selected, setSelected] = useState<OptionKey | null>(null);
  const [phase, setPhase] = useState<SlidePhase>('idle');
  const [feedbackTone, setFeedbackTone] = useState<FeedbackTone>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [hintUsed, setHintUsed] = useState(false);
  const [showTeacherBubble, setShowTeacherBubble] = useState(false);

  const sceneStageRef = useRef<HTMLDivElement | null>(null);

  const getSceneEls = useCallback(() => {
    const root = sceneStageRef.current;
    if (!root) return { svg: null, correctEl: null, distractorEl: null };
    return {
      svg: root.querySelector('#g1-scene-svg') as SVGSVGElement | null,
      correctEl: root.querySelector(`#${slideCfg.correctElId}`) as SVGGElement | null,
      distractorEl: root.querySelector(`#${slideCfg.distractorElId}`) as SVGGElement | null,
    };
  }, [slideCfg.correctElId, slideCfg.distractorElId]);

  const triggerCue = useCallback(
    (mode: 'none' | 'hint' | 'success', durationMs = 0) => {
      const { svg } = getSceneEls();
      if (!svg) return;
      svg.setAttribute(slideCfg.cueAttr, 'none');
      void svg.getBoundingClientRect();
      svg.setAttribute(slideCfg.cueAttr, mode);
      if (durationMs > 0) {
        scheduleTimer(() => {
          if (svg.getAttribute(slideCfg.cueAttr) === mode) {
            svg.setAttribute(slideCfg.cueAttr, 'none');
          }
        }, durationMs);
      }
    },
    [getSceneEls, scheduleTimer, slideCfg.cueAttr],
  );

  const handleSelectOption = useCallback(
    (option: OptionKey) => {
      const { correctEl, distractorEl } = getSceneEls();
      if (phase === 'correct') {
        if (option === 'correct' && correctEl) {
          correctEl.setAttribute(slideCfg.celebrateAttr, 'idle');
          void correctEl.getBoundingClientRect();
          correctEl.setAttribute(slideCfg.celebrateAttr, 'play');
          triggerCue('success', 1200);
          speakLine(slideCfg.successMsg);
        }
        return;
      }

      setSelected(option);
      setPhase('selected');
      if (feedbackTone === 'wrong' || feedbackTone === 'hint') {
        setFeedbackTone('idle');
        setFeedbackMessage('');
      }

      correctEl?.setAttribute('data-selected', option === 'correct' ? 'true' : 'false');
      distractorEl?.setAttribute('data-selected', option === 'distractor' ? 'true' : 'false');
    },
    [
      feedbackTone,
      getSceneEls,
      phase,
      slideCfg.celebrateAttr,
      slideCfg.successMsg,
      speakLine,
      triggerCue,
    ],
  );

  const selectOptionRef = useRef(handleSelectOption);
  selectOptionRef.current = handleSelectOption;

  // Inject original cartoon SVG scene when ready and configure enlarged framing
  useEffect(() => {
    if (!assetsReady || !sceneStageRef.current) return;
    const renderFn = lesson1Art[slideCfg.renderFn];
    const svgHtml = typeof renderFn === 'function' ? renderFn() : '';
    if (!svgHtml) return;

    sceneStageRef.current.innerHTML = svgHtml;
    const { svg, correctEl, distractorEl } = getSceneEls();

    if (svg) {
      svg.setAttribute('viewBox', slideCfg.viewBox);
      svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      svg.style.position = 'absolute';
      svg.style.inset = '0';
      svg.style.width = '100%';
      svg.style.height = '100%';
      svg.style.display = 'block';

      if (slideCfg.extendMeadow) {
        const ns = 'http://www.w3.org/2000/svg';
        const meadowFill =
          svg
            .querySelector('path[fill*="meadow"], rect[fill*="meadow"], defs [id*="meadow"] stop:last-child')
            ?.getAttribute('fill') ||
          svg.querySelector('defs [id*="grass"] stop:last-child')?.getAttribute('stop-color') ||
          svg.querySelector('defs [id*="hill"] stop:first-child')?.getAttribute('stop-color') ||
          'var(--g1-art-hill-front, #7bc748)';
        const bottomExt = document.createElementNS(ns, 'rect');
        bottomExt.setAttribute('x', '-2500');
        bottomExt.setAttribute('y', '412');
        bottomExt.setAttribute('width', '6000');
        bottomExt.setAttribute('height', '1800');
        bottomExt.setAttribute('fill', meadowFill);
        const firstBgHill = svg.querySelector('rect + path, rect + g + path');
        if (firstBgHill) {
          svg.insertBefore(bottomExt, firstBgHill);
        }
      }

      if (correctEl && slideCfg.correctScaleTransform) {
        correctEl.setAttribute('transform', slideCfg.correctScaleTransform);
      }
      if (distractorEl && slideCfg.distractorScaleTransform) {
        distractorEl.setAttribute('transform', slideCfg.distractorScaleTransform);
      }

      svg.setAttribute('data-intro', 'idle');
      scheduleTimer(() => {
        void svg.getBoundingClientRect();
        svg.setAttribute('data-intro', 'play');
        scheduleTimer(() => {
          svg.setAttribute('data-intro', 'settled');
        }, slideCfg.introSettleMs);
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

    const unbindCorrect = bindSvgControl(correctEl, 'correct');
    const unbindDistractor = bindSvgControl(distractorEl, 'distractor');

    return () => {
      unbindCorrect();
      unbindDistractor();
    };
  }, [assetsReady, getSceneEls, scheduleTimer, slideCfg]);

  const handleCheckAnswer = () => {
    if (phase === 'correct') {
      onGoToSlide(slideCfg.slideIndex + 1);
      return;
    }

    if (!selected) {
      setFeedbackTone('hint');
      setFeedbackMessage(slideCfg.needSelectMsg);
      speakLine(slideCfg.needSelectMsg);
      return;
    }

    const { correctEl, distractorEl } = getSceneEls();

    if (selected === 'correct') {
      clearAllTimers();
      setPhase('correct');
      setFeedbackTone('correct');
      setFeedbackMessage(slideCfg.successMsg);
      if (correctEl) {
        correctEl.setAttribute('data-mood', 'happy');
        correctEl.setAttribute('data-selected', 'true');
        correctEl.setAttribute(slideCfg.celebrateAttr, 'idle');
        void correctEl.getBoundingClientRect();
        correctEl.setAttribute(slideCfg.celebrateAttr, 'play');
        scheduleTimer(
          () => correctEl.setAttribute(slideCfg.celebrateAttr, 'idle'),
          slideCfg.celebrateDurationMs,
        );
      }
      distractorEl?.setAttribute('data-selected', 'false');
      triggerCue('success', 1400);
      playSuccessSound();
      markSlideCompleted(slideCfg.slideId as U0Lesson1SlideId);
      speakLine(slideCfg.successMsg);
      return;
    }

    setPhase('wrong');
    setFeedbackTone('hint');
    setFeedbackMessage(slideCfg.hintMsg);
    setHintUsed(true);
    setShowTeacherBubble(true);

    if (distractorEl) {
      distractorEl.setAttribute('data-nudge', 'idle');
      void distractorEl.getBoundingClientRect();
      distractorEl.setAttribute('data-nudge', 'play');
      scheduleTimer(() => distractorEl.setAttribute('data-nudge', 'idle'), 620);
    }
    triggerCue('hint', 2600);
    playHintSound();
    speakLine(slideCfg.hintMsg);
  };

  const handleResetSlide = () => {
    clearAllTimers();
    grade1Audio.stopSpeech();
    setSelected(null);
    setPhase('idle');
    setFeedbackTone('idle');
    setFeedbackMessage('');
    setHintUsed(false);

    const { svg, correctEl, distractorEl } = getSceneEls();
    [correctEl, distractorEl].forEach((el) => {
      if (!el) return;
      el.setAttribute('data-mood', 'idle');
      el.setAttribute(slideCfg.celebrateAttr, 'idle');
      el.setAttribute('data-nudge', 'idle');
      el.setAttribute('data-selected', 'false');
    });
    if (svg) {
      svg.setAttribute(slideCfg.cueAttr, 'none');
    }
    speakLine(meta.promptPlain);
  };

  const handleTriggerHint = () => {
    setHintUsed(true);
    setShowTeacherBubble(true);
    setFeedbackTone('hint');
    setFeedbackMessage(slideCfg.hintMsg);
    triggerCue('hint', 2600);
    speakLine(slideCfg.hintMsg);
  };

  if (!assetsReady) {
    return (
      <LoadingScreen
        title={`جارٍ تجهيز شريحة «${slideCfg.keyword}»...`}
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
          currentStep={slideCfg.slideIndex + 1}
          totalSteps={16}
          progressPct={computeProgressPct(phase === 'correct')}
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
          extraActions={
            <Lesson1StepNav
              canGoPrev={slideCfg.slideIndex > 0}
              canGoNext={
                slideCfg.slideIndex < 15 &&
                phase !== 'correct' &&
                (slideCfg.slideIndex > 0 || isCompletedBefore)
              }
              onPrevSlide={() => onGoToSlide(slideCfg.slideIndex - 1)}
              onNextSlide={() => onGoToSlide(slideCfg.slideIndex + 1)}
            />
          }
        />
      }
    >
      <div className="g1-pilot-body flex w-full flex-1 min-h-0 flex-col justify-between gap-2 sm:gap-3 py-0.5 [@media(min-height:441px)]:h-full">
        <div className="g1-pilot-right-col shrink-0 space-y-1 sm:space-y-1.5 order-1 sm:order-none">
          <div className="space-y-1.5 text-center">
            <span className="inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] px-2.5 py-0.5 text-[length:11px] sm:text-[length:var(--text-xs)] font-extrabold text-[var(--brand-primary-dark)]">
              {meta.concept}
            </span>
            <h1
              id="g1-prompt"
              className="font-[family-name:var(--font-heading)] text-[length:17px] min-[360px]:text-[length:var(--text-xl)] sm:text-[length:var(--text-2xl)] [@media(max-height:440px)]:text-[length:var(--text-base)] font-extrabold leading-tight sm:leading-snug text-[var(--ink-dark)]"
            >
              {slideCfg.promptPrefix}{' '}
              <mark className="inline-block rounded-[var(--radius-xs)] border border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] px-1.5 sm:px-2 py-0 leading-[1.35] text-[var(--gold-ink)]">
                {slideCfg.keyword}
              </mark>{' '}
              {slideCfg.promptSuffix}
            </h1>
            <p className="hidden [@media(min-height:820px)]:block text-[length:var(--text-xs)] text-[var(--muted)]">
              {slideCfg.instruction}
            </p>
          </div>

          {showTeacherBubble ? (
            <SmartTeacherBubble
              message={meta.tutorShort}
              actionLabel="اسأل المعلم الذكي"
              onAction={() => openTutor('hint')}
            />
          ) : null}
        </div>

        <div className="g1-pilot-scene-wrap flex flex-1 min-h-[160px] [@media(min-height:441px)]:min-h-[210px] w-full flex-col overflow-hidden rounded-[var(--radius-panel)] border-2 border-[var(--border-neutral)] bg-[var(--g1-art-sky-mid,var(--surface-card))] shadow-[var(--shadow-xs)] order-2">
          <div
            ref={sceneStageRef}
            id="g1-scene-stage"
            role="region"
            aria-label={slideCfg.ariaRegionLabel}
            className="g1-pilot-scene-box relative h-full w-full flex-1 min-h-0 overflow-hidden"
          />
        </div>

        <div
          className="g1-pilot-choices grid w-full shrink-0 grid-cols-2 gap-2.5 sm:gap-4 order-3"
          role="group"
          aria-label="خيارات الإجابة"
        >
          {slideCfg.options.map((opt) => (
            <AnswerCard
              key={opt.title}
              badge={opt.badge}
              badgeClassName="hidden min-[360px]:inline-flex"
              title={opt.title}
              aria-label={opt.ariaLabel}
              className="px-3 sm:px-5"
              state={
                opt.key === 'correct'
                  ? phase === 'correct'
                    ? 'correct'
                    : selected === 'correct'
                      ? 'selected'
                      : 'default'
                  : phase === 'wrong' && selected === 'distractor'
                    ? 'wrong'
                    : selected === 'distractor'
                      ? 'selected'
                      : 'default'
              }
              onClick={() => handleSelectOption(opt.key)}
            />
          ))}
        </div>
      </div>
    </LessonLayout>
  );
}
