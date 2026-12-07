import type { Grade1HostConfig, Grade1RouteSlug } from '../components/grade1/Grade1LessonShell';
import { G1_MUTE_KEY, type BookState } from '../stores/persistence';
import { useBookStore } from '../stores/useBookStore';
import { normalizeArabicSpeech } from '../utils/arabicMath';
import {
  getArabicVoices,
  pickArabicVoice,
  playFeedbackTone,
  stopAllSpeech,
} from '../services/audioService';

export interface Grade1LessonController {
  open?: (opts?: {
    slideIndex?: number;
    fromUserGesture?: boolean;
    onExit?: () => void;
    fresh?: boolean;
    skipWarmup?: boolean;
    stepIndex?: number;
    externalSlideIds?: readonly string[];
    onExternalSlide?: (slideIndex: number, slideId: string) => void;
  }) => void;
  close?: (opts?: { notifyExit?: boolean; returnToLesson?: boolean }) => void;
  goTo?: (idx: number, opts?: { fromUserGesture?: boolean }) => void;
}

type Grade1Window = Window & {
  state?: BookState;
  saveState?: () => void;
  updateViewDom?: () => void;
  sound?: (good: boolean, customFreq?: number | 'recharge' | 'badge') => void;
  stopSpeech?: () => void;
  normalizeArabicSpeech?: (text: string) => string;
  pickArabicVoice?: (opts?: { preferNatural?: boolean }) => SpeechSynthesisVoice | null;
  getArabicVoices?: () => SpeechSynthesisVoice[];
  getGrade1LessonStore?: (lessonKey?: string) => BookState['grade1']['u0Lesson1'];
  getGrade1Lesson2Store?: () => BookState['grade1']['u0Lesson2'];
  getGrade1Lesson3Store?: () => BookState['grade1']['u0Lesson3'];
  openGrade1Lesson?: (storeKey: string, opts?: Record<string, unknown>) => void;
  openGrade1Numbers678Lesson?: (opts?: Record<string, unknown>) => void;
  closeGrade1Numbers678Lesson?: (opts?: Record<string, unknown>) => void;
  closeActiveGrade1Lessons?: () => void;
  showDuolingoMap?: (updateView?: boolean) => void;
  G1PositionLesson?: Grade1LessonController;
  G1Numbers123Lesson?: Grade1LessonController;
  G1Numbers45Lesson?: Grade1LessonController;
  G1ZeroLesson?: Grade1LessonController;
  G1Numbers678Lesson?: Grade1LessonController;
  G1L5CarsPreview?: Grade1LessonController;
  G1LessonRegistry?: {
    open?: (key: string, opts?: Record<string, unknown>) => boolean;
    closeAll?: () => void;
  };
};

let coreLoadedPromise: Promise<void> | null = null;
const loadedBundles = new Map<Grade1RouteSlug, Promise<void>>();
let currentNavigateHandler: ((reactPath: string) => void) | null = null;

