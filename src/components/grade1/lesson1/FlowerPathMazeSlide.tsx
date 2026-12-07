import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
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
import type { U0Lesson1SlideId } from './lesson1Data';
import { useG1Lesson1Lifecycle, type G1ArtWindow } from './useG1Lesson1Lifecycle';

type MazeDir = 'up' | 'right' | 'left';
type SlidePhase = 'idle' | 'stepping' | 'hint' | 'correct';

interface PathStepMeta {
  fromIndex: number;
  toIndex: number;
  expectedDir: MazeDir;
  bushId?: string;
  bushDir?: MazeDir;
  stepVoice?: string;
  wrongBushHint?: string;
  wrongGrassHint: string;
}

interface FlowerPathSlideConfig {
  slideId:
    | 'slide-11-path-part1'
    | 'slide-12-path-part2'
    | 'slide-13-path-part3'
    | 'slide-14-path-full';
  slideIndex: number;
  startIndex: number;
  goalIndex: number;
  hasFlowerFinale: boolean;
  promptPrefix: string;
  keyword: string;
  promptSuffix: string;
  ariaLabel: string;
  successMsg: string;
  steps: readonly PathStepMeta[];
}

const FLOWER_PATH_CONFIGS: Record<FlowerPathSlideConfig['slideId'], FlowerPathSlideConfig> = {
  'slide-11-path-part1': {
    slideId: 'slide-11-path-part1',
    slideIndex: 10,
    startIndex: 0,
    goalIndex: 2,
    hasFlowerFinale: false,
    promptPrefix: 'حَرِّكِ القِرْدَ إِلى',
    keyword: 'النَّجْمَةِ',
    promptSuffix: 'حَوْلَ الشُّجَيْرَةِ.',
    ariaLabel:
      'المقطع الأول من مسار الوصول إلى الزهرة: يتحرك القرد للأمام ثم لليسار نحو النجمة الذهبية',
    successMsg: 'أحسنت! خُطْوَةٌ إِلى الأَمامِ، ثُمَّ خُطْوَةٌ إِلى الْيَسارِ.',
    steps: [
      {
        fromIndex: 0,
        toIndex: 1,
        expectedDir: 'up',
        stepVoice: 'ممتاز! خُطْوَةٌ إِلى الأَمامِ. الآنَ تَجاوَزِ الشُّجَيْرَةَ.',
        wrongGrassHint: 'اُنْظُرْ إِلى الْمُرَبَّعِ أَمامَ القِرْدِ، ثُمَّ جَرِّبْ ثانيةً.',
      },
      {
        fromIndex: 1,
        toIndex: 2,
        expectedDir: 'left',
        bushId: 'g1-bush-1',
        bushDir: 'up',
        wrongBushHint: 'هُنا شُجَيْرَةٌ! اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ وَجَرِّبْ ثانيةً.',
        wrongGrassHint: 'لا توجَدُ بَلاطَةٌ هُنا، اُنْظُرْ إِلى النَّجْمَةِ الذَّهَبِيَّةِ وَجَرِّبْ ثانيةً.',
      },
    ],
  },
  'slide-12-path-part2': {
    slideId: 'slide-12-path-part2',
    slideIndex: 11,
    startIndex: 2,
    goalIndex: 6,
    hasFlowerFinale: false,
    promptPrefix: 'أَكْمِلِ الْمَسارَ إِلى',
    keyword: 'النَّجْمَةِ',
    promptSuffix: 'حَوْلَ الشُّجَيْرَةِ الثّانِيَةِ.',
    ariaLabel: 'المقطع الثاني من مسار الوصول إلى الزهرة حول الشجيرة الثانية',
    successMsg: 'أحسنت! خُطْوَتانِ لِلأَمامِ، وَخُطْوَةٌ لِلْيَمينِ، وَخُطْوَةٌ لِلأَمامِ.',
    steps: [
      {
        fromIndex: 2,
        toIndex: 3,
        expectedDir: 'up',
        stepVoice: 'ممتاز! خُطْوَةٌ إِلى الأَمامِ. ما الْخُطْوَةُ التّالِيَةُ؟',
        wrongGrassHint: 'اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ أَمامَ القِرْدِ، وَجَرِّبْ ثانيةً.',
      },
      {
        fromIndex: 3,
        toIndex: 4,
        expectedDir: 'up',
        bushId: 'g1-bush-1',
        bushDir: 'right',
        stepVoice: 'رائع! خُطْوَتانِ إِلى الأَمامِ. اُنْظُرْ أَمامَكَ الآنَ!',
        wrongBushHint: 'هُنا شُجَيْرَةٌ! اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ وَجَرِّبْ ثانيةً.',
        wrongGrassHint: 'لا توجَدُ بَلاطَةٌ هُنا، اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ وَجَرِّبْ ثانيةً.',
      },
      {
        fromIndex: 4,
        toIndex: 5,
        expectedDir: 'right',
        bushId: 'g1-bush-2',
        bushDir: 'up',
        stepVoice: 'أحسنت! خُطْوَةٌ إِلى الْيَمينِ. بَقِيَتْ خُطْوَةٌ واحِدَةٌ!',
        wrongBushHint: 'هُنا شُجَيْرَةٌ! اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ وَجَرِّبْ ثانيةً.',
        wrongGrassHint: 'لا توجَدُ بَلاطَةٌ هُنا، اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ وَجَرِّبْ ثانيةً.',
      },
      {
        fromIndex: 5,
        toIndex: 6,
        expectedDir: 'up',
        wrongGrassHint: 'اُنْظُرْ إِلى النَّجْمَةِ الذَّهَبِيَّةِ أَمامَ القِرْدِ وَجَرِّبْ ثانيةً.',
      },
    ],
  },
  'slide-13-path-part3': {
    slideId: 'slide-13-path-part3',
    slideIndex: 12,
    startIndex: 6,
    goalIndex: 9,
    hasFlowerFinale: true,
    promptPrefix: 'وَصِّلِ القِرْدَ إِلى',
    keyword: 'الزَّهْرَةِ',
    promptSuffix: 'في نِهايَةِ الْمَسارِ.',
    ariaLabel: 'المقطع الثالث والأخير من مسار الوصول إلى الزهرة الوردية المتفتحة',
    successMsg: 'أحسنت! ثَلاثُ خُطُواتٍ إِلى الْيَمينِ، وَصَلْنا إِلى الزَّهْرَةِ!',
    steps: [
      {
        fromIndex: 6,
        toIndex: 7,
        expectedDir: 'right',
        bushId: 'g1-bush-2',
        bushDir: 'left',
        stepVoice: 'ممتاز! خُطْوَةٌ إِلى الْيَمينِ. اقْتَرَبْنا مِنَ الزَّهْرَةِ!',
        wrongBushHint: 'هُنا شُجَيْرَةٌ! اُنْظُرْ إِلى الزَّهْرَةِ وَجَرِّبْ ثانيةً.',
        wrongGrassHint: 'لا توجَدُ بَلاطَةٌ هُنا، اُنْظُرْ إِلى الزَّهْرَةِ وَجَرِّبْ ثانيةً.',
      },
      {
        fromIndex: 7,
        toIndex: 8,
        expectedDir: 'right',
        stepVoice: 'رائع! خُطْوَتانِ إِلى الْيَمينِ. بَقِيَتْ خُطْوَةٌ واحِدَةٌ!',
        wrongGrassHint: 'اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ نَحْوَ الزَّهْرَةِ وَجَرِّبْ ثانيةً.',
      },
      {
        fromIndex: 8,
        toIndex: 9,
        expectedDir: 'right',
        wrongGrassHint: 'اُنْظُرْ إِلى الزَّهْرَةِ الْوَرْدِيَّةِ وَجَرِّبْ ثانيةً.',
      },
    ],
  },
  'slide-14-path-full': {
    slideId: 'slide-14-path-full',
    slideIndex: 13,
    startIndex: 0,
    goalIndex: 9,
    hasFlowerFinale: true,
    promptPrefix: 'حَرِّكِ القِرْدَ مِنَ الْبِدايَةِ حَتّى',
    keyword: 'الزَّهْرَةِ',
    promptSuffix: '.',
    ariaLabel: 'المسار الكامل في الحديقة للوصول إلى الزهرة الوردية في تسع خطوات',
    successMsg: 'رائع جِدًّا! أَكْمَلْتَ الْمَسارَ كامِلًا في تِسْعِ خُطُواتٍ حَتّى الزَّهْرَةِ!',
    steps: [
      {
        fromIndex: 0,
        toIndex: 1,
        expectedDir: 'up',
        stepVoice: 'ممتاز! خُطْوَةٌ إِلى الأَمامِ.',
        wrongGrassHint: 'اُنْظُرْ إِلى الْمُرَبَّعِ أَمامَ القِرْدِ وَجَرِّبْ ثانيةً.',
      },
      {
        fromIndex: 1,
        toIndex: 2,
        expectedDir: 'left',
        bushId: 'g1-bush-1',
        bushDir: 'up',
        stepVoice: 'رائع! خُطْوَةٌ إِلى الْيَسارِ.',
        wrongBushHint: 'هُنا شُجَيْرَةٌ! اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ وَجَرِّبْ ثانيةً.',
        wrongGrassHint: 'لا توجَدُ بَلاطَةٌ هُنا، اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ وَجَرِّبْ ثانيةً.',
      },
      {
        fromIndex: 2,
        toIndex: 3,
        expectedDir: 'up',
        stepVoice: 'ممتاز! إِلى الأَمامِ.',
        wrongGrassHint: 'اُنْظُرْ إِلى الْمُرَبَّعِ أَمامَ القِرْدِ وَجَرِّبْ ثانيةً.',
      },
      {
        fromIndex: 3,
        toIndex: 4,
        expectedDir: 'up',
        bushId: 'g1-bush-1',
        bushDir: 'right',
        stepVoice: 'أحسنت! خُطْوَتانِ لِلأَمامِ.',
        wrongBushHint: 'هُنا شُجَيْرَةٌ! اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ وَجَرِّبْ ثانيةً.',
        wrongGrassHint: 'لا توجَدُ بَلاطَةٌ هُنا، اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ وَجَرِّبْ ثانيةً.',
      },
      {
        fromIndex: 4,
        toIndex: 5,
        expectedDir: 'right',
        bushId: 'g1-bush-2',
        bushDir: 'up',
        stepVoice: 'رائع! خُطْوَةٌ إِلى الْيَمينِ.',
        wrongBushHint: 'هُنا شُجَيْرَةٌ! اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ وَجَرِّبْ ثانيةً.',
        wrongGrassHint: 'لا توجَدُ بَلاطَةٌ هُنا، اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ وَجَرِّبْ ثانيةً.',
      },
      {
        fromIndex: 5,
        toIndex: 6,
        expectedDir: 'up',
        stepVoice: 'ممتاز! وَصَلْنا لِلصَّفِّ الْعُلْوِيِّ!',
        wrongGrassHint: 'اُنْظُرْ إِلى الْمُرَبَّعِ أَمامَ القِرْدِ وَجَرِّبْ ثانيةً.',
      },
      {
        fromIndex: 6,
        toIndex: 7,
        expectedDir: 'right',
        bushId: 'g1-bush-2',
        bushDir: 'left',
        stepVoice: 'إِلى الْيَمينِ! اقْتَرَبْنا مِنَ الزَّهْرَةِ.',
        wrongBushHint: 'هُنا شُجَيْرَةٌ! اُنْظُرْ إِلى الزَّهْرَةِ وَجَرِّبْ ثانيةً.',
        wrongGrassHint: 'لا توجَدُ بَلاطَةٌ هُنا، اُنْظُرْ إِلى الزَّهْرَةِ وَجَرِّبْ ثانيةً.',
      },
      {
        fromIndex: 7,
        toIndex: 8,
        expectedDir: 'right',
        stepVoice: 'بَقِيَتْ خُطْوَةٌ واحِدَةٌ فَقَطْ!',
        wrongGrassHint: 'اُنْظُرْ إِلى الْمُرَبَّعِ نَحْوَ الزَّهْرَةِ وَجَرِّبْ ثانيةً.',
      },
      {
        fromIndex: 8,
        toIndex: 9,
        expectedDir: 'right',
        wrongGrassHint: 'اُنْظُرْ إِلى الزَّهْرَةِ الْوَرْدِيَّةِ وَجَرِّبْ ثانيةً.',
      },
    ],
  },
};

