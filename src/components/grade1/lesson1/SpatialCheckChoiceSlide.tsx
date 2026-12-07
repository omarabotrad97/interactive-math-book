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
import { useG1Lesson1Lifecycle, type G1ArtWindow } from './useG1Lesson1Lifecycle';

type SpatialChoiceKey = 'above' | 'under' | 'infront' | 'behind';
type SlidePhase = 'idle' | 'selected' | 'wrong' | 'correct';

interface SpatialCheckConfig {
  slideId:
    | 'slide-07-cat-front'
    | 'slide-08-rooster-behind'
    | 'slide-09-rabbit-above'
    | 'slide-10-chick-under';
  slideIndex: number;
  renderFn:
    | 'renderTableCatFrontScene'
    | 'renderTableRoosterBehindScene'
    | 'renderTableRabbitAboveScene'
    | 'renderTableChickUnderScene';
  animalElId: string;
  animalChirpFn: 'playCatChirp' | 'playRoosterChirp' | 'playBunnyHopCue' | 'playChickPeep';
  correctKey: SpatialChoiceKey;
  successCue: string;
  hintCue: string;
  ariaRegionLabel: string;
  promptPrefix: string;
  keyword: string;
  promptSuffix: string;
  successMsg: string;
  needSelectMsg: string;
  choices: ReadonlyArray<{
    key: SpatialChoiceKey;
    badge: string;
    label: string;
    hint?: string;
  }>;
}

