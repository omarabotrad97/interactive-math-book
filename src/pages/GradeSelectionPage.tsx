import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { buildGradeWorldCards } from '../data/gradeWorldsData';
import { GradeWorldCard, PageHeader } from '../components/grades';
import { BottomNavigation } from '../components/journey';
import { useBookStore } from '../stores/useBookStore';
import { useTutorStore } from '../stores/useTutorStore';

/**
 * Dedicated Grade Selection Page (`/`, `/#/grades`):
 * Single-focus entry screen displaying ONLY the available Grade Worlds.
 * Units live exclusively on their own independent `/grade/:gradeId` screens,
 * while Search, Full Index, and Topics live cleanly inside the secondary More sheet.
 */
export function GradeSelectionPage() {
  const navigate = useNavigate();
  const book = useBookStore((s) => s.book);
  const testModeEnabled = useBookStore((s) => s.testModeEnabled);
  const setCatalog = useBookStore((s) => s.setCatalog);
  const setActiveGrade = useBookStore((s) => s.setActiveGrade);
  const setMapSubView = useBookStore((s) => s.setMapSubView);
  const tutorOpen = useTutorStore((s) => s.isOpen);

  useEffect(() => {
    if (book.activeGrade !== 'grades') setActiveGrade('grades');
    if (book.mapSubView !== 'grades') setMapSubView('grades');
    if (
      book.catalog.expandedGrade !== null ||
      book.catalog.expandedUnit !== null
    ) {
      setCatalog({ expandedGrade: null, expandedUnit: null });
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

  const gradeWorlds = useMemo(
    () => buildGradeWorldCards(book, testModeEnabled),
    [book, testModeEnabled],
  );

  return (
    <div
      data-grade-selection-page="true"
      className={cn(
        'jw-grade-portal-canvas',
        'lg:ps-[232px] lg:transition-[padding-inline-end] lg:duration-[var(--dur-normal)] lg:ease-[var(--ease-out)]',
        tutorOpen && 'lg:pe-[420px]',
      )}
    >
      <a
        href="#grades-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-[2000] focus:rounded-[var(--radius-sm)] focus:bg-[var(--jw-emerald-dark)] focus:px-4 focus:py-2 focus:text-white focus:font-bold"
      >
        انتقل إلى اختيار الصف الدراسي
      </a>

      <PageHeader />

      <main
        id="grades-main-content"
        className="mx-auto w-full max-w-5xl px-3 pt-4 pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))] sm:px-5 sm:pt-6 lg:pb-12"
      >
        <section className="mb-5 text-center space-y-1">
          <h1 className="font-[family-name:var(--font-heading)] text-[length:var(--text-3xl)] sm:text-[length:var(--text-display)] font-extrabold tracking-tight text-[var(--jw-ink-primary)]">
            اختر مغامرتك!
          </h1>
          <p className="text-sm sm:text-base font-bold text-[var(--ink-slate)]">
            اختر صفّك الدراسي وابدأ الرحلة
          </p>
        </section>

        <section
          id="grades-grid"
          aria-label="الصفوف الدراسية المتوفرة"
          className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2"
        >
          {gradeWorlds.map((grade, index) => (
            <GradeWorldCard
              key={grade.gradeId}
              grade={grade}
              priority={index < 2}
              onEnter={(item) => navigate(item.route)}
            />
          ))}
        </section>
      </main>

      <BottomNavigation />
    </div>
  );
}
