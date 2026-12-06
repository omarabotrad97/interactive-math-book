/**
 * Lossless serialization, hydration, defaults, points computation, and
 * unlock predicates matching `js/core/state.js` (`rihlat_almalayeen_state_v1`),
 * `js/features/display-prefs.js` (`rihla-prefs-v1`), and `TEST_MODE_KEY`.
 */
import {
  GRADE1_LESSONS,
  createDefaultGrade1State,
  isGrade1ViewMode,
  serializeGrade1State,
  type Grade1State,
} from '../data/grade1Registry';
import {
  L1_MISSION_STEP_COUNTS,
  L1_PATH_NODES,
  L1_STAGES,
  L2_NODE_POINTS,
  L3_NODE_POINTS,
  L4_NODE_POINTS,
  L5_NODE_POINTS,
  U2L1_NODE_POINTS,
  getL1StageForNode,
} from '../data/lessonNodeMeta';
import type {
  DisplayPrefs,
  Grade5LessonKey,
  GradeId,
  MapSubView,
  SkillKey,
} from '../types/book';

export const STORAGE_KEY = 'rihlat_almalayeen_state_v1';
export const PREFS_KEY = 'rihla-prefs-v1';
export const TEST_MODE_KEY = 'interactiveBookTestMode';
export const G1_MUTE_KEY = 'g1_position_muted_v1';
export const ZOOM_LEVELS = [0.9, 1, 1.15, 1.3, 1.5] as const;

export interface OnboardingQuestionState {
  answered: boolean;
  firstAttemptCorrect: boolean;
  usedHelp: boolean;
  attempts: number;
  lastChoice: unknown;
}

export interface OnboardingState {
  warmupDone: boolean;
  q1: OnboardingQuestionState;
  q2: OnboardingQuestionState;
  pathChosen: string | null;
  reviewBypassed: boolean;
  reviewStep: number;
  reviewQ1Done: boolean;
  reviewQ2Done: boolean;
  reviewDone: boolean;
  bridgeLevel: number;
  bridgeCardsCollected: [number, number, number];
  bridgeMerged: [boolean, boolean, boolean];
  gradualStep: number;
  selectedHousePlace: number;
  bridgeDone: boolean;
  reviewSlidesMode: boolean;
  station1Phase: string;
}

export interface CatalogState {
  tab: 'grades' | 'topics';
  expandedGrade: 'grade1' | 'grade5' | null;
  expandedUnit: string | null;
}

export interface SkillStatEntry {
  ok: number;
  err: number;
  independentOk: number;
  assistedOk: number;
}

export interface InfiniteStats {
  solved: number;
  streak: number;
  maxStreak: number;
  bonusPoints: number;
}

export interface AiQuizState {
  day: string;
  rewarded: number;
  seen: string[];
}

export interface MissionRecordState {
  index: number;
  passed: number[];
  assistedSteps: number[];
  independentSteps: number[];
  data: Record<string, Record<string, unknown>>;
  lastMessage: string;
}

export interface SubLessonRecordState {
  index: number;
  passed: Array<number | string>;
  assistedSteps: Array<number | string>;
  independentSteps: Array<number | string>;
  errors: number;
  data: Record<string, unknown>;
}

export interface ExitTicketSummary {
  status: string;
  lastScore: number;
  mastered?: boolean;
  remedialRound?: number;
  unmasteredSkills?: string[];
  history?: unknown[];
  skillsMatrix?: Record<string, unknown>;
  currentAnswers?: Record<string, unknown>;
  [extra: string]: unknown;
}

export interface SubLessonState {
  activeNode: number;
  completedNodes: number[];
  nodeStars: Record<string, number>;
  expandedStages: number[] | null;
  records: Record<string, SubLessonRecordState>;
  stats: Record<string, number> | null;
  exitTicket: ExitTicketSummary | null;
  exitResults?: Record<string, unknown>;
  unlocked?: boolean;
}

export interface Unit1ExamSectionRecord {
  index: number;
  passed: number[];
  assisted: number[];
  errors: number;
  stars: number;
  completed: boolean;
  answers: Record<string, unknown>;
}

export interface Unit1ExamFormalState {
  status: 'not_started' | 'in_progress' | 'submitted';
  activeIndex: number;
  answers: Record<string, unknown>;
  flagged: number[];
  attempts: number;
  bestScore: number;
  bestPct: number;
  passed: boolean;
  lastResult: {
    itemResults?: Array<{ id: number; isCorrect: boolean }>;
    [key: string]: unknown;
  } | null;
}

export interface Unit1ExamState {
  sections: {
    0: Unit1ExamSectionRecord;
    1: Unit1ExamSectionRecord;
    2: Unit1ExamSectionRecord;
  };
  formal: Unit1ExamFormalState;
  activeSession: {
    mode: 'section' | 'formal' | 'report';
    sectionId?: number;
  } | null;
}

export interface RunnerStepState {
  lesson?: number;
  nodeId?: number;
  [key: string]: unknown;
}

