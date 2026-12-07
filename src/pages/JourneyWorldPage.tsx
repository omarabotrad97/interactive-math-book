import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { resolveGradeParam } from '../data/gradeUnitsData';
import {
  buildUnitJordanJourney,
  type JourneyLessonItem,
} from '../data/jordanJourneyData';
import {
  AdventureMap,
  BottomNavigation,
  FloatingHUD,
  LessonDetailsSheet,
  MapViewport,
} from '../components/journey';
import { useBookStore } from '../stores/useBookStore';

/**
 * Jordanian Adventure World Unit Map Screen (`JourneyWorldPage`):
 * Mounted at `/grade/:gradeId/:unitId` (and legacy `/journey/grade1` alias).
 * - Renders strictly the selected unit's real lessons along a winding path over
 *   illustrated Jordanian cartoon terrain (`غابات الشمال`, `مملكة البتراء`, `وادي رم`).
 * - Provides a clear Back button returning to the same grade's units page (`/grade/:gradeId`).
 * - Preserves selected grade & unit across page reloads via URL params.
 */
export function JourneyWorldPage() {
  const { gradeId, unitId } = useParams<{ gradeId?: string; unitId?: string }>();
  const navigate = useNavigate();
  const book = useBookStore((s) => s.book);
  const testModeEnabled = useBookStore((s) => s.testModeEnabled);
  const setActiveGrade = useBookStore((s) => s.setActiveGrade);
  const setMapSubView = useBookStore((s) => s.setMapSubView);
  const setCatalog = useBookStore((s) => s.setCatalog);

  const [selectedLesson, setSelectedLesson] = useState<JourneyLessonItem | null>(null);

  // When accessed via `/journey/grade1` without params, default to Grade 1 Unit 0
  const resolvedGradeNum = gradeId ? resolveGradeParam(gradeId) : 1;
  const resolvedUnitSlug = unitId || (resolvedGradeNum === 1 ? 'u0' : undefined);

  const journey = useMemo(() => {
    if (!resolvedGradeNum || !resolvedUnitSlug) return null;
    return buildUnitJordanJourney(resolvedGradeNum, resolvedUnitSlug, book, testModeEnabled);
  }, [resolvedGradeNum, resolvedUnitSlug, book, testModeEnabled]);

  useEffect(() => {
    if (!journey) return;
    const nextGrade = journey.gradeNum === 1 ? 'grade1' : 'grade5';
    const nextSubView =
      journey.journeyId === 'grade1_u0'
        ? 'g1_u0_sections'
        : journey.journeyId === 'grade5_u1'
          ? 'sections'
          : 'u2_sections';
    const nextExpandedUnit =
      journey.journeyId === 'grade1_u0'
        ? 'g1_u0'
        : journey.journeyId === 'grade5_u1'
          ? 'g5_u1'
          : 'g5_u2';

    if (book.activeGrade !== nextGrade) setActiveGrade(nextGrade);
    if (book.mapSubView !== nextSubView) setMapSubView(nextSubView);
    if (
      book.catalog.expandedGrade !== nextGrade ||
      book.catalog.expandedUnit !== nextExpandedUnit
    ) {
      setCatalog({ expandedGrade: nextGrade, expandedUnit: nextExpandedUnit });
    }
  }, [
    journey,
    book.activeGrade,
    book.mapSubView,
    book.catalog.expandedGrade,
    book.catalog.expandedUnit,
    setActiveGrade,
    setMapSubView,
    setCatalog,
  ]);

  // Clear open lesson sheet if route switches between units
  useEffect(() => {
    setSelectedLesson(null);
  }, [gradeId, unitId]);

  if (!resolvedGradeNum) {
    return <Navigate to="/grades" replace />;
  }

  if (!journey) {
    return <Navigate to={`/grade/${resolvedGradeNum}`} replace />;
  }

  const activeWorld = journey.worlds[0];
  const activeWorldId = activeWorld?.worldId ?? 'north-forests';
  const hudTitle = journey.unitTitle || activeWorld?.worldName || 'مسار الوحدة';

  const handleStartLesson = (lesson: JourneyLessonItem) => {
    setSelectedLesson(null);
    if (lesson.routePath) {
      navigate(lesson.routePath);
    }
  };

  return (
    <MapViewport worldId={activeWorldId}>
      <div
        id={journey.journeyId === 'grade1_u0' ? 'g1-u0-lessons-grid' : `${journey.journeyId}-lessons-grid`}
        data-unit-map={journey.journeyId}
        className="relative w-full"
      >
        <h1 className="sr-only">{journey.title}</h1>

        <FloatingHUD
          worldId={activeWorldId}
          worldName={hudTitle}
          totalStars={journey.totalStars}
          maxStars={journey.maxStars}
          totalTrophies={journey.totalTrophies}
          backLabel="الوحدات"
          backAriaLabel="العودة إلى قائمة الوحدات"
          onBackToUnits={() => navigate(journey.gradeUnitsRoute)}
        />

        <AdventureMap
          key={journey.journeyId}
          worlds={journey.worlds}
          onSelectLesson={(lesson) => setSelectedLesson(lesson)}
        />

        <LessonDetailsSheet
          lesson={selectedLesson}
          onClose={() => setSelectedLesson(null)}
          onStartLesson={handleStartLesson}
        />
      </div>

      <BottomNavigation />
    </MapViewport>
  );
}
