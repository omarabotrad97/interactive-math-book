/**
 * Declarative visual world identity & live progress model for the Grade Selection Portal
 * (`GradeSelectionPage`). Maps Jordan's themed worlds cleanly to real active grades
 * (`grade1`, `grade5`) while remaining extensible for grades 2, 3, 4, and 6 when added.
 */
import {
  buildUnifiedCatalogModel,
  computeCurriculumOverview,
  type CatalogGradeEntry,
  type CurriculumOverviewData,
} from './curriculumCatalog';
import { buildGrade1JordanJourney } from './jordanJourneyData';
import type { BookState } from '../stores/persistence';

export type GradeWorldArtworkKey =
  | 'north-forests'
  | 'jerash'
  | 'amman'
  | 'karak'
  | 'petra'
  | 'wadi-rum';

export type GradeWorldThemeKey = 'emerald' | 'jerash' | 'amman' | 'karak' | 'petra' | 'rum';

export type GradePortalStatus = 'not_started' | 'in_progress' | 'completed' | 'unavailable';

export interface GradeWorldVisualIdentity {
  gradeNum: number;
  worldName: string;
  worldSubtitle: string;
  artworkKey: GradeWorldArtworkKey;
  artworkAlt: string;
  themeKey: GradeWorldThemeKey;
}

export interface GradeWorldModel {
  gradeId: string;
  gradeNum: number;
  gradeTitle: string;
  worldName: string;
  worldSubtitle: string;
  artworkKey: GradeWorldArtworkKey;
  artworkAlt: string;
  themeKey: GradeWorldThemeKey;
  totalLessons: number;
  completedLessons: number;
  earnedStars: number | null;
  maxStars: number | null;
  progress: number;
  status: GradePortalStatus;
  actionLabel: string;
  route: string;
  counterLabel: string;
}

/**
 * Planned Jordan Adventure theme palette for Grades 1-6 (strictly cosmetic world
 * identity without altering underlying math content or adding nonexistent grades).
 */
export const JORDAN_GRADE_WORLD_IDENTITIES: Readonly<Record<number, GradeWorldVisualIdentity>> = {
  1: {
    gradeNum: 1,
    worldName: 'مغامرة غابات الشمال وقلعة عجلون',
    worldSubtitle: 'تلال عجلون الخضراء وأعمدة جرش',
    artworkKey: 'north-forests',
    artworkAlt: 'مشهد كرتوني لغابات الشمال الخضراء وقلعة عجلون وعلم الأردن وأعمدة جرش',
    themeKey: 'emerald',
  },
  2: {
    gradeNum: 2,
    worldName: 'مغامرة مدينة جرش الأثرية',
    worldSubtitle: 'الأعمدة الذهبية وساحات جرش التاريخية',
    artworkKey: 'jerash',
    artworkAlt: 'مشهد كرتوني لمدينة جرش الأثرية',
    themeKey: 'jerash',
  },
  3: {
    gradeNum: 3,
    worldName: 'مغامرة عمّان والمدرج الروماني',
    worldSubtitle: 'تلال العاصمة السبع والمدرج العريق',
    artworkKey: 'amman',
    artworkAlt: 'مشهد كرتوني لمدينة عمّان والمدرج الروماني',
    themeKey: 'amman',
  },
  4: {
    gradeNum: 4,
    worldName: 'مغامرة قلعة الكرك',
    worldSubtitle: 'الحصون الحجرية المهيبة وممرات القلعة',
    artworkKey: 'karak',
    artworkAlt: 'مشهد كرتوني لقلعة الكرك الأثرية',
    themeKey: 'karak',
  },
  5: {
    gradeNum: 5,
    worldName: 'مغامرة البتراء والجبال الوردية',
    worldSubtitle: 'الخزنة الوردية وأودية الصخور الساحرة',
    artworkKey: 'petra',
    artworkAlt: 'مشهد كرتوني للخزنة في البتراء والجبال الوردية في الأردن',
    themeKey: 'petra',
  },
  6: {
    gradeNum: 6,
    worldName: 'مغامرة صحراء وادي رم',
    worldSubtitle: 'الكثبان الذهبية والأقواس الصخرية الشامخة',
    artworkKey: 'wadi-rum',
    artworkAlt: 'مشهد كرتوني لصحراء وادي رم وجبالها الصخرية',
    themeKey: 'rum',
  },
};

function resolveGradeActionLabel(status: GradePortalStatus): string {
  if (status === 'completed') return 'مراجعة المغامرة';
  if (status === 'in_progress') return 'تابع المغامرة';
  if (status === 'unavailable') return 'قريباً';
  return 'ابدأ المغامرة';
}

function buildCardFromCatalogGrade(
  grade: CatalogGradeEntry,
  book: BookState,
  testModeEnabled: boolean,
  ov: CurriculumOverviewData,
): GradeWorldModel {
  const identity =
    JORDAN_GRADE_WORLD_IDENTITIES[grade.num] ?? JORDAN_GRADE_WORLD_IDENTITIES[1];

  const isGrade1 = grade.id === 'grade1';
  const g1Journey = isGrade1 ? buildGrade1JordanJourney(book, testModeEnabled) : null;

  const totalLessons = isGrade1 ? g1Journey!.activeLessonsCount : grade.total;
  const completedLessons = isGrade1 ? g1Journey!.completedLessons : grade.done;
  const earnedStars = isGrade1 ? g1Journey!.totalStars : null;
  const maxStars = isGrade1 ? g1Journey!.maxStars : null;

  const hasStarted = isGrade1
    ? Boolean(
        ov.g1.started ||
          g1Journey!.totalStars > 0 ||
          g1Journey!.worlds.some((w) => w.lessons.some((l) => l.doneSlides > 0)),
      )
    : completedLessons > 0 || grade.pct > 0;

  let status: GradePortalStatus = 'not_started';
  if (totalLessons <= 0) {
    status = 'unavailable';
  } else if (grade.pct >= 100 || (totalLessons > 0 && completedLessons >= totalLessons)) {
    status = 'completed';
  } else if (hasStarted) {
    status = 'in_progress';
  }

  const counterLabel = isGrade1
    ? `${completedLessons} من ${totalLessons} دروس`
    : `${completedLessons} من ${totalLessons} محطات`;

  return {
    gradeId: grade.id,
    gradeNum: grade.num,
    gradeTitle: grade.title,
    worldName: identity.worldName,
    worldSubtitle: identity.worldSubtitle,
    artworkKey: identity.artworkKey,
    artworkAlt: identity.artworkAlt,
    themeKey: identity.themeKey,
    totalLessons,
    completedLessons,
    earnedStars,
    maxStars,
    progress: grade.pct,
    status,
    actionLabel: resolveGradeActionLabel(status),
    route: grade.routePath,
    counterLabel,
  };
}

/**
 * Builds strictly the real existing Grade Worlds (`grade1`, `grade5`, and any future
 * catalog grades automatically when registered in `curriculumCatalog`). Zero fake grades or stars.
 */
export function buildGradeWorldCards(
  book: BookState,
  testModeEnabled: boolean,
): GradeWorldModel[] {
  const ov = computeCurriculumOverview(book, testModeEnabled);
  const { grades } = buildUnifiedCatalogModel(book, testModeEnabled, ov);
  return grades.map((grade) => buildCardFromCatalogGrade(grade, book, testModeEnabled, ov));
}