export interface BookState {
  scene: 0 | 1;
  cursors: [number, number];
  completed: number[];
  records: MissionRecordState[];
  hearts: number;
  errors: number;
  muted: boolean;
  story: [number, number];
  finished: boolean;
  studentName: string;
  skillStats: Record<SkillKey, SkillStatEntry>;
  infiniteStats: InfiniteStats;
  aiQuiz: AiQuizState;
  viewMode: string;
  runnerStep: RunnerStepState | null;
  activeGrade: GradeId;
  mapSubView: MapSubView;
  lastActiveLesson: Grade5LessonKey;
  grade1: Grade1State;
  catalog: CatalogState;
  unitProjectDone: boolean;
  unit2ProjectDone: boolean;
  lesson2: SubLessonState | null;
  lesson3: SubLessonState | null;
  lesson4: SubLessonState | null;
  lesson5: SubLessonState | null;
  u2Lesson1: SubLessonState | null;
  unit1Exam: Unit1ExamState | null;
  exitTicket: ExitTicketSummary | null;
  activeNode: number;
  nodesCompleted: number[];
  nodeStars: Record<string, number>;
  viewedSlides: [number[], number[]];
  streak: number;
  maxSessionStreak: number;
  badges: string[];
  onboarding: OnboardingState;
  expandedStages: number[];
  questsDone: number[];
  questIndex: number;
  playgroundNumber: number | null;
}

const VALID_MAP_SUBVIEWS = new Set<string>([
  'grades',
  'g1_units',
  'g1_u0_sections',
  'units',
  'sections',
  'lesson1',
  'lesson2',
  'lesson3',
  'lesson4',
  'lesson5',
  'unit1_exam',
  'u2_sections',
  'u2_lesson1',
]);

const VALID_VIEW_MODES = new Set<string>([
  'map',
  'g1_lesson',
  'g1_lesson2',
  'g1_lesson3',
  'g1_lesson4',
  'g1_lesson5',
  'g1_l5_cars_preview',
  'story',
  'playground',
  'mission',
  'exit_ticket',
  'lesson2',
  'lesson3',
  'lesson4',
  'lesson5',
  'unit1_exam',
  'u2_lesson1',
  'recharge',
  'scratchpad',
  'result',
]);

