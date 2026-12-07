/**
 * Structured, extensible data layer for the Jordanian Adventure World Lesson Path.
 *
 * How to extend cleanly:
 * - Add a new region by registering an entry in `JORDAN_WORLD_DEFINITIONS`.
 * - Add a new grade/unit/lesson path by adding a world-to-lesson mapping list
 *   and builder (e.g. `buildGrade5JordanJourney`) consuming live store progress.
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
  visualTheme: JordanVisualTheme;
}

export interface JourneyLessonItem {
  worldId: JordanWorldId;
  worldName: string;
  lessonId: string;
  lessonTitle: string;
  lessonSubtitle: string;
  lessonNumberLabel: string;
  lessonStatus: LessonNodeStatus;
  stars: number;
  maxStars: number;
  trophies: number;
  order: number;
  visualTheme: JordanWorldId;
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
    regionSubtitle: 'تلال عجلون الخضراء وأعمدة جرش',
    order: 1,
    visualTheme: {
      themeKey: 'north-forests',
      landmarkBadge: 'عجلون وجرش',
      landmarks: ['تلال خضراء', 'أشجار الصنوبر', 'قلعة عجلون', 'أعمدة جرش'],
      terrainLabel: 'غابة وممر حجري',
    },
  },
  {
    worldId: 'edu-city',
    worldName: 'المدينة التعليمية',
    regionSubtitle: 'المدرج الروماني والبيوت التراثية',
    order: 2,
    visualTheme: {
      themeKey: 'edu-city',
      landmarkBadge: 'عمّان والتراث',
      landmarks: ['مبانٍ لطيفة', 'المدرج الروماني', 'بيوت تراثية', 'طرق وممرات'],
      terrainLabel: 'ساحات وبيوت حجرية',
    },
  },
  {
    worldId: 'mosaic-castle',
    worldName: 'أرض الفسيفساء والقلعة',
    regionSubtitle: 'فسيفساء مادبا وساحات قلعة الكرك',
    order: 3,
    visualTheme: {
      themeKey: 'mosaic-castle',
      landmarkBadge: 'مادبا والكرك',
      landmarks: ['فسيفساء مادبا', 'قلعة الكرك', 'ساحات حجرية', 'ممرات متعرجة'],
      terrainLabel: 'بلاط فسيفسائي وأبراج',
    },
  },
  {
    worldId: 'petra-kingdom',
    worldName: 'مملكة البتراء',
    regionSubtitle: 'بوابة الخزنة والصخور الوردية',
    order: 4,
    visualTheme: {
      themeKey: 'petra-kingdom',
      landmarkBadge: 'المدينة الوردية',
      landmarks: ['الخزنة', 'الصخور الوردية', 'ممرات جبلية'],
      terrainLabel: 'مضيق السيق الوردي',
    },
  },
  {
    worldId: 'wadi-rum',
    worldName: 'صحراء وادي رم',
    regionSubtitle: 'كثبان الرمال الذهبية والجبال الصخرية',
    order: 5,
    visualTheme: {
      themeKey: 'wadi-rum',
      landmarkBadge: 'وادي القمر',
      landmarks: ['رمال ذهبية', 'جبال صخرية', 'جِمال', 'مخيمات'],
      terrainLabel: 'كثبان وممرات رملية',
    },
  },
  {
    worldId: 'aqaba-beach',
    worldName: 'شاطئ العقبة',
    regionSubtitle: 'البحر الأحمر والنخيل وأجواء التتويج',
    order: 6,
    visualTheme: {
      themeKey: 'aqaba-beach',
      landmarkBadge: 'احتفالية العقبة',
      landmarks: ['بحر أزرق', 'نخيل', 'قوارب', 'أسماك', 'أجواء احتفالية'],
      terrainLabel: 'شاطئ ومرفأ احتفالي',
    },
  },
];

interface Grade1LessonWorldMapping {
  itemId: string;
  worldId: JordanWorldId;
  order: number;
  kind: JourneyLessonItem['kind'];
  numberLabel: string;
  routeSlug?: string;
  storeKey?: Grade1LessonKey;
}

const GRADE1_U0_WORLD_MAPPINGS: readonly Grade1LessonWorldMapping[] = [
  {
    itemId: 'g1_u0_l1',
    worldId: 'north-forests',
    order: 1,
    kind: 'lesson',
    numberLabel: 'الدرس 1',
    routeSlug: 'u0-lesson1',
    storeKey: 'u0Lesson1',
  },
  {
    itemId: 'g1_u0_l2',
    worldId: 'north-forests',
    order: 2,
    kind: 'lesson',
    numberLabel: 'الدرس 2',
    routeSlug: 'u0-lesson2',
    storeKey: 'u0Lesson2',
  },
  {
    itemId: 'g1_u0_l3',
    worldId: 'edu-city',
    order: 3,
    kind: 'lesson',
    numberLabel: 'الدرس 3',
    routeSlug: 'u0-lesson3',
    storeKey: 'u0Lesson3',
  },
  {
    itemId: 'g1_u0_l4',
    worldId: 'edu-city',
    order: 4,
    kind: 'lesson',
    numberLabel: 'الدرس 4',
    routeSlug: 'u0-lesson4',
    storeKey: 'u0Lesson4',
  },
  {
    itemId: 'g1_u0_l5',
    worldId: 'mosaic-castle',
    order: 5,
    kind: 'lesson',
    numberLabel: 'الدرس 5',
    routeSlug: 'u0-lesson5',
    storeKey: 'u0Lesson5',
  },
  {
    itemId: 'g1_u0_project',
    worldId: 'mosaic-castle',
    order: 6,
    kind: 'project',
    numberLabel: 'مشروع الوحدة',
  },
  {
    itemId: 'g1_u0_l6',
    worldId: 'petra-kingdom',
    order: 7,
    kind: 'lesson',
    numberLabel: 'الدرس 6',
  },
  {
    itemId: 'g1_u0_l7',
    worldId: 'petra-kingdom',
    order: 8,
    kind: 'lesson',
    numberLabel: 'الدرس 7',
  },
  {
    itemId: 'g1_u0_play',
    worldId: 'wadi-rum',
    order: 9,
    kind: 'game',
    numberLabel: 'نشاط اللعب',
  },
  {
    itemId: 'g1_u0_exam',
    worldId: 'aqaba-beach',
    order: 10,
    kind: 'exam',
    numberLabel: 'تقويم ختامي',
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
 * Builds the pilot Jordanian Adventure World model for Grade 1 (Unit 0: الأعداد حتى 10),
 * mapping every textbook lesson & activity cleanly into all 6 Jordanian regions while
 * calculating live status (`locked`, `available`, `current`, `completed`, `perfect`),
 * earned stars (0..3), and trophies (0..1) from Zustand store state.
 */
