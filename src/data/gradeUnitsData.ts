/**
 * Declarative unit-listing view model for `GradeUnitsPage` (`/grade/:gradeId`).
 * Derives 100% of grade names, unit titles, availability, progress, and resume
 * routes directly from `curriculumCatalog`, `grade1Registry`, and `gradeWorldsData`
 * without hardcoding curriculum names inside React UI components.
 */
import {
  UNIT1_CURRICULUM_ITEMS,
  UNIT2_CURRICULUM_ITEMS,
  buildUnifiedCatalogModel,
  computeCurriculumOverview,
  getResumeLessonInfo,
  type CatalogUnitEntry,
  type CurriculumMetadataItem,
  type CurriculumOverviewData,
  type UpcomingSectionDef,
} from './curriculumCatalog';
import { GRADE1_LESSONS } from './grade1Registry';
import {
  JORDAN_GRADE_WORLD_IDENTITIES,
  type GradeWorldArtworkKey,
  type GradeWorldThemeKey,
} from './gradeWorldsData';
import type { BookState } from '../stores/persistence';

export type UnitVisualTopicKey =
  | 'numbers10'
  | 'tens'
  | 'compare'
  | 'addition'
  | 'subtraction'
  | 'data'
  | 'millions'
  | 'multiply'
  | 'properties'
  | 'default';

export type UnitCardStatus = 'not_started' | 'in_progress' | 'completed' | 'locked' | 'upcoming';

export interface GradeUnitCardModel {
  unitId: string;
  unitSlug: string;
  gradeId: 'grade1' | 'grade5';
  gradeNum: 1 | 5;
  unitNumberLabel: string;
  title: string;
  fullTitle: string;
  topicKey: UnitVisualTopicKey;
  artworkKey: GradeWorldArtworkKey;
  artworkAlt: string;
  themeKey: GradeWorldThemeKey;
  available: boolean;
  upcoming: boolean;
  locked: boolean;
  featured: boolean;
  pct: number;
  done: number;
  total: number;
  status: UnitCardStatus;
  statusLabel: string;
  actionLabel: string;
  routePath: string | null;
  resumeRoutePath: string | null;
  resumeLessonTitle: string | null;
  lessonsCount: number;
  metaItem?: CurriculumMetadataItem;
  upcomingMeta?: UpcomingSectionDef;
}

export interface GradeUnitsPageModel {
  gradeId: 'grade1' | 'grade5';
  gradeNum: 1 | 5;
  gradeTitle: string;
  worldName: string;
  themeKey: GradeWorldThemeKey;
  featuredUnit: GradeUnitCardModel;
  otherUnits: GradeUnitCardModel[];
}

const UNIT_TOPIC_MAP: Readonly<Record<string, UnitVisualTopicKey>> = {
  g1_u0: 'numbers10',
  g1_u1: 'tens',
  g1_u2: 'compare',
  g1_u3: 'addition',
  g1_u4: 'subtraction',
  g1_u5: 'data',
  g5_u1: 'millions',
  g5_u2: 'multiply',
  sec3: 'properties',
};

const UNIT_VISUAL_OVERRIDES: Readonly<
  Record<
    string,
    {
      artworkKey: GradeWorldArtworkKey;
      artworkAlt: string;
      themeKey: GradeWorldThemeKey;
    }
  >
> = {
  g5_u2: {
    artworkKey: 'wadi-rum',
    artworkAlt: 'مشهد كرتوني للأقواس الصخرية وصحراء وادي رم في الأردن',
    themeKey: 'rum',
  },
};

/**
 * Parses URL param (`'1'`, `'grade1'`, `'5'`, `'grade5'`) into canonical grade number.
 */
export function resolveGradeParam(rawGradeId: string | undefined): 1 | 5 | null {
  if (!rawGradeId) return null;
  const cleaned = rawGradeId.trim().toLowerCase();
  if (cleaned === '1' || cleaned === 'grade1') return 1;
  if (cleaned === '5' || cleaned === 'grade5') return 5;
  return null;
}

/**
 * Extracts clean unit number badge (e.g. `الوحدة التمهيدية`, `الوحدة 1`) without
 * textbook page numbers (`ص ...`) or trailing descriptors.
 */
function extractUnitNumberLabel(unit: CatalogUnitEntry): string {
  const colonIdx = unit.title.indexOf(':');
  if (colonIdx > 0) {
    return unit.title.slice(0, colonIdx).trim();
  }
  const dotPart = unit.kicker.split('·')[0]?.trim();
  return dotPart || unit.kicker;
}

