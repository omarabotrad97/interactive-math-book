import { useCallback, useEffect, useRef, useState } from 'react';
import {
  activateGrade1HostDom,
  loadGrade1Lesson1Art,
  syncGrade1MuteFromAudioModule,
  syncGrade1RuntimeFromStore,
} from '../../../grade1/grade1RuntimeAdapter';
import { G1_MUTE_KEY } from '../../../stores/persistence';
import { useBookStore } from '../../../stores/useBookStore';
import { useTutorStore } from '../../../stores/useTutorStore';
import { playFeedbackTone, speakArabicText, stopAllSpeech } from '../../../services/audioService';
import { U0_LESSON1_SLIDE_META, type U0Lesson1SlideId } from './lesson1Data';

export interface G1ArtWindow extends Window {
  G1Art?: {
    renderTreeAboveScene?: () => string;
    renderTreeUnderScene?: () => string;
    renderBirdBoxFrontScene?: () => string;
    renderBirdBoxBehindScene?: () => string;
    renderDirectionRightScene?: () => string;
    renderDirectionLeftScene?: () => string;
    renderTableCatFrontScene?: () => string;
    renderTableRoosterBehindScene?: () => string;
    renderTableRabbitAboveScene?: () => string;
    renderTableChickUnderScene?: () => string;
    renderFlowerPathScene?: (opts: {
      startIndex: number;
      goalIndex: number;
      ariaLabel: string;
    }) => string;
    renderTalkSummaryScene?: () => string;
    renderHomeActivityScene?: () => string;
    getFlowerTileCenter?: (col: number, row: number) => { x: number; y: number };
    FLOWER_PATH_GRID?: {
      route: Array<{ col: number; row: number; dirFromPrev: string | null }>;
      bushes: Array<{ id: string; col: number; row: number }>;
    };
    HOME_ACTIVITY_MAP?: {
      center: { x: number; y: number };
      tracks: Record<'up' | 'down' | 'right' | 'left', Array<{ x: number; y: number }>>;
    };
  };
  G1Audio?: {
    speakPromptOnOpen?: (text: string) => void;
    speakArabic?: (text: string, opts?: Record<string, unknown>) => void;
    playSuccessChime?: () => void;
    playGentleHintCue?: () => void;
    playStepHop?: (step: number) => void;
    playPickupPop?: () => void;
    playSoftDrop?: () => void;
    playFlowerFanfare?: () => void;
    playCatChirp?: () => void;
    playRoosterChirp?: () => void;
    playBunnyHopCue?: () => void;
    playChickPeep?: () => void;
    stopSpeech?: () => void;
    setMuted?: (muted: boolean) => void;
    isMuted?: () => boolean;
  };
}

export interface UseG1Lesson1LifecycleOptions {
  slideId: U0Lesson1SlideId;
  slideIndex: number;
  promptOverride?: string;
  onExit: () => void;
}

const L1_HOST_META = {
  viewMode: 'g1_lesson',
  hostId: 'g1-position-view',
  storeKey: 'u0Lesson1' as const,
  ariaLabel: 'الدرس الأول للصف الأول الأساسي: الموقع والاتجاه',
  progressLabel: 'تقدّم درس الموقع والاتجاه',
};

/**
 * Shared React hook governing lifecycle, assets loading, progress persistence,
 * mute/TTS audio triggers, AI Tutor context, Escape exit, and timer cleanup
 * across all 16 native React slides of Grade 1 Unit 0 Lesson 1.
 */
