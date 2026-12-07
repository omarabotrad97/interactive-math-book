/**
 * Structured, extensible data and map-coordinate layer for the Jordanian Adventure World
 * (`عالم المغامرات الأردني`).
 *
 * Covers every active unit independently so each Adventure Map screen renders
 * strictly the selected unit's real lessons with live progress, stars, and trophies:
 * - Grade 1 · Unit 0 (`north-forests`, 576x1240): 5 Grade 1 Unit 0 lessons
 * - Grade 5 · Unit 1 (`petra-kingdom`, 576x1280): Unit 1 Project, Lessons 1-5, Unit 1 Exam
 * - Grade 5 · Unit 2 (`wadi-rum`, 576x1180): Unit 2 Project, Unit 2 Lesson 1
 */
import {
  GRADE1_U0_CURRICULUM_ITEMS,
  GRADE1_UNITS_META,
  UNIT1_CURRICULUM_ITEMS,
  UNIT2_CURRICULUM_ITEMS,
  buildUnifiedCatalogModel,
  computeCurriculumOverview,
  type CurriculumMetadataItem,
} from './curriculumCatalog';
import {
  GRADE1_LESSONS,
  type Grade1LessonEntry,
  type Grade1LessonStore,
} from './grade1Registry';
import type { CurriculumProgressMetrics } from '../../lib/curriculum-progress';
import type { BookState } from '../stores/persistence';
import type { Grade1LessonKey } from '../types/book';

export type JordanWorldId =
  | 'north-forests'
  | 'edu-city'
  | 'mosaic-castle'
  | 'petra-kingdom'
  | 'wadi-rum'
  | 'aqaba-beach';

export type LessonNodeStatus = 'locked' | 'available' | 'current' | 'completed' | 'perfect';

export type StationIconKind =
  | 'direction'
  | 'count123'
  | 'count45'
  | 'zero'
  | 'count678'
  | 'project'
  | 'placeValue'
  | 'compare'
  | 'addSub'
  | 'negative'
  | 'tablePlan'
  | 'exam'
  | 'gridMultiply'
  | 'mentalMath'
  | 'locked';

export interface MapCoordinate {
  /** Horizontal percent from left edge of terrain canvas (`0..100`, physical LTR). */
  xPct: number;
  /** Vertical percent from top edge of terrain canvas (`0..100`). */
  yPct: number;
}

export interface JordanVisualTheme {
  themeKey: JordanWorldId;
  landmarkBadge: string;
  landmarks: readonly string[];
  terrainLabel: string;
}

export interface JordanWorldDefinition {
  worldId: JordanWorldId;
  worldName: string;
  regionSubtitle: string;
  order: number;
  aspectWidth: number;
  aspectHeight: number;
  terrainAlt: string;
  seamTopColor: string;
  seamBottomColor: string;
  visualTheme: JordanVisualTheme;
}

export interface JourneyLessonItem extends MapCoordinate {
  worldId: JordanWorldId;
  worldName: string;
  lessonId: string;
  lessonTitle: string;
  lessonSubtitle: string;
  lessonNumberLabel: string;
  shortBadge: string;
  lessonStatus: LessonNodeStatus;
  stars: number;
  maxStars: number;
  trophies: number;
  order: number;
  visualTheme: JordanWorldId;
  iconKind: StationIconKind;
  kind: 'lesson' | 'project' | 'game' | 'exam';
  routePath: string | null;
  doneSlides: number;
  totalSlides: number;
  pct: number;
  unlockReason: string;
  durationLabel: string;
  metaItem: CurriculumMetadataItem;
}

export interface JourneyWorldSection extends JordanWorldDefinition {
  lessons: readonly JourneyLessonItem[];
  pathWaypoints: readonly MapCoordinate[];
  worldStars: number;
  maxStars: number;
  worldTrophies: number;
  completedCount: number;
  totalCount: number;
  hasCurrent: boolean;
}

export interface JourneyPathModel {
  journeyId: string;
  gradeNum: 1 | 5;
  unitSlug: string;
  unitTitle: string;
  gradeUnitsRoute: string;
  title: string;
  subtitle: string;
  worlds: readonly JourneyWorldSection[];
  totalStars: number;
  maxStars: number;
  totalTrophies: number;
  completedLessons: number;
  totalLessons: number;
  activeLessonsCount: number;
  overallPct: number;
  currentLesson: JourneyLessonItem | null;
}