function ensureGlobalRuntimeSynced() {
  const win = window as Grade1Window;
  const storeSnap = useBookStore.getState();

  // Keep a live reference matching legacy `window.state` structure backed by Zustand
  const clonedGrade1 = structuredClone(storeSnap.book.grade1);
  if (!win.state || typeof win.state !== 'object') {
    win.state = {
      ...structuredClone(storeSnap.book),
      grade1: clonedGrade1,
    };
  } else {
    win.state.grade1 = clonedGrade1;
    win.state.muted = storeSnap.book.muted;
    win.state.streak = storeSnap.book.streak;
    win.state.activeGrade = storeSnap.book.activeGrade;
    win.state.mapSubView = storeSnap.book.mapSubView;
    win.state.viewMode = storeSnap.book.viewMode;
  }

  win.saveState = () => {
    const live = win.state;
    if (!live) return;
    let g1Muted = live.muted;
    try {
      const mRaw = localStorage.getItem(G1_MUTE_KEY);
      if (mRaw === 'true') g1Muted = true;
      else if (mRaw === 'false') g1Muted = false;
    } catch {}
    live.muted = g1Muted;

    useBookStore.getState().setBookState((prev) => ({
      ...prev,
      muted: g1Muted,
      activeGrade: live.activeGrade || prev.activeGrade,
      mapSubView: live.mapSubView || prev.mapSubView,
      viewMode: live.viewMode || prev.viewMode,
      grade1: structuredClone(live.grade1),
    }));
  };

  win.updateViewDom = () => {
    const mode = win.state?.viewMode || 'map';
    if (document.body) {
      document.body.dataset.view = mode;
    }
  };

  win.sound = (good, customFreq) => {
    const s = useBookStore.getState().book;
    playFeedbackTone(good, customFreq, s.streak || 1, s.muted);
  };
  win.stopSpeech = stopAllSpeech;
  win.normalizeArabicSpeech = normalizeArabicSpeech;
  win.pickArabicVoice = pickArabicVoice;
  win.getArabicVoices = getArabicVoices;

  win.getGrade1LessonStore = (lessonKey = 'u0Lesson1') => {
    if (!win.state) ensureGlobalRuntimeSynced();
    const g1 = win.state!.grade1 as Record<string, BookState['grade1']['u0Lesson1'] | string>;
    if (!g1[lessonKey] || typeof g1[lessonKey] !== 'object') {
      g1[lessonKey] = { completedSlides: [], lastSlideIndex: 0, started: false };
    }
    return g1[lessonKey] as BookState['grade1']['u0Lesson1'];
  };
  win.getGrade1Lesson2Store = () => {
    if (!win.state) ensureGlobalRuntimeSynced();
    return win.state!.grade1.u0Lesson2;
  };
  win.getGrade1Lesson3Store = () => {
    if (!win.state) ensureGlobalRuntimeSynced();
    return win.state!.grade1.u0Lesson3;
  };

  win.closeActiveGrade1Lessons = () => {
    win.G1PositionLesson?.close?.({ notifyExit: false });
    win.G1Numbers123Lesson?.close?.({ notifyExit: false });
    win.G1Numbers45Lesson?.close?.({ notifyExit: false });
    win.G1ZeroLesson?.close?.({ notifyExit: false });
    win.G1Numbers678Lesson?.close?.({ notifyExit: false });
    win.G1L5CarsPreview?.close?.({ notifyExit: false });
  };

  win.openGrade1Lesson = (storeKey, opts) => {
    const slugMap: Record<string, Grade1RouteSlug> = {
      u0Lesson1: 'u0-lesson1',
      u0Lesson2: 'u0-lesson2',
      u0Lesson3: 'u0-lesson3',
      u0Lesson4: 'u0-lesson4',
      u0Lesson5: 'u0-lesson5',
    };
    const slug = slugMap[storeKey] || 'u0-lesson1';
    const slide = typeof opts?.slideIndex === 'number' ? `?slide=${opts.slideIndex}` : '';
    currentNavigateHandler?.(`/g1/${slug}${slide}`);
  };

  win.showDuolingoMap = () => {
    currentNavigateHandler?.('/grade/1/u0');
  };
}

export function syncGrade1RuntimeFromStore() {
  ensureGlobalRuntimeSynced();
}

export function bindGrade1Navigator(navigateFn: ((path: string) => void) | null) {
  currentNavigateHandler = navigateFn;
  ensureGlobalRuntimeSynced();
}

export function syncGrade1MuteFromAudioModule() {
  const win = window as Grade1Window;
  try {
    const mRaw = localStorage.getItem(G1_MUTE_KEY);
    if (mRaw === 'true' || mRaw === 'false') {
      const mBool = mRaw === 'true';
      if (win.state) win.state.muted = mBool;
      if (useBookStore.getState().book.muted !== mBool) {
        useBookStore.getState().setMuted(mBool);
      }
    }
  } catch {}
}