export function useG1Lesson1Lifecycle({
  slideId,
  slideIndex,
  promptOverride,
  onExit,
}: UseG1Lesson1LifecycleOptions) {
  const meta = U0_LESSON1_SLIDE_META[slideId];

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
  const [speaking, setSpeaking] = useState(false);

  const timersRef = useRef<number[]>([]);
  const rafsRef = useRef<number[]>([]);

  const completedSlides = book.grade1?.u0Lesson1?.completedSlides ?? [];
  const isCompletedBefore = completedSlides.includes(slideId);
  const muted = book.muted;

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const scheduleRaf = useCallback((fn: FrameRequestCallback) => {
    const id = window.requestAnimationFrame(fn);
    rafsRef.current.push(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    rafsRef.current.forEach((id) => window.cancelAnimationFrame(id));
    rafsRef.current = [];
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

  const playSuccessSound = useCallback(() => {
    if (muted) return;
    const gWin = window as G1ArtWindow;
    if (gWin.G1Audio?.playSuccessChime) {
      gWin.G1Audio.playSuccessChime();
    } else {
      playFeedbackTone(true, undefined, 1, muted);
    }
  }, [muted]);

  const playHintSound = useCallback(() => {
    if (muted) return;
    const gWin = window as G1ArtWindow;
    if (gWin.G1Audio?.playGentleHintCue) {
      gWin.G1Audio.playGentleHintCue();
    } else {
      playFeedbackTone(false, undefined, 1, muted);
    }
  }, [muted]);

  const markSlideCompleted = useCallback(
    (targetSlideId: U0Lesson1SlideId = slideId) => {
      setBookState((prev) => {
        const existing = prev.grade1?.u0Lesson1 ?? {
          completedSlides: [],
          lastSlideIndex: slideIndex,
          started: true,
        };
        const nextSet = new Set(existing.completedSlides || []);
        nextSet.add(targetSlideId);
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
              lastSlideIndex: slideIndex,
              completedSlides: Array.from(nextSet),
            },
          },
        };
      });
      syncGrade1RuntimeFromStore();
    },
    [setBookState, slideId, slideIndex],
  );

  const handleToggleMute = useCallback(() => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    try {
      localStorage.setItem(G1_MUTE_KEY, nextMuted ? 'true' : 'false');
    } catch {}
    (window as G1ArtWindow).G1Audio?.setMuted?.(nextMuted);
  }, [muted, setMuted]);

  const updateQuestionPrompt = useCallback(
    (questionText: string) => {
      setSlideContext({
        grade: 'grade1',
        g1LessonKey: 'u0Lesson1',
        lesson: 1,
        lessonTitle: 'الدرس الأول: الموقع والاتجاه',
        stationTitle: meta.title,
        slideTitle: questionText,
        questionPrompt: questionText,
      });
    },
    [meta.title, setSlideContext],
  );

  useEffect(() => {
    let cancelled = false;

    setBookState((prev) => {
      const existing = prev.grade1?.u0Lesson1 ?? {
        completedSlides: [],
        lastSlideIndex: slideIndex,
        started: false,
      };
      if (existing.lastSlideIndex === slideIndex && existing.started === true) {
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
            lastSlideIndex: slideIndex,
          },
        },
      };
    });

    activateGrade1HostDom(L1_HOST_META);
    setGrade1LastActive('u0Lesson1');

    const activePrompt = promptOverride || meta.promptPlain;
    setSlideContext({
      grade: 'grade1',
      g1LessonKey: 'u0Lesson1',
      lesson: 1,
      lessonTitle: 'الدرس الأول: الموقع والاتجاه',
      stationTitle: meta.title,
      slideTitle: activePrompt,
      questionPrompt: activePrompt,
    });

    loadGrade1Lesson1Art()
      .then(() => {
        if (!cancelled) {
          setAssetsReady(true);
          syncGrade1MuteFromAudioModule();
        }
      })
      .catch((err) => {
        console.error('Failed to load Grade 1 Lesson 1 art bundle:', err);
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
  }, [
    clearAllTimers,
    meta.promptPlain,
    meta.title,
    onExit,
    promptOverride,
    setBookState,
    setGrade1LastActive,
    setSlideContext,
    slideIndex,
  ]);

  const computeProgressPct = (currentSolvedNow = false) => {
    const positional = Math.round(((slideIndex + (currentSolvedNow || isCompletedBefore ? 1 : 0.4)) / 16) * 100);
    return Math.max(4, Math.min(100, positional));
  };

  return {
    config: L1_HOST_META,
    meta,
    assetsReady,
    totalPoints,
    completedSlides,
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
    updateQuestionPrompt,
    computeProgressPct,
  };
}