export const JORDAN_WORLD_DEFINITIONS: readonly JordanWorldDefinition[] = [
  {
    worldId: 'north-forests',
    worldName: 'غابات الشمال',
    regionSubtitle: 'قلعة عجلون وأعمدة جرش والشلال الأخضر',
    order: 1,
    aspectWidth: 576,
    aspectHeight: 1240,
    terrainAlt:
      'خريطة عالم غابات الشمال: قلعة عجلون الخضراء، أعمدة جرش الأثرية، والجسر الحجري فوق الشلال',
    seamTopColor: 'var(--jw-north-sky-seam)',
    seamBottomColor: 'var(--jw-north-ground-seam)',
    visualTheme: {
      themeKey: 'north-forests',
      landmarkBadge: 'غابات الشمال · عجلون وجرش',
      landmarks: ['قلعة عجلون', 'علم الأردن', 'أعمدة جرش', 'الجسر الحجري والشلال'],
      terrainLabel: 'تلال خضراء ومجرى مائي',
    },
  },
  {
    worldId: 'petra-kingdom',
    worldName: 'مملكة البتراء',
    regionSubtitle: 'الخزنة الوردية وأودية الصخور الذهبية',
    order: 2,
    aspectWidth: 576,
    aspectHeight: 1280,
    terrainAlt:
      'خريطة عالم مملكة البتراء: الخزنة الوردية المنحوتة في الصخر والوديان الرملية الذهبية وخليج العقبة',
    seamTopColor: 'var(--jw-petra-sky-seam)',
    seamBottomColor: 'var(--jw-petra-ground-seam)',
    visualTheme: {
      themeKey: 'petra-kingdom',
      landmarkBadge: 'مملكة البتراء · المدينة الوردية',
      landmarks: ['الخزنة الوردية', 'سيق البتراء', 'الكثبان الذهبية', 'خليج العقبة'],
      terrainLabel: 'وديان وردية وكثبان رملية',
    },
  },
  {
    worldId: 'wadi-rum',
    worldName: 'وادي رم',
    regionSubtitle: 'الأقواس الصخرية والصحراء الذهبية',
    order: 3,
    aspectWidth: 576,
    aspectHeight: 1180,
    terrainAlt:
      'خريطة عالم وادي رم: الأقواس الصخرية الطبيعية والخيمة البدوية والكثبان الذهبية وخليج العقبة',
    seamTopColor: 'var(--jw-rum-sky-seam)',
    seamBottomColor: 'var(--jw-rum-ground-seam)',
    visualTheme: {
      themeKey: 'wadi-rum',
      landmarkBadge: 'وادي رم · وادي القمر',
      landmarks: ['القوس الصخري', 'الخيمة البدوية', 'الكثبان الذهبية', 'قلعة العقبة'],
      terrainLabel: 'كثبان ذهبية وأقواس صخرية',
    },
  },
];

interface Grade1MapStationMapping {
  itemId: string;
  worldId: JordanWorldId;
  order: number;
  kind: JourneyLessonItem['kind'];
  numberLabel: string;
  shortBadge: string;
  iconKind: StationIconKind;
  routeSlug: string;
  storeKey: Grade1LessonKey;
  xPct: number;
  yPct: number;
}

/**
 * Coordinates calibrated across the full height (`20.5% .. 79.5%`) of `north-forests.webp` (`576x1240`),
 * curving asymmetrically through open hills and trails without touching Ajloun Castle, Jerash columns,
 * the stone bridge, or waterfall waters.
 */