/**
 * Strips leading `الوحدة X:` prefix so compact/featured unit cards never repeat
 * the unit number right next to its number pill.
 */
function extractCleanUnitTitle(unit: CatalogUnitEntry): string {
  const colonIdx = unit.title.indexOf(':');
  if (colonIdx > 0) {
    const rest = unit.title.slice(colonIdx + 1).trim();
    if (rest) return rest;
  }
  return unit.shortTitle || unit.title;
}

function extractUnitSlug(unit: CatalogUnitEntry): string {
  if (unit.routePath) {
    const parts = unit.routePath.split('/').filter(Boolean);
    const last = parts[parts.length - 1];
    if (last) return last;
  }
  const match = unit.id.match(/(u\d+|sec\d+)$/);
  return match ? match[1] : unit.id;
}

function resolveUnitResumeInfo(
  unit: CatalogUnitEntry,
  book: BookState,
  testModeEnabled: boolean,
  ov: CurriculumOverviewData,
): { route: string | null; title: string | null } {
  if (!unit.available) {
    return { route: null, title: null };
  }

  if (unit.id === 'g1_u0') {
    const started = ov.g1.started || ov.g1.done > 0;
    if (!started) return { route: null, title: null };

    const lastEntry =
      GRADE1_LESSONS.find((e) => e.storeKey === ov.g1.lastActiveLesson) ?? GRADE1_LESSONS[0];
    const lastMetrics = ov.g1.lessons[lastEntry.storeKey];
    // If the last active lesson is already 100% completed, advance seamlessly to the next incomplete lesson
    const targetEntry =
      lastMetrics && lastMetrics.statusKey === 'completed'
        ? (GRADE1_LESSONS.find((e) => ov.g1.lessons[e.storeKey]?.statusKey !== 'completed') ??
          lastEntry)
        : lastEntry;

    return {
      route: `/g1/${targetEntry.curriculumId.replace('g1_u0_l', 'u0-lesson')}`,
      title: targetEntry.title,
    };
  }

  if (unit.id === 'g5_u1') {
    const hasProgress = ov.unit1.statusKey === 'in_progress' || ov.unit1.done > 0;
    if (!hasProgress) return { route: null, title: null };

    const resume = getResumeLessonInfo(book, testModeEnabled, ov);
    const u1Keys = ['lesson1', 'lesson2', 'lesson3', 'lesson4', 'lesson5'] as const;
    const currentMetrics = ov[resume.key];

    if (currentMetrics.statusKey === 'completed') {
      const nextLessonKey = u1Keys.find(
        (k) => ov[k].statusKey === 'in_progress' || ov[k].statusKey === 'not_started',
      );
      if (nextLessonKey) {
        const nextItem = UNIT1_CURRICULUM_ITEMS.find((x) => x.id === nextLessonKey);
        return {
          route: `/lesson/${nextLessonKey}`,
          title: nextItem?.title ?? resume.title,
        };
      }
      if (ov.unit1_exam.statusKey !== 'locked' && ov.unit1_exam.statusKey !== 'completed') {
        const examItem = UNIT1_CURRICULUM_ITEMS.find((x) => x.id === 'unit1_exam');
        return {
          route: '/lesson/unit1_exam',
          title: examItem?.title ?? resume.title,
        };
      }
    }

    return {
      route: `/lesson/${resume.key}`,
      title: resume.title,
    };
  }

  if (unit.id === 'g5_u2') {
    const hasProgress = ov.unit2.statusKey === 'in_progress' || ov.unit2.done > 0;
    if (!hasProgress) return { route: null, title: null };

    const u2LessonItem = UNIT2_CURRICULUM_ITEMS.find((x) => x.id === 'u2_lesson1');
    const u2ProjectItem = UNIT2_CURRICULUM_ITEMS.find((x) => x.id === 'u2_project');

    if (ov.u2_lesson1.statusKey === 'completed' && ov.u2_project.statusKey !== 'completed') {
      return {
        route: '/project/u2',
        title: u2ProjectItem?.title ?? unit.title,
      };
    }

    return {
      route: '/lesson/u2_lesson1',
      title: u2LessonItem?.title ?? unit.title,
    };
  }

  return { route: null, title: null };
}