const SPATIAL_CHECK_CONFIGS: Record<SpatialCheckConfig['slideId'], SpatialCheckConfig> = {
  'slide-07-cat-front': {
    slideId: 'slide-07-cat-front',
    slideIndex: 6,
    renderFn: 'renderTableCatFrontScene',
    animalElId: 'g1-table-cat',
    animalChirpFn: 'playCatChirp',
    correctKey: 'infront',
    successCue: 'success-front',
    hintCue: 'hint-front',
    ariaRegionLabel: 'مشهد القطة والطاولة الخشبية',
    promptPrefix: 'أَيْنَ',
    keyword: 'الْقِطَّةُ',
    promptSuffix: 'بِالنِّسْبَةِ إِلى الطّاوِلَةِ؟',
    successMsg: 'أحسنت! الْقِطَّةُ أَمامَ الطّاوِلَةِ.',
    needSelectMsg: 'اختر موضع القطة أولًا ثم اضغط «تحقّق».',
    choices: [
      { key: 'above', badge: 'أ', label: 'فَوْقَ', hint: 'لَيْسَتْ فَوْقَ الطّاوِلَةِ، اُنْظُرْ إِلى مَكانِها وَجَرِّبْ ثانيةً.' },
      { key: 'under', badge: 'ب', label: 'تَحْتَ', hint: 'لَيْسَتْ تَحْتَ الطّاوِلَةِ، اُنْظُرْ إِلى مَكانِها وَجَرِّبْ ثانيةً.' },
      { key: 'infront', badge: 'ج', label: 'أَمامَ' },
      { key: 'behind', badge: 'د', label: 'خَلْفَ', hint: 'لَيْسَتْ خَلْفَ الطّاوِلَةِ، اُنْظُرْ إِلى مَكانِها وَجَرِّبْ ثانيةً.' },
    ],
  },
  'slide-08-rooster-behind': {
    slideId: 'slide-08-rooster-behind',
    slideIndex: 7,
    renderFn: 'renderTableRoosterBehindScene',
    animalElId: 'g1-table-rooster',
    animalChirpFn: 'playRoosterChirp',
    correctKey: 'behind',
    successCue: 'success-behind',
    hintCue: 'hint-behind',
    ariaRegionLabel: 'مشهد الديك والطاولة الخشبية',
    promptPrefix: 'أَيْنَ',
    keyword: 'الدّيكُ',
    promptSuffix: 'بِالنِّسْبَةِ إِلى الطّاوِلَةِ؟',
    successMsg: 'أحسنت! الدّيكُ خَلْفَ الطّاوِلَةِ.',
    needSelectMsg: 'اختر موضع الديك أولًا ثم اضغط «تحقّق».',
    choices: [
      { key: 'above', badge: 'أ', label: 'فَوْقَ', hint: 'لَيْسَ فَوْقَ الطّاوِلَةِ، اُنْظُرْ إِلى مَكانِهِ وَجَرِّبْ ثانيةً.' },
      { key: 'under', badge: 'ب', label: 'تَحْتَ', hint: 'لَيْسَ تَحْتَ الطّاوِلَةِ، اُنْظُرْ إِلى مَكانِهِ وَجَرِّبْ ثانيةً.' },
      { key: 'infront', badge: 'ج', label: 'أَمامَ', hint: 'لَيْسَ أَمامَ الطّاوِلَةِ، اُنْظُرْ إِلى مَكانِهِ وَجَرِّبْ ثانيةً.' },
      { key: 'behind', badge: 'د', label: 'خَلْفَ' },
    ],
  },
  'slide-09-rabbit-above': {
    slideId: 'slide-09-rabbit-above',
    slideIndex: 8,
    renderFn: 'renderTableRabbitAboveScene',
    animalElId: 'g1-table-rabbit',
    animalChirpFn: 'playBunnyHopCue',
    correctKey: 'above',
    successCue: 'success-above',
    hintCue: 'hint-above',
    ariaRegionLabel: 'مشهد الأرنب والطاولة الخشبية',
    promptPrefix: 'أَيْنَ',
    keyword: 'الأَرْنَبُ',
    promptSuffix: 'بِالنِّسْبَةِ إِلى الطّاوِلَةِ؟',
    successMsg: 'أحسنت! الأَرْنَبُ فَوْقَ الطّاوِلَةِ.',
    needSelectMsg: 'اختر موضع الأرنب أولًا ثم اضغط «تحقّق».',
    choices: [
      { key: 'above', badge: 'أ', label: 'فَوْقَ' },
      { key: 'under', badge: 'ب', label: 'تَحْتَ', hint: 'لَيْسَ تَحْتَ الطّاوِلَةِ، اُنْظُرْ إِلى مَكانِهِ وَجَرِّبْ ثانيةً.' },
      { key: 'infront', badge: 'ج', label: 'أَمامَ', hint: 'لَيْسَ أَمامَ الطّاوِلَةِ، اُنْظُرْ إِلى مَكانِهِ وَجَرِّبْ ثانيةً.' },
      { key: 'behind', badge: 'د', label: 'خَلْفَ', hint: 'لَيْسَ خَلْفَ الطّاوِلَةِ، اُنْظُرْ إِلى مَكانِهِ وَجَرِّبْ ثانيةً.' },
    ],
  },
  'slide-10-chick-under': {
    slideId: 'slide-10-chick-under',
    slideIndex: 9,
    renderFn: 'renderTableChickUnderScene',
    animalElId: 'g1-table-chick',
    animalChirpFn: 'playChickPeep',
    correctKey: 'under',
    successCue: 'success-under',
    hintCue: 'hint-under',
    ariaRegionLabel: 'مشهد الكتكوت والطاولة الخشبية',
    promptPrefix: 'أَيْنَ',
    keyword: 'الْكَتْكوتُ',
    promptSuffix: 'بِالنِّسْبَةِ إِلى الطّاوِلَةِ؟',
    successMsg: 'أحسنت! الْكَتْكوتُ تَحْتَ الطّاوِلَةِ.',
    needSelectMsg: 'اختر موضع الكتكوت أولًا ثم اضغط «تحقّق».',
    choices: [
      { key: 'above', badge: 'أ', label: 'فَوْقَ', hint: 'لَيْسَ فَوْقَ الطّاوِلَةِ، اُنْظُرْ إِلى مَكانِهِ وَجَرِّبْ ثانيةً.' },
      { key: 'under', badge: 'ب', label: 'تَحْتَ' },
      { key: 'infront', badge: 'ج', label: 'أَمامَ', hint: 'لَيْسَ أَمامَ الطّاوِلَةِ، اُنْظُرْ إِلى مَكانِهِ وَجَرِّبْ ثانيةً.' },
      { key: 'behind', badge: 'د', label: 'خَلْفَ', hint: 'لَيْسَ خَلْفَ الطّاوِلَةِ، اُنْظُرْ إِلى مَكانِهِ وَجَرِّبْ ثانيةً.' },
    ],
  },
};

export interface SpatialCheckChoiceSlideProps {
  slideId: SpatialCheckConfig['slideId'];
  onExit: () => void;
  onGoToSlide: (slideIndex: number) => void;
}

/**
 * Shared React activity component for Lesson 1 check slides 7-10 (cat, rooster, rabbit, chick),
 * featuring enlarged room-table artwork inside `LessonLayout fillHeight` and 4 big tactile `AnswerCard` tiles.
 */