const GRADE1_U0_STATION_MAPPINGS: readonly Grade1MapStationMapping[] = [
  {
    itemId: 'g1_u0_l1',
    worldId: 'north-forests',
    order: 1,
    kind: 'lesson',
    numberLabel: 'الدرس 1',
    shortBadge: '1',
    iconKind: 'direction',
    routeSlug: 'u0-lesson1',
    storeKey: 'u0Lesson1',
    xPct: 30,
    yPct: 20.5,
  },
  {
    itemId: 'g1_u0_l2',
    worldId: 'north-forests',
    order: 2,
    kind: 'lesson',
    numberLabel: 'الدرس 2',
    shortBadge: '2',
    iconKind: 'count123',
    routeSlug: 'u0-lesson2',
    storeKey: 'u0Lesson2',
    xPct: 62,
    yPct: 32.5,
  },
  {
    itemId: 'g1_u0_l3',
    worldId: 'north-forests',
    order: 3,
    kind: 'lesson',
    numberLabel: 'الدرس 3',
    shortBadge: '3',
    iconKind: 'count45',
    routeSlug: 'u0-lesson3',
    storeKey: 'u0Lesson3',
    xPct: 67,
    yPct: 49,
  },
  {
    itemId: 'g1_u0_l4',
    worldId: 'north-forests',
    order: 4,
    kind: 'lesson',
    numberLabel: 'الدرس 4',
    shortBadge: '4',
    iconKind: 'zero',
    routeSlug: 'u0-lesson4',
    storeKey: 'u0Lesson4',
    xPct: 28.5,
    yPct: 64.5,
  },
  {
    itemId: 'g1_u0_l5',
    worldId: 'north-forests',
    order: 5,
    kind: 'lesson',
    numberLabel: 'الدرس 5',
    shortBadge: '5',
    iconKind: 'count678',
    routeSlug: 'u0-lesson5',
    storeKey: 'u0Lesson5',
    xPct: 58,
    yPct: 79.5,
  },
];

interface Grade5MapStationMapping {
  itemId: string;
  overviewKey:
    | 'project'
    | 'lesson1'
    | 'lesson2'
    | 'lesson3'
    | 'lesson4'
    | 'lesson5'
    | 'unit1_exam'
    | 'u2_project'
    | 'u2_lesson1';
  worldId: JordanWorldId;
  order: number;
  kind: JourneyLessonItem['kind'];
  numberLabel: string;
  shortBadge: string;
  iconKind: StationIconKind;
  routePath: string;
  xPct: number;
  yPct: number;
}

/**
 * Grade 5 Unit 1 stations calibrated through the open golden valley of `petra-kingdom.webp`
 * (`31% .. 83.5%`), staying clear of the Petra Treasury at top and the Bedouin oasis/Aqaba bay at bottom.
 */
const GRADE5_U1_STATION_MAPPINGS: readonly Grade5MapStationMapping[] = [
  {
    itemId: 'project',
    overviewKey: 'project',
    worldId: 'petra-kingdom',
    order: 1,
    kind: 'project',
    numberLabel: 'مشروع الوحدة',
    shortBadge: 'مشروع',
    iconKind: 'project',
    routePath: '/project/u1',
    xPct: 30,
    yPct: 31,
  },
  {
    itemId: 'lesson1',
    overviewKey: 'lesson1',
    worldId: 'petra-kingdom',
    order: 2,
    kind: 'lesson',
    numberLabel: 'الدرس 1',
    shortBadge: '1',
    iconKind: 'placeValue',
    routePath: '/lesson/lesson1',
    xPct: 66,
    yPct: 40,
  },
  {
    itemId: 'lesson2',
    overviewKey: 'lesson2',
    worldId: 'petra-kingdom',
    order: 3,
    kind: 'lesson',
    numberLabel: 'الدرس 2',
    shortBadge: '2',
    iconKind: 'compare',
    routePath: '/lesson/lesson2',
    xPct: 31,
    yPct: 49,
  },
  {
    itemId: 'lesson3',
    overviewKey: 'lesson3',
    worldId: 'petra-kingdom',
    order: 4,
    kind: 'lesson',
    numberLabel: 'الدرس 3',
    shortBadge: '3',
    iconKind: 'addSub',
    routePath: '/lesson/lesson3',
    xPct: 67,
    yPct: 58,
  },
  {
    itemId: 'lesson4',
    overviewKey: 'lesson4',
    worldId: 'petra-kingdom',
    order: 5,
    kind: 'lesson',
    numberLabel: 'الدرس 4',
    shortBadge: '4',
    iconKind: 'negative',
    routePath: '/lesson/lesson4',
    xPct: 31,
    yPct: 67,
  },
  {
    itemId: 'lesson5',
    overviewKey: 'lesson5',
    worldId: 'petra-kingdom',
    order: 6,
    kind: 'lesson',
    numberLabel: 'الدرس 5',
    shortBadge: '5',
    iconKind: 'tablePlan',
    routePath: '/lesson/lesson5',
    xPct: 66,
    yPct: 75.5,
  },
  {
    itemId: 'unit1_exam',
    overviewKey: 'unit1_exam',
    worldId: 'petra-kingdom',
    order: 7,
    kind: 'exam',
    numberLabel: 'اختبار الوحدة',
    shortBadge: 'اختبار',
    iconKind: 'exam',
    routePath: '/lesson/unit1_exam',
    xPct: 46,
    yPct: 83.5,
  },
];

