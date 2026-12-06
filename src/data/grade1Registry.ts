/**
 * Declarative registry for Grade 1 Unit 0 lessons (العد والأرقام 0-8 + الموقع والاتجاه).
 * Single source of truth replacing runtime `G1LessonRegistry` self-registration across 5 scripts.
 */
import type { Grade1LessonKey, MapSubView } from '../types/book';

export interface Grade1SlideRecordMap {
  [slideId: string]: Record<string, unknown>;
}

export interface Grade1LessonStore {
  completedSlides: string[];
  lastSlideIndex: number;
  started: boolean;
  slideRecords?: Grade1SlideRecordMap;
  tableColumns?: Record<string, unknown>;
}

export interface Grade1State {
  lastActiveLesson: Grade1LessonKey | string;
  u0Lesson1: Grade1LessonStore;
  u0Lesson2: Grade1LessonStore;
  u0Lesson3: Grade1LessonStore;
  u0Lesson4: Grade1LessonStore;
  u0Lesson5: Grade1LessonStore;
  [extraStoreKey: string]: Grade1LessonStore | string;
}

export interface Grade1LessonEntry {
  curriculumId: string;
  storeKey: Grade1LessonKey;
  viewMode: string;
  routes: string[];
  hostId: string;
  title: string;
  shortTitle: string;
  railLabel: string;
  pickerTitle: string;
  unitWord: 'شريحة' | 'شاشة';
  defaultTotalSlides: number;
  hasSlideRecords: boolean;
  hasTableColumns: boolean;
  num: number;
  resumePriority: number;
  isAvailable: boolean;
  accent: string;
  tint: string;
  mapSubView: MapSubView;
  documentTitle: string;
  headingText: string;
}

export const GRADE1_LESSONS: readonly Grade1LessonEntry[] = [
  {
    curriculumId: 'g1_u0_l1',
    storeKey: 'u0Lesson1',
    viewMode: 'g1_lesson',
    routes: ['g1_u0_l1', 'g1_lesson'],
    hostId: 'g1-position-view',
    title: 'الدرس 1: الموقع والاتجاه',
    shortTitle: 'الموقع والاتجاه',
    railLabel: 'الدرس 1: الموقع والاتجاه',
    pickerTitle: 'الدرس 1: الموقع والاتجاه (16 شريحة)',
    unitWord: 'شريحة',
    defaultTotalSlides: 16,
    hasSlideRecords: false,
    hasTableColumns: false,
    num: 1,
    resumePriority: 300,
    isAvailable: true,
    accent: '#1b734c',
    tint: '#e6f6ec',
    mapSubView: 'g1_u0_sections',
    documentTitle: 'الموقع والاتجاه · الصف الأول الأساسي',
    headingText: 'الصف الأول الأساسي: الدرس الأول · الموقع والاتجاه',
  },
  {
    curriculumId: 'g1_u0_l2',
    storeKey: 'u0Lesson2',
    viewMode: 'g1_lesson2',
    routes: ['g1_u0_l2', 'g1_lesson2'],
    hostId: 'g1-numbers123-view',
    title: 'الدرس 2: الأعداد: 1، 2، 3',
    shortTitle: 'الأعداد 1، 2، 3',
    railLabel: 'الدرس 2: الأعداد 1، 2، 3',
    pickerTitle: 'الدرس 2: الأعداد: 1، 2، 3 (15 شاشة)',
    unitWord: 'شاشة',
    defaultTotalSlides: 15,
    hasSlideRecords: true,
    hasTableColumns: true,
    num: 2,
    resumePriority: 100,
    isAvailable: true,
    accent: '#1b734c',
    tint: '#e6f6ec',
    mapSubView: 'g1_u0_sections',
    documentTitle: 'الأعداد: 1، 2، 3 · الصف الأول الأساسي',
    headingText: 'الصف الأول الأساسي: الدرس الثاني · الأعداد 1، 2، 3',
  },
  {
    curriculumId: 'g1_u0_l3',
    storeKey: 'u0Lesson3',
    viewMode: 'g1_lesson3',
    routes: ['g1_u0_l3', 'g1_lesson3'],
    hostId: 'g1-numbers45-view',
    title: 'الدرس 3: العددان: 4، 5',
    shortTitle: 'العددان 4، 5',
    railLabel: 'الدرس 3: العددان 4، 5',
    pickerTitle: 'الدرس 3: العددان: 4، 5 (11 شاشة)',
    unitWord: 'شاشة',
    defaultTotalSlides: 11,
    hasSlideRecords: true,
    hasTableColumns: false,
    num: 3,
    resumePriority: 200,
    isAvailable: true,
    accent: '#1b734c',
    tint: '#e6f6ec',
    mapSubView: 'g1_u0_sections',
    documentTitle: 'العددان: 4، 5 · الصف الأول الأساسي',
    headingText: 'الصف الأول الأساسي: الدرس الثالث · العددان 4، 5',
  },
  {
    curriculumId: 'g1_u0_l4',
    storeKey: 'u0Lesson4',
    viewMode: 'g1_lesson4',
    routes: ['g1_u0_l4', 'g1_lesson4'],
    hostId: 'g1-zero-view',
    title: 'الدرس 4: العدد صفر',
    shortTitle: 'العدد صفر',
    railLabel: 'الدرس 4: العدد صفر',
    pickerTitle: 'الدرس 4: العدد صفر (13 شاشة)',
    unitWord: 'شاشة',
    defaultTotalSlides: 13,
    hasSlideRecords: true,
    hasTableColumns: false,
    num: 4,
    resumePriority: 50,
    isAvailable: true,
    accent: '#1b734c',
    tint: '#e6f6ec',
    mapSubView: 'g1_u0_sections',
    documentTitle: 'العدد صفر · الصف الأول الأساسي',
    headingText: 'الصف الأول الأساسي: الدرس الرابع · العدد صفر',
  },
  {
    curriculumId: 'g1_u0_l5',
    storeKey: 'u0Lesson5',
    viewMode: 'g1_lesson5',
    routes: ['g1_u0_l5', 'g1_lesson5'],
    hostId: 'g1-numbers678-view',
    title: 'الدرس 5: الأعداد: 6، 7، 8',
    shortTitle: 'الأعداد 6، 7، 8',
    railLabel: 'الدرس 5: الأعداد 6، 7، 8',
    pickerTitle: 'الدرس 5: الأعداد: 6، 7، 8 (18 شاشة)',
    unitWord: 'شاشة',
    defaultTotalSlides: 18,
    hasSlideRecords: true,
    hasTableColumns: false,
    num: 5,
    resumePriority: 250,
    isAvailable: true,
    accent: 'var(--g1-primary)',
    tint: 'var(--g1-primary-wash)',
    mapSubView: 'g1_u0_sections',
    documentTitle: 'الأعداد: 6، 7، 8 · الصف الأول الأساسي',
    headingText: 'الصف الأول الأساسي: الدرس الخامس · الأعداد 6، 7، 8',
  },
];

