import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  buildGrade1JordanJourney,
  type JourneyLessonItem,
  type JordanWorldId,
} from '../data/jordanJourneyData';
import { CompanionRail } from '../components/maps/CompanionRail';
import { QuickStrip } from '../components/maps/QuickStrip';
import {
  BottomNav,
  JourneySection,
  RewardBadge,
} from '../components/journey';
import { BidiNumber, Icon, PrimaryButton, ProgressBar, SecondaryButton } from '../components/ui';
import { useBookStore } from '../stores/useBookStore';
import { useModalStore } from '../stores/useModalStore';

/**
 * Pilot "Jordanian Adventure World" Lesson Path Screen (`JourneyWorldPage`)
 * applied first to Grade 1 (`/grade/1/u0` and `/journey/grade1`), showcasing all
 * 6 Jordanian themed regions (`غابات الشمال` -> `شاطئ العقبة`) with live progress,
 * 5 lesson node statuses (`locked`, `available`, `current`, `completed`, `perfect`),
 * stars, trophies, and accessible unlock explanations.
 */
export function JourneyWorldPage() {
  const navigate = useNavigate();
  const book = useBookStore((s) => s.book);
  const testModeEnabled = useBookStore((s) => s.testModeEnabled);
  const setActiveGrade = useBookStore((s) => s.setActiveGrade);
  const setMapSubView = useBookStore((s) => s.setMapSubView);
  const setCatalog = useBookStore((s) => s.setCatalog);
  const openCurriculumInfo = useModalStore((s) => s.openCurriculumInfo);
  const openReport = useModalStore((s) => s.openReport);

  const [compactMobile, setCompactMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= 420,
  );
  const [activeWorldJump, setActiveWorldJump] = useState<JordanWorldId>('north-forests');
  const currentNodeRef = useRef<HTMLDivElement | null>(null);
  const worldRefs = useRef<Partial<Record<JordanWorldId, HTMLElement | null>>>({});

  useEffect(() => {
    const onResize = () => setCompactMobile(window.innerWidth <= 420);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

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

  const handleSelectLesson = (lesson: JourneyLessonItem) => {
    if (lesson.lessonStatus === 'locked' || !lesson.routePath) {
      openCurriculumInfo({
        item: lesson.metaItem,
        locked: true,
        upcoming: true,
        unlockMessage: lesson.unlockReason,
      });
      return;
    }
    navigate(lesson.routePath);
  };

  const handleJumpToWorld = (worldId: JordanWorldId) => {
    setActiveWorldJump(worldId);
    worldRefs.current[worldId]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleJumpToCurrent = () => {
    currentNodeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div id="g1-u0-lessons-grid" className="flex flex-col gap-5 lg:flex-row lg:items-start">
      <div className="min-w-0 flex-1 space-y-4">
        <QuickStrip mode="g1" />

        {/* Jordanian Adventure World Hero Summary */}
        <section
          aria-label="ملخص رحلة عالم المغامرات الأردني"
          className="rounded-[var(--radius-panel)] border-2 border-[var(--brand-primary-border)] bg-[var(--surface-card)] p-3 sm:p-4 shadow-[var(--shadow-sm)] space-y-3"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] px-3 py-0.5 text-[var(--text-xs)] font-extrabold text-[var(--brand-primary-dark)]">
                  <Icon name="map" size={14} />
                  <span>عالم المغامرات الأردني · الصف الأول</span>
                </span>
                <RewardBadge
                  stars={journey.totalStars}
                  maxStars={journey.maxStars}
                  trophies={journey.totalTrophies}
                  variant="hero"
                />
              </div>

              <h1 className="font-[family-name:var(--font-heading)] text-[var(--text-xl)] sm:text-[var(--text-2xl)] font-extrabold leading-snug text-[var(--ink-dark)]">
                {journey.title}
              </h1>
              <p className="text-[var(--text-xs)] sm:text-[var(--text-sm)] font-medium text-[var(--muted)] leading-relaxed">
                {journey.subtitle}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {journey.currentLesson ? (
                <PrimaryButton
                  size="md"
                  tone="emerald"
                  onClick={() => handleSelectLesson(journey.currentLesson!)}
                  endIcon={<Icon name="arrowLeft" size={16} />}
                >
                  {journey.currentLesson.doneSlides > 0 ? 'واصل الرحلة' : 'ابدأ المغامرة'}
                </PrimaryButton>
              ) : null}
              <SecondaryButton
                size="md"
                onClick={() => navigate('/grade/1')}
                startIcon={<Icon name="book" size={16} />}
              >
                قائمة الصف
              </SecondaryButton>
            </div>
          </div>

          {/* Journey Progress Strip */}
          <div className="rounded-[var(--radius-md)] border border-[var(--border-muted)] bg-[var(--surface-muted)] p-3 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[var(--text-xs)] font-extrabold text-[var(--ink-dark)]">
              <span>
                التقدّم في الدروس المتاحة ({' '}
                <BidiNumber value={`${journey.completedLessons}/${journey.activeLessonsCount}`} /> )
              </span>
              <BidiNumber value={`${journey.overallPct}%`} />
            </div>
            <ProgressBar
              value={journey.overallPct}
              label="نسبة التقدّم في مسار الصف الأول"
              size="sm"
            />
          </div>

          {/* 6 Jordanian Regions Quick Jumper Strip */}
          <nav
            aria-label="الانتقال بين مناطق الرحلة الأردنية"
            className="flex items-center gap-1.5 overflow-x-auto pb-1"
          >
            {journey.worlds.map((w) => {
              const selected = activeWorldJump === w.worldId;
              return (
                <button
                  key={w.worldId}
                  type="button"
                  onClick={() => handleJumpToWorld(w.worldId)}
                  aria-pressed={selected}
                  className={[
                    'inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[var(--radius-pill)] border px-3 py-1.5 text-[var(--text-xs)] font-extrabold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]',
                    selected
                      ? 'border-[var(--brand-primary-border)] bg-[var(--brand-primary)] text-white'
                      : w.hasCurrent
                        ? 'border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] text-[var(--brand-primary-dark)] hover:bg-[var(--surface-subtle)]'
                        : 'border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)] hover:bg-[var(--surface-muted)]',
                  ].join(' ')}
                >
                  <BidiNumber value={w.order} />
                  <span>{w.worldName}</span>
                </button>
              );
            })}
          </nav>
        </section>

        {/* All 6 Jordanian Regions Stacked Along the Vertical Adventure */}
        <div className="space-y-6">
          {journey.worlds.map((world) => (
            <JourneySection
              key={world.worldId}
              world={world}
              compactMobile={compactMobile}
              sectionRef={(el) => {
                worldRefs.current[world.worldId] = el;
              }}
              currentNodeRef={world.hasCurrent ? currentNodeRef : undefined}
              onSelectLesson={handleSelectLesson}
            />
          ))}
        </div>

        <BottomNav
          currentLesson={journey.currentLesson}
          onJumpToCurrent={handleJumpToCurrent}
          onBackToGrades={() => navigate('/grades')}
          onOpenReport={() => openReport()}
        />
      </div>

      <CompanionRail scope="g1" />
    </div>
  );
}