/**
 * Grade 5 Unit 2 stations calibrated across the sunlit upper dunes of `wadi-rum.webp`
 * (`34% .. 54%`) above the Wadi Rum arch and Aqaba shoreline.
 */
const GRADE5_U2_STATION_MAPPINGS: readonly Grade5MapStationMapping[] = [
  {
    itemId: 'u2_project',
    overviewKey: 'u2_project',
    worldId: 'wadi-rum',
    order: 1,
    kind: 'project',
    numberLabel: 'مشروع الوحدة',
    shortBadge: 'مشروع',
    iconKind: 'gridMultiply',
    routePath: '/project/u2',
    xPct: 34,
    yPct: 32,
  },
  {
    itemId: 'u2_lesson1',
    overviewKey: 'u2_lesson1',
    worldId: 'wadi-rum',
    order: 2,
    kind: 'lesson',
    numberLabel: 'الدرس 1',
    shortBadge: '1',
    iconKind: 'mentalMath',
    routePath: '/lesson/u2_lesson1',
    xPct: 64,
    yPct: 51,
  },
];

function computeGrade1LessonMetrics(
  lessonState: Grade1LessonStore | undefined,
  meta: Grade1LessonEntry,
): {
  doneSlides: number;
  totalSlides: number;
  pct: number;
  isComplete: boolean;
  isPerfect: boolean;
  stars: number;
  trophies: number;
} {
  const totalSlides = meta.defaultTotalSlides;
  const doneSlides = Math.min(totalSlides, lessonState?.completedSlides?.length ?? 0);
  const pct = totalSlides > 0 ? Math.round((doneSlides / totalSlides) * 100) : 0;
  const isComplete = totalSlides > 0 && doneSlides >= totalSlides;

  const slideRecords = lessonState?.slideRecords
    ? Object.values(lessonState.slideRecords)
    : [];
  const hasAssisted = slideRecords.some(
    (rec) => Boolean(rec?.assisted) || rec?.status === 'completed_assisted',
  );
  const isPerfect = isComplete && !hasAssisted;

  let stars = 0;
  if (isPerfect) {
    stars = 3;
  } else if (isComplete) {
    stars = 2;
  } else if (pct >= 40) {
    stars = 1;
  }

  return {
    doneSlides,
    totalSlides,
    pct,
    isComplete,
    isPerfect,
    stars,
    trophies: isPerfect ? 1 : 0,
  };
}

function computeGrade5StationStars(metrics: CurriculumProgressMetrics): {
  stars: number;
  trophies: number;
  baseStatus: LessonNodeStatus;
} {
  if (metrics.statusKey === 'locked') {
    return { stars: 0, trophies: 0, baseStatus: 'locked' };
  }
  if (metrics.statusKey === 'completed' || metrics.pct >= 100) {
    return { stars: 3, trophies: 1, baseStatus: 'perfect' };
  }
  if (metrics.pct >= 60) {
    return { stars: 2, trophies: 0, baseStatus: 'available' };
  }
  if (metrics.pct >= 25) {
    return { stars: 1, trophies: 0, baseStatus: 'available' };
  }
  return { stars: 0, trophies: 0, baseStatus: 'available' };
}

/**
 * Builds crisp cubic-Bezier SVG path coordinates passing smoothly through every lesson node
 * with natural S/C-curve bends around trees, rocks, and water pond.
 */