export function SpatialCheckChoiceSlide({
  slideId,
  onExit,
  onGoToSlide,
}: SpatialCheckChoiceSlideProps) {
  const slideCfg = SPATIAL_CHECK_CONFIGS[slideId];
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

  const [selected, setSelected] = useState<SpatialChoiceKey | null>(null);
  const [phase, setPhase] = useState<SlidePhase>('idle');
  const [wrongTried, setWrongTried] = useState<Set<SpatialChoiceKey>>(() => new Set());
  const [feedbackTone, setFeedbackTone] = useState<FeedbackTone>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [hintUsed, setHintUsed] = useState(false);
  const [showTeacherBubble, setShowTeacherBubble] = useState(false);

  const sceneStageRef = useRef<HTMLDivElement | null>(null);
  const phaseRef = useRef<SlidePhase>(phase);
  phaseRef.current = phase;

  const getSceneEls = useCallback(() => {
    const root = sceneStageRef.current;
    if (!root) return { svg: null, animal: null };
    return {
      svg: root.querySelector('#g1-scene-svg') as SVGSVGElement | null,
      animal: root.querySelector(`#${slideCfg.animalElId}`) as SVGGElement | null,
    };
  }, [slideCfg.animalElId]);

  const triggerTableCue = useCallback(
    (cueName: string, durationMs = 0) => {
      const { svg } = getSceneEls();
      if (!svg) return;
      svg.setAttribute('data-table-cue', 'none');
      void svg.getBoundingClientRect();
      svg.setAttribute('data-table-cue', cueName);
      if (durationMs > 0) {
        scheduleTimer(() => {
          if (svg.getAttribute('data-table-cue') === cueName) {
            svg.setAttribute('data-table-cue', 'none');
          }
        }, durationMs);
      }
    },
    [getSceneEls, scheduleTimer],
  );

  const triggerWave = useCallback(
    (animalEl: SVGGElement | null) => {
      if (!animalEl) return;
      animalEl.setAttribute('data-wave', 'idle');
      void animalEl.getBoundingClientRect();
      animalEl.setAttribute('data-wave', 'play');
      scheduleTimer(() => animalEl.setAttribute('data-wave', 'idle'), 1360);
    },
    [scheduleTimer],
  );

  const triggerAnimalTap = useCallback(() => {
    const { animal } = getSceneEls();
    const gWin = window as G1ArtWindow;
    if (phaseRef.current === 'correct') {
      triggerWave(animal);
      triggerTableCue(slideCfg.successCue, 1350);
      speakLine(slideCfg.successMsg);
      return;
    }
    if (animal) {
      animal.setAttribute('data-nudge', 'idle');
      void animal.getBoundingClientRect();
      animal.setAttribute('data-nudge', 'play');
      scheduleTimer(() => animal.setAttribute('data-nudge', 'idle'), 600);
    }
    triggerTableCue(slideCfg.hintCue, 1400);
    if (!muted) {
      gWin.G1Audio?.[slideCfg.animalChirpFn]?.();
    }
    speakLine(meta.promptPlain);
  }, [
    getSceneEls,
    meta.promptPlain,
    muted,
    scheduleTimer,
    slideCfg.animalChirpFn,
    slideCfg.hintCue,
    slideCfg.successCue,
    slideCfg.successMsg,
    speakLine,
    triggerTableCue,
    triggerWave,
  ]);

  const animalTapRef = useRef(triggerAnimalTap);
  animalTapRef.current = triggerAnimalTap;

  useEffect(() => {
    if (!assetsReady || !sceneStageRef.current) return;
    const gWin = window as G1ArtWindow;
    const renderFn = gWin.G1Art?.[slideCfg.renderFn];
    const svgHtml = typeof renderFn === 'function' ? renderFn() : '';
    if (!svgHtml) return;

    sceneStageRef.current.innerHTML = svgHtml;
    const { svg, animal } = getSceneEls();

    if (svg) {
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

    if (!animal) return;
    const onClick = (ev: Event) => {
      ev.preventDefault();
      animalTapRef.current();
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        animalTapRef.current();
      }
    };
    animal.addEventListener('click', onClick);
    animal.addEventListener('keydown', onKey);
    return () => {
      animal.removeEventListener('click', onClick);
      animal.removeEventListener('keydown', onKey);
    };
  }, [assetsReady, getSceneEls, scheduleTimer, slideCfg.renderFn]);

  const handleSelectChoice = (key: SpatialChoiceKey) => {
    if (phase === 'correct') {
      if (key === slideCfg.correctKey) {
        triggerWave(getSceneEls().animal);
        triggerTableCue(slideCfg.successCue, 1350);
        speakLine(slideCfg.successMsg);
      }
      return;
    }
    setSelected(key);
    setPhase('selected');
    if (feedbackTone === 'wrong' || feedbackTone === 'hint') {
      setFeedbackTone('idle');
      setFeedbackMessage('');
    }
  };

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

    const { animal } = getSceneEls();

    if (selected === slideCfg.correctKey) {
      clearAllTimers();
      setPhase('correct');
      setFeedbackTone('correct');
      setFeedbackMessage(slideCfg.successMsg);
      if (animal) {
        animal.setAttribute('data-mood', 'happy');
        animal.setAttribute('data-nudge', 'idle');
        triggerWave(animal);
      }
      triggerTableCue(slideCfg.successCue, 2000);
      playSuccessSound();
      markSlideCompleted(slideCfg.slideId as U0Lesson1SlideId);
      speakLine(slideCfg.successMsg);
      return;
    }

    setPhase('wrong');
    setWrongTried((prev) => new Set(prev).add(selected));
    const choiceObj = slideCfg.choices.find((c) => c.key === selected);
    const diagHint =
      choiceObj?.hint || 'انظر جيدًا إلى موضع الشكل بالنسبة إلى الطاولة وجرّب ثانيةً.';
    setFeedbackTone('hint');
    setFeedbackMessage(diagHint);
    setHintUsed(true);
    setShowTeacherBubble(true);

    if (animal) {
      animal.setAttribute('data-nudge', 'idle');
      void animal.getBoundingClientRect();
      animal.setAttribute('data-nudge', 'play');
      scheduleTimer(() => animal.setAttribute('data-nudge', 'idle'), 600);
    }
    triggerTableCue(slideCfg.hintCue, 2400);
    playHintSound();
    speakLine(diagHint);
  };

  const handleResetSlide = () => {
    clearAllTimers();
    (window as G1ArtWindow).G1Audio?.stopSpeech?.();
    setSelected(null);
    setPhase('idle');
    setWrongTried(new Set());
    setFeedbackTone('idle');
    setFeedbackMessage('');
    setHintUsed(false);

    const { svg, animal } = getSceneEls();
    if (animal) {
      animal.setAttribute('data-mood', 'idle');
      animal.setAttribute('data-wave', 'idle');
      animal.setAttribute('data-nudge', 'idle');
    }
    if (svg) svg.setAttribute('data-table-cue', 'none');
    speakLine(meta.promptPlain);
  };

  const handleTriggerHint = () => {
    setHintUsed(true);
    setShowTeacherBubble(true);
    setFeedbackTone('hint');
    setFeedbackMessage(meta.tutorShort);
    triggerTableCue(slideCfg.hintCue, 2400);
    speakLine(meta.tutorShort);
  };

  if (!assetsReady) {
    return (
      <LoadingScreen
        title="جارٍ تجهيز النشاط التفاعلي..."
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
              canGoNext={slideCfg.slideIndex < 15 && phase !== 'correct'}
              onPrevSlide={() => onGoToSlide(slideCfg.slideIndex - 1)}
              onNextSlide={() => onGoToSlide(slideCfg.slideIndex + 1)}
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
              className="font-[family-name:var(--font-heading)] text-[length:17px] min-[360px]:text-[length:var(--text-xl)] sm:text-[length:var(--text-2xl)] [@media(max-height:440px)]:text-[length:var(--text-base)] font-extrabold leading-tight sm:leading-snug text-[var(--ink-dark)]"
            >
              {slideCfg.promptPrefix}{' '}
              <mark className="inline-block rounded-[var(--radius-xs)] border border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] px-1.5 sm:px-2 py-0 leading-[1.35] text-[var(--gold-ink)]">
                {slideCfg.keyword}
              </mark>{' '}
              {slideCfg.promptSuffix}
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

        <div className="g1-pilot-scene-wrap flex flex-1 min-h-[155px] [@media(min-height:441px)]:min-h-[195px] w-full flex-col overflow-hidden rounded-[var(--radius-panel)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] shadow-[var(--shadow-xs)] order-2">
          <div
            ref={sceneStageRef}
            id="g1-scene-stage"
            role="region"
            aria-label={slideCfg.ariaRegionLabel}
            className="g1-pilot-scene-box relative h-full w-full flex-1 min-h-0 overflow-hidden"
          />
        </div>

        <div
          className="g1-pilot-choices grid w-full shrink-0 grid-cols-2 gap-2 sm:gap-3 order-3"
          role="group"
          aria-label="خيارات الموقع"
        >
          {slideCfg.choices.map((c) => {
            const isSelected = selected === c.key;
            const cardState =
              phase === 'correct' && c.key === slideCfg.correctKey
                ? 'correct'
                : wrongTried.has(c.key) || (phase === 'wrong' && isSelected)
                  ? 'wrong'
                  : isSelected
                    ? 'selected'
                    : 'default';

            return (
              <AnswerCard
                key={c.key}
                id={`g1-choice-${c.key}`}
                badge={c.badge}
                badgeClassName="hidden min-[360px]:inline-flex"
                title={c.label}
                className="!min-h-[54px] sm:!min-h-[68px] lg:!min-h-[74px] [@media(max-height:440px)]:!min-h-[46px] px-3 sm:px-5 py-2"
                state={cardState}
                onClick={() => handleSelectChoice(c.key)}
              />
            );
          })}
        </div>
      </div>
    </LessonLayout>
  );
}
