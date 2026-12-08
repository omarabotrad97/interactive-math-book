import {
  MILESTONE_BADGES,
  UNIT1_CURRICULUM_ITEMS,
  UNIT2_CURRICULUM_ITEMS,
} from '../data/curriculumCatalog';
import { writePersistedBookState } from '../stores/persistence';
import { useBookStore } from '../stores/useBookStore';
import { useGrade5WorkspaceStore } from '../stores/useGrade5WorkspaceStore';
import { useModalStore } from '../stores/useModalStore';
import { useToastStore } from '../stores/useToastStore';
import { useTutorStore } from '../stores/useTutorStore';
import { stopAllSpeech } from '../services/audioService';
import type { Grade5LessonKey } from '../types/book';
import { ensureBookConceptAnimBridge } from './bookConceptAnimBridge';

export type Grade5BundleGroup =
  | 'core'
  | 'lesson1'
  | 'lesson2'
  | 'lesson3'
  | 'lesson4'
  | 'lesson5'
  | 'exam'
  | 'u2';

interface Grade5RuntimeWindow extends Window {
  state?: {
    viewMode?: string;
    activeGrade?: string;
    mapSubView?: string;
    lastActiveLesson?: string;
    activeNode?: number;
    infiniteMode?: boolean;
    infiniteSkill?: string;
    muted?: boolean;
    studentName?: string;
    playgroundNumber?: number;
    lesson2?: { activeNode?: number };
    lesson3?: { activeNode?: number };
    lesson4?: { activeNode?: number };
    lesson5?: { activeNode?: number };
    u2Lesson1?: { activeNode?: number };
  };
  G1LessonRegistry?: unknown;
  PATH_NODES?: Array<{ id: number; title?: string }>;
  L2_NODES?: Array<{ id: number; title?: string }>;
  L3_NODES?: Array<{ id: number; title?: string }>;
  L4_NODES?: Array<{ id: number; title?: string }>;
  L5_NODES?: Array<{ id: number; title?: string }>;
  U2L1_NODES?: Array<{ id: number; title?: string }>;
  loadState?: () => boolean;
  saveState?: () => void;
  __g5OrigSaveState?: () => void;
  __syncBookTestMode?: () => void;
  __onGrade5ReturnToMap?: (subOrLesson?: string | number) => void;
  syncTestModeUI?: () => void;
  updateViewDom?: () => void;
  guide?: (msg: string, duration?: number) => void;
  renderHUD?: () => void;
  renderDuolingoMap?: (autoScroll?: boolean) => void;
  showDuolingoMap?: (autoScroll?: boolean) => void;
  setMapSubView?: (sub: string, autoScroll?: boolean) => void;
  showFinish?: (lessonOverride?: string) => void;
  showBadgeUnlockModal?: (badge: { id?: string }, isPreview?: boolean) => void;
  showCurriculumSheet?: (itemId: string) => void;
  openAiTutor?: (mode?: 'explain' | 'hint' | 'example' | 'live') => void;
  notifyAiTutorContextChanged?: () => void;
  updateSoundButton?: () => void;
  stopSpeech?: () => void;
  pauseRapid?: () => void;
  stopStory?: () => void;
  totalPoints?: () => number;
  startExitTicket?: (forceNew?: boolean) => void;
  startInfiniteMode?: (skill?: string) => void;
  exitInfiniteMode?: () => void;
  openNode?: (nodeId: number, opts?: unknown) => void;
  openLesson2Node?: (nodeId: number, opts?: unknown) => void;
  openLesson3Node?: (nodeId: number, opts?: unknown) => void;
  openLesson4Node?: (nodeId: number, opts?: unknown) => void;
  openLesson5Node?: (nodeId: number, opts?: unknown) => void;
  openU2L1Node?: (nodeId: number, opts?: unknown) => void;
  openComparisonLab?: (a?: number, b?: number) => void;
  openOperationsLab?: (a?: number, b?: number, op?: 'add' | 'sub') => void;
  openNegativeNumbersLab?: (mode?: string, val?: number) => void;
  openTableStrategyLab?: (preset?: string) => void;
  openMentalMulLab?: (preset?: string) => void;
  openUnit2Project?: (tab?: string) => void;
  setupComparisonLabEvents?: () => void;
  setupOperationsLabEvents?: () => void;
  setupNegLineLabEvents?: () => void;
  setupTableLabEvents?: () => void;
  setupMentalMulLabEvents?: () => void;
  setupUnit2ProjectEvents?: () => void;
  L1Runner?: {
    openNode?: (nodeId: number, opts?: unknown) => boolean;
    openLesson2Node?: (nodeId: number, opts?: unknown) => boolean;
    openLesson3Node?: (nodeId: number, opts?: unknown) => boolean;
    openLesson4Node?: (nodeId: number, opts?: unknown) => boolean;
    openLesson5Node?: (nodeId: number, opts?: unknown) => boolean;
    openU2L1Node?: (nodeId: number, opts?: unknown) => boolean;
    openInfinite?: (skill?: string) => boolean;
    closeToMap?: (targetLesson?: number) => void;
    isActive?: () => boolean;
    getSession?: () => {
      mode?: string;
      lesson?: number;
      nodeId?: number;
      title?: string;
      index?: number;
      steps?: Array<Record<string, unknown>>;
    } | null;
  };
  Unit1ExamEngine?: {
    openFormalExam?: (opts?: { resume?: boolean }) => void;
    openSection?: (sectionId: number) => void;
    openLastReport?: () => void;
    closeToHub?: () => void;
    isActive?: () => boolean;
    getActiveAiContext?: () => Record<string, unknown> | null;
  };
}