export function buildSegmentSvgPathD(
  lessons: readonly MapCoordinate[],
  aspectWidth: number,
  aspectHeight: number,
): string {
  if (lessons.length === 0) return '';
  const toXY = (pt: MapCoordinate) => ({
    x: Number(((pt.xPct / 100) * aspectWidth).toFixed(1)),
    y: Number(((pt.yPct / 100) * aspectHeight).toFixed(1)),
  });

  const pts = lessons.map(toXY);
  if (pts.length === 1) {
    return `M ${pts[0].x} ${pts[0].y}`;
  }

  const commands: string[] = [`M ${pts[0].x} ${pts[0].y}`];
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const dy = b.y - a.y;
    const dx = b.x - a.x;

    // Add gentle S-bow when consecutive stops share nearly the same vertical side so the road never runs straight
    const nearVertical = Math.abs(dx) < aspectWidth * 0.14;
    if (nearVertical) {
      const bowX = -aspectWidth * 0.14;
      const cx1 = Number((a.x + bowX * 0.9).toFixed(1));
      const cy1 = Number((a.y + dy * 0.34).toFixed(1));
      const cx2 = Number((b.x + bowX * 0.65).toFixed(1));
      const cy2 = Number((b.y - dy * 0.32).toFixed(1));
      commands.push(`C ${cx1} ${cy1}, ${cx2} ${cy2}, ${b.x} ${b.y}`);
    } else if (dx < -aspectWidth * 0.2) {
      // Wide right-to-left bend around the waterfall pond onto dry sandy trail below
      const cx1 = Number((a.x - aspectWidth * 0.03).toFixed(1));
      const cy1 = Number((a.y + dy * 0.72).toFixed(1));
      const cx2 = Number((b.x + aspectWidth * 0.18).toFixed(1));
      const cy2 = Number((b.y + dy * 0.06).toFixed(1));
      commands.push(`C ${cx1} ${cy1}, ${cx2} ${cy2}, ${b.x} ${b.y}`);
    } else {
      const cx1 = Number((a.x + dx * 0.45).toFixed(1));
      const cy1 = Number((a.y + dy * 0.18).toFixed(1));
      const cx2 = Number((b.x - dx * 0.15).toFixed(1));
      const cy2 = Number((b.y - dy * 0.24).toFixed(1));
      commands.push(`C ${cx1} ${cy1}, ${cx2} ${cy2}, ${b.x} ${b.y}`);
    }
  }
  return commands.join(' ');
}

function assembleJourneyPathModel(params: {
  journeyId: string;
  gradeNum: 1 | 5;
  unitSlug: string;
  unitTitle: string;
  title: string;
  subtitle: string;
  worldDef: JordanWorldDefinition;
  finalizedItems: JourneyLessonItem[];
  currentItem: JourneyLessonItem | null;
}): JourneyPathModel {
  const {
    journeyId,
    gradeNum,
    unitSlug,
    unitTitle,
    title,
    subtitle,
    worldDef,
    finalizedItems,
    currentItem,
  } = params;

  const worldStars = finalizedItems.reduce((acc, l) => acc + l.stars, 0);
  const maxStars = finalizedItems.length * 3;
  const worldTrophies = finalizedItems.reduce((acc, l) => acc + l.trophies, 0);
  const completedCount = finalizedItems.filter(
    (l) => l.lessonStatus === 'completed' || l.lessonStatus === 'perfect',
  ).length;

  const section: JourneyWorldSection = {
    ...worldDef,
    lessons: finalizedItems,
    pathWaypoints: finalizedItems.map((l) => ({ xPct: l.xPct, yPct: l.yPct })),
    worldStars,
    maxStars,
    worldTrophies,
    completedCount,
    totalCount: finalizedItems.length,
    hasCurrent: finalizedItems.some((l) => l.lessonStatus === 'current'),
  };

  const totalUnitsAll = finalizedItems.reduce((acc, l) => acc + l.totalSlides, 0);
  const doneUnitsAll = finalizedItems.reduce((acc, l) => acc + l.doneSlides, 0);
  const overallPct = totalUnitsAll > 0 ? Math.round((doneUnitsAll / totalUnitsAll) * 100) : 0;

  return {
    journeyId,
    gradeNum,
    unitSlug,
    unitTitle,
    gradeUnitsRoute: `/grade/${gradeNum}`,
    title,
    subtitle,
    worlds: [section],
    totalStars: worldStars,
    maxStars,
    totalTrophies: worldTrophies,
    completedLessons: completedCount,
    totalLessons: finalizedItems.length,
    activeLessonsCount: finalizedItems.filter((l) => l.lessonStatus !== 'locked').length,
    overallPct,
    currentLesson: finalizedItems.find((l) => l.lessonStatus === 'current') ?? currentItem,
  };
}

function stripUnitPrefix(fullTitle: string): string {
  const idx = fullTitle.indexOf(':');
  if (idx > 0) {
    const rest = fullTitle.slice(idx + 1).trim();
    if (rest) return rest;
  }
  return fullTitle;
}

