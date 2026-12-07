/**
 * Structured, extensible data and map-coordinate layer for the Jordanian Adventure World
 * (`عالم المغامرات الأردني`).
 *
 * Pilot Scope (Grade 1, Unit 0):
 * - Renders `غابات الشمال` (`north-forests`) using real local WebP map terrain art (`576x908`)
 *   and synchronized percentage coordinates `(xPct, yPct)` for strictly the 5 real available lessons.
 * - Zero placeholder nodes, zero fake progress or stars.
 * - Extensible to multi-segment connected worlds (`WORLD_SEGMENT_ASSETS`) by appending segment definitions
 *   and lesson coordinate mappings for future units or Grade 5.
 */
import { GRADE1_U0_CURRICULUM_ITEMS, type CurriculumMetadataItem } from './curriculumCatalog';
import {
  GRADE1_LESSONS,
  type Grade1LessonEntry,
  type Grade1LessonStore,
} from './grade1Registry';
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
    terrainAlt: 'خريطة عالم غابات الشمال: قلعة عجلون الخضراء، أعمدة جرش الأثرية، والجسر الحجري فوق الشلال',
    seamTopColor: 'var(--jw-north-sky-seam)',
    seamBottomColor: 'var(--jw-north-ground-seam)',
    visualTheme: {
      themeKey: 'north-forests',
      landmarkBadge: 'غابات الشمال · عجلون وجرش',
      landmarks: ['قلعة عجلون', 'علم الأردن', 'أعمدة جرش', 'الجسر الحجري والشلال'],
      terrainLabel: 'تلال خضراء ومجرى مائي',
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

/**
 * Builds the Grade 1 Pilot Adventure World model for `غابات الشمال`,
 * mapping strictly the 5 real available Grade 1 lessons with live progress, stars, and trophies.
 */
export function buildGrade1JordanJourney(
  book: BookState,
  _testModeEnabled: boolean,
): JourneyPathModel {
  const worldMap = new Map(JORDAN_WORLD_DEFINITIONS.map((w) => [w.worldId, w]));
  const itemMap = new Map(GRADE1_U0_CURRICULUM_ITEMS.map((i) => [i.id, i]));
  const metaMap = new Map(GRADE1_LESSONS.map((l) => [l.curriculumId, l]));

  const rawItems: JourneyLessonItem[] = GRADE1_U0_STATION_MAPPINGS.map((mapping) => {
    const worldDef = worldMap.get(mapping.worldId)!;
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

  // Identify the active `current` frontier node:
  // 1) Prefer user's last started incomplete lesson if available,
  // 2) Else the first incomplete available lesson,
  // 3) Else fallback to the first lesson when all are done so scroll/resume has a valid anchor.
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

  const worlds: JourneyWorldSection[] = JORDAN_WORLD_DEFINITIONS.map((def) => {
    const lessons = finalizedItems.filter((it) => it.worldId === def.worldId);
    const worldStars = lessons.reduce((acc, l) => acc + l.stars, 0);
    const maxStars = lessons.length * 3;
    const worldTrophies = lessons.reduce((acc, l) => acc + l.trophies, 0);
    const completedCount = lessons.filter(
      (l) => l.lessonStatus === 'completed' || l.lessonStatus === 'perfect',
    ).length;

    return {
      ...def,
      lessons,
      pathWaypoints: lessons.map((l) => ({ xPct: l.xPct, yPct: l.yPct })),
      worldStars,
      maxStars,
      worldTrophies,
      completedCount,
      totalCount: lessons.length,
      hasCurrent: lessons.some((l) => l.lessonStatus === 'current'),
    };
  });

  const totalSlidesAll = finalizedItems.reduce((acc, l) => acc + l.totalSlides, 0);
  const doneSlidesAll = finalizedItems.reduce((acc, l) => acc + l.doneSlides, 0);
  const overallPct = totalSlidesAll > 0 ? Math.round((doneSlidesAll / totalSlidesAll) * 100) : 0;

  return {
    journeyId: 'grade1_u0',
    gradeNum: 1,
    title: 'رحلة الصف الأول - غابات الشمال',
    subtitle: 'الوحدة التمهيدية: الأعداد حتى 10',
    worlds,
    totalStars: finalizedItems.reduce((acc, l) => acc + l.stars, 0),
    maxStars: finalizedItems.length * 3,
    totalTrophies: finalizedItems.reduce((acc, l) => acc + l.trophies, 0),
    completedLessons: finalizedItems.filter(
      (l) => l.lessonStatus === 'completed' || l.lessonStatus === 'perfect',
    ).length,
    totalLessons: finalizedItems.length,
    activeLessonsCount: finalizedItems.length,
    overallPct,
    currentLesson: finalizedItems.find((l) => l.lessonStatus === 'current') ?? currentItem,
  };
}