const CORE_CSS_FILES = [
  'base.css',
  'redesign.css',
  'lesson1.css',
  'lesson1-mobile.css',
  'lesson1-runner.css',
];

const GROUP_CSS_FILES: Record<Grade5BundleGroup, string[]> = {
  core: CORE_CSS_FILES,
  lesson1: [],
  lesson2: ['lesson2.css'],
  lesson3: ['lesson3.css'],
  lesson4: ['lesson4.css'],
  lesson5: ['lesson5.css'],
  exam: ['unit1-exam.css'],
  u2: ['u2-lesson1.css'],
};

const CSS_CACHE = new Map<string, Promise<HTMLStyleElement>>();
const SCRIPT_CACHE = new Map<string, Promise<void>>();
const BUNDLE_CACHE = new Map<Grade5BundleGroup, Promise<void>>();
let currentNavigateFn: ((path: string) => void) | null = null;
let suppressReactNavigation = false;
let currentReturnLesson: Grade5LessonKey | 'unit1_exam' = 'lesson1';

export function setGrade5Navigator(
  navigateFn: ((path: string) => void) | null,
  fallbackLesson: Grade5LessonKey | 'unit1_exam' = 'lesson1',
) {
  currentNavigateFn = navigateFn;
  currentReturnLesson = fallbackLesson;
}

export function setGrade5StylesEnabled(enabled: boolean) {
  const mediaVal = enabled ? 'all' : 'not all';
  document.querySelectorAll<HTMLStyleElement>('style[data-g5-style]').forEach((el) => {
    el.media = mediaVal;
  });
}

async function ensureCssFile(fileName: string): Promise<HTMLStyleElement> {
  if (!CSS_CACHE.has(fileName)) {
    const p = (async () => {
      const existing = document.getElementById(`g5-style-${fileName}`) as HTMLStyleElement | null;
      if (existing) return existing;

      const resp = await fetch(`./styles/${fileName}`);
      const rawCss = await resp.text();
      const styleEl = document.createElement('style');
      styleEl.id = `g5-style-${fileName}`;
      styleEl.dataset.g5Style = fileName;
      styleEl.media = 'all';
      // Wrap legacy stylesheets inside `@layer g5legacy` (below Tailwind `@layer utilities`)
      styleEl.textContent = `@layer g5legacy {\n${rawCss}\n}`;
      document.head.appendChild(styleEl);
      return styleEl;
    })();
    CSS_CACHE.set(fileName, p);
  }
  const el = await CSS_CACHE.get(fileName)!;
  el.media = 'all';
  return el;
}