/**
 * Builds the Grade 1 Unit 0 Adventure World model for `غابات الشمال`,
 * mapping strictly the 5 real available Grade 1 Unit 0 lessons with live progress, stars, and trophies.
 */
export function buildGrade1JordanJourney(
  book: BookState,
  _testModeEnabled: boolean,
): JourneyPathModel {
  const worldDef = JORDAN_WORLD_DEFINITIONS.find((w) => w.worldId === 'north-forests')!;
  const itemMap = new Map(GRADE1_U0_CURRICULUM_ITEMS.map((i) => [i.id, i]));
  const metaMap = new Map(GRADE1_LESSONS.map((l) => [l.curriculumId, l]));

  const rawItems: JourneyLessonItem[] = GRADE1_U0_STATION_MAPPINGS.map((mapping) => {
    const item = itemMap.get(mapping.itemId)!;
    const lessonMeta = metaMap.get(mapping.itemId)!;
    const lessonState = book.grade1?.[mapping.storeKey] as Grade1LessonStore | undefined;
    const metrics = computeGrade1LessonMetrics(lessonState, lessonMeta);

    let baseStatus: LessonNodeStatus = 'available';
    if (metrics.isPerfect) {
      baseStatus = 'perfect';
    } else if (metrics.isComplete) {
      baseStatus = 'completed';
    }

    return {
      worldId: mapping.worldId,
      worldName: worldDef.worldName,
      lessonId: mapping.itemId,
      lessonTitle: item.title,
      lessonSubtitle: item.sub,
      lessonNumberLabel: mapping.numberLabel,
      shortBadge: mapping.shortBadge,
      lessonStatus: baseStatus,
      stars: metrics.stars,
      maxStars: 3,
      trophies: metrics.trophies,
      order: mapping.order,
      visualTheme: mapping.worldId,
      iconKind: mapping.iconKind,
      kind: mapping.kind,
      routePath: `/g1/${mapping.routeSlug}`,
      doneSlides: metrics.doneSlides,
      totalSlides: metrics.totalSlides,
      pct: metrics.pct,
      unlockReason: item.unlockReq || '',
      durationLabel: item.duration,
      xPct: mapping.xPct,
      yPct: mapping.yPct,
      metaItem: item,
    };
  });

  const lastKey = book.grade1?.lastActiveLesson;
  const lastMeta = GRADE1_LESSONS.find((l) => l.storeKey === lastKey);
  const preferredCurrent = lastMeta
    ? rawItems.find(
        (it) =>
          it.lessonId === lastMeta.curriculumId &&
          it.lessonStatus === 'available' &&
          (book.grade1?.[lastKey!] as Grade1LessonStore | undefined)?.started,
      )
    : undefined;

  const currentItem =
    preferredCurrent ??
    rawItems.find((it) => it.lessonStatus === 'available') ??
    rawItems[0] ??
    null;

  const finalizedItems: JourneyLessonItem[] = rawItems.map((it) =>
    currentItem && it.lessonId === currentItem.lessonId && it.lessonStatus === 'available'
      ? { ...it, lessonStatus: 'current' }
      : it,
  );

  const g1u0Meta = GRADE1_UNITS_META.find((u) => u.id === 'g1_u0');
  const g1UnitFullTitle = g1u0Meta?.title ?? worldDef.worldName;
  const g1UnitShortTitle = stripUnitPrefix(g1UnitFullTitle);

  return assembleJourneyPathModel({
    journeyId: 'grade1_u0',
    gradeNum: 1,
    unitSlug: 'u0',
    unitTitle: g1UnitShortTitle,
    title: `${g1UnitFullTitle} - ${worldDef.worldName}`,
    subtitle: g1UnitFullTitle,
    worldDef,
    finalizedItems,
    currentItem,
  });
}