export function findGrade1Lesson(keyOrRoute?: string | null): Grade1LessonEntry | null {
  if (!keyOrRoute) return null;
  const k = String(keyOrRoute).trim();
  return (
    GRADE1_LESSONS.find(
      (entry) =>
        entry.storeKey === k ||
        entry.curriculumId === k ||
        entry.viewMode === k ||
        entry.routes.includes(k),
    ) ?? null
  );
}

export function isGrade1ViewMode(viewMode?: string | null): boolean {
  if (!viewMode) return false;
  return GRADE1_LESSONS.some((entry) => entry.viewMode === viewMode);
}

export function createDefaultGrade1LessonStore(
  entryOrKey?: Grade1LessonEntry | string,
): Grade1LessonStore {
  const entry =
    typeof entryOrKey === 'object' ? entryOrKey : findGrade1Lesson(entryOrKey);
  const store: Grade1LessonStore = {
    completedSlides: [],
    lastSlideIndex: 0,
    started: false,
  };
  if (entry?.hasSlideRecords) store.slideRecords = {};
  if (entry?.hasTableColumns) store.tableColumns = {};
  return store;
}

export function normalizeGrade1LessonStore(
  entryOrKey: Grade1LessonEntry | string,
  rawStore: unknown,
): Grade1LessonStore {
  const entry =
    typeof entryOrKey === 'object' ? entryOrKey : findGrade1Lesson(entryOrKey);
  const raw =
    rawStore && typeof rawStore === 'object'
      ? (rawStore as Record<string, unknown>)
      : {};
  const maxIdx = Math.max(0, (entry?.defaultTotalSlides ?? 1) - 1);

  const completedSlides = Array.isArray(raw.completedSlides)
    ? [...new Set(raw.completedSlides.map(String))]
    : [];

  const norm: Grade1LessonStore = {
    completedSlides,
    lastSlideIndex: Math.max(
      0,
      Math.min(maxIdx, Number(raw.lastSlideIndex) || 0),
    ),
    started: Boolean(raw.started),
  };

  if (entry?.hasSlideRecords) {
    norm.slideRecords =
      raw.slideRecords && typeof raw.slideRecords === 'object'
        ? (raw.slideRecords as Grade1SlideRecordMap)
        : {};
  }
  if (entry?.hasTableColumns) {
    norm.tableColumns =
      raw.tableColumns && typeof raw.tableColumns === 'object'
        ? (raw.tableColumns as Record<string, unknown>)
        : {};
  }
  return norm;
}

export function createDefaultGrade1State(): Grade1State {
  return {
    lastActiveLesson: 'u0Lesson1',
    u0Lesson1: createDefaultGrade1LessonStore(GRADE1_LESSONS[0]),
    u0Lesson2: createDefaultGrade1LessonStore(GRADE1_LESSONS[1]),
    u0Lesson3: createDefaultGrade1LessonStore(GRADE1_LESSONS[2]),
    u0Lesson4: createDefaultGrade1LessonStore(GRADE1_LESSONS[3]),
    u0Lesson5: createDefaultGrade1LessonStore(GRADE1_LESSONS[4]),
  };
}

export function serializeGrade1State(source: unknown): Grade1State {
  const defaults = createDefaultGrade1State();
  const g =
    source && typeof source === 'object'
      ? (source as Record<string, unknown>)
      : {};

  const lastEntry = findGrade1Lesson(
    typeof g.lastActiveLesson === 'string' ? g.lastActiveLesson : undefined,
  );

  const out: Grade1State = {
    ...defaults,
    lastActiveLesson: lastEntry ? lastEntry.storeKey : 'u0Lesson1',
  };

  for (const entry of GRADE1_LESSONS) {
    out[entry.storeKey] = normalizeGrade1LessonStore(
      entry,
      g[entry.storeKey] ?? defaults[entry.storeKey],
    );
  }

  for (const k of Object.keys(g)) {
    if (
      k !== 'lastActiveLesson' &&
      !Object.prototype.hasOwnProperty.call(out, k) &&
      g[k] &&
      typeof g[k] === 'object'
    ) {
      out[k] = g[k] as Grade1LessonStore;
    }
  }

  return out;
}