/**
 * Dynamically loads shared Grade 1 core primitives & shared activity engines once per session,
 * code-split completely out of the landing React bundle.
 */
export async function loadGrade1Core(): Promise<void> {
  ensureGlobalRuntimeSynced();
  if (!coreLoadedPromise) {
    coreLoadedPromise = (async () => {
      await import('../../styles/g1-position-tokens.css');
      await import('../../js/grade1/core/engine-chrome.js');
      await import('../../js/grade1/core/topbar-sync.js');
      await import('../../js/grade1/core/feedback-presenter.js');
      await import('../../js/grade1/core/timer-bag.js');
      await import('../../js/grade1/core/audio-voice.js');
      await import('../../js/grade1/core/digit-definitions.js');
      await import('../../js/grade1/core/digit-tracer-helpers.js');
      await import('../../js/grade1/core/digit-tracer.js');
      await import('../../js/grade1/core/number-cards.js');
      await import('../../js/grade1/activities/svg-drag-drop.js');
      await import('../../js/grade1/activities/write-stage.js');
      await import('../../js/grade1/activities/count-scaffold-activity.js');
      await import('../../js/grade1/core/shared-engine.js');
      await import('../../js/grade1/core/lesson-registry.js');
    })();
  }
  await coreLoadedPromise;
}

/**
 * Dynamically lazy-loads ONLY the CSS and slide modules for the requested Grade 1 lesson.
 */
export async function loadGrade1LessonBundle(slug: Grade1RouteSlug): Promise<Grade1LessonController | null> {
  await loadGrade1Core();

  if (!loadedBundles.has(slug)) {
    const p = (async () => {
      if (slug === 'u0-lesson1') {
        await import('../../styles/g1-position.css');
        await import('../../js/grade1/u0-lesson1/art-characters.js');
        await import('../../js/grade1/u0-lesson1/slide-01-above.js');
        await import('../../js/grade1/u0-lesson1/slide-02-under.js');
        await import('../../js/grade1/u0-lesson1/slide-03-infront.js');
        await import('../../js/grade1/u0-lesson1/slide-04-behind.js');
        await import('../../js/grade1/u0-lesson1/slide-05-right.js');
        await import('../../js/grade1/u0-lesson1/slide-06-left.js');
        await import('../../js/grade1/u0-lesson1/slide-07-cat-front.js');
        await import('../../js/grade1/u0-lesson1/slide-08-rooster-behind.js');
        await import('../../js/grade1/u0-lesson1/slide-09-rabbit-above.js');
        await import('../../js/grade1/u0-lesson1/slide-10-chick-under.js');
        await import('../../js/grade1/u0-lesson1/slide-11-path-part1.js');
        await import('../../js/grade1/u0-lesson1/slide-12-path-part2.js');
        await import('../../js/grade1/u0-lesson1/slide-13-path-part3.js');
        await import('../../js/grade1/u0-lesson1/slide-14-path-full.js');
        await import('../../js/grade1/u0-lesson1/slide-15-talk-summary.js');
        await import('../../js/grade1/u0-lesson1/slide-16-home-activity.js');
        await import('../../js/grade1/u0-lesson1/lesson-engine.js');
      } else if (slug === 'u0-lesson2') {
        await import('../../styles/g1-position.css');
        await import('../../styles/g1-numbers123.css');
        await import('../../js/grade1/u0-lesson2/art-assets.js');
        await import('../../js/grade1/u0-lesson2/templates-part1.js');
        await import('../../js/grade1/u0-lesson2/templates-part2.js');
        await import('../../js/grade1/u0-lesson2/lesson-engine.js');
      } else if (slug === 'u0-lesson3') {
        await import('../../styles/g1-position.css');
        await import('../../styles/g1-numbers123.css');
        await import('../../styles/g1-numbers45.css');
        await import('../../js/grade1/u0-lesson2/art-assets.js');
        await import('../../js/grade1/u0-lesson3/art-assets.js');
        await import('../../js/grade1/u0-lesson3/templates-part1.js');
        await import('../../js/grade1/u0-lesson3/templates-part2.js');
        await import('../../js/grade1/u0-lesson3/lesson-engine.js');
      } else if (slug === 'u0-lesson4') {
        await import('../../styles/g1-position.css');
        await import('../../styles/g1-numbers123.css');
        await import('../../styles/g1-zero.css');
        await import('../../js/grade1/u0-lesson2/art-assets.js');
        await import('../../js/grade1/u0-lesson4/art-assets.js');
        await import('../../js/grade1/u0-lesson4/templates-part1.js');
        await import('../../js/grade1/u0-lesson4/templates-part2.js');
        await import('../../js/grade1/u0-lesson4/lesson-engine.js');
      } else if (slug === 'u0-lesson5') {
        await import('../../styles/g1-position.css');
        await import('../../styles/g1-numbers123.css');
        await import('../../styles/g1-numbers678.css');
        await import('../../js/grade1/u0-lesson5/art-assets.js');
        await import('../../js/grade1/u0-lesson5/templates-part1.js');
        await import('../../js/grade1/u0-lesson5/templates-part2.js');
        await import('../../js/grade1/u0-lesson5/lesson-engine.js');
      } else if (slug === 'cars-preview') {
        await import('../../styles/g1-position.css');
        await import('../../styles/g1-numbers123.css');
        await import('../../styles/g1-numbers678.css');
        await import('../../styles/g1-l5-cars-preview.css');
        await import('../../js/grade1/u0-lesson5/cars-explore-preview.js');
      }
    })();
    loadedBundles.set(slug, p);
  }

  await loadedBundles.get(slug);

  const win = window as Grade1Window;
  if (slug === 'u0-lesson1') return win.G1PositionLesson ?? null;
  if (slug === 'u0-lesson2') return win.G1Numbers123Lesson ?? null;
  if (slug === 'u0-lesson3') return win.G1Numbers45Lesson ?? null;
  if (slug === 'u0-lesson4') return win.G1ZeroLesson ?? null;
  if (slug === 'u0-lesson5') return win.G1Numbers678Lesson ?? null;
  return win.G1L5CarsPreview ?? null;
}