function buildGrade5UnitJourney(
  unitSlug: 'u1' | 'u2',
  book: BookState,
  testModeEnabled: boolean,
): JourneyPathModel {
  const ov = computeCurriculumOverview(book, testModeEnabled);
  const { grades } = buildUnifiedCatalogModel(book, testModeEnabled, ov);
  const g5Catalog = grades.find((g) => g.num === 5);
  const isU1 = unitSlug === 'u1';
  const unitCatalogEntry = g5Catalog?.units.find((u) => u.id === (isU1 ? 'g5_u1' : 'g5_u2'));
  const worldId: JordanWorldId = isU1 ? 'petra-kingdom' : 'wadi-rum';
  const worldDef = JORDAN_WORLD_DEFINITIONS.find((w) => w.worldId === worldId)!;
  const mappings = isU1 ? GRADE5_U1_STATION_MAPPINGS : GRADE5_U2_STATION_MAPPINGS;
  const itemsSource = isU1 ? UNIT1_CURRICULUM_ITEMS : UNIT2_CURRICULUM_ITEMS;
  const itemMap = new Map(itemsSource.map((i) => [i.id, i]));

  const rawItems: JourneyLessonItem[] = mappings.map((mapping) => {
    const item = itemMap.get(mapping.itemId)!;
    const metrics = ov[mapping.overviewKey];
    const { stars, trophies, baseStatus } = computeGrade5StationStars(metrics);

    return {
      worldId: mapping.worldId,
      worldName: worldDef.worldName,
      lessonId: mapping.itemId,
      lessonTitle: item.title,
      lessonSubtitle: item.sub,
      lessonNumberLabel: mapping.numberLabel,
      shortBadge: mapping.shortBadge,
      lessonStatus: baseStatus,
      stars,
      maxStars: 3,
      trophies,
      order: mapping.order,
      visualTheme: mapping.worldId,
      iconKind: mapping.iconKind,
      kind: mapping.kind,
      routePath: baseStatus === 'locked' ? null : mapping.routePath,
      doneSlides: metrics.done,
      totalSlides: metrics.total,
      pct: metrics.pct,
      unlockReason: item.unlockReq || 'أكمل الدروس السابقة بالترتيب لفتح هذه المحطة.',
      durationLabel: item.duration,
      xPct: mapping.xPct,
      yPct: mapping.yPct,
      metaItem: item,
    };
  });

  // Prefer the student's active Grade 5 lesson if unlocked and incomplete,
  // else first unlocked incomplete lesson (preferring lesson over optional project when fresh).
  const preferredCurrent = rawItems.find(
    (it) => it.lessonId === book.lastActiveLesson && it.lessonStatus === 'available',
  );
  const firstAvailableLesson = rawItems.find(
    (it) => it.kind === 'lesson' && it.lessonStatus === 'available',
  );
  const currentItem =
    preferredCurrent ??
    firstAvailableLesson ??
    rawItems.find((it) => it.lessonStatus === 'available') ??
    rawItems[0] ??
    null;

  const finalizedItems: JourneyLessonItem[] = rawItems.map((it) =>
    currentItem && it.lessonId === currentItem.lessonId && it.lessonStatus === 'available'
      ? { ...it, lessonStatus: 'current' }
      : it,
  );

  const unitFullTitle = unitCatalogEntry?.title ?? worldDef.worldName;
  const unitShortTitle = unitCatalogEntry?.shortTitle || stripUnitPrefix(unitFullTitle);
  const gradeTitle = g5Catalog?.title ?? '';

  return assembleJourneyPathModel({
    journeyId: isU1 ? 'grade5_u1' : 'grade5_u2',
    gradeNum: 5,
    unitSlug,
    unitTitle: unitShortTitle,
    title: gradeTitle ? `${gradeTitle} - ${worldDef.worldName}` : worldDef.worldName,
    subtitle: unitFullTitle,
    worldDef,
    finalizedItems,
    currentItem,
  });
}

/**
 * Resolves the Jordanian Adventure Map path for ANY active grade + unit URL pair
 * (`/grade/:gradeId/:unitId`), guaranteeing strictly that unit's lessons appear on the map.
 */
export function buildUnitJordanJourney(
  gradeNum: 1 | 5,
  rawUnitSlug: string | undefined,
  book: BookState,
  testModeEnabled: boolean,
): JourneyPathModel | null {
  const slug = (rawUnitSlug || '').trim().toLowerCase();
  if (gradeNum === 1 && (slug === 'u0' || slug === 'g1_u0')) {
    return buildGrade1JordanJourney(book, testModeEnabled);
  }
  if (gradeNum === 5 && (slug === 'u1' || slug === 'g5_u1')) {
    return buildGrade5UnitJourney('u1', book, testModeEnabled);
  }
  if (gradeNum === 5 && (slug === 'u2' || slug === 'g5_u2')) {
    return buildGrade5UnitJourney('u2', book, testModeEnabled);
  }
  return null;
}
