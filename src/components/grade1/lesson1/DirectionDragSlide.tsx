import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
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

type DirKey = 'right' | 'left';
type SlidePhase = 'idle' | 'selected' | 'wrong' | 'correct';

interface DirectionSlideConfig {
  slideId: 'slide-05-right' | 'slide-06-left';
  slideIndex: number;
  targetDir: DirKey;
  renderFn: 'renderDirectionRightScene' | 'renderDirectionLeftScene';
  keyword: string;
  successDragMsg: string;
  successWalkMsg: string;
  hintMsg: string;
  needSelectMsg: string;
  cueSuccess: 'success-right' | 'success-left';
  cueHint: 'hint-right' | 'hint-left';
  walkPlayAttr: 'right-play' | 'left-play';
  walkDoneAttr: 'right-done' | 'left-done';
  targetDx: number;
}

const DIRECTION_CONFIGS: Record<DirectionSlideConfig['slideId'], DirectionSlideConfig> = {
  'slide-05-right': {
    slideId: 'slide-05-right',
    slideIndex: 4,
    targetDir: 'right',
    renderFn: 'renderDirectionRightScene',
    keyword: 'إِلى الْيَمينِ',
    successDragMsg: 'أحسنت! وَضَعْتَ القِرْدَ إِلى الْيَمينِ.',
    successWalkMsg: 'أحسنت! تَحَرَّكَ القِرْدُ إِلى الْيَمينِ.',
    hintMsg: 'انظر إِلى الْيَمينِ، ثم جرّب مرّةً أخرى.',
    needSelectMsg: 'اسحب القرد إلى الجهة الصحيحة أو اختر إحدى البطاقتين ثم اضغط «تحقّق».',
    cueSuccess: 'success-right',
    cueHint: 'hint-right',
    walkPlayAttr: 'right-play',
    walkDoneAttr: 'right-done',
    targetDx: 136,
  },
  'slide-06-left': {
    slideId: 'slide-06-left',
    slideIndex: 5,
    targetDir: 'left',
    renderFn: 'renderDirectionLeftScene',
    keyword: 'إِلى الْيَسارِ',
    successDragMsg: 'أحسنت! وَضَعْتَ القِرْدَ إِلى الْيَسارِ.',
    successWalkMsg: 'أحسنت! تَحَرَّكَ القِرْدُ إِلى الْيَسارِ.',
    hintMsg: 'انظر إِلى الْيَسارِ، ثم جرّب مرّةً أخرى.',
    needSelectMsg: 'اسحب القرد إلى الجهة الصحيحة أو اختر إحدى البطاقتين ثم اضغط «تحقّق».',
    cueSuccess: 'success-left',
    cueHint: 'hint-left',
    walkPlayAttr: 'left-play',
    walkDoneAttr: 'left-done',
    targetDx: -136,
  },
};

