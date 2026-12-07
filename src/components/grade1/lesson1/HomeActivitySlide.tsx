import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Play, Shuffle } from 'lucide-react';
import {
  LessonCompletion,
  LessonFooter,
  LessonHeader,
  LessonLayout,
  type FeedbackTone,
} from '../../lesson';
import { SmartTeacherBubble } from '../../tutor';
import { LoadingScreen, SecondaryButton } from '../../ui';
import { cn } from '@/lib/utils';
import { Lesson1StepNav } from './Lesson1StepNav';
import { useG1Lesson1Lifecycle, type G1ArtWindow } from './useG1Lesson1Lifecycle';

type RoomDir = 'up' | 'down' | 'right' | 'left';

interface ChallengeSpec {
  dir: RoomDir;
  steps: number;
}

const GUIDED_ROUNDS: readonly ChallengeSpec[] = [
  { dir: 'up', steps: 2 },
  { dir: 'right', steps: 3 },
  { dir: 'down', steps: 1 },
  { dir: 'left', steps: 2 },
];

const ALL_DIRS: readonly RoomDir[] = ['up', 'down', 'right', 'left'];

const DIR_PHRASE: Record<RoomDir, string> = {
  up: 'إِلى الأَمامِ',
  down: 'إِلى الْخَلْفِ',
  right: 'إِلى الْيَمينِ',
  left: 'إِلى الْيَسارِ',
};

const DIR_CARD_NAME: Record<RoomDir, string> = {
  up: 'الأَمامِ',
  down: 'الْخَلْفِ',
  right: 'الْيَمينِ',
  left: 'الْيَسارِ',
};

const STEP_PHRASE: Record<number, string> = {
  1: 'خُطْوَةً واحِدَةً',
  2: 'خُطْوَتَيْنِ',
  3: 'ثَلاثَ خُطُواتٍ',
};

const STEP_SPOKEN_COUNT: Record<number, string> = {
  1: 'واحِدْ!',
  2: 'اِثْنانِ!',
  3: 'ثَلاثَةٌ!',
};

const TEXT = {
  roundDone: 'أحسنت! وَصَلَ القِرْدُ إِلى الدّائِرَةِ الصَّحيحَةِ!',
  allDone: 'رائع جِدًّا! أَتْمَمْتَ دَرْسَ الْمَوْقِعِ وَالِاتِّجاهِ بِنَجاحٍ!',
  freeDone: 'ممتاز! وَصَلَ القِرْدُ بِبَراعَةٍ، جَرِّبْ تَحَدِّيًا جَديدًا!',
  demoYourTurn: 'دَوْرُكَ الآنَ! اِحْمِلِ القِرْدَ أَوِ اضْغَطْ عَلى بَطاقَةِ الِاتِّجاهِ.',
};

const CLAMP_X_MIN = 68;
const CLAMP_X_MAX = 572;
const CLAMP_Y_MIN = 44;
const CLAMP_Y_MAX = 394;
const DROP_RADIUS = 36;

function clamp(val: number, min: number, max: number) {
  return Math.min(max, Math.max(min, val));
}