export function buildGrade1JordanJourney(
  book: BookState,
  _testModeEnabled: boolean,
): JourneyPathModel {
  const worldMap = new Map(JORDAN_WORLD_DEFINITIONS.map((w) => [w.worldId, w]));
  const itemMap = new Map(GRADE1_U0_CURRICULUM_ITEMS.map((i) => [i.id, i]));
  const metaMap = new Map(GRADE1_LESSONS.map((l) => [l.curriculumId, l]));

  const rawItems: JourneyLessonItem[] = GRADE1_U0_WORLD_MAPPINGS.map((mapping) => {
    const worldDef = worldMap.get(mapping.worldId)!;
    const item = itemMap.get(mapping.itemId)!;
    const lessonMeta = metaMap.get(mapping.itemId);
    const isInteractiveAvailable = Boolean(item.isAvailable && mapping.storeKey && lessonMeta);

    if (!isInteractiveAvailable || !lessonMeta || !mapping.storeKey) {
      return {
        worldId: mapping.worldId,
        worldName: worldDef.worldName,
        lessonId: mapping.itemId,
        lessonTitle: item.title,
        lessonSubtitle: item.sub,
        lessonNumberLabel: mapping.numberLabel,
        lessonStatus: 'locked',
        stars: 0,
        maxStars: 3,
        trophies: 0,
        order: mapping.order,
        visualTheme: mapping.worldId,
        kind: mapping.kind,
        routePath: null,
        doneSlides: 0,
        totalSlides: 0,
        pct: 0,
        unlockReason:
          item.unlockReq ||
          'هذه المحطة قيد الإعداد وستُفتح قريبًا ضمن مغامرات الصف الأول.',
        durationLabel: item.duration,
        metaItem: item,
      };
    }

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
      lessonStatus: baseStatus,
      stars: metrics.stars,
      maxStars: 3,
      trophies: metrics.trophies,
      order: mapping.order,
      visualTheme: mapping.worldId,
      kind: mapping.kind,
      routePath: `/g1/${mapping.routeSlug}`,
      doneSlides: metrics.doneSlides,
      totalSlides: metrics.totalSlides,
      pct: metrics.pct,
      unlockReason: item.unlockReq || '',
      durationLabel: item.duration,
      metaItem: item,
    };
  });

  // Identify the active `current` frontier node:
  // 1) Prefer user's last started incomplete lesson if available,
  // 2) Else the first incomplete available lesson.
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
    rawItems.find((it) => it.routePath !== null) ??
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
      worldStars,
      maxStars,
      worldTrophies,
      completedCount,
      totalCount: lessons.length,
      hasCurrent: lessons.some((l) => l.lessonStatus === 'current'),
    };
  });

  const activeItems = finalizedItems.filter((l) => l.routePath !== null);
  const totalSlidesAll = activeItems.reduce((acc, l) => acc + l.totalSlides, 0);
  const doneSlidesAll = activeItems.reduce((acc, l) => acc + l.doneSlides, 0);
  const overallPct = totalSlidesAll > 0 ? Math.round((doneSlidesAll / totalSlidesAll) * 100) : 0;

  return {
    journeyId: 'grade1_u0',
    gradeNum: 1,
    title: 'رحلة الصف الأول في عالم المغامرات الأردني',
    subtitle: 'الوحدة التمهيدية: الأعداد حتى 10 · من غابات الشمال إلى شاطئ العقبة',
    worlds,
    totalStars: finalizedItems.reduce((acc, l) => acc + l.stars, 0),
    maxStars: activeItems.length * 3,
    totalTrophies: finalizedItems.reduce((acc, l) => acc + l.trophies, 0),
    completedLessons: activeItems.filter(
      (l) => l.lessonStatus === 'completed' || l.lessonStatus === 'perfect',
    ).length,
    totalLessons: finalizedItems.length,
    activeLessonsCount: activeItems.length,
    overallPct,
    currentLesson: finalizedItems.find((l) => l.lessonStatus === 'current') ?? currentItem,
  };
}