export function resolveGrade1Slug(rawKey?: string): Grade1RouteSlug {
  if (rawKey === 'u0-lesson2' || rawKey === 'g1_u0_l2') return 'u0-lesson2';
  if (rawKey === 'u0-lesson3' || rawKey === 'g1_u0_l3') return 'u0-lesson3';
  if (rawKey === 'u0-lesson4' || rawKey === 'g1_u0_l4') return 'u0-lesson4';
  if (rawKey === 'u0-lesson5' || rawKey === 'g1_u0_l5') return 'u0-lesson5';
  if (rawKey === 'cars-preview' || rawKey === 'g1_l5_cars_preview') return 'cars-preview';
  return 'u0-lesson1';
}

export function activateGrade1HostDom(config: Grade1HostConfig) {
  const win = window as Grade1Window;
  ensureGlobalRuntimeSynced();
  if (win.state) {
    win.state.activeGrade = 'grade1';
    win.state.mapSubView = 'g1_u0_sections';
    win.state.viewMode = config.viewMode;
    if (config.storeKey) {
      win.state.grade1.lastActiveLesson = config.storeKey;
    }
  }
  document.body.dataset.view = config.viewMode;
  const hostEl = document.getElementById(config.hostId);
  if (hostEl) hostEl.hidden = false;
}

export function deactivateGrade1HostDom() {
  syncGrade1MuteFromAudioModule();
  const win = window as Grade1Window;
  win.saveState?.();
  if (win.state) {
    win.state.viewMode = 'map';
  }
  delete document.body.dataset.view;
}