function prefersReducedMotion() {
  return Boolean(
    typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
}

function clientToSvg(svg: SVGSVGElement, clientX: number, clientY: number) {
  const ctm = svg.getScreenCTM?.();
  if (ctm) {
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const local = pt.matrixTransform(ctm.inverse());
    return { x: local.x, y: local.y };
  }
  const rect = svg.getBoundingClientRect();
  const vb = svg.viewBox.baseVal;
  return {
    x: vb.x + ((clientX - rect.left) / Math.max(1, rect.width)) * vb.width,
    y: vb.y + ((clientY - rect.top) / Math.max(1, rect.height)) * vb.height,
  };
}

function buildChallengePrompt(challenge: ChallengeSpec) {
  const stepText = STEP_PHRASE[challenge.steps] || STEP_PHRASE[1];
  const dirText = DIR_PHRASE[challenge.dir] || DIR_PHRASE.up;
  return {
    stepText,
    dirText,
    plain: `نَشاطٌ مَنْزِلِيٌّ: حَرِّكِ القِرْدَ ${stepText} ${dirText}!`,
  };
}

function pickDifferentChallenge(prev: ChallengeSpec): ChallengeSpec {
  for (let i = 0; i < 12; i += 1) {
    const dir = ALL_DIRS[Math.floor(Math.random() * ALL_DIRS.length)];
    const steps = 1 + Math.floor(Math.random() * 3);
    if (dir !== prev.dir || steps !== prev.steps) return { dir, steps };
  }
  return { dir: prev.dir === 'up' ? 'right' : 'up', steps: prev.steps === 2 ? 3 : 2 };
}

export interface HomeActivitySlideProps {
  onExit: () => void;
  onGoToSlide: (slideIndex: number) => void;
}

/**
 * Native React Slide 16 (`نشاط منزلي — لعبة الخطوات في الغرفة`) + `<LessonCompletion />`,
 * preserving draggable monkey room physics, 12 stepping pads, guided 4-star progression,
 * live watch demo (`شاهد القرد`), unlimited challenges, and joyful completion card.
 */
export function HomeActivitySlide({ onExit, onGoToSlide }: HomeActivitySlideProps) {
  const [currentChallenge, setCurrentChallenge] = useState<ChallengeSpec>(GUIDED_ROUNDS[0]);
  const promptData = buildChallengePrompt(currentChallenge);

  const {
    config,
    meta,
    assetsReady,
    totalPoints,
    completedSlides,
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
    updateQuestionPrompt,
    computeProgressPct,
  } = useG1Lesson1Lifecycle({
    slideId: 'slide-16-home-activity',
    slideIndex: 15,
    promptOverride: promptData.plain,
    onExit,
  });

  const [earnedStars, setEarnedStars] = useState(0);
  const [completedLesson, setCompletedLesson] = useState(false);
  const [showCompletionView, setShowCompletionView] = useState(false);
  const [feedbackTone, setFeedbackTone] = useState<FeedbackTone>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [nudgeDir, setNudgeDir] = useState<RoomDir | null>(null);
  const [showTeacherBubble, setShowTeacherBubble] = useState(false);

  const sceneStageRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    earnedStars: 0,
    completedLesson: false,
    currentChallenge: GUIDED_ROUNDS[0],
    currentStep: 0,
    roundLocked: false,
    isDragging: false,
    activePointerId: null as number | null,
    monkeyX: 320,
    monkeyY: 224,
    startPointerSvg: { x: 0, y: 0 },
    startMonkeyPos: { x: 320, y: 224 },
    motionRaf: null as number | null,
    leanTimer: null as number | null,
    activeDragCleanup: null as (() => void) | null,
  });

  const getMap = useCallback(() => {
    return (
      (window as G1ArtWindow).G1Art?.HOME_ACTIVITY_MAP || {
        center: { x: 320, y: 224 },
        tracks: {
          up: [
            { x: 320, y: 174 },
            { x: 320, y: 126 },
            { x: 320, y: 78 },
          ],
          down: [
            { x: 320, y: 274 },
            { x: 320, y: 322 },
            { x: 320, y: 370 },
          ],
          right: [
            { x: 384, y: 224 },
            { x: 438, y: 224 },
            { x: 492, y: 224 },
          ],
          left: [
            { x: 256, y: 224 },
            { x: 202, y: 224 },
            { x: 148, y: 224 },
          ],
        },
      }
    );
  }, []);

  const getSceneEls = useCallback(() => {
    const root = sceneStageRef.current;
    if (!root) {
      return {
        svg: null,
        monkeyPos: null,
        shadowPos: null,
        monkey: null,
        demoTrail: null,
        badgesGroup: null,
      };
    }
    return {
      svg: root.querySelector('#g1-scene-svg') as SVGSVGElement | null,
      monkeyPos: root.querySelector('#g1-home-monkey-pos') as SVGGElement | null,
      shadowPos: root.querySelector('#g1-home-shadow-pos') as SVGGElement | null,
      monkey: root.querySelector('#g1-home-monkey') as SVGGElement | null,
      demoTrail: root.querySelector('#g1-home-demo-trail') as SVGPolylineElement | null,
      badgesGroup: root.querySelector('#g1-home-step-badges') as SVGGElement | null,
    };
  }, []);

  const setMonkeyCoords = useCallback(
    (x: number, y: number) => {
      stateRef.current.monkeyX = x;
      stateRef.current.monkeyY = y;
      const { monkeyPos, shadowPos } = getSceneEls();
      monkeyPos?.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      shadowPos?.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    },
    [getSceneEls],
  );

  const syncStars = useCallback((count: number) => {
    const root = sceneStageRef.current;
    if (!root) return;
    for (let i = 1; i <= 4; i += 1) {
      root.querySelector(`#g1-home-star-${i}`)?.setAttribute('data-earned', String(i <= count));
    }
  }, []);

  const clearPadHovers = useCallback(() => {
    const root = sceneStageRef.current;
    if (!root) return;
    ALL_DIRS.forEach((d) => {
      for (let s = 1; s <= 3; s += 1) {
        root.querySelector(`#g1-home-pad-${d}-${s}`)?.setAttribute('data-pad-hover', 'false');
      }
    });
  }, []);

  const clearTagHints = useCallback(() => {
    const root = sceneStageRef.current;
    if (!root) return;
    ALL_DIRS.forEach((d) => {
      root.querySelector(`#g1-home-tag-${d}`)?.setAttribute('data-tag-hint', 'idle');
    });
  }, []);

  const updateTrailAndBadges = useCallback(
    (dir: RoomDir, reachedStep: number) => {
      const root = sceneStageRef.current;
      if (!root) return;
      const map = getMap();
      const { demoTrail, badgesGroup } = getSceneEls();
      const track = map.tracks[dir] || [];

      ALL_DIRS.forEach((d) => {
        for (let s = 1; s <= 3; s += 1) {
          root
            .querySelector(`#g1-home-pad-${d}-${s}`)
            ?.setAttribute('data-pad-state', d === dir && s <= reachedStep ? 'reached' : 'idle');
        }
      });

      const pts = [`${map.center.x},${map.center.y}`];
      const badges: string[] = [];
      for (let s = 1; s <= reachedStep; s += 1) {
        const p = track[s - 1];
        if (!p) continue;
        pts.push(`${p.x},${p.y}`);
        badges.push(`
          <g class="g1-step-badge-group" transform="translate(${p.x + 17} ${p.y - 17})">
            <g class="g1-step-badge-pop">
              <circle cx="0" cy="0" r="10.5" fill="var(--g1-primary)" stroke="var(--g1-surface)" stroke-width="2"/>
              <text class="g1-step-badge-num" x="0" y="4" text-anchor="middle">${s}</text>
            </g>
          </g>
        `);
      }
      demoTrail?.setAttribute('points', pts.join(' '));
      if (badgesGroup) badgesGroup.innerHTML = badges.join('');
    },
    [getMap, getSceneEls],
  );

  const resetFloorToCenter = useCallback(() => {
    const map = getMap();
    stateRef.current.currentStep = 0;
    setMonkeyCoords(map.center.x, map.center.y);
    clearPadHovers();
    clearTagHints();
    const { svg, monkey, demoTrail, badgesGroup } = getSceneEls();
    svg?.setAttribute('data-drag', 'idle');
    if (monkey) {
      monkey.setAttribute('data-mood', 'idle');
      monkey.setAttribute('data-wave', 'idle');
      monkey.setAttribute('data-nudge', 'idle');
      monkey.setAttribute('data-grab', 'idle');
      monkey.setAttribute('data-drag-lean', 'center');
      monkey.setAttribute('data-land', 'idle');
    }
    demoTrail?.setAttribute('points', `${map.center.x},${map.center.y}`);
    if (badgesGroup) badgesGroup.innerHTML = '';
    ALL_DIRS.forEach((d) => {
      for (let s = 1; s <= 3; s += 1) {
        sceneStageRef.current
          ?.querySelector(`#g1-home-pad-${d}-${s}`)
          ?.setAttribute('data-pad-state', 'idle');
      }
    });
  }, [clearPadHovers, clearTagHints, getMap, getSceneEls, setMonkeyCoords]);

  const animateMove = useCallback(
    (toX: number, toY: number, durationMs: number, arcHeight: number, onDone?: () => void) => {
      if (stateRef.current.motionRaf !== null) {
        window.cancelAnimationFrame(stateRef.current.motionRaf);
        stateRef.current.motionRaf = null;
      }
      const fromX = stateRef.current.monkeyX;
      const fromY = stateRef.current.monkeyY;
      const dist = Math.hypot(toX - fromX, toY - fromY);

      if (prefersReducedMotion() || durationMs <= 0 || dist < 0.8) {
        setMonkeyCoords(toX, toY);
        onDone?.();
        return;
      }

      const startTime = performance.now();
      const frame = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        const x = fromX + (toX - fromX) * eased;
        const y = fromY + (toY - fromY) * eased - (arcHeight || 0) * Math.sin(Math.PI * t);
        setMonkeyCoords(x, y);
        if (t < 1) {
          stateRef.current.motionRaf = scheduleRaf(frame);
        } else {
          stateRef.current.motionRaf = null;
          setMonkeyCoords(toX, toY);
          onDone?.();
        }
      };
      stateRef.current.motionRaf = scheduleRaf(frame);
    },
    [scheduleRaf, setMonkeyCoords],
  );

  const applyChallenge = useCallback(
    (challenge: ChallengeSpec, shouldSpeak: boolean) => {
      stateRef.current.activeDragCleanup?.();
      clearAllTimers();
      stateRef.current.isDragging = false;
      stateRef.current.activePointerId = null;
      stateRef.current.roundLocked = false;
      stateRef.current.currentChallenge = challenge;
      setCurrentChallenge(challenge);
      const nextPrompt = buildChallengePrompt(challenge).plain;
      updateQuestionPrompt(nextPrompt);
      resetFloorToCenter();
      if (shouldSpeak) speakLine(nextPrompt);
    },
    [clearAllTimers, resetFloorToCenter, speakLine, updateQuestionPrompt],
  );

  const triggerLandAndWave = useCallback(
    (wave = false) => {
      const { monkey } = getSceneEls();
      if (!monkey) return;
      if (wave) {
        monkey.setAttribute('data-mood', 'happy');
        monkey.setAttribute('data-wave', 'idle');
        void monkey.getBoundingClientRect();
        monkey.setAttribute('data-wave', 'play');
        scheduleTimer(() => monkey.setAttribute('data-wave', 'idle'), 1360);
      } else {
        monkey.setAttribute('data-land', 'idle');
        void monkey.getBoundingClientRect();
        monkey.setAttribute('data-land', 'play');
        scheduleTimer(() => monkey.setAttribute('data-land', 'idle'), 480);
      }
    },
    [getSceneEls, scheduleTimer],
  );

  const completeCurrentChallenge = useCallback(() => {
    const ch = stateRef.current.currentChallenge;
    stateRef.current.roundLocked = true;
    clearPadHovers();
    clearTagHints();
    updateTrailAndBadges(ch.dir, ch.steps);
    triggerLandAndWave(true);

    const gWin = window as G1ArtWindow;

    if (!stateRef.current.completedLesson) {
      const nextStars = Math.min(4, stateRef.current.earnedStars + 1);
      stateRef.current.earnedStars = nextStars;
      setEarnedStars(nextStars);
      syncStars(nextStars);

      if (nextStars >= 4) {
        stateRef.current.completedLesson = true;
        setCompletedLesson(true);
        if (!muted) {
          if (gWin.G1Audio?.playFlowerFanfare) gWin.G1Audio.playFlowerFanfare();
          else gWin.G1Audio?.playSuccessChime?.();
        }
        markSlideCompleted('slide-16-home-activity');
        setFeedbackTone('correct');
        setFeedbackMessage(TEXT.allDone);
        speakLine(TEXT.allDone);
        return;
      }

      if (!muted) gWin.G1Audio?.playSuccessChime?.();
      setFeedbackTone('correct');
      setFeedbackMessage(TEXT.roundDone);
      speakLine(TEXT.roundDone);

      scheduleTimer(() => {
        applyChallenge(GUIDED_ROUNDS[nextStars] || GUIDED_ROUNDS[3], true);
        setFeedbackTone('idle');
        setFeedbackMessage('');
      }, 1150);
      return;
    }

    if (!muted) gWin.G1Audio?.playSuccessChime?.();
    setFeedbackTone('correct');
    setFeedbackMessage(TEXT.freeDone);
    speakLine(TEXT.freeDone);
  }, [
    applyChallenge,
    clearPadHovers,
    clearTagHints,
    markSlideCompleted,
    muted,
    scheduleTimer,
    speakLine,
    syncStars,
    triggerLandAndWave,
    updateTrailAndBadges,
  ]);

  const completeRef = useRef(completeCurrentChallenge);
  completeRef.current = completeCurrentChallenge;

  const handleDirectionCard = useCallback(
    (dir: RoomDir) => {
      if (stateRef.current.roundLocked || stateRef.current.isDragging) return;
      const ch = stateRef.current.currentChallenge;
      const map = getMap();
      const gWin = window as G1ArtWindow;

      if (dir === ch.dir) {
        clearTagHints();
        const nextStep = stateRef.current.currentStep + 1;
        const targetPt = map.tracks[dir]?.[nextStep - 1];
        if (!targetPt) return;

        stateRef.current.roundLocked = true;
        if (nextStep < ch.steps && !muted) {
          gWin.G1Audio?.playStepHop?.(nextStep);
        }

        animateMove(targetPt.x, targetPt.y, 280, 15, () => {
          stateRef.current.currentStep = nextStep;
          updateTrailAndBadges(dir, nextStep);
          triggerLandAndWave(false);

          if (nextStep >= ch.steps) {
            completeRef.current();
          } else {
            stateRef.current.roundLocked = false;
            const countWord = STEP_SPOKEN_COUNT[nextStep] || String(nextStep);
            setFeedbackTone('correct');
            setFeedbackMessage(countWord);
            speakLine(countWord);
          }
        });
        return;
      }

      setNudgeDir(dir);
      scheduleTimer(() => setNudgeDir(null), 600);
      const { monkey } = getSceneEls();
      if (monkey) {
        monkey.setAttribute('data-nudge', 'idle');
        void monkey.getBoundingClientRect();
        monkey.setAttribute('data-nudge', 'play');
        scheduleTimer(() => monkey.setAttribute('data-nudge', 'idle'), 600);
      }
      const tag = sceneStageRef.current?.querySelector(`#g1-home-tag-${ch.dir}`);
      if (tag) {
        tag.setAttribute('data-tag-hint', 'pulse');
        scheduleTimer(() => tag.setAttribute('data-tag-hint', 'idle'), 2400);
      }
      if (!muted) gWin.G1Audio?.playGentleHintCue?.();
      const hintMsg = `اُنْظُرْ إِلى بَطاقَةِ ${DIR_CARD_NAME[ch.dir]}، ثُمَّ جَرِّبْ ثانيةً.`;
      setFeedbackTone('hint');
      setFeedbackMessage(hintMsg);
      speakLine(hintMsg);
    },
    [
      animateMove,
      clearTagHints,
      getMap,
      getSceneEls,
      muted,
      scheduleTimer,
      speakLine,
      triggerLandAndWave,
      updateTrailAndBadges,
    ],
  );

  const dirCardRef = useRef(handleDirectionCard);
  dirCardRef.current = handleDirectionCard;

  useEffect(() => {
    if (!assetsReady || !sceneStageRef.current) return;
    const gWin = window as G1ArtWindow;
    const svgHtml = gWin.G1Art?.renderHomeActivityScene?.();
    if (!svgHtml) return;

    sceneStageRef.current.innerHTML = svgHtml;
    const { svg, monkey } = getSceneEls();

    if (sceneStageRef.current) {
      sceneStageRef.current.style.touchAction = 'none';
    }

    if (svg) {
      svg.setAttribute('viewBox', '40 12 560 412');
      svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      svg.setAttribute('data-draggable', 'true');
      svg.style.position = 'absolute';
      svg.style.inset = '0';
      svg.style.width = '100%';
      svg.style.height = '100%';
      svg.style.display = 'block';
      svg.style.touchAction = 'none';

      svg.setAttribute('data-intro', 'idle');
      scheduleTimer(() => {
        void svg.getBoundingClientRect();
        svg.setAttribute('data-intro', 'play');
        scheduleTimer(() => svg.setAttribute('data-intro', 'settled'), 1220);
      }, 120);
    }

    if (monkey) {
      monkey.setAttribute('role', 'img');
      monkey.removeAttribute('tabindex');
      (monkey as SVGElement).style.cursor = 'grab';
    }

    syncStars(stateRef.current.earnedStars);
    resetFloorToCenter();

    const map = getMap();
    const allPads: Array<{ dir: RoomDir; step: number; x: number; y: number }> = [];
    ALL_DIRS.forEach((d) => {
      map.tracks[d].forEach((pt, i) => allPads.push({ dir: d, step: i + 1, x: pt.x, y: pt.y }));
    });

    const findNearestPad = (x: number, y: number) => {
      let best: { dir: RoomDir; step: number; x: number; y: number } | null = null;
      let bestDist = DROP_RADIUS;
      for (const p of allPads) {
        const d = Math.hypot(x - p.x, y - p.y);
        if (d <= bestDist) {
          bestDist = d;
          best = p;
        }
      }
      return best;
    };

    const setHoverPad = (hovered: { dir: RoomDir; step: number } | null) => {
      allPads.forEach((p) => {
        sceneStageRef.current
          ?.querySelector(`#g1-home-pad-${p.dir}-${p.step}`)
          ?.setAttribute(
            'data-pad-hover',
            String(Boolean(hovered && hovered.dir === p.dir && hovered.step === p.step)),
          );
      });
    };

    const onMonkeyDown = (ev: PointerEvent) => {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      ev.preventDefault();
      if (!svg) return;
      if (stateRef.current.roundLocked) {
        if (stateRef.current.completedLesson) {
          triggerLandAndWave(true);
          speakLine(TEXT.allDone);
        }
        return;
      }

      if (stateRef.current.motionRaf !== null) {
        window.cancelAnimationFrame(stateRef.current.motionRaf);
        stateRef.current.motionRaf = null;
      }
      stateRef.current.activeDragCleanup?.();
      stateRef.current.isDragging = true;
      stateRef.current.activePointerId = ev.pointerId;
      stateRef.current.startPointerSvg = clientToSvg(svg, ev.clientX, ev.clientY);
      stateRef.current.startMonkeyPos = {
        x: stateRef.current.monkeyX,
        y: stateRef.current.monkeyY,
      };

      if (monkey) {
        monkey.setAttribute('data-grab', 'holding');
        monkey.setAttribute('data-drag-lean', 'center');
        monkey.setAttribute('data-nudge', 'idle');
        monkey.setAttribute('data-land', 'idle');
        try {
          monkey.setPointerCapture?.(ev.pointerId);
        } catch {}
      }
      svg.setAttribute('data-drag', 'active');
      if (!muted) gWin.G1Audio?.playPickupPop?.();

      const onMove = (moveEv: PointerEvent) => {
        if (!stateRef.current.isDragging || moveEv.pointerId !== stateRef.current.activePointerId) {
          return;
        }
        moveEv.preventDefault();
        const pt = clientToSvg(svg, moveEv.clientX, moveEv.clientY);
        const nextX = clamp(
          stateRef.current.startMonkeyPos.x + (pt.x - stateRef.current.startPointerSvg.x),
          CLAMP_X_MIN,
          CLAMP_X_MAX,
        );
        const nextY = clamp(
          stateRef.current.startMonkeyPos.y + (pt.y - stateRef.current.startPointerSvg.y),
          CLAMP_Y_MIN,
          CLAMP_Y_MAX,
        );
        setMonkeyCoords(nextX, nextY);
        setHoverPad(findNearestPad(nextX, nextY));
      };

      const finishDrag = (endEv: PointerEvent) => {
        if (!stateRef.current.isDragging || endEv.pointerId !== stateRef.current.activePointerId) {
          return;
        }
        stateRef.current.isDragging = false;
        const pid = stateRef.current.activePointerId;
        stateRef.current.activePointerId = null;
        stateRef.current.activeDragCleanup?.();
        stateRef.current.activeDragCleanup = null;

        if (monkey) {
          try {
            if (pid !== null && monkey.hasPointerCapture?.(pid)) {
              monkey.releasePointerCapture(pid);
            }
          } catch {}
          monkey.setAttribute('data-grab', 'idle');
          monkey.setAttribute('data-drag-lean', 'center');
        }
        svg.setAttribute('data-drag', 'idle');

        const dropped =
          endEv.type === 'pointercancel'
            ? null
            : findNearestPad(stateRef.current.monkeyX, stateRef.current.monkeyY);
        clearPadHovers();

        if (!dropped) {
          if (!muted) gWin.G1Audio?.playSoftDrop?.();
          animateMove(map.center.x, map.center.y, 240, 0, () => {
            stateRef.current.currentStep = 0;
            updateTrailAndBadges(stateRef.current.currentChallenge.dir, 0);
            triggerLandAndWave(false);
          });
          return;
        }

        const ch = stateRef.current.currentChallenge;
        if (dropped.dir === ch.dir && dropped.step === ch.steps) {
          clearTagHints();
          animateMove(dropped.x, dropped.y, 180, 0, () => completeRef.current());
          return;
        }

        if (!muted) gWin.G1Audio?.playGentleHintCue?.();
        const hintMsg =
          dropped.dir !== ch.dir
            ? `هٰذِهِ الْجِهَةُ ${DIR_CARD_NAME[dropped.dir]}، نُريدُ ${STEP_PHRASE[ch.steps]} ${DIR_PHRASE[ch.dir]}!`
            : `أَحْسَنْتَ في الِاتِّجاهِ، لٰكِنْ نُريدُ ${STEP_PHRASE[ch.steps]} (الدّائِرَةُ رَقْمُ ${ch.steps}).`;
        setFeedbackTone('hint');
        setFeedbackMessage(hintMsg);
        speakLine(hintMsg);
        animateMove(map.center.x, map.center.y, 280, 0, () => {
          stateRef.current.currentStep = 0;
          updateTrailAndBadges(ch.dir, 0);
          triggerLandAndWave(false);
        });
      };

      const onTouchMoveLock = (touchEv: TouchEvent) => {
        if (stateRef.current.isDragging) {
          touchEv.preventDefault();
        }
      };

      window.addEventListener('pointermove', onMove, { passive: false });
      window.addEventListener('pointerup', finishDrag);
      window.addEventListener('pointercancel', finishDrag);
      window.addEventListener('touchmove', onTouchMoveLock, { passive: false });
      stateRef.current.activeDragCleanup = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', finishDrag);
        window.removeEventListener('pointercancel', finishDrag);
        window.removeEventListener('touchmove', onTouchMoveLock);
      };
    };

    const svgTagCleanups: Array<() => void> = [];
    ALL_DIRS.forEach((d) => {
      const tag = sceneStageRef.current?.querySelector(`#g1-home-tag-${d}`);
      if (!tag) return;
      tag.removeAttribute('role');
      tag.removeAttribute('tabindex');
      tag.removeAttribute('aria-label');
      tag.setAttribute('aria-hidden', 'true');
      (tag as SVGElement).style.cursor = 'pointer';
      const onClick = (ev: Event) => {
        ev.preventDefault();
        dirCardRef.current(d);
      };
      tag.addEventListener('click', onClick);
      svgTagCleanups.push(() => {
        tag.removeEventListener('click', onClick);
      });
    });

    const onGlobalKey = (ev: KeyboardEvent) => {
      if (stateRef.current.roundLocked || stateRef.current.isDragging) return;
      const tag = (ev.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      const keyMap: Record<string, RoomDir> = {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowRight: 'right',
        ArrowLeft: 'left',
      };
      const dir = keyMap[ev.key];
      if (dir) {
        ev.preventDefault();
        dirCardRef.current(dir);
      }
    };

    monkey?.addEventListener('pointerdown', onMonkeyDown);
    window.addEventListener('keydown', onGlobalKey);

    return () => {
      stateRef.current.activeDragCleanup?.();
      svgTagCleanups.forEach((fn) => fn());
      monkey?.removeEventListener('pointerdown', onMonkeyDown);
      window.removeEventListener('keydown', onGlobalKey);
    };
  }, [
    animateMove,
    assetsReady,
    clearPadHovers,
    clearTagHints,
    getMap,
    getSceneEls,
    muted,
    resetFloorToCenter,
    scheduleTimer,
    setMonkeyCoords,
    speakLine,
    syncStars,
    triggerLandAndWave,
    updateTrailAndBadges,
  ]);

  const handlePlayDemo = () => {
    if (stateRef.current.roundLocked || stateRef.current.isDragging) return;
    const ch = stateRef.current.currentChallenge;
    const map = getMap();
    const track = map.tracks[ch.dir] || [];
    stateRef.current.roundLocked = true;
    resetFloorToCenter();
    speakLine(buildChallengePrompt(ch).plain);

    const runStep = (idx: number) => {
      if (idx > ch.steps) {
        triggerLandAndWave(true);
        scheduleTimer(() => {
          resetFloorToCenter();
          stateRef.current.roundLocked = false;
          setFeedbackTone('hint');
          setFeedbackMessage(TEXT.demoYourTurn);
          speakLine(TEXT.demoYourTurn);
        }, 900);
        return;
      }
      const pt = track[idx - 1];
      if (!pt) {
        stateRef.current.roundLocked = false;
        return;
      }
      if (!muted) (window as G1ArtWindow).G1Audio?.playStepHop?.(idx);
      animateMove(pt.x, pt.y, 290, 15, () => {
        updateTrailAndBadges(ch.dir, idx);
        scheduleTimer(() => runStep(idx + 1), 160);
      });
    };
    runStep(1);
  };

  const handleReset = () => {
    clearAllTimers();
    (window as G1ArtWindow).G1Audio?.stopSpeech?.();
    stateRef.current.earnedStars = 0;
    stateRef.current.completedLesson = false;
    setEarnedStars(0);
    setCompletedLesson(false);
    setShowCompletionView(false);
    syncStars(0);
    applyChallenge(GUIDED_ROUNDS[0], true);
    setFeedbackTone('idle');
    setFeedbackMessage('');
  };

  if (!assetsReady) {
    return (
      <LoadingScreen
        title="جارٍ تجهيز النشاط المنزلي..."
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
          currentStep={16}
          totalSteps={16}
          progressPct={computeProgressPct(completedLesson)}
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
          onSpeak={() => speakLine(promptData.plain)}
          onToggleMute={handleToggleMute}
          smartTeacherOpen={tutorOpen || showTeacherBubble}
          onOpenSmartTeacher={() => setShowTeacherBubble((v) => !v)}
        />
      }
      footer={
        showCompletionView ? undefined : (
          <LessonFooter
            feedbackId="g1-feedback"
            feedbackTextId="g1-feedback-text"
            feedbackIconId="g1-feedback-icon"
            feedbackTone={feedbackTone}
            feedbackMessage={feedbackMessage}
            showPrimary={completedLesson}
            primaryLabel="إنهاء الدرس"
            primaryMode="continue"
            primaryBtnId="g1-next-action-btn"
            onPrimaryClick={() => {
              markSlideCompleted('slide-16-home-activity');
              setShowCompletionView(true);
            }}
            showRetry={completedLesson || earnedStars > 0}
            retryBtnId="g1-retry-btn"
            onRetryClick={handleReset}
            showHint={!completedLesson}
            onHintClick={() => {
              setShowTeacherBubble(true);
              const msg = `توجّه ${promptData.stepText} ${promptData.dirText} نحو الدائرة المطلوبة.`;
              setFeedbackTone('hint');
              setFeedbackMessage(msg);
              speakLine(msg);
            }}
            extraActions={
              <Lesson1StepNav
                canGoPrev
                canGoNext={false}
                onPrevSlide={() => onGoToSlide(14)}
              />
            }
          />
        )
      }
    >
      {showCompletionView ? (
        <div className="flex flex-1 items-center justify-center py-4">
          <LessonCompletion
            title="رائع! أتممتَ درس «الموقع والاتجاه»"
            subtitle="أتقنتَ تحديد المواقع (فوق، تحت، أمام، خلف) والاتجاهات (يمين، يسار) بنجاح."
            stars={3}
            xpEarned={160}
            accuracyPct={100}
            completedCount={Math.max(16, completedSlides.length)}
            totalCount={16}
            primaryLabel="العودة إلى خريطة الوحدة"
            secondaryLabel="إعادة اللعب"
            onContinue={onExit}
            onReplay={() => {
              handleReset();
            }}
          />
        </div>
      ) : (
        <div className="g1-pilot-body flex w-full flex-1 min-h-0 flex-col justify-between gap-1.5 sm:gap-2.5 py-0.5 [@media(min-height:441px)]:h-full">
          <div className="g1-pilot-right-col shrink-0 space-y-1.5 order-1 sm:order-none">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] px-2.5 py-0.5 text-[length:11px] sm:text-[length:var(--text-xs)] font-extrabold text-[var(--brand-primary-dark)]">
                {meta.concept}
              </span>

              <div className="flex items-center gap-1.5">
                <SecondaryButton
                  id="g1-home-demo-btn"
                  size="sm"
                  startIcon={<Play className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={handlePlayDemo}
                  className="px-2.5 text-[length:var(--text-xs)]"
                >
                  شاهِدِ القِرْدَ
                </SecondaryButton>
                <SecondaryButton
                  id="g1-home-new-btn"
                  size="sm"
                  startIcon={<Shuffle className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => {
                    applyChallenge(pickDifferentChallenge(currentChallenge), true);
                    setFeedbackTone('idle');
                    setFeedbackMessage('');
                  }}
                  className="px-2.5 text-[length:var(--text-xs)]"
                >
                  تَحَدٍّ جَديدٌ
                </SecondaryButton>
              </div>
            </div>

            <h1
              id="g1-prompt"
              className="text-center font-[family-name:var(--font-heading)] text-[length:16px] min-[360px]:text-[length:var(--text-lg)] sm:text-[length:var(--text-2xl)] [@media(max-height:440px)]:text-[length:var(--text-base)] font-extrabold leading-tight text-[var(--ink-dark)]"
            >
              نَشاطٌ مَنْزِلِيٌّ: حَرِّكِ القِرْدَ{' '}
              <mark className="inline-block rounded-[var(--radius-xs)] border border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] px-1.5 sm:px-2 py-0 leading-[1.35] text-[var(--gold-ink)]">
                {promptData.stepText}
              </mark>{' '}
              {promptData.dirText}!
            </h1>

            {showTeacherBubble ? (
              <SmartTeacherBubble
                message={meta.tutorShort}
                actionLabel="اسأل المعلم الذكي"
                onAction={() => openTutor('hint')}
              />
            ) : null}
          </div>

          <div className="g1-pilot-scene-wrap flex flex-1 min-h-[160px] [@media(min-height:441px)]:min-h-[200px] w-full flex-col overflow-hidden rounded-[var(--radius-panel)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] shadow-[var(--shadow-xs)] order-2">
            <div
              ref={sceneStageRef}
              id="g1-scene-stage"
              role="region"
              aria-label="غرفة النشاط المنزلي التفاعلية"
              className="g1-pilot-scene-box relative h-full w-full flex-1 min-h-0 overflow-hidden"
            />
          </div>

          <div
            className="g1-pilot-choices grid w-full shrink-0 grid-cols-4 gap-1.5 sm:gap-3 order-3"
            role="group"
            aria-label="بطاقات الاتجاهات الأربعة"
          >
            {(
              [
                { dir: 'right' as const, label: 'يَمينٌ', icon: ArrowRight },
                { dir: 'up' as const, label: 'الأَمامُ', icon: ArrowUp },
                { dir: 'down' as const, label: 'الْخَلْفُ', icon: ArrowDown },
                { dir: 'left' as const, label: 'يَسارٌ', icon: ArrowLeft },
              ] as const
            ).map((btn) => {
              const IconComp = btn.icon;
              return (
                <button
                  key={btn.dir}
                  type="button"
                  onClick={() => handleDirectionCard(btn.dir)}
                  className={cn(
                    'flex min-h-[52px] sm:min-h-[66px] [@media(max-height:440px)]:min-h-[44px] items-center justify-center gap-1 sm:gap-2 rounded-[var(--radius-card)] border-2 px-1.5 sm:px-3 font-extrabold cursor-pointer select-none transition-all',
                    'border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)] shadow-[0_3px_0_0_var(--border-neutral)]',
                    'hover:border-[var(--brand-primary-border)] hover:bg-[var(--brand-primary-tint)]',
                    'active:translate-y-[2px] active:shadow-none',
                    nudgeDir === btn.dir && 'border-[var(--warn-border)] bg-[var(--warn-wash)]',
                  )}
                >
                  <IconComp className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                  <span className="text-[length:var(--text-sm)] sm:text-[length:var(--text-lg)]">
                    {btn.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </LessonLayout>
  );
}