function resolveUnitStatus(
  unit: CatalogUnitEntry,
  hasStarted: boolean,
): { status: UnitCardStatus; statusLabel: string; actionLabel: string } {
  if (unit.upcoming) {
    return { status: 'upcoming', statusLabel: 'قريبًا', actionLabel: 'قريبًا' };
  }
  if (!unit.available || unit.locked) {
    return { status: 'locked', statusLabel: 'مقفلة', actionLabel: 'مقفلة' };
  }
  if (unit.pct >= 100) {
    return { status: 'completed', statusLabel: 'مكتملة', actionLabel: 'مراجعة المغامرة' };
  }
  if (hasStarted || unit.pct > 0 || unit.done > 0) {
    return { status: 'in_progress', statusLabel: 'قيد التعلّم', actionLabel: 'تابع المغامرة' };
  }
  return { status: 'not_started', statusLabel: 'متاحة', actionLabel: 'ابدأ المغامرة' };
}

/**
 * Builds the isolated units view model for the chosen grade (`1` or `5`).
 * Guarantees strictly single-grade units, chooses the active unit to feature prominently,
 * and integrates live resume-learning routes inside the featured unit card.
 */
export function buildGradeUnitsModel(
  gradeNum: 1 | 5,
  book: BookState,
  testModeEnabled: boolean,
): GradeUnitsPageModel | null {
  const ov = computeCurriculumOverview(book, testModeEnabled);
  const { grades } = buildUnifiedCatalogModel(book, testModeEnabled, ov);
  const grade = grades.find((g) => g.num === gradeNum);
  if (!grade || grade.units.length === 0) return null;

  const identity =
    JORDAN_GRADE_WORLD_IDENTITIES[grade.num] ?? JORDAN_GRADE_WORLD_IDENTITIES[1];

  const mappedUnits: GradeUnitCardModel[] = grade.units.map((unit) => {
    const resume = resolveUnitResumeInfo(unit, book, testModeEnabled, ov);
    const hasStarted = Boolean(resume.route) || unit.done > 0 || unit.pct > 0;
    const { status, statusLabel, actionLabel } = resolveUnitStatus(unit, hasStarted);

    const availableLessonsCount = unit.lessons.filter((l) => !l.upcoming).length;

    const visual = UNIT_VISUAL_OVERRIDES[unit.id];

    return {
      unitId: unit.id,
      unitSlug: extractUnitSlug(unit),
      gradeId: grade.id,
      gradeNum: grade.num,
      unitNumberLabel: extractUnitNumberLabel(unit),
      title: extractCleanUnitTitle(unit),
      fullTitle: unit.title,
      topicKey: UNIT_TOPIC_MAP[unit.id] ?? 'default',
      artworkKey: visual?.artworkKey ?? identity.artworkKey,
      artworkAlt: visual?.artworkAlt ?? identity.artworkAlt,
      themeKey: visual?.themeKey ?? identity.themeKey,
      available: unit.available,
      upcoming: unit.upcoming,
      locked: unit.locked,
      featured: unit.featured,
      pct: unit.pct,
      done: unit.done,
      total: unit.total,
      status,
      statusLabel,
      actionLabel,
      routePath: unit.routePath,
      resumeRoutePath: status === 'in_progress' ? resume.route : null,
      resumeLessonTitle: status === 'in_progress' ? resume.title : null,
      lessonsCount: availableLessonsCount,
      metaItem: unit.metaItem,
      upcomingMeta: unit.upcomingMeta,
    };
  });

  // Select the single featured unit:
  // 1) Prefer the unit containing the student's latest active lesson if available & in progress,
  // 2) Else any available unit currently in progress,
  // 3) Else the first available incomplete unit,
  // 4) Else the catalog-featured or first available unit.
  const preferredActiveUnitId =
    gradeNum === 5
      ? book.lastActiveLesson === 'u2_lesson1'
        ? 'g5_u2'
        : 'g5_u1'
      : 'g1_u0';

  const featuredUnit =
    mappedUnits.find(
      (u) => u.unitId === preferredActiveUnitId && u.available && u.status === 'in_progress',
    ) ??
    mappedUnits.find((u) => u.available && u.status === 'in_progress') ??
    mappedUnits.find((u) => u.available && u.status !== 'completed') ??
    mappedUnits.find((u) => u.featured && u.available) ??
    mappedUnits.find((u) => u.available) ??
    mappedUnits[0];

  const otherUnits = mappedUnits.filter((u) => u.unitId !== featuredUnit.unitId);

  return {
    gradeId: grade.id,
    gradeNum: grade.num,
    gradeTitle: grade.title,
    worldName: identity.worldName,
    themeKey: identity.themeKey,
    featuredUnit,
    otherUnits,
  };
}
