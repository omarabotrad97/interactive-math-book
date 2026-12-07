import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  buildGrade1JordanJourney,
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
 * Pilot "Jordanian Adventure World" Lesson Map Screen (`JourneyWorldPage`)
 * rendered full-bleed for Grade 1 (`/grade/1/u0` and `/journey/grade1`):
 * - Real 2D flat cartoon game terrain art (`غابات الشمال`) edge-to-edge without cards
 * - Synchronized SVG dotted trail & 5 clickable illustrated medallions (no fake nodes)
 * - Floating compact top HUD + fixed thumb-zone bottom bar (`MapNavigation`)
 * - Accessible Radix bottom sheet (`LessonDetailsSheet`) on node selection
 */
export function JourneyWorldPage() {
  const navigate = useNavigate();
  const book = useBookStore((s) => s.book);
  const testModeEnabled = useBookStore((s) => s.testModeEnabled);
  const setActiveGrade = useBookStore((s) => s.setActiveGrade);
  const setMapSubView = useBookStore((s) => s.setMapSubView);
  const setCatalog = useBookStore((s) => s.setCatalog);

  const [selectedLesson, setSelectedLesson] = useState<JourneyLessonItem | null>(null);

  useEffect(() => {
    if (book.activeGrade !== 'grade1') setActiveGrade('grade1');
    if (book.mapSubView !== 'g1_u0_sections') setMapSubView('g1_u0_sections');
    if (
      book.catalog.expandedGrade !== 'grade1' ||
      book.catalog.expandedUnit !== 'u0'
    ) {
      setCatalog({ expandedGrade: 'grade1', expandedUnit: 'u0' });
    }
  }, [
    book.activeGrade,
    book.mapSubView,
    book.catalog.expandedGrade,
    book.catalog.expandedUnit,
    setActiveGrade,
    setMapSubView,
    setCatalog,
  ]);

  const journey = useMemo(
    () => buildGrade1JordanJourney(book, testModeEnabled),
    [book, testModeEnabled],
  );

  const activeWorldName = journey.worlds[0]?.worldName ?? 'غابات الشمال';

  const handleStartLesson = (lesson: JourneyLessonItem) => {
    setSelectedLesson(null);
    if (lesson.routePath) {
      navigate(lesson.routePath);
    }
  };

  return (
    <MapViewport>
      <div id="g1-u0-lessons-grid" className="relative w-full">
        <h1 className="sr-only">{journey.title}</h1>

        <FloatingHUD
          worldName={activeWorldName}
          totalStars={journey.totalStars}
          maxStars={journey.maxStars}
          totalTrophies={journey.totalTrophies}
          onSwitchGrades={() => navigate('/grades')}
        />

        <AdventureMap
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