function prefersReducedMotion() {
  return Boolean(
    typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
}

export interface FlowerPathMazeSlideProps {
  slideId: FlowerPathSlideConfig['slideId'];
  onExit: () => void;
  onGoToSlide: (slideIndex: number) => void;
}

/**
 * Unified native React component for Lesson 1 flower path maze slides 11-14,
 * featuring enlarged 5x5 garden SVG (`LessonLayout fillHeight`), direct tile taps,
 * keyboard navigation, bush-bump shake, hop animation, and physical RTL D-pad cards.
 */
export function FlowerPathMazeSlide({
  slideId,
  onExit,
  onGoToSlide,
}: FlowerPathMazeSlideProps) {
  const slideCfg = FLOWER_PATH_CONFIGS[slideId];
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
    scheduleRaf,
    clearAllTimers,
    speakLine,
    markSlideCompleted,
    handleToggleMute,
    computeProgressPct,
  } = useG1Lesson1Lifecycle({
    slideId,
    slideIndex: slideCfg.slideIndex,
    onExit,
  });

  const [phase, setPhase] = useState<SlidePhase>('idle');
  const [currentStep, setCurrentStep] = useState(0);
  const [feedbackTone, setFeedbackTone] = useState<FeedbackTone>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [hintUsed, setHintUsed] = useState(false);
  const [nudgeDir, setNudgeDir] = useState<MazeDir | null>(null);
  const [showTeacherBubble, setShowTeacherBubble] = useState(false);

  const sceneStageRef = useRef<HTMLDivElement | null>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const stepRef = useRef(currentStep);
  stepRef.current = currentStep;
  const animatingRef = useRef(false);

  const getSceneEls = useCallback(() => {
    const root = sceneStageRef.current;
    if (!root) {
      return {
        svg: null,
        monkeyPos: null,
        monkey: null,
        activeTrail: null,
        badgesGroup: null,
        checkpointStar: null,
        goalFlower: null,
      };
    }
    return {
      svg: root.querySelector('#g1-scene-svg') as SVGSVGElement | null,
      monkeyPos: root.querySelector('#g1-path-monkey-pos') as SVGGElement | null,
      monkey: root.querySelector('#g1-path-monkey') as SVGGElement | null,
      activeTrail: root.querySelector('#g1-path-active-trail') as SVGPolylineElement | null,
      badgesGroup: root.querySelector('#g1-path-step-badges') as SVGGElement | null,
      checkpointStar: root.querySelector('#g1-checkpoint-star') as SVGGElement | null,
      goalFlower: root.querySelector('#g1-goal-flower') as SVGGElement | null,
    };
  }, []);

  const tileCenter = useCallback((routeIndex: number) => {
    const art = (window as G1ArtWindow).G1Art;
    const cell = art?.FLOWER_PATH_GRID?.route[routeIndex];
    if (!cell || !art?.getFlowerTileCenter) return { x: 176, y: 360 };
    return art.getFlowerTileCenter(cell.col, cell.row);
  }, []);

  const clearTileHints = useCallback(() => {
    const root = sceneStageRef.current;
    if (!root) return;
    const routeLen = (window as G1ArtWindow).G1Art?.FLOWER_PATH_GRID?.route?.length || 10;
    for (let i = 0; i < routeLen; i += 1) {
      root.querySelector(`#g1-path-tile-${i}`)?.setAttribute('data-tile-hint', 'idle');
    }
  }, []);

  const pulseNextTile = useCallback(
    (routeIndex: number) => {
      clearTileHints();
      const tile = sceneStageRef.current?.querySelector(`#g1-path-tile-${routeIndex}`);
      if (!tile) return;
      void tile.getBoundingClientRect();
      tile.setAttribute('data-tile-hint', 'pulse');
      scheduleTimer(() => tile.setAttribute('data-tile-hint', 'idle'), 2400);
    },
    [clearTileHints, scheduleTimer],
  );

  const updateTrailAndBadges = useCallback(
    (reachedStep: number) => {
      const root = sceneStageRef.current;
      if (!root) return;
      const { activeTrail, badgesGroup } = getSceneEls();
      const pts: string[] = [];
      for (let idx = slideCfg.startIndex; idx <= slideCfg.startIndex + reachedStep; idx += 1) {
        const p = tileCenter(idx);
        pts.push(`${p.x},${p.y}`);
      }
      activeTrail?.setAttribute('points', pts.join(' '));

      for (let idx = slideCfg.startIndex; idx <= slideCfg.goalIndex; idx += 1) {
        const tileEl = root.querySelector(`#g1-path-tile-${idx}`);
        if (!tileEl) continue;
        if (idx <= slideCfg.startIndex + reachedStep && idx > slideCfg.startIndex) {
          tileEl.setAttribute('data-tile-state', 'done');
        } else if (idx === slideCfg.goalIndex) {
          tileEl.setAttribute('data-tile-state', 'goal');
        } else {
          tileEl.setAttribute('data-tile-state', 'idle');
        }
      }

      if (badgesGroup) {
        const badgesHtml: string[] = [];
        for (let s = 1; s <= reachedStep; s += 1) {
          const p = tileCenter(slideCfg.startIndex + s);
          badgesHtml.push(`
            <g class="g1-step-badge-group" transform="translate(${p.x + 22} ${p.y - 22})">
              <g class="g1-step-badge-pop">
                <circle cx="0" cy="0" r="11.5" fill="var(--g1-primary)" stroke="var(--g1-surface)" stroke-width="2.2"/>
                <text class="g1-step-badge-num" x="0" y="4.5" text-anchor="middle">${s}</text>
              </g>
            </g>
          `);
        }
        badgesGroup.innerHTML = badgesHtml.join('');
      }
    },
    [getSceneEls, slideCfg.goalIndex, slideCfg.startIndex, tileCenter],
  );

  const triggerDirection = useCallback(
    (dir: MazeDir) => {
      if (phaseRef.current === 'correct' || animatingRef.current) return;
      const stepIdx = stepRef.current;
      const stepMeta = slideCfg.steps[stepIdx];
      if (!stepMeta) return;

      const { monkeyPos, monkey, checkpointStar, goalFlower } = getSceneEls();
      const gWin = window as G1ArtWindow;

      if (dir === stepMeta.expectedDir) {
        clearTileHints();
        setPhase('stepping');
        const nextStepNum = stepIdx + 1;
        const isFinalStep = nextStepNum >= slideCfg.steps.length;

        if (!muted) {
          if (isFinalStep) {
            if (slideCfg.hasFlowerFinale && gWin.G1Audio?.playFlowerFanfare) {
              gWin.G1Audio.playFlowerFanfare();
            } else {
              gWin.G1Audio?.playSuccessChime?.();
            }
          } else {
            gWin.G1Audio?.playStepHop?.(nextStepNum);
          }
        }

        const fromP = tileCenter(stepMeta.fromIndex);
        const rawToP = tileCenter(stepMeta.toIndex);
        const toP =
          isFinalStep && slideCfg.hasFlowerFinale
            ? { x: rawToP.x - 13, y: rawToP.y + 4 }
            : rawToP;

        const finishHop = () => {
          animatingRef.current = false;
          setCurrentStep(nextStepNum);
          stepRef.current = nextStepNum;
          updateTrailAndBadges(nextStepNum);

          if (isFinalStep) {
            setPhase('correct');
            checkpointStar?.setAttribute('data-reached', 'true');
            if (slideCfg.hasFlowerFinale && goalFlower) {
              if (prefersReducedMotion()) {
                goalFlower.setAttribute('data-bloom', 'bloomed');
              } else {
                goalFlower.setAttribute('data-bloom', 'idle');
                void goalFlower.getBoundingClientRect();
                goalFlower.setAttribute('data-bloom', 'play');
                scheduleTimer(() => goalFlower.setAttribute('data-bloom', 'bloomed'), 1360);
              }
            }
            if (monkey) {
              monkey.setAttribute('data-mood', 'happy');
              monkey.setAttribute('data-wave', 'idle');
              void monkey.getBoundingClientRect();
              monkey.setAttribute('data-wave', 'play');
              scheduleTimer(() => monkey.setAttribute('data-wave', 'idle'), 1360);
            }
            markSlideCompleted(slideCfg.slideId as U0Lesson1SlideId);
            setFeedbackTone('correct');
            setFeedbackMessage(slideCfg.successMsg);
            speakLine(slideCfg.successMsg);
          } else {
            setPhase('idle');
            const voiceMsg = stepMeta.stepVoice || 'أحسنت!';
            setFeedbackTone('hint');
            setFeedbackMessage(voiceMsg);
            speakLine(voiceMsg);
          }
        };

        if (prefersReducedMotion()) {
          monkeyPos?.setAttribute('transform', `translate(${toP.x} ${toP.y})`);
          finishHop();
          return;
        }

        animatingRef.current = true;
        const duration = 360;
        const startTime = performance.now();
        const frame = (now: number) => {
          const t = Math.min(1, (now - startTime) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          const x = fromP.x + (toP.x - fromP.x) * eased;
          const y = fromP.y + (toP.y - fromP.y) * eased - 16 * Math.sin(Math.PI * t);
          monkeyPos?.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
          if (t < 1) {
            scheduleRaf(frame);
          } else {
            monkeyPos?.setAttribute('transform', `translate(${toP.x} ${toP.y})`);
            finishHop();
          }
        };
        scheduleRaf(frame);
        return;
      }

      setPhase('hint');
      setNudgeDir(dir);
      scheduleTimer(() => setNudgeDir(null), 600);
      if (monkey) {
        monkey.setAttribute('data-nudge', 'idle');
        void monkey.getBoundingClientRect();
        monkey.setAttribute('data-nudge', 'play');
        scheduleTimer(() => monkey.setAttribute('data-nudge', 'idle'), 600);
      }
      const bushEl =
        stepMeta.bushDir && dir === stepMeta.bushDir && stepMeta.bushId
          ? sceneStageRef.current?.querySelector(`#${stepMeta.bushId}`)
          : null;
      if (bushEl) {
        bushEl.setAttribute('data-bush-shake', 'idle');
        void bushEl.getBoundingClientRect();
        bushEl.setAttribute('data-bush-shake', 'play');
        scheduleTimer(() => bushEl.setAttribute('data-bush-shake', 'idle'), 600);
      }
      pulseNextTile(stepMeta.toIndex);
      if (!muted) gWin.G1Audio?.playGentleHintCue?.();
      const hintMsg =
        stepMeta.bushDir && dir === stepMeta.bushDir && stepMeta.wrongBushHint
          ? stepMeta.wrongBushHint
          : stepMeta.wrongGrassHint;
      setFeedbackTone('hint');
      setFeedbackMessage(hintMsg);
      speakLine(hintMsg);
    },
    [
      clearTileHints,
      getSceneEls,
      markSlideCompleted,
      muted,
      pulseNextTile,
      scheduleRaf,
      scheduleTimer,
      slideCfg.hasFlowerFinale,
      slideCfg.slideId,
      slideCfg.steps,
      slideCfg.successMsg,
      speakLine,
      tileCenter,
      updateTrailAndBadges,
    ],
  );

  const dirFnRef = useRef(triggerDirection);
  dirFnRef.current = triggerDirection;

  useEffect(() => {
    if (!assetsReady || !sceneStageRef.current) return;
    const gWin = window as G1ArtWindow;
    const svgHtml = gWin.G1Art?.renderFlowerPathScene?.({
      startIndex: slideCfg.startIndex,
      goalIndex: slideCfg.goalIndex,
      ariaLabel: slideCfg.ariaLabel,
    });
    if (!svgHtml) return;

    sceneStageRef.current.innerHTML = svgHtml;
    const { svg } = getSceneEls();

    if (svg) {
      svg.setAttribute('viewBox', '120 26 400 374');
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

    updateTrailAndBadges(0);

    const tileButtons = Array.from(
      sceneStageRef.current.querySelectorAll('.g1-tile-btn'),
    ) as SVGGElement[];
    const route = gWin.G1Art?.FLOWER_PATH_GRID?.route || [];
    const tileHandlers: Array<() => void> = [];

    tileButtons.forEach((tile) => {
      const idx = Number(tile.getAttribute('data-tile-index'));
      const onClick = (ev: Event) => {
        ev.preventDefault();
        if (phaseRef.current === 'correct' || animatingRef.current) return;
        const stepMeta = slideCfg.steps[stepRef.current];
        if (!stepMeta) return;
        if (idx === stepMeta.toIndex) {
          dirFnRef.current(stepMeta.expectedDir);
          return;
        }
        const curCell = route[stepMeta.fromIndex];
        const clickedCell = route[idx];
        if (curCell && clickedCell) {
          if (clickedCell.col > curCell.col) dirFnRef.current('right');
          else if (clickedCell.col < curCell.col) dirFnRef.current('left');
          else if (clickedCell.row < curCell.row) dirFnRef.current('up');
        }
      };
      tile.addEventListener('click', onClick);
      tileHandlers.push(() => tile.removeEventListener('click', onClick));
    });

    const onKeyDown = (ev: KeyboardEvent) => {
      if (phaseRef.current === 'correct' || animatingRef.current) return;
      const tag = (ev.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        dirFnRef.current('up');
      } else if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        dirFnRef.current('right');
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        dirFnRef.current('left');
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      tileHandlers.forEach((fn) => fn());
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [
    assetsReady,
    getSceneEls,
    scheduleTimer,
    slideCfg.ariaLabel,
    slideCfg.goalIndex,
    slideCfg.startIndex,
    slideCfg.steps,
    updateTrailAndBadges,
  ]);

  const handleReset = () => {
    clearAllTimers();
    animatingRef.current = false;
    (window as G1ArtWindow).G1Audio?.stopSpeech?.();
    setPhase('idle');
    setCurrentStep(0);
    stepRef.current = 0;
    setFeedbackTone('idle');
    setFeedbackMessage('');
    setHintUsed(false);

    const { monkeyPos, monkey, checkpointStar, goalFlower } = getSceneEls();
    const startP = tileCenter(slideCfg.startIndex);
    monkeyPos?.setAttribute('transform', `translate(${startP.x} ${startP.y})`);
    if (monkey) {
      monkey.setAttribute('data-mood', 'idle');
      monkey.setAttribute('data-wave', 'idle');
      monkey.setAttribute('data-nudge', 'idle');
    }
    checkpointStar?.setAttribute('data-reached', 'false');
    goalFlower?.setAttribute('data-bloom', 'idle');
    clearTileHints();
    updateTrailAndBadges(0);
    speakLine(meta.promptPlain);
  };

  const handleTriggerHint = () => {
    setHintUsed(true);
    setShowTeacherBubble(true);
    const stepMeta = slideCfg.steps[currentStep];
    if (stepMeta) {
      pulseNextTile(stepMeta.toIndex);
      setFeedbackTone('hint');
      setFeedbackMessage(stepMeta.wrongGrassHint);
      speakLine(stepMeta.wrongGrassHint);
    }
  };

  if (!assetsReady) {
    return (
      <LoadingScreen
        title="جارٍ تجهيز خريطة المسار..."
        subtitle="الدرس الأول · أحلّ المسألة"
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
          showPrimary={phase === 'correct' || isCompletedBefore}
          primaryLabel="متابعة"
          primaryMode="continue"
          primaryBtnId="g1-next-action-btn"
          onPrimaryClick={() => onGoToSlide(slideCfg.slideIndex + 1)}
          showRetry={phase === 'correct' || currentStep > 0}
          retryBtnId="g1-retry-btn"
          onRetryClick={handleReset}
          showHint={phase !== 'correct'}
          hintActive={hintUsed}
          onHintClick={handleTriggerHint}
          extraActions={
            <Lesson1StepNav
              canGoPrev={slideCfg.slideIndex > 0}
              canGoNext={!isCompletedBefore && phase !== 'correct'}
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
              </mark>
              {slideCfg.promptSuffix ? ` ${slideCfg.promptSuffix}` : ''}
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

        <div className="g1-pilot-scene-wrap flex flex-1 min-h-[170px] [@media(min-height:441px)]:min-h-[210px] w-full flex-col overflow-hidden rounded-[var(--radius-panel)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] shadow-[var(--shadow-xs)] order-2">
          <div
            ref={sceneStageRef}
            id="g1-scene-stage"
            role="region"
            aria-label={slideCfg.ariaLabel}
            className="g1-pilot-scene-box relative h-full w-full flex-1 min-h-0 overflow-hidden"
          />
        </div>

        {/* Physical RTL grid order: Item 1 = RIGHT, Item 2 = UP/FORWARD, Item 3 = LEFT */}
        <div
          className="g1-pilot-choices grid w-full shrink-0 grid-cols-3 gap-2 sm:gap-3.5 order-3"
          role="group"
          aria-label="اختر اتجاه حركة القرد"
        >
          {(
            [
              {
                dir: 'right' as const,
                id: 'g1-dpad-right',
                label: 'يَمينَ',
                icon: ArrowRight,
              },
              {
                dir: 'up' as const,
                id: 'g1-dpad-up',
                label: 'أَمامَ',
                icon: ArrowUp,
              },
              {
                dir: 'left' as const,
                id: 'g1-dpad-left',
                label: 'يَسارَ',
                icon: ArrowLeft,
              },
            ] as const
          ).map((btn) => {
            const DirIcon = btn.icon;
            const isDisabled = phase === 'correct';
            return (
              <button
                key={btn.id}
                id={btn.id}
                type="button"
                disabled={isDisabled}
                data-dir={btn.dir}
                data-nudge={nudgeDir === btn.dir ? 'play' : 'idle'}
                onClick={() => triggerDirection(btn.dir)}
                className={cn(
                  'g1-dpad-btn flex min-h-[58px] sm:min-h-[74px] [@media(max-height:440px)]:min-h-[48px] w-full items-center justify-center gap-2 rounded-[var(--radius-card)] border-2 px-2 sm:px-4 font-extrabold cursor-pointer select-none',
                  'border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)] shadow-[0_3px_0_0_var(--border-neutral)]',
                  'hover:border-[var(--brand-primary-border)] hover:bg-[var(--brand-primary-tint)]',
                  'active:translate-y-[2px] active:shadow-none',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
                  'disabled:opacity-60 disabled:cursor-not-allowed',
                  nudgeDir === btn.dir && 'border-[var(--warn-border)] bg-[var(--warn-wash)]',
                )}
              >
                <DirIcon className="h-5 w-5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                <span className="text-[length:var(--text-base)] sm:text-[length:var(--text-xl)]">
                  {btn.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </LessonLayout>
  );
}