const DROP_THRESHOLD_X = 44;
const CLAMP_X_MIN = -205;
const CLAMP_X_MAX = 205;
const CLAMP_Y_MIN = -210;
const CLAMP_Y_MAX = 26;

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function prefersReducedMotion() {
  return Boolean(
    typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
}

function clientToSvg(svg: SVGSVGElement, clientX: number, clientY: number) {
  if (typeof svg.createSVGPoint === 'function' && typeof svg.getScreenCTM === 'function') {
    const ctm = svg.getScreenCTM();
    if (ctm) {
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const local = pt.matrixTransform(ctm.inverse());
      return { x: local.x, y: local.y };
    }
  }
  const rect = svg.getBoundingClientRect();
  const vb = svg.viewBox?.baseVal;
  const vx = vb ? vb.x : 74;
  const vy = vb ? vb.y : 28;
  const vw = vb ? vb.width : 492;
  const vh = vb ? vb.height : 384;
  return {
    x: vx + (clientX - rect.left) * (rect.width ? vw / rect.width : 1),
    y: vy + (clientY - rect.top) * (rect.height ? vh / rect.height : 1),
  };
}

export interface DirectionDragSlideProps {
  slideId: DirectionSlideConfig['slideId'];
  onExit: () => void;
  onGoToSlide: (slideIndex: number) => void;
}

/**
 * Shared React component for Lesson 1 slides 5 & 6 (`إلى اليمين`, `إلى اليسار`),
 * preserving 100% of direct SVG monkey grab-and-drag physics, arrow keys, drop zones,
 * glide animations, audio cues, enlarged `LessonLayout fillHeight` stage, and big `AnswerCard`s.
 */
export function DirectionDragSlide({
  slideId,
  onExit,
  onGoToSlide,
}: DirectionDragSlideProps) {
  const slideCfg = DIRECTION_CONFIGS[slideId];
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

  const [selected, setSelected] = useState<DirKey | null>(null);
  const [phase, setPhase] = useState<SlidePhase>('idle');
  const [feedbackTone, setFeedbackTone] = useState<FeedbackTone>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [hintUsed, setHintUsed] = useState(false);
  const [showTeacherBubble, setShowTeacherBubble] = useState(false);

  const sceneStageRef = useRef<HTMLDivElement | null>(null);
  const phaseRef = useRef<SlidePhase>(phase);
  phaseRef.current = phase;
  const successTextRef = useRef<string>(slideCfg.successDragMsg);
  const dragRef = useRef({
    dragX: 0,
    dragY: 0,
    isDragging: false,
    activePointerId: null as number | null,
    startPointerSvg: { x: 0, y: 0 },
    startOffset: { x: 0, y: 0 },
    maxMoveDist: 0,
    glideRaf: null as number | null,
    leanTimer: null as number | null,
    activeDragCleanup: null as (() => void) | null,
  });

  const getSceneEls = useCallback(() => {
    const root = sceneStageRef.current;
    if (!root) {
      return {
        svg: null,
        rightArrow: null,
        leftArrow: null,
        walker: null,
        shadowWalker: null,
        dragOffsetGroup: null,
        shadowDragOffsetGroup: null,
        monkey: null,
      };
    }
    return {
      svg: root.querySelector('#g1-scene-svg') as SVGSVGElement | null,
      rightArrow: root.querySelector('#g1-dir-right') as SVGGElement | null,
      leftArrow: root.querySelector('#g1-dir-left') as SVGGElement | null,
      walker: root.querySelector('#g1-monkey-walker') as SVGGElement | null,
      shadowWalker: root.querySelector('#g1-shadow-walker') as SVGGElement | null,
      dragOffsetGroup: root.querySelector('#g1-monkey-drag-offset') as SVGGElement | null,
      shadowDragOffsetGroup: root.querySelector('#g1-shadow-drag-offset') as SVGGElement | null,
      monkey: root.querySelector('#g1-dir-monkey') as SVGGElement | null,
    };
  }, []);

  const applyDragOffset = useCallback(
    (x: number, y: number) => {
      dragRef.current.dragX = x;
      dragRef.current.dragY = y;
      const { dragOffsetGroup, shadowDragOffsetGroup } = getSceneEls();
      dragOffsetGroup?.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      shadowDragOffsetGroup?.setAttribute('transform', `translate(${x.toFixed(1)} 0)`);
    },
    [getSceneEls],
  );

  const cancelGlide = useCallback(() => {
    if (dragRef.current.glideRaf !== null) {
      window.cancelAnimationFrame(dragRef.current.glideRaf);
      dragRef.current.glideRaf = null;
    }
  }, []);

  const glideToOffset = useCallback(
    (targetX: number, targetY: number, durationMs: number, onDone?: () => void) => {
      cancelGlide();
      const fromX = dragRef.current.dragX;
      const fromY = dragRef.current.dragY;
      const totalDist = Math.hypot(targetX - fromX, targetY - fromY);

      if (prefersReducedMotion() || durationMs <= 0 || totalDist < 0.8) {
        applyDragOffset(targetX, targetY);
        onDone?.();
        return;
      }

      const startTime = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        applyDragOffset(fromX + (targetX - fromX) * eased, fromY + (targetY - fromY) * eased);
        if (t < 1) {
          dragRef.current.glideRaf = scheduleRaf(step);
        } else {
          dragRef.current.glideRaf = null;
          applyDragOffset(targetX, targetY);
          onDone?.();
        }
      };
      dragRef.current.glideRaf = scheduleRaf(step);
    },
    [applyDragOffset, cancelGlide, scheduleRaf],
  );

  const triggerDirCue = useCallback(
    (mode: 'none' | 'hint-right' | 'hint-left' | 'success-right' | 'success-left', ms = 0) => {
      const { svg } = getSceneEls();
      if (!svg) return;
      svg.setAttribute('data-dir-cue', 'none');
      void svg.getBoundingClientRect();
      svg.setAttribute('data-dir-cue', mode);
      if (ms > 0) {
        scheduleTimer(() => {
          if (svg.getAttribute('data-dir-cue') === mode) {
            svg.setAttribute('data-dir-cue', 'none');
          }
        }, ms);
      }
    },
    [getSceneEls, scheduleTimer],
  );

  const triggerWave = useCallback(
    (monkeyEl: SVGGElement | null) => {
      if (!monkeyEl) return;
      monkeyEl.setAttribute('data-wave', 'idle');
      void monkeyEl.getBoundingClientRect();
      monkeyEl.setAttribute('data-wave', 'play');
      scheduleTimer(() => monkeyEl.setAttribute('data-wave', 'idle'), 1360);
    },
    [scheduleTimer],
  );

  const triggerLand = useCallback(
    (monkeyEl: SVGGElement | null) => {
      if (!monkeyEl) return;
      monkeyEl.setAttribute('data-land', 'idle');
      void monkeyEl.getBoundingClientRect();
      monkeyEl.setAttribute('data-land', 'play');
      scheduleTimer(() => monkeyEl.setAttribute('data-land', 'idle'), 480);
    },
    [scheduleTimer],
  );

  const runTargetWalkSuccess = useCallback(
    (viaDrag: boolean) => {
      const { walker, shadowWalker, rightArrow, leftArrow, svg, monkey } = getSceneEls();
      dragRef.current.activeDragCleanup?.();
      dragRef.current.activeDragCleanup = null;
      dragRef.current.isDragging = false;
      dragRef.current.activePointerId = null;

      clearAllTimers();
      setSelected(slideCfg.targetDir);
      setPhase('correct');
      const msg = viaDrag ? slideCfg.successDragMsg : slideCfg.successWalkMsg;
      successTextRef.current = msg;
      setFeedbackTone('correct');
      setFeedbackMessage(msg);

      rightArrow?.setAttribute('data-selected', String(slideCfg.targetDir === 'right'));
      leftArrow?.setAttribute('data-selected', String(slideCfg.targetDir === 'left'));

      const isAlreadyAtTargetSide =
        Math.sign(dragRef.current.dragX) === Math.sign(slideCfg.targetDx) &&
        Math.abs(dragRef.current.dragX) >= 24;
      const hasCustomOffset = Math.abs(dragRef.current.dragX) >= 12;

      if (viaDrag || hasCustomOffset) {
        glideToOffset(slideCfg.targetDx, 0, isAlreadyAtTargetSide ? 220 : 340, () => {
          applyDragOffset(0, 0);
          walker?.setAttribute('data-walk', slideCfg.walkDoneAttr);
          shadowWalker?.setAttribute('data-walk', slideCfg.walkDoneAttr);
          if (monkey) {
            monkey.setAttribute('data-mood', 'happy');
            triggerLand(monkey);
            triggerWave(monkey);
          }
        });
      } else {
        applyDragOffset(0, 0);
        if (svg) {
          svg.setAttribute('data-drag', 'idle');
          svg.setAttribute('data-hover-zone', 'none');
        }
        if (monkey) {
          monkey.setAttribute('data-grab', 'idle');
          monkey.setAttribute('data-drag-lean', 'center');
        }
        if (walker) {
          walker.setAttribute('data-walk', 'idle');
          void walker.getBoundingClientRect();
          walker.setAttribute('data-walk', slideCfg.walkPlayAttr);
        }
        if (shadowWalker) {
          shadowWalker.setAttribute('data-walk', 'idle');
          void shadowWalker.getBoundingClientRect();
          shadowWalker.setAttribute('data-walk', slideCfg.walkPlayAttr);
        }
        scheduleTimer(() => {
          walker?.setAttribute('data-walk', slideCfg.walkDoneAttr);
          shadowWalker?.setAttribute('data-walk', slideCfg.walkDoneAttr);
          if (monkey) {
            monkey.setAttribute('data-mood', 'happy');
            triggerWave(monkey);
          }
        }, 1100);
      }

      triggerDirCue(slideCfg.cueSuccess, 2200);
      playSuccessSound();
      markSlideCompleted(slideCfg.slideId as U0Lesson1SlideId);
      speakLine(msg);
    },
    [
      applyDragOffset,
      clearAllTimers,
      getSceneEls,
      glideToOffset,
      markSlideCompleted,
      playSuccessSound,
      scheduleTimer,
      slideCfg,
      speakLine,
      triggerDirCue,
      triggerLand,
      triggerWave,
    ],
  );

  const runWrongDirectionHint = useCallback(
    (fromDrag: boolean) => {
      const { monkey, rightArrow, leftArrow } = getSceneEls();
      const wrongDir: DirKey = slideCfg.targetDir === 'right' ? 'left' : 'right';
      setSelected(wrongDir);
      setPhase('wrong');
      setHintUsed(true);
      setShowTeacherBubble(true);
      setFeedbackTone('hint');
      setFeedbackMessage(slideCfg.hintMsg);

      const nudgeArrow = wrongDir === 'right' ? rightArrow : leftArrow;
      if (nudgeArrow) {
        nudgeArrow.setAttribute('data-nudge', 'idle');
        void nudgeArrow.getBoundingClientRect();
        nudgeArrow.setAttribute('data-nudge', 'play');
      }
      if (monkey) {
        monkey.setAttribute('data-nudge', 'idle');
        void monkey.getBoundingClientRect();
        monkey.setAttribute('data-nudge', 'play');
      }
      scheduleTimer(() => {
        nudgeArrow?.setAttribute('data-nudge', 'idle');
        monkey?.setAttribute('data-nudge', 'idle');
      }, 600);

      triggerDirCue(slideCfg.cueHint, 2500);
      playHintSound();
      speakLine(slideCfg.hintMsg);

      if (fromDrag || Math.abs(dragRef.current.dragX) > 2) {
        glideToOffset(0, 0, 320, () => triggerLand(monkey));
      }
    },
    [
      getSceneEls,
      glideToOffset,
      playHintSound,
      scheduleTimer,
      slideCfg.cueHint,
      slideCfg.hintMsg,
      slideCfg.targetDir,
      speakLine,
      triggerDirCue,
      triggerLand,
    ],
  );

  const walkSuccessRef = useRef(runTargetWalkSuccess);
  walkSuccessRef.current = runTargetWalkSuccess;
  const wrongHintRef = useRef(runWrongDirectionHint);
  wrongHintRef.current = runWrongDirectionHint;
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const speakLineRef = useRef(speakLine);
  speakLineRef.current = speakLine;

  useEffect(() => {
    if (!assetsReady || !sceneStageRef.current) return;
    const gWin = window as G1ArtWindow;
    const renderFn = gWin.G1Art?.[slideCfg.renderFn];
    const svgHtml = typeof renderFn === 'function' ? renderFn() : '';
    if (!svgHtml) return;

    sceneStageRef.current.innerHTML = svgHtml;
    const { svg, rightArrow, leftArrow, monkey } = getSceneEls();

    if (sceneStageRef.current) {
      sceneStageRef.current.style.touchAction = 'none';
    }

    if (svg) {
      svg.setAttribute('viewBox', '74 28 492 384');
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

    const setLean = (lean: 'left' | 'right' | 'center') => {
      if (!monkey) return;
      monkey.setAttribute('data-drag-lean', lean);
      if (dragRef.current.leanTimer) window.clearTimeout(dragRef.current.leanTimer);
      if (lean !== 'center') {
        dragRef.current.leanTimer = window.setTimeout(() => {
          monkey.setAttribute('data-drag-lean', 'center');
        }, 120);
      }
    };

    const onArrowTap = (dir: DirKey) => {
      if (phaseRef.current === 'correct') {
        if (dir === slideCfg.targetDir) {
          triggerWave(monkey);
          triggerDirCue(slideCfg.cueSuccess, 1350);
          speakLineRef.current(successTextRef.current);
        }
        return;
      }
      if (dir === slideCfg.targetDir) {
        walkSuccessRef.current(false);
      } else {
        wrongHintRef.current(false);
      }
    };

    const onMonkeyDown = (ev: PointerEvent) => {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      ev.preventDefault();
      if (!svg) return;

      if (phaseRef.current === 'correct') {
        triggerWave(monkey);
        triggerDirCue(slideCfg.cueSuccess, 1350);
        speakLineRef.current(successTextRef.current);
        return;
      }

      cancelGlide();
      dragRef.current.activeDragCleanup?.();
      dragRef.current.isDragging = true;
      dragRef.current.activePointerId = ev.pointerId;
      dragRef.current.startPointerSvg = clientToSvg(svg, ev.clientX, ev.clientY);
      dragRef.current.startOffset = {
        x: dragRef.current.dragX,
        y: dragRef.current.dragY,
      };
      dragRef.current.maxMoveDist = 0;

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
      svg.setAttribute('data-hover-zone', 'none');
      if (!mutedRef.current) gWin.G1Audio?.playPickupPop?.();

      const onMove = (moveEv: PointerEvent) => {
        if (!dragRef.current.isDragging || moveEv.pointerId !== dragRef.current.activePointerId) {
          return;
        }
        moveEv.preventDefault();
        const pt = clientToSvg(svg, moveEv.clientX, moveEv.clientY);
        const nextX = clamp(
          dragRef.current.startOffset.x + (pt.x - dragRef.current.startPointerSvg.x),
          CLAMP_X_MIN,
          CLAMP_X_MAX,
        );
        const nextY = clamp(
          dragRef.current.startOffset.y + (pt.y - dragRef.current.startPointerSvg.y),
          CLAMP_Y_MIN,
          CLAMP_Y_MAX,
        );
        const vx = nextX - dragRef.current.dragX;
        dragRef.current.maxMoveDist = Math.max(
          dragRef.current.maxMoveDist,
          Math.hypot(nextX - dragRef.current.startOffset.x, nextY - dragRef.current.startOffset.y),
        );
        if (vx > 1.2) setLean('right');
        else if (vx < -1.2) setLean('left');

        applyDragOffset(nextX, nextY);

        if (nextX >= DROP_THRESHOLD_X) svg.setAttribute('data-hover-zone', 'right');
        else if (nextX <= -DROP_THRESHOLD_X) svg.setAttribute('data-hover-zone', 'left');
        else svg.setAttribute('data-hover-zone', 'none');
      };

      const finishDrag = (endEv: PointerEvent) => {
        if (!dragRef.current.isDragging || endEv.pointerId !== dragRef.current.activePointerId) {
          return;
        }
        dragRef.current.isDragging = false;
        const pid = dragRef.current.activePointerId;
        dragRef.current.activePointerId = null;
        dragRef.current.activeDragCleanup?.();
        dragRef.current.activeDragCleanup = null;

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
        svg.setAttribute('data-hover-zone', 'none');

        if (endEv.type === 'pointercancel') {
          glideToOffset(0, 0, 240, () => triggerLand(monkey));
          return;
        }

        const dx = dragRef.current.dragX;
        if (dx >= DROP_THRESHOLD_X) {
          if (slideCfg.targetDir === 'right') walkSuccessRef.current(true);
          else wrongHintRef.current(true);
        } else if (dx <= -DROP_THRESHOLD_X) {
          if (slideCfg.targetDir === 'left') walkSuccessRef.current(true);
          else wrongHintRef.current(true);
        } else {
          if (!mutedRef.current) gWin.G1Audio?.playSoftDrop?.();
          glideToOffset(0, 0, 220, () => triggerLand(monkey));
        }
      };

      const onTouchMoveLock = (touchEv: TouchEvent) => {
        if (dragRef.current.isDragging) {
          touchEv.preventDefault();
        }
      };

      window.addEventListener('pointermove', onMove, { passive: false });
      window.addEventListener('pointerup', finishDrag);
      window.addEventListener('pointercancel', finishDrag);
      window.addEventListener('touchmove', onTouchMoveLock, { passive: false });
      dragRef.current.activeDragCleanup = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', finishDrag);
        window.removeEventListener('pointercancel', finishDrag);
        window.removeEventListener('touchmove', onTouchMoveLock);
      };
    };

    const onKeyDownMonkey = (ev: KeyboardEvent) => {
      if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        onArrowTap('right');
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        onArrowTap('left');
      }
    };

    const bindSvgArrow = (el: SVGGElement | null, dir: DirKey) => {
      if (!el) return () => {};
      const handleClick = (ev: Event) => {
        ev.preventDefault();
        onArrowTap(dir);
      };
      const handleKey = (ev: KeyboardEvent) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          onArrowTap(dir);
        }
      };
      el.addEventListener('click', handleClick);
      el.addEventListener('keydown', handleKey);
      return () => {
        el.removeEventListener('click', handleClick);
        el.removeEventListener('keydown', handleKey);
      };
    };

    const unbindR = bindSvgArrow(rightArrow, 'right');
    const unbindL = bindSvgArrow(leftArrow, 'left');
    monkey?.addEventListener('pointerdown', onMonkeyDown);
    monkey?.addEventListener('keydown', onKeyDownMonkey);

    return () => {
      cancelGlide();
      dragRef.current.activeDragCleanup?.();
      if (dragRef.current.leanTimer) window.clearTimeout(dragRef.current.leanTimer);
      unbindR();
      unbindL();
      monkey?.removeEventListener('pointerdown', onMonkeyDown);
      monkey?.removeEventListener('keydown', onKeyDownMonkey);
    };
  }, [
    applyDragOffset,
    assetsReady,
    cancelGlide,
    getSceneEls,
    glideToOffset,
    scheduleTimer,
    slideCfg,
    triggerDirCue,
    triggerLand,
    triggerWave,
  ]);

  const handleSelectCard = (dir: DirKey) => {
    const { rightArrow, leftArrow, walker, shadowWalker, svg, monkey } = getSceneEls();
    if (phase === 'correct') {
      if (dir === slideCfg.targetDir) {
        triggerWave(monkey);
        triggerDirCue(slideCfg.cueSuccess, 1350);
        speakLine(successTextRef.current);
      }
      return;
    }
    setSelected(dir);
    setPhase('selected');
    if (feedbackTone === 'hint' || feedbackTone === 'wrong') {
      setFeedbackTone('idle');
      setFeedbackMessage('');
    }
    rightArrow?.setAttribute('data-selected', String(dir === 'right'));
    leftArrow?.setAttribute('data-selected', String(dir === 'left'));

    cancelGlide();
    if (dragRef.current.leanTimer) {
      window.clearTimeout(dragRef.current.leanTimer);
      dragRef.current.leanTimer = null;
    }
    walker?.setAttribute('data-walk', 'idle');
    shadowWalker?.setAttribute('data-walk', 'idle');
    svg?.setAttribute('data-drag', 'idle');
    svg?.setAttribute('data-hover-zone', dir);
    if (monkey) {
      monkey.setAttribute('data-mood', 'idle');
      monkey.setAttribute('data-grab', 'idle');
      monkey.setAttribute('data-drag-lean', dir);
    }
    if (!muted) {
      (window as G1ArtWindow).G1Audio?.playStepHop?.(dir === 'right' ? 2 : 1);
    }
    const targetDx = dir === 'right' ? 136 : -136;
    glideToOffset(targetDx, 0, 260, () => {
      const els = getSceneEls();
      els.svg?.setAttribute('data-hover-zone', 'none');
      els.monkey?.setAttribute('data-drag-lean', 'center');
      triggerLand(els.monkey);
    });
  };

  const handleCheck = () => {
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
    if (selected === slideCfg.targetDir) {
      runTargetWalkSuccess(false);
    } else {
      runWrongDirectionHint(false);
    }
  };

  const handleReset = () => {
    cancelGlide();
    dragRef.current.activeDragCleanup?.();
    clearAllTimers();
    (window as G1ArtWindow).G1Audio?.stopSpeech?.();
    applyDragOffset(0, 0);
    setSelected(null);
    setPhase('idle');
    setFeedbackTone('idle');
    setFeedbackMessage('');
    setHintUsed(false);

    const { svg, walker, shadowWalker, monkey, rightArrow, leftArrow } = getSceneEls();
    rightArrow?.setAttribute('data-selected', 'false');
    leftArrow?.setAttribute('data-selected', 'false');
    walker?.setAttribute('data-walk', 'idle');
    shadowWalker?.setAttribute('data-walk', 'idle');
    if (monkey) {
      monkey.setAttribute('data-mood', 'idle');
      monkey.setAttribute('data-wave', 'idle');
      monkey.setAttribute('data-nudge', 'idle');
      monkey.setAttribute('data-grab', 'idle');
      monkey.setAttribute('data-drag-lean', 'center');
      monkey.setAttribute('data-land', 'idle');
    }
    if (svg) {
      svg.setAttribute('data-drag', 'idle');
      svg.setAttribute('data-hover-zone', 'none');
      svg.setAttribute('data-dir-cue', 'none');
    }
    speakLine(meta.promptPlain);
  };

  const handleTriggerHint = () => {
    setHintUsed(true);
    setShowTeacherBubble(true);
    setFeedbackTone('hint');
    setFeedbackMessage(slideCfg.hintMsg);
    triggerDirCue(slideCfg.cueHint, 2500);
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
          onPrimaryClick={handleCheck}
          showRetry={phase === 'correct' || phase === 'wrong'}
          retryBtnId="g1-retry-btn"
          onRetryClick={handleReset}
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
              اِسْحَبِ القِرْدَ{' '}
              <mark className="inline-block rounded-[var(--radius-xs)] border border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] px-1.5 sm:px-2 py-0 leading-[1.35] text-[var(--gold-ink)]">
                {slideCfg.keyword}
              </mark>
              .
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

        <div className="g1-pilot-scene-wrap flex flex-1 min-h-[160px] [@media(min-height:441px)]:min-h-[210px] w-full flex-col overflow-hidden rounded-[var(--radius-panel)] border-2 border-[var(--border-neutral)] bg-[var(--g1-art-sky-mid,var(--surface-card))] shadow-[var(--shadow-xs)] order-2">
          <div
            ref={sceneStageRef}
            id="g1-scene-stage"
            role="region"
            aria-label="المشهد التفاعلي: سحب القرد يمينًا أو يسارًا"
            className="g1-pilot-scene-box relative h-full w-full flex-1 min-h-0 overflow-hidden"
          />
        </div>

        {/* Physical RTL grid order: Item 1 sits physically on the RIGHT; Item 2 sits physically on the LEFT */}
        <div
          className="g1-pilot-choices grid w-full shrink-0 grid-cols-2 gap-2.5 sm:gap-4 order-3"
          role="group"
          aria-label="خيارات الاتجاه"
        >
          <AnswerCard
            badge={<ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />}
            title="إِلى الْيَمينِ"
            aria-label="تحريك القرد إلى اليمين"
            className="px-3 sm:px-5"
            state={
              phase === 'correct' && slideCfg.targetDir === 'right'
                ? 'correct'
                : phase === 'wrong' && selected === 'right'
                  ? 'wrong'
                  : selected === 'right'
                    ? 'selected'
                    : 'default'
            }
            onClick={() => handleSelectCard('right')}
          />
          <AnswerCard
            badge={<ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />}
            title="إِلى الْيَسارِ"
            aria-label="تحريك القرد إلى اليسار"
            className="px-3 sm:px-5"
            state={
              phase === 'correct' && slideCfg.targetDir === 'left'
                ? 'correct'
                : phase === 'wrong' && selected === 'left'
                  ? 'wrong'
                  : selected === 'left'
                    ? 'selected'
                    : 'default'
            }
            onClick={() => handleSelectCard('left')}
          />
        </div>
      </div>
    </LessonLayout>
  );
}