export function getLocalDateString(now = new Date()): string {
  return (
    now.getFullYear() +
    '-' +
    String(now.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(now.getDate()).padStart(2, '0')
  );
}

function toUniqueNumbers(input: unknown): number[] {
  if (!input) return [];
  const raw = input instanceof Set ? [...input] : Array.isArray(input) ? input : [];
  const out = new Set<number>();
  for (const item of raw) {
    const n = Number(item);
    if (Number.isInteger(n)) out.add(n);
  }
  return [...out];
}

function toUniqueStrings(input: unknown): string[] {
  if (!input) return [];
  const raw = input instanceof Set ? [...input] : Array.isArray(input) ? input : [];
  const out = new Set<string>();
  for (const item of raw) {
    if (item !== undefined && item !== null) out.add(String(item));
  }
  return [...out];
}

function toUniqueMixed(input: unknown): Array<number | string> {
  if (!input) return [];
  const raw = input instanceof Set ? [...input] : Array.isArray(input) ? input : [];
  const seen = new Set<string>();
  const out: Array<number | string> = [];
  for (const item of raw) {
    if (typeof item === 'number' || typeof item === 'string') {
      const k = typeof item + ':' + String(item);
      if (!seen.has(k)) {
        seen.add(k);
        out.push(item);
      }
    }
  }
  return out;
}

export function createDefaultOnboarding(): OnboardingState {
  return {
    warmupDone: false,
    q1: {
      answered: false,
      firstAttemptCorrect: false,
      usedHelp: false,
      attempts: 0,
      lastChoice: null,
    },
    q2: {
      answered: false,
      firstAttemptCorrect: false,
      usedHelp: false,
      attempts: 0,
      lastChoice: null,
    },
    pathChosen: null,
    reviewBypassed: false,
    reviewStep: 0,
    reviewQ1Done: false,
    reviewQ2Done: false,
    reviewDone: false,
    bridgeLevel: 0,
    bridgeCardsCollected: [0, 0, 0],
    bridgeMerged: [false, false, false],
    gradualStep: 0,
    selectedHousePlace: 6,
    bridgeDone: false,
    reviewSlidesMode: false,
    station1Phase: 'warmup_q1',
  };
}

export function createDefaultCatalogState(): CatalogState {
  return {
    tab: 'grades',
    expandedGrade: null,
    expandedUnit: null,
  };
}

export function createDefaultBookState(): BookState {
  return {
    scene: 0,
    cursors: [0, 0],
    completed: [],
    records: L1_MISSION_STEP_COUNTS.map(() => ({
      index: 0,
      passed: [],
      assistedSteps: [],
      independentSteps: [],
      data: {},
      lastMessage: '',
    })),
    hearts: 3,
    errors: 0,
    muted: false,
    story: [0, 0],
    finished: false,
    studentName: '',
    skillStats: {
      place: { ok: 0, err: 0, independentOk: 0, assistedOk: 0 },
      verbal: { ok: 0, err: 0, independentOk: 0, assistedOk: 0 },
      standard: { ok: 0, err: 0, independentOk: 0, assistedOk: 0 },
      expanded: { ok: 0, err: 0, independentOk: 0, assistedOk: 0 },
    },
    infiniteStats: { solved: 0, streak: 0, maxStreak: 0, bonusPoints: 0 },
    aiQuiz: { day: getLocalDateString(), rewarded: 0, seen: [] },
    viewMode: 'map',
    runnerStep: null,
    activeGrade: 'grades',
    mapSubView: 'grades',
    lastActiveLesson: 'lesson1',
    grade1: createDefaultGrade1State(),
    catalog: createDefaultCatalogState(),
    unitProjectDone: false,
    unit2ProjectDone: false,
    lesson2: null,
    lesson3: null,
    lesson4: null,
    lesson5: null,
    u2Lesson1: null,
    unit1Exam: null,
    exitTicket: null,
    activeNode: 0,
    nodesCompleted: [],
    nodeStars: {},
    viewedSlides: [[], []],
    streak: 0,
    maxSessionStreak: 0,
    badges: [],
    onboarding: createDefaultOnboarding(),
    expandedStages: [0],
    questsDone: [],
    questIndex: 0,
    playgroundNumber: null,
  };
}

export function createDefaultUnit1ExamState(): Unit1ExamState {
  const mkSec = (): Unit1ExamSectionRecord => ({
    index: 0,
    passed: [],
    assisted: [],
    errors: 0,
    stars: 0,
    completed: false,
    answers: {},
  });
  return {
    sections: { 0: mkSec(), 1: mkSec(), 2: mkSec() },
    formal: {
      status: 'not_started',
      activeIndex: 0,
      answers: {},
      flagged: [],
      attempts: 0,
      bestScore: 0,
      bestPct: 0,
      passed: false,
      lastResult: null,
    },
    activeSession: null,
  };
}

function hydrateUnit1ExamState(raw: unknown): Unit1ExamState {
  if (!raw || typeof raw !== 'object') return createDefaultUnit1ExamState();
  const r = raw as Record<string, unknown>;
  const rSec = (r.sections && typeof r.sections === 'object' ? r.sections : {}) as Record<
    string,
    unknown
  >;

  const hydrateSec = (rawSec: unknown): Unit1ExamSectionRecord => {
    const s = (rawSec && typeof rawSec === 'object' ? rawSec : {}) as Record<string, unknown>;
    return {
      index: Number(s.index) || 0,
      passed: toUniqueNumbers(s.passed),
      assisted: toUniqueNumbers(s.assisted),
      errors: Math.max(0, Number(s.errors) || 0),
      stars: Math.max(0, Math.min(3, Number(s.stars) || 0)),
      completed: Boolean(s.completed),
      answers:
        s.answers && typeof s.answers === 'object'
          ? { ...(s.answers as Record<string, unknown>) }
          : {},
    };
  };

  const rf = (r.formal && typeof r.formal === 'object' ? r.formal : {}) as Record<
    string,
    unknown
  >;
  const validStatus =
    rf.status === 'in_progress' || rf.status === 'submitted' ? rf.status : 'not_started';

  const flagged = Array.isArray(rf.flagged)
    ? rf.flagged.map(Number).filter((x) => Number.isInteger(x) && x >= 1 && x <= 21)
    : [];

  const rawSession =
    r.activeSession && typeof r.activeSession === 'object'
      ? (r.activeSession as Record<string, unknown>)
      : null;

  return {
    sections: {
      0: hydrateSec(rSec[0]),
      1: hydrateSec(rSec[1]),
      2: hydrateSec(rSec[2]),
    },
    formal: {
      status: validStatus,
      activeIndex: Math.max(0, Math.min(20, Number(rf.activeIndex) || 0)),
      answers:
        rf.answers && typeof rf.answers === 'object'
          ? { ...(rf.answers as Record<string, unknown>) }
          : {},
      flagged,
      attempts: Math.max(0, Number(rf.attempts) || 0),
      bestScore: Math.max(0, Math.min(21, Number(rf.bestScore) || 0)),
      bestPct: Math.max(0, Math.min(100, Number(rf.bestPct) || 0)),
      passed: Boolean(rf.passed),
      lastResult:
        rf.lastResult && typeof rf.lastResult === 'object'
          ? (rf.lastResult as Unit1ExamFormalState['lastResult'])
          : null,
    },
    activeSession: rawSession
      ? {
          mode:
            rawSession.mode === 'section' || rawSession.mode === 'report'
              ? rawSession.mode
              : 'formal',
          sectionId:
            rawSession.sectionId !== undefined ? Number(rawSession.sectionId) : undefined,
        }
      : null,
  };
}

function hydrateSubLessonState(
  raw: unknown,
  opts: {
    defaultStats: Record<string, number> | null;
    defaultExitTicket: ExitTicketSummary | null;
    unlockedFallback: boolean | undefined;
    allowNullExpanded?: boolean;
    maxStageCount?: number;
    hasExitResults?: boolean;
  },
): SubLessonState | null {
  if (!raw || typeof raw !== 'object') return null;
  const d = raw as Record<string, unknown>;

  const records: Record<string, SubLessonRecordState> = {};
  if (d.records && typeof d.records === 'object') {
    for (const [k, recRaw] of Object.entries(d.records as Record<string, unknown>)) {
      if (!recRaw || typeof recRaw !== 'object') continue;
      const r = recRaw as Record<string, unknown>;
      records[k] = {
        index: Math.max(0, Number(r.index) || 0),
        passed: toUniqueMixed(r.passed),
        assistedSteps: toUniqueMixed(r.assistedSteps),
        independentSteps: toUniqueMixed(r.independentSteps),
        errors: Math.max(0, Number(r.errors) || 0),
        data: r.data && typeof r.data === 'object' ? { ...(r.data as Record<string, unknown>) } : {},
      };
    }
  }

  let expandedStages: number[] | null;
  if (opts.allowNullExpanded && !Array.isArray(d.expandedStages) && !(d.expandedStages instanceof Set)) {
    expandedStages = null;
  } else {
    const arr = toUniqueNumbers(d.expandedStages);
    const filtered = opts.maxStageCount
      ? arr.filter((x) => x >= 0 && x < opts.maxStageCount!)
      : arr;
    expandedStages = filtered.length ? filtered : opts.allowNullExpanded ? null : [0];
  }

  const res: SubLessonState = {
    activeNode: Math.max(0, Number(d.activeNode) || 0),
    completedNodes: toUniqueNumbers(d.completedNodes),
    nodeStars:
      d.nodeStars && typeof d.nodeStars === 'object'
        ? { ...(d.nodeStars as Record<string, number>) }
        : {},
    expandedStages,
    records,
    stats:
      d.stats && typeof d.stats === 'object'
        ? { ...(d.stats as Record<string, number>) }
        : opts.defaultStats
          ? { ...opts.defaultStats }
          : null,
    exitTicket:
      d.exitTicket && typeof d.exitTicket === 'object'
        ? { ...(d.exitTicket as ExitTicketSummary) }
        : opts.defaultExitTicket
          ? { ...opts.defaultExitTicket }
          : null,
  };

  if (opts.hasExitResults) {
    res.exitResults =
      d.exitResults && typeof d.exitResults === 'object'
        ? { ...(d.exitResults as Record<string, unknown>) }
        : {};
  }
  if (opts.unlockedFallback !== undefined) {
    res.unlocked =
      d.unlocked !== undefined ? Boolean(d.unlocked) : opts.unlockedFallback;
  }

  return res;
}

/**
 * Hydrates a complete `BookState` from persisted JSON text or raw object,
 * handling Sets, legacy fallbacks, onboarding migration, and Grade 1 registry entries.
 */
export function hydrateBookState(rawInput: string | Record<string, unknown> | null): BookState {
  const next = createDefaultBookState();
  if (!rawInput) return next;

  let data: Record<string, unknown>;
  try {
    data =
      typeof rawInput === 'string'
        ? (JSON.parse(rawInput) as Record<string, unknown>)
        : rawInput;
  } catch {
    return next;
  }
  if (!data || typeof data !== 'object') return next;

  if (typeof data.scene === 'number') next.scene = data.scene === 1 ? 1 : 0;
  if (Array.isArray(data.cursors) && data.cursors.length === 2) {
    next.cursors = [
      Math.max(0, Math.min(5, Number(data.cursors[0]) || 0)),
      Math.max(0, Math.min(5, Number(data.cursors[1]) || 0)),
    ];
  }
  next.completed = toUniqueNumbers(data.completed).filter((x) => x >= 0 && x < 12);
  if (typeof data.hearts === 'number') next.hearts = Math.max(0, Math.min(3, data.hearts));
  if (typeof data.errors === 'number') next.errors = Math.max(0, data.errors);
  if (typeof data.muted === 'boolean') next.muted = data.muted;
  if (Array.isArray(data.story) && data.story.length === 2) {
    next.story = [Math.max(0, Number(data.story[0]) || 0), Math.max(0, Number(data.story[1]) || 0)];
  }
  if (typeof data.finished === 'boolean') next.finished = data.finished;
  next.streak = typeof data.streak === 'number' ? Math.max(0, Number(data.streak) || 0) : 0;
  next.maxSessionStreak =
    typeof data.maxSessionStreak === 'number' ? Math.max(0, Number(data.maxSessionStreak) || 0) : 0;
  next.badges = toUniqueStrings(data.badges);
  if (typeof data.studentName === 'string') next.studentName = data.studentName;

  next.nodesCompleted = toUniqueNumbers(data.nodesCompleted).filter(
    (x) => x >= 0 && x < L1_PATH_NODES.length,
  );
  if (data.nodeStars && typeof data.nodeStars === 'object') {
    next.nodeStars = { ...(data.nodeStars as Record<string, number>) };
  }
  if (typeof data.unitProjectDone === 'boolean') next.unitProjectDone = data.unitProjectDone;
  if (typeof data.unit2ProjectDone === 'boolean') next.unit2ProjectDone = data.unit2ProjectDone;

  if (typeof data.mapSubView === 'string' && VALID_MAP_SUBVIEWS.has(data.mapSubView)) {
    next.mapSubView = data.mapSubView as MapSubView;
  }

  if (
    typeof data.activeGrade === 'string' &&
    (data.activeGrade === 'grades' || data.activeGrade === 'grade1' || data.activeGrade === 'grade5')
  ) {
    next.activeGrade = data.activeGrade;
  } else if (next.mapSubView === 'g1_units' || next.mapSubView === 'g1_u0_sections') {
    next.activeGrade = 'grade1';
  } else if (next.mapSubView === 'grades') {
    next.activeGrade = 'grades';
  } else {
    next.activeGrade = 'grade5';
  }

  if (data.catalog && typeof data.catalog === 'object') {
    const c = data.catalog as Record<string, unknown>;
    next.catalog = {
      tab: c.tab === 'topics' ? 'topics' : 'grades',
      expandedGrade:
        c.expandedGrade === 'grade1' || c.expandedGrade === 'grade5' ? c.expandedGrade : null,
      expandedUnit: typeof c.expandedUnit === 'string' ? c.expandedUnit : null,
    };
  } else {
    const catMap: Partial<Record<MapSubView, CatalogState>> = {
      grades: { tab: 'grades', expandedGrade: null, expandedUnit: null },
      g1_units: { tab: 'grades', expandedGrade: 'grade1', expandedUnit: null },
      g1_u0_sections: { tab: 'grades', expandedGrade: 'grade1', expandedUnit: 'g1_u0' },
      units: { tab: 'grades', expandedGrade: 'grade5', expandedUnit: null },
      sections: { tab: 'grades', expandedGrade: 'grade5', expandedUnit: 'g5_u1' },
      u2_sections: { tab: 'grades', expandedGrade: 'grade5', expandedUnit: 'g5_u2' },
    };
    next.catalog = catMap[next.mapSubView] ?? createDefaultCatalogState();
  }

  next.grade1 =
    data.grade1 && typeof data.grade1 === 'object'
      ? serializeGrade1State(data.grade1)
      : createDefaultGrade1State();

  const validG5Lessons = new Set<string>([
    'lesson1',
    'lesson2',
    'lesson3',
    'lesson4',
    'lesson5',
    'u2_lesson1',
  ]);
  if (typeof data.lastActiveLesson === 'string' && validG5Lessons.has(data.lastActiveLesson)) {
    next.lastActiveLesson = data.lastActiveLesson as Grade5LessonKey;
  } else if (validG5Lessons.has(next.mapSubView)) {
    next.lastActiveLesson = next.mapSubView as Grade5LessonKey;
  }

  if (Array.isArray(data.viewedSlides) && data.viewedSlides.length === 2) {
    next.viewedSlides = [
      toUniqueNumbers(data.viewedSlides[0]),
      toUniqueNumbers(data.viewedSlides[1]),
    ];
  }
  if (typeof data.activeNode === 'number') {
    next.activeNode = Math.max(0, Math.min(L1_PATH_NODES.length - 1, data.activeNode));
  }

  if (typeof data.viewMode === 'string' && VALID_VIEW_MODES.has(data.viewMode)) {
    next.viewMode = data.viewMode;
  }
  if (isGrade1ViewMode(next.viewMode)) {
    next.activeGrade = 'grade1';
  }

  if (data.unit1Exam && typeof data.unit1Exam === 'object') {
    next.unit1Exam = hydrateUnit1ExamState(data.unit1Exam);
  }

  next.lesson2 = hydrateSubLessonState(data.lesson2, {
    defaultStats: {
      compare_count: 0,
      symbols_count: 0,
      order_count: 0,
      patterns_count: 0,
      higher_count: 0,
    },
    defaultExitTicket: { status: 'not_attempted', lastScore: 0 },
    unlockedFallback: false,
    allowNullExpanded: true,
    maxStageCount: 5,
  });

  next.lesson3 = hydrateSubLessonState(data.lesson3, {
    defaultStats: { answered: 0, correct: 0, firstTry: 0, streak: 0, bestStreak: 0 },
    defaultExitTicket: null,
    unlockedFallback: true,
  });

  next.lesson4 = hydrateSubLessonState(data.lesson4, {
    defaultStats: {
      l4_neg_meaning: 0,
      l4_zero_ref: 0,
      l4_number_line: 0,
      l4_thermometer: 0,
      l4_analysis_sym: 0,
      l4_temp_shift: 0,
    },
    defaultExitTicket: {
      status: 'not_attempted',
      lastScore: 0,
      mastered: false,
      remedialRound: 0,
      unmasteredSkills: [],
    },
    unlockedFallback: true,
    hasExitResults: true,
  });

  next.lesson5 = hydrateSubLessonState(data.lesson5, {
    defaultStats: {
      l5_understand_plan: 0,
      l5_ratio_table: 0,
      l5_combinations_grid: 0,
      l5_coin_table: 0,
      l5_pairing_list: 0,
    },
    defaultExitTicket: {
      status: 'not_attempted',
      lastScore: 0,
      mastered: false,
      remedialRound: 0,
      unmasteredSkills: [],
    },
    unlockedFallback: true,
    hasExitResults: true,
  });

  next.u2Lesson1 = hydrateSubLessonState(data.u2Lesson1, {
    defaultStats: {
      u2l1_concept_split: 0,
      u2l1_doubling: 0,
      u2l1_halving: 0,
      u2l1_dh_multiply: 0,
      u2l1_reasoning: 0,
    },
    defaultExitTicket: {
      status: 'not_attempted',
      lastScore: 0,
      mastered: false,
      remedialRound: 0,
      unmasteredSkills: [],
    },
    unlockedFallback: undefined,
    hasExitResults: true,
  });

  if (data.runnerStep && typeof data.runnerStep === 'object') {
    next.runnerStep = { ...(data.runnerStep as RunnerStepState) };
  }
  if (typeof data.playgroundNumber === 'number') {
    next.playgroundNumber = data.playgroundNumber;
  }

  if (data.skillStats && typeof data.skillStats === 'object') {
    const ss = data.skillStats as Record<string, Record<string, unknown> | undefined>;
    for (const k of ['place', 'verbal', 'standard', 'expanded'] as const) {
      if (ss[k]) {
        next.skillStats[k] = {
          ok: Number(ss[k]!.ok) || 0,
          err: Number(ss[k]!.err) || 0,
          independentOk: Number(ss[k]!.independentOk) || 0,
          assistedOk: Number(ss[k]!.assistedOk) || 0,
        };
      }
    }
  }

  if (data.infiniteStats && typeof data.infiniteStats === 'object') {
    const inf = data.infiniteStats as Record<string, unknown>;
    next.infiniteStats = {
      solved: Number(inf.solved) || 0,
      streak: Number(inf.streak) || 0,
      maxStreak: Number(inf.maxStreak) || 0,
      bonusPoints: Number(inf.bonusPoints) || 0,
    };
  }

  if (data.exitTicket && typeof data.exitTicket === 'object') {
    next.exitTicket = { ...(data.exitTicket as ExitTicketSummary) };
  }

  const today = getLocalDateString();
  if (data.aiQuiz && typeof data.aiQuiz === 'object') {
    const aq = data.aiQuiz as Record<string, unknown>;
    const dStr =
      typeof aq.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(aq.day) ? aq.day : today;
    const rew =
      typeof aq.rewarded === 'number' && Number.isFinite(aq.rewarded) && aq.rewarded >= 0
        ? Math.floor(aq.rewarded)
        : 0;
    const seenArr = Array.isArray(aq.seen)
      ? aq.seen
          .filter((x) => typeof x === 'string' || typeof x === 'number')
          .map(String)
          .slice(-100)
      : [];
    next.aiQuiz = {
      day: today,
      rewarded: dStr === today ? rew : 0,
      seen: seenArr,
    };
  }

  next.questsDone = toUniqueNumbers(data.questsDone);
  if (typeof data.questIndex === 'number') {
    next.questIndex = Math.max(0, Math.min(4, data.questIndex));
  }

  if (Array.isArray(data.records)) {
    next.records = L1_MISSION_STEP_COUNTS.map((stepCount, i) => {
      const r = (data.records as Record<string, unknown>[])[i] || {};
      return {
        index: Math.max(0, Math.min(stepCount - 1, Number(r.index) || 0)),
        passed: toUniqueNumbers(r.passed),
        assistedSteps: toUniqueNumbers(r.assistedSteps),
        independentSteps: toUniqueNumbers(r.independentSteps),
        data:
          r.data && typeof r.data === 'object'
            ? (r.data as Record<string, Record<string, unknown>>)
            : {},
        lastMessage: typeof r.lastMessage === 'string' ? r.lastMessage : '',
      };
    });
  }

  const hasLegacyProgress =
    next.completed.length > 0 ||
    next.nodesCompleted.length > 0 ||
    next.infiniteStats.solved > 0 ||
    next.questsDone.length > 0;

  if (data.onboarding && typeof data.onboarding === 'object') {
    const ob = data.onboarding as Record<string, unknown>;
    const defOb = createDefaultOnboarding();
    const collected = Array.isArray(ob.bridgeCardsCollected) && ob.bridgeCardsCollected.length === 3
      ? ([
          Math.max(0, Math.min(10, Number(ob.bridgeCardsCollected[0]) || 0)),
          Math.max(0, Math.min(10, Number(ob.bridgeCardsCollected[1]) || 0)),
          Math.max(0, Math.min(10, Number(ob.bridgeCardsCollected[2]) || 0)),
        ] as [number, number, number])
      : defOb.bridgeCardsCollected;
    const merged = Array.isArray(ob.bridgeMerged) && ob.bridgeMerged.length === 3
      ? ([
          Boolean(ob.bridgeMerged[0]),
          Boolean(ob.bridgeMerged[1]),
          Boolean(ob.bridgeMerged[2]),
        ] as [boolean, boolean, boolean])
      : defOb.bridgeMerged;

    next.onboarding = {
      ...defOb,
      ...(ob as Partial<OnboardingState>),
      q1: { ...defOb.q1, ...((ob.q1 as Partial<OnboardingQuestionState>) || {}) },
      q2: { ...defOb.q2, ...((ob.q2 as Partial<OnboardingQuestionState>) || {}) },
      bridgeCardsCollected: collected,
      bridgeMerged: merged,
    };
  } else if (hasLegacyProgress) {
    const defOb = createDefaultOnboarding();
    defOb.warmupDone = true;
    defOb.bridgeDone = true;
    defOb.pathChosen = 'shortcut';
    defOb.reviewBypassed = true;
    defOb.station1Phase = 'gradual_millions';
    defOb.gradualStep = 3;
    defOb.bridgeMerged = [true, true, true];
    defOb.bridgeCardsCollected = [10, 10, 10];
    next.onboarding = defOb;
    if (!next.nodesCompleted.includes(0)) next.nodesCompleted = [...next.nodesCompleted, 0];
    if (!data.mapSubView || data.mapSubView === 'sections') next.mapSubView = 'lesson1';
  }

  const expandedArr = toUniqueNumbers(data.expandedStages).filter(
    (x) => x >= 0 && x < L1_STAGES.length,
  );
  if (expandedArr.length || Array.isArray(data.expandedStages)) {
    next.expandedStages = expandedArr;
  } else {
    const frontier = L1_PATH_NODES.findIndex((n) => !isL1NodeCompleted(next, n.id));
    next.expandedStages = [getL1StageForNode(frontier >= 0 ? frontier : L1_PATH_NODES.length - 1).id];
  }

  return next;
}

function serializeSubLessonRecordMap(
  recs: Record<string, SubLessonRecordState> | undefined,
): Record<string, SubLessonRecordState> {
  if (!recs || typeof recs !== 'object') return {};
  const out: Record<string, SubLessonRecordState> = {};
  for (const [k, r] of Object.entries(recs)) {
    out[k] = {
      index: Number(r?.index) || 0,
      passed: toUniqueMixed(r?.passed),
      assistedSteps: toUniqueMixed(r?.assistedSteps),
      independentSteps: toUniqueMixed(r?.independentSteps),
      errors: Number(r?.errors) || 0,
      data: r?.data && typeof r.data === 'object' ? r.data : {},
    };
  }
  return out;
}

function serializeSubLesson(
  sub: SubLessonState | null,
  opts?: { unlockedDefault?: boolean; hasExitResults?: boolean },
): Record<string, unknown> | null {
  if (!sub) return null;
  const out: Record<string, unknown> = {
    activeNode: sub.activeNode,
    completedNodes: [...sub.completedNodes],
    nodeStars: sub.nodeStars || {},
    expandedStages: sub.expandedStages ? [...sub.expandedStages] : [0],
    records: serializeSubLessonRecordMap(sub.records),
    stats: sub.stats || null,
    exitTicket: sub.exitTicket || null,
  };
  if (opts?.hasExitResults) {
    out.exitResults = sub.exitResults || {};
  }
  if (opts?.unlockedDefault !== undefined) {
    out.unlocked = opts.unlockedDefault ? sub.unlocked !== false : Boolean(sub.unlocked);
  }
  return out;
}

function serializeUnit1Exam(exam: Unit1ExamState | null): Record<string, unknown> | null {
  if (!exam) return null;
  const serSec = (s: Unit1ExamSectionRecord) => ({
    index: Number(s?.index) || 0,
    passed: [...(s?.passed || [])],
    assisted: [...(s?.assisted || [])],
    errors: Number(s?.errors) || 0,
    stars: Number(s?.stars) || 0,
    completed: Boolean(s?.completed),
    answers: s?.answers || {},
  });
  return {
    sections: {
      0: serSec(exam.sections[0]),
      1: serSec(exam.sections[1]),
      2: serSec(exam.sections[2]),
    },
    formal: { ...exam.formal },
    activeSession: exam.activeSession || null,
  };
}

/**
 * Serializes `BookState` into the exact JSON payload persisted under `STORAGE_KEY`
 * so legacy pages and React pages share 100% compatible user progress.
 */
export function serializeBookState(state: BookState): Record<string, unknown> {
  return {
    scene: state.scene,
    cursors: [...state.cursors],
    completed: [...state.completed],
    hearts: state.hearts,
    errors: state.errors,
    muted: state.muted,
    story: [...state.story],
    finished: state.finished,
    studentName: state.studentName || '',
    streak: state.streak || 0,
    maxSessionStreak: state.maxSessionStreak || 0,
    badges: [...state.badges],
    skillStats: state.skillStats,
    infiniteStats: state.infiniteStats,
    exitTicket: state.exitTicket,
    lesson2: serializeSubLesson(state.lesson2, { unlockedDefault: false }),
    lesson3: serializeSubLesson(state.lesson3, { unlockedDefault: true }),
    lesson4: serializeSubLesson(state.lesson4, { unlockedDefault: true, hasExitResults: true }),
    lesson5: serializeSubLesson(state.lesson5, { unlockedDefault: true, hasExitResults: true }),
    aiQuiz: {
      day: state.aiQuiz?.day || getLocalDateString(),
      rewarded: state.aiQuiz?.rewarded || 0,
      seen: Array.isArray(state.aiQuiz?.seen) ? state.aiQuiz.seen.slice(-100) : [],
    },
    viewMode: state.viewMode,
    runnerStep: state.runnerStep || null,
    activeGrade: state.activeGrade || 'grades',
    mapSubView: state.mapSubView || 'grades',
    lastActiveLesson: state.lastActiveLesson || 'lesson1',
    catalog: state.catalog || createDefaultCatalogState(),
    grade1: serializeGrade1State(state.grade1),
    unitProjectDone: Boolean(state.unitProjectDone),
    unit2ProjectDone: Boolean(state.unit2ProjectDone),
    u2Lesson1: serializeSubLesson(state.u2Lesson1, { hasExitResults: true }),
    unit1Exam: serializeUnit1Exam(state.unit1Exam),
    activeNode: state.activeNode,
    nodesCompleted: [...state.nodesCompleted],
    nodeStars: state.nodeStars || {},
    viewedSlides: state.viewedSlides.map((arr) => [...arr]),
    onboarding: state.onboarding || createDefaultOnboarding(),
    expandedStages: [...(state.expandedStages || [0])],
    questsDone: [...state.questsDone],
    questIndex: state.questIndex || 0,
    playgroundNumber: typeof state.playgroundNumber === 'number' ? state.playgroundNumber : null,
    records: state.records.map((r) => {
      const cleanData: Record<string, Record<string, unknown>> = {};
      for (const [k, v] of Object.entries(r.data || {})) {
        const copy = { ...v };
        delete copy.run;
        cleanData[k] = copy;
      }
      return {
        index: r.index,
        passed: [...r.passed],
        assistedSteps: [...r.assistedSteps],
        independentSteps: [...r.independentSteps],
        data: cleanData,
        lastMessage: r.lastMessage,
      };
    }),
  };
}

export function isL1NodeCompleted(state: BookState, nodeId: number): boolean {
  const node = L1_PATH_NODES[nodeId];
  if (!node) return false;
  if (state.nodesCompleted.includes(nodeId)) return true;
  if (node.type === 'mission' && node.missionId !== undefined && state.completed.includes(node.missionId)) {
    return true;
  }
  if (
    node.type === 'exit_ticket' &&
    state.exitTicket?.status === 'completed' &&
    state.exitTicket?.lastScore === 100
  ) {
    return true;
  }
  return false;
}

export function isL1NodeUnlocked(
  state: BookState,
  nodeId: number,
  testModeEnabled: boolean,
): boolean {
  if (testModeEnabled) return true;
  if (nodeId <= 0) return true;
  return isL1NodeCompleted(state, nodeId - 1) || isL1NodeCompleted(state, nodeId);
}

export function computeSubLessonPoints(
  sub: SubLessonState | null,
  pointsTable: readonly number[],
  fallbackPerNode = 0,
): number {
  if (!sub?.completedNodes?.length) return 0;
  let total = 0;
  for (const id of sub.completedNodes) {
    total += pointsTable[id] ?? fallbackPerNode;
  }
  return total;
}

export function computeUnit1ExamPoints(exam: Unit1ExamState | null): number {
  if (!exam) return 0;
  let pts = 0;
  for (const sid of [0, 1, 2] as const) {
    if (exam.sections?.[sid]?.completed) pts += 60;
  }
  if (exam.formal?.passed) {
    pts += 220;
  } else if ((exam.formal?.bestScore ?? 0) > 0) {
    pts += Math.min(180, Math.round(((exam.formal?.bestScore ?? 0) / 21) * 180));
  }
  return Math.min(400, pts);
}

/**
 * Exact parity computation matching legacy `totalPoints()` in `js/core/state.js`.
 */
export function computeTotalPoints(state: BookState): number {
  let starBonus = 0;
  for (const s of Object.values(state.nodeStars || {})) {
    starBonus += s === 3 ? 15 : s === 2 ? 10 : 5;
  }
  const l2Pts = computeSubLessonPoints(state.lesson2, L2_NODE_POINTS, 15);
  const l3Pts = computeSubLessonPoints(state.lesson3, L3_NODE_POINTS, 0);
  const l4Pts = computeSubLessonPoints(state.lesson4, L4_NODE_POINTS, 0);
  const l5Pts = computeSubLessonPoints(state.lesson5, L5_NODE_POINTS, 0);
  const u1ExamPts = computeUnit1ExamPoints(state.unit1Exam);
  const u2L1Pts = computeSubLessonPoints(state.u2Lesson1, U2L1_NODE_POINTS, 0);

  return (
    l2Pts +
    l3Pts +
    l4Pts +
    l5Pts +
    u1ExamPts +
    u2L1Pts +
    state.completed.length * 20 +
    (state.infiniteStats?.bonusPoints || 0) +
    (state.questsDone?.length || 0) * 5 +
    state.nodesCompleted.length * 5 +
    starBonus +
    (state.unitProjectDone ? 25 : 0) +
    (state.unit2ProjectDone ? 25 : 0)
  );
}

export function readPersistedBookState(): BookState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createDefaultBookState();
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return hydrateBookState(raw);
  } catch {
    return createDefaultBookState();
  }
}

