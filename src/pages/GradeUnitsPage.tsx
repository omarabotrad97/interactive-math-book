import { useEffect, useMemo } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
  buildGradeUnitsModel,
  resolveGradeParam,
  type GradeUnitCardModel,
} from '../data/gradeUnitsData';
import { BottomNavigation } from '../components/journey';
import {
  FeaturedUnitCard,
  UnitPageHeader,
  UnitsList,
} from '../components/units';
import { useBookStore } from '../stores/useBookStore';
import { useModalStore } from '../stores/useModalStore';
import { useTutorStore } from '../stores/useTutorStore';

/**
 * Dedicated Grade Units Page (`/grade/:gradeId`):
 * Displays strictly the units belonging to the selected grade (`1` or `5`) with:
 * - Compact `UnitPageHeader` (back to grades + selected grade title)
 * - Encouraging concise headline
 * - Prominent `FeaturedUnitCard` (with integrated resume-learning capability)
 * - Compact `UnitsList` for remaining units of the same grade
 * - Persistent `BottomNavigation`
 */
export function GradeUnitsPage() {
  const { gradeId } = useParams<{ gradeId: string }>();
  const navigate = useNavigate();

  const book = useBookStore((s) => s.book);
  const testModeEnabled = useBookStore((s) => s.testModeEnabled);
  const setActiveGrade = useBookStore((s) => s.setActiveGrade);
  const setMapSubView = useBookStore((s) => s.setMapSubView);
  const setCatalog = useBookStore((s) => s.setCatalog);
  const openCurriculumInfo = useModalStore((s) => s.openCurriculumInfo);
  const tutorOpen = useTutorStore((s) => s.isOpen);

  const gradeNum = resolveGradeParam(gradeId);

  const model = useMemo(() => {
    if (!gradeNum) return null;
    return buildGradeUnitsModel(gradeNum, book, testModeEnabled);
  }, [gradeNum, book, testModeEnabled]);

  useEffect(() => {
    if (!model) return;
    const nextSubView = model.gradeId === 'grade1' ? 'g1_units' : 'units';
    if (book.activeGrade !== model.gradeId) setActiveGrade(model.gradeId);
    if (book.mapSubView !== nextSubView) setMapSubView(nextSubView);
    if (
      book.catalog.expandedGrade !== model.gradeId ||
      book.catalog.expandedUnit !== null
    ) {
      setCatalog({ expandedGrade: model.gradeId, expandedUnit: null });
    }
  }, [
    model,
    book.activeGrade,
    book.mapSubView,
    book.catalog.expandedGrade,
    book.catalog.expandedUnit,
    setActiveGrade,
    setMapSubView,
    setCatalog,
  ]);

  if (!gradeNum || !model) {
    return <Navigate to="/grades" replace />;
  }

  const handleOpenUnitMap = (unit: GradeUnitCardModel) => {
    if (!unit.available || !unit.routePath) {
      openCurriculumInfo({
        item: unit.metaItem ?? {
          id: unit.unitId,
          kicker: unit.unitNumberLabel,
          title: unit.fullTitle,
          sub: unit.upcomingMeta?.sub ?? '',
          desc: unit.upcomingMeta?.desc ?? '',
          duration: 'متعدد الدروس',
          points: unit.upcoming ? 'قريبًا' : 'محفوظة',
          kind: 'وحدة دراسية',
          unlockReq: unit.upcomingMeta?.unlockReq,
        },
        locked: unit.locked,
        upcoming: unit.upcoming,
        unlockMessage: unit.upcomingMeta?.unlockReq,
      });
      return;
    }
    navigate(unit.routePath);
  };

  const handleResumeLesson = (unit: GradeUnitCardModel) => {
    if (unit.resumeRoutePath) {
      navigate(unit.resumeRoutePath);
      return;
    }
    handleOpenUnitMap(unit);
  };

  return (
    <div
      data-grade-units-page={model.gradeId}
      className={cn(
        'jw-grade-portal-canvas',
        'lg:ps-[232px] lg:transition-[padding-inline-end] lg:duration-[var(--dur-normal)] lg:ease-[var(--ease-out)]',
        tutorOpen && 'lg:pe-[420px]',
      )}
    >
      <a
        href="#grade-units-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-[2000] focus:rounded-[var(--radius-sm)] focus:bg-[var(--jw-emerald-dark)] focus:px-4 focus:py-2 focus:text-white focus:font-bold"
      >
        انتقل إلى وحدات الصف
      </a>

      <UnitPageHeader
        gradeTitle={model.gradeTitle}
        themeKey={model.themeKey}
        onBack={() => navigate('/grades')}
      />

      <main
        id="grade-units-main"
        className="mx-auto w-full max-w-4xl px-3 pt-4 pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))] sm:px-5 sm:pt-6 lg:pb-12 space-y-5"
      >
        <section className="space-y-0.5 px-1">
          <h1 className="font-[family-name:var(--font-heading)] text-[length:var(--text-2xl)] sm:text-[length:var(--text-3xl)] font-extrabold tracking-tight text-[var(--jw-ink-primary)]">
            اختر وحدتك وانطلق!
          </h1>
        </section>

        <FeaturedUnitCard
          unit={model.featuredUnit}
          onOpenMap={handleOpenUnitMap}
          onResumeLesson={handleResumeLesson}
        />

        <UnitsList
          units={model.otherUnits}
          onSelectUnit={handleOpenUnitMap}
        />
      </main>

      <BottomNavigation />
    </div>
  );
}