function loadClassicScript(src: string): Promise<void> {
  if (!SCRIPT_CACHE.has(src)) {
    const p = new Promise<void>((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>(`script[data-g5-src="${src}"]`);
      if (existing && existing.dataset.g5Loaded === '1') {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = src;
      script.async = false;
      script.dataset.g5Src = src;
      script.onload = () => {
        script.dataset.g5Loaded = '1';
        resolve();
      };
      script.onerror = () => reject(new Error(`Failed to load Grade 5 runtime script: ${src}`));
      document.head.appendChild(script);
    });
    SCRIPT_CACHE.set(src, p);
  }
  return SCRIPT_CACHE.get(src)!;
}

async function waitForWorkspaceDomReady(): Promise<void> {
  for (let i = 0; i < 60; i += 1) {
    if (document.getElementById('l1-shell') && document.getElementById('unit1-exam-view')) {
      return;
    }
    await new Promise<void>((r) => requestAnimationFrame(() => r()));
  }
}

function cleanDomText(el: HTMLElement | null, maxLen: number): string {
  if (!el) return '';
  const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
  return txt.length > maxLen ? `${txt.slice(0, maxLen)}...` : txt;
}

function mapNumToLessonKey(lessonNum: number): Grade5LessonKey | 'unit1_exam' {
  if (lessonNum === 2) return 'lesson2';
  if (lessonNum === 3) return 'lesson3';
  if (lessonNum === 4) return 'lesson4';
  if (lessonNum === 5) return 'lesson5';
  if (lessonNum === 6) return 'unit1_exam';
  if (lessonNum === 7) return 'u2_lesson1';
  return 'lesson1';
}

function mapSubViewToRoute(sub: string): string {
  if (sub === 'grades') return '/grades';
  if (sub === 'g1_units') return '/grade/1';
  if (sub === 'g1_u0_sections') return '/grade/1/u0';
  if (sub === 'units') return '/grade/5';
  if (sub === 'sections') return '/grade/5/u1';
  if (sub === 'u2_sections') return '/grade/5/u2';
  if (sub === 'lesson2') return '/lesson/lesson2';
  if (sub === 'lesson3') return '/lesson/lesson3';
  if (sub === 'lesson4') return '/lesson/lesson4';
  if (sub === 'lesson5') return '/lesson/lesson5';
  if (sub === 'u2_lesson1') return '/lesson/u2_lesson1';
  if (sub === 'unit1_exam') return '/lesson/unit1_exam';
  return '/lesson/lesson1';
}

export function syncLiveTutorContextFromGrade5() {
  const win = window as Grade5RuntimeWindow;
  const setSlideContext = useTutorStore.getState().setSlideContext;

  if (win.Unit1ExamEngine?.isActive?.()) {
    const examCtx = win.Unit1ExamEngine.getActiveAiContext?.();
    if (examCtx) {
      const linked = Number(examCtx.linkedLesson || 1);
      setSlideContext({
        grade: 'grade5',
        g5LessonKey: 'unit1_exam',
        lesson: 6,
        linkedLesson: linked,
        stationTitle: String(examCtx.stationTitle || 'الاختبار الشامل للوحدة الأولى'),
        stepKind: String(examCtx.stepKind || 'unit1_exam'),
        stepIndex: typeof examCtx.stepIndex === 'number' ? examCtx.stepIndex : 0,
        totalSteps: typeof examCtx.totalSteps === 'number' ? examCtx.totalSteps : 21,
        isTeachingSlide: false,
        slideTitle: String(examCtx.slideTitle || ''),
        slideBody: String(examCtx.slideBody || ''),
        questionPrompt: String(examCtx.questionPrompt || ''),
        numbersInvolved: String(examCtx.numbersInvolved || ''),
        options: Array.isArray(examCtx.options) ? examCtx.options.map(String) : [],
        hintText: String(examCtx.hintText || ''),
        examSocraticMode: Boolean(examCtx.examSocraticMode),
      });
      return;
    }
  }

  const sess = win.L1Runner?.isActive?.() ? win.L1Runner.getSession?.() : null;
  if (sess && Array.isArray(sess.steps) && sess.steps.length > 0) {
    const idx = Math.max(0, Math.min(sess.steps.length - 1, Number(sess.index) || 0));
    const cur = sess.steps[idx] || {};
    const lessonNum = Number(sess.lesson) || 1;
    const g5Key = mapNumToLessonKey(lessonNum);
    const stepKind = String(cur.kind || 'step');
    const isTeachingSlide = [
      'story_slide',
      's1_worked_model',
      's1_bridge',
      'l3_teach',
      'l4_teach',
      'l5_teach',
      'u2l1_teach',
      'rapid_intro',
    ].includes(stepKind);

    const domPrompt = cleanDomText(document.getElementById('l1-prompt'), 260);
    const domBody = cleanDomText(document.getElementById('l1-body'), 750);

    const nums: string[] = [];
    const slideObj = cur.slide as Record<string, unknown> | undefined;
    const rawStep = cur.rawStep as Record<string, unknown> | undefined;
    if (slideObj?.n !== undefined) nums.push(String(slideObj.n));
    if (cur.num !== undefined) nums.push(String(cur.num));
    if (cur.numA !== undefined && cur.numB !== undefined) {
      nums.push(`${String(cur.numA)} ، ${String(cur.numB)}`);
    }
    if (Array.isArray(cur.operands)) nums.push(cur.operands.map(String).join(' ، '));
    if (rawStep?.n !== undefined) nums.push(String(rawStep.n));

    let options: string[] = [];
    if (Array.isArray(cur.options)) {
      options = cur.options
        .map((o) =>
          typeof o === 'object' && o !== null
            ? String(
                (o as Record<string, unknown>).label ??
                  (o as Record<string, unknown>).text ??
                  (o as Record<string, unknown>).val ??
                  '',
              )
            : String(o),
        )
        .filter(Boolean)
        .slice(0, 5);
    } else if (Array.isArray(cur.choices)) {
      options = cur.choices
        .map((o) =>
          typeof o === 'object' && o !== null
            ? String(
                (o as Record<string, unknown>).label ??
                  (o as Record<string, unknown>).text ??
                  '',
              )
            : String(o),
        )
        .filter(Boolean)
        .slice(0, 5);
    }

    let hintText = '';
    if (cur.hint) hintText = String(cur.hint);
    else if (Array.isArray(cur.hints) && cur.hints.length > 0) hintText = String(cur.hints[0]);
    else if (cur.takeaway) hintText = String(cur.takeaway);

    setSlideContext({
      grade: 'grade5',
      g5LessonKey: g5Key,
      lesson: lessonNum,
      stationTitle: String(sess.title || ''),
      stepKind,
      stepIndex: idx,
      totalSteps: sess.steps.length,
      isTeachingSlide,
      slideTitle: isTeachingSlide
        ? domPrompt || String(cur.skillTag || sess.title || '')
        : String(cur.skillTag || sess.title || ''),
      slideBody: domBody,
      questionPrompt: isTeachingSlide ? '' : domPrompt || String(cur.prompt || ''),
      numbersInvolved: nums.join(' | '),
      options,
      hintText,
      examSocraticMode: false,
    });
  }
}

function installReactOverrides() {
  const win = window as Grade5RuntimeWindow;
  ensureBookConceptAnimBridge();

  if (typeof win.saveState === 'function' && !win.__g5OrigSaveState) {
    win.__g5OrigSaveState = win.saveState;
    win.saveState = () => {
      win.__g5OrigSaveState?.();
      useBookStore.getState().refreshFromStorage();
    };
  }

  win.guide = (msg: string, duration = 5500) => {
    if (!msg) return;
    useToastStore.getState().showGuide(String(msg), duration);
  };

  win.renderHUD = () => {
    useBookStore.getState().refreshFromStorage();
  };

  win.renderDuolingoMap = () => {
    useBookStore.getState().refreshFromStorage();
  };

  win.updateSoundButton = () => {
    useBookStore.getState().refreshFromStorage();
  };

  win.showBadgeUnlockModal = (badge, isPreview = false) => {
    if (!badge) return;
    const found =
      MILESTONE_BADGES.find((b) => b.id === badge.id) ?? MILESTONE_BADGES[0];
    useModalStore.getState().openBadge(found, Boolean(isPreview));
  };

  win.showCurriculumSheet = (itemId: string) => {
    const allItems = [...UNIT1_CURRICULUM_ITEMS, ...UNIT2_CURRICULUM_ITEMS];
    const item = allItems.find((i) => i.id === itemId);
    if (item) {
      useModalStore.getState().openCurriculumInfo({ item });
    }
  };

  win.showFinish = () => {
    win.saveState?.();
    const targetPath = `/lesson/${currentReturnLesson === 'unit1_exam' ? 'lesson1' : currentReturnLesson}`;
    if (!suppressReactNavigation && currentNavigateFn) {
      deactivateGrade5WorkspaceDom();
      currentNavigateFn(targetPath);
    }
    const lessonKey: Grade5LessonKey =
      currentReturnLesson === 'unit1_exam' ? 'lesson1' : currentReturnLesson;
    useModalStore.getState().openReport(lessonKey);
  };

  win.setMapSubView = (sub: string) => {
    win.saveState?.();
    const target = mapSubViewToRoute(sub);
    if (!suppressReactNavigation && currentNavigateFn) {
      deactivateGrade5WorkspaceDom();
      currentNavigateFn(target);
    }
  };

  win.showDuolingoMap = () => {
    win.saveState?.();
    const target =
      currentReturnLesson === 'unit1_exam'
        ? '/lesson/unit1_exam'
        : `/lesson/${currentReturnLesson}`;
    if (!suppressReactNavigation && currentNavigateFn) {
      deactivateGrade5WorkspaceDom();
      currentNavigateFn(target);
    }
  };

  win.__onGrade5ReturnToMap = (subOrLesson) => {
    win.saveState?.();
    if (!suppressReactNavigation && currentNavigateFn) {
      const target =
        typeof subOrLesson === 'string'
          ? mapSubViewToRoute(subOrLesson)
          : `/lesson/${mapNumToLessonKey(Number(subOrLesson) || 1)}`;
      deactivateGrade5WorkspaceDom();
      currentNavigateFn(target);
    }
  };

  win.notifyAiTutorContextChanged = () => {
    syncLiveTutorContextFromGrade5();
  };

  win.openAiTutor = (mode) => {
    syncLiveTutorContextFromGrade5();
    useTutorStore.getState().openTutor(mode);
  };
}

/**
 * Ensures React `<Grade5WorkspaceHost />` is mounted in the DOM, required stylesheets
 * are loaded under `@layer g5legacy`, and requested Grade 5 JS bundles are loaded & synced.
 */
export async function ensureGrade5RuntimeReady(
  neededGroups: Grade5BundleGroup[],
): Promise<Grade5RuntimeWindow> {
  useGrade5WorkspaceStore.getState().setActive(true);
  await waitForWorkspaceDomReady();

  // Always make sure core CSS + scripts load first
  const allGroups: Grade5BundleGroup[] = [
    'core',
    'lesson1',
    ...neededGroups.filter((g) => g !== 'core' && g !== 'lesson1'),
  ];

  const cssToLoad = new Set<string>(CORE_CSS_FILES);
  allGroups.forEach((g) => {
    GROUP_CSS_FILES[g].forEach((f) => cssToLoad.add(f));
  });

  setGrade5StylesEnabled(true);
  await Promise.all([...cssToLoad].map((f) => ensureCssFile(f)));

  const win = window as Grade5RuntimeWindow;

  for (const group of allGroups) {
    if (!BUNDLE_CACHE.has(group)) {
      const p = (async () => {
        if (group === 'core') {
          await loadClassicScript('./js/core/utils.js');
          if (!win.G1LessonRegistry) {
            await loadClassicScript('./js/grade1/core/lesson-registry.js');
          }
          await loadClassicScript('./js/core/state.js');
          await loadClassicScript('./js/core/audio-feedback.js');
          // Hydrate initial Zustand state right after `state.js` loads
          writePersistedBookState(useBookStore.getState().book);
          win.loadState?.();
          win.__syncBookTestMode?.();
        } else if (group === 'lesson1') {
          await loadClassicScript('./js/lesson1/badges-recharge.js');
          await loadClassicScript('./js/lesson1/engine.js');
          await loadClassicScript('./js/lesson1/story-and-playground.js');
          await loadClassicScript('./js/lesson1/exit-ticket.js');
          await loadClassicScript('./js/lesson1/map-and-nav.js');
          await loadClassicScript('./js/lesson1/runner.js');
        } else if (group === 'lesson2') {
          await loadClassicScript('./js/lesson2/state-and-map.js');
          await loadClassicScript('./js/lesson2/stations.js');
          // Comparison Lab is now native React (`ComparisonLab.tsx`)
          win.openComparisonLab = (a?: number, b?: number) => {
            useGrade5WorkspaceStore.getState().openNativeLab({ kind: 'compare', a, b });
          };
        } else if (group === 'lesson3') {
          await loadClassicScript('./js/lesson3/state-and-map.js');
          await loadClassicScript('./js/lesson3/stations.js');
          // Vertical Operations Lab is now native React (`OperationsLab.tsx`)
          win.openOperationsLab = (a?: number, b?: number, op?: 'add' | 'sub') => {
            useGrade5WorkspaceStore.getState().openNativeLab({ kind: 'ops', a, b, op });
          };
        } else if (group === 'lesson4') {
          await loadClassicScript('./js/lesson4/state-and-map.js');
          await loadClassicScript('./js/lesson4/stations.js');
          // Load L4Visuals used by Lesson 4 stations, then redirect Lab modal to native React
          await loadClassicScript('./js/lesson4/neg-line-lab.js');
          win.openNegativeNumbersLab = (mode?: string, val?: number) => {
            const safeMode = mode === 'thermo' || mode === 'altitude' ? mode : 'line';
            useGrade5WorkspaceStore
              .getState()
              .openNativeLab({ kind: 'neg', mode: safeMode, val });
          };
        } else if (group === 'lesson5') {
          await loadClassicScript('./js/lesson5/state-and-map.js');
          await loadClassicScript('./js/lesson5/stations.js');
          // Table Strategy Lab is now native React (`TableStrategyLab.tsx`)
          win.openTableStrategyLab = (preset?: string) => {
            useGrade5WorkspaceStore.getState().openNativeLab({ kind: 'table', preset });
          };
        } else if (group === 'exam') {
          await loadClassicScript('./js/unit1-exam/questions.js');
          await loadClassicScript('./js/unit1-exam/state-and-map.js');
          await loadClassicScript('./js/unit1-exam/engine.js');
        } else if (group === 'u2') {
          await loadClassicScript('./js/u2-lesson1/state-and-map.js');
          await loadClassicScript('./js/u2-lesson1/stations.js');
          // Mental Multiplication Lab & Unit 2 Project are now native React
          win.openMentalMulLab = () => {
            useGrade5WorkspaceStore.getState().openNativeLab({ kind: 'mental' });
          };
          win.openUnit2Project = (tab?: string) => {
            const safeTab = tab === 'lines' || tab === 'lattice' ? tab : 'overview';
            useGrade5WorkspaceStore.getState().openNativeLab({ kind: 'u2project', tab: safeTab });
          };
        }
      })();
      BUNDLE_CACHE.set(group, p);
    }
    await BUNDLE_CACHE.get(group)!;
  }

  installReactOverrides();

  // Pull newest Zustand state & testMode into classic `state` before opening
  writePersistedBookState(useBookStore.getState().book);
  win.loadState?.();
  win.__syncBookTestMode?.();

  return win;
}

export function deactivateGrade5WorkspaceDom() {
  suppressReactNavigation = true;
  const win = window as Grade5RuntimeWindow;
  try {
    win.pauseRapid?.();
  } catch {}
  try {
    win.stopStory?.();
  } catch {}
  try {
    win.stopSpeech?.();
  } catch {}
  stopAllSpeech();

  // Close open legacy runners & dialogs without triggering loop navigation
  try {
    if (win.L1Runner?.isActive?.()) {
      win.L1Runner.closeToMap?.();
    }
  } catch {}
  try {
    if (win.Unit1ExamEngine?.isActive?.()) {
      win.Unit1ExamEngine.closeToHub?.();
    }
  } catch {}

  [
    'cmp-lab-dialog',
    'ops-lab-dialog',
    'neg-lab-dialog',
    'table-lab-dialog',
    'u1e-submit-dialog',
    'mental-mul-lab-dialog',
    'u2-project-dialog',
  ].forEach((id) => {
    const dlg = document.getElementById(id) as HTMLDialogElement | null;
    if (dlg?.open) {
      try {
        dlg.close();
      } catch {}
    }
  });

  ['l1-shell', 'l1-result-view', 'exit-ticket-view', 'lesson2-view', 'unit1-exam-view', 'book'].forEach(
    (id) => {
      const el = document.getElementById(id);
      if (el) el.hidden = true;
    },
  );

  delete document.body.dataset.view;
  delete document.body.dataset.l1Mode;

  setGrade5StylesEnabled(false);
  useGrade5WorkspaceStore.getState().setActive(false);
  useBookStore.getState().refreshFromStorage();
  useTutorStore.getState().setSlideContext(null);
  suppressReactNavigation = false;
}