export function writePersistedBookState(state: BookState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const payload = serializeBookState(state);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Storage quota or private browsing mode may reject writes; fail gracefully.
  }
}

export function readDisplayPrefs(): DisplayPrefs {
  const defaults: DisplayPrefs = {
    zi: 1,
    hc: false,
    calm: false,
    tour: false,
    voiceWarned: false,
  };
  try {
    if (typeof window === 'undefined' || !window.localStorage) return defaults;
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<DisplayPrefs>;
    return {
      zi: Math.max(0, Math.min(ZOOM_LEVELS.length - 1, Number(parsed.zi ?? 1) || 1)),
      hc: Boolean(parsed.hc),
      calm: Boolean(parsed.calm),
      tour: Boolean(parsed.tour),
      voiceWarned: Boolean(parsed.voiceWarned),
    };
  } catch {
    return defaults;
  }
}

export function writeDisplayPrefs(prefs: DisplayPrefs): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors.
  }
}

export function readTestModeEnabled(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return true;
    return window.localStorage.getItem(TEST_MODE_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function writeTestModeEnabled(enabled: boolean): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(TEST_MODE_KEY, enabled ? 'on' : 'off');
  } catch {
    // Ignore storage errors.
  }
}

export function hasAnySavedProgress(state: BookState): boolean {
  if (
    state.completed.length > 0 ||
    state.nodesCompleted.length > 0 ||
    state.infiniteStats.solved > 0 ||
    state.questsDone.length > 0 ||
    state.unit2ProjectDone ||
    state.unitProjectDone
  ) {
    return true;
  }
  const ob = state.onboarding;
  if (ob && (ob.warmupDone || ob.q1.answered || ob.q1.usedHelp || ob.station1Phase !== 'warmup_q1')) {
    return true;
  }
  const subs = [state.lesson2, state.lesson3, state.lesson4, state.lesson5, state.u2Lesson1];
  if (
    subs.some(
      (s) => s && (s.completedNodes.length > 0 || Object.keys(s.records || {}).length > 0),
    )
  ) {
    return true;
  }
  if (state.unit1Exam) {
    const ex = state.unit1Exam;
    const secPartial = ([0, 1, 2] as const).some((sid) => {
      const s = ex.sections[sid];
      return s.passed.length > 0 || Object.keys(s.answers || {}).length > 0 || s.completed;
    });
    const formalPartial =
      ex.formal.status !== 'not_started' ||
      Object.keys(ex.formal.answers || {}).length > 0 ||
      ex.formal.attempts > 0;
    if (secPartial || formalPartial) return true;
  }
  for (const entry of GRADE1_LESSONS) {
    const s = state.grade1[entry.storeKey];
    if (s && (s.started || s.completedSlides.length > 0 || s.lastSlideIndex > 0)) return true;
  }
  return false;
}
