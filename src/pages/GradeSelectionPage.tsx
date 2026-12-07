import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  buildUnifiedCatalogModel,
  computeCurriculumOverview,
  normalizeArabicCatalogText,
  type CatalogLessonEntry,
  type CatalogUnitEntry,
} from '../data/curriculumCatalog';
import { buildGradeWorldCards } from '../data/gradeWorldsData';
import { LessonCard } from '../components/catalog';
import { GradeWorldCard, PageHeader } from '../components/grades';
import { BottomNavigation } from '../components/journey';
import { SecondaryButton, Tabs } from '../components/ui';
import { useBookStore } from '../stores/useBookStore';
import { useModalStore } from '../stores/useModalStore';
import { useTutorStore } from '../stores/useTutorStore';

/**
 * Interactive Grade World Selection Portal (`/`, `/#/grades`):
 * Transforms the home entry into a clean Jordanian Adventure Worlds gateway
 * prioritizing visual Grade World Cards above the fold while retaining unified
 * Arabic search, topic index, and persistent navigation bar.
 */
export function GradeSelectionPage() {
  const navigate = useNavigate();
  const book = useBookStore((s) => s.book);
  const testModeEnabled = useBookStore((s) => s.testModeEnabled);
  const setCatalog = useBookStore((s) => s.setCatalog);
  const setActiveGrade = useBookStore((s) => s.setActiveGrade);
  const setMapSubView = useBookStore((s) => s.setMapSubView);
  const openCurriculumInfo = useModalStore((s) => s.openCurriculumInfo);
  const tutorOpen = useTutorStore((s) => s.isOpen);

  const [searchQuery, setSearchQuery] = useState('');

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

  const ov = useMemo(
    () => computeCurriculumOverview(book, testModeEnabled),
    [book, testModeEnabled],
  );
  const model = useMemo(
    () => buildUnifiedCatalogModel(book, testModeEnabled, ov),
    [book, testModeEnabled, ov],
  );
  const gradeWorlds = useMemo(
    () => buildGradeWorldCards(book, testModeEnabled),
    [book, testModeEnabled],
  );

  const activateLesson = (lesson: CatalogLessonEntry) => {
    if (lesson.upcoming || lesson.locked) {
      openCurriculumInfo({
        item: lesson.metaItem,
        locked: lesson.locked,
        upcoming: lesson.upcoming,
        unlockMessage: lesson.metaItem.unlockReq,
      });
      return;
    }

    if (lesson.id.startsWith('g1_u0_l')) {
      navigate(`/g1/${lesson.id.replace('g1_u0_l', 'u0-lesson')}`);
      return;
    }
    if (lesson.id === 'project') {
      navigate('/project/u1');
      return;
    }
    if (lesson.id === 'u2_project') {
      navigate('/project/u2');
      return;
    }
    navigate(`/lesson/${lesson.id}`);
  };

  const activateUnit = (unit: CatalogUnitEntry) => {
    if (!unit.available) {
      openCurriculumInfo({
        item: unit.metaItem ?? {
          id: unit.id,
          kicker: unit.kicker,
          title: unit.title,
          sub: unit.upcomingMeta?.sub ?? '',
          desc: unit.upcomingMeta?.desc ?? '',
          duration: 'متعدد الدروس',
          points: unit.upcoming ? 'قريباً' : 'محفوظة',
          kind: 'وحدة دراسية',
          unlockReq: unit.upcomingMeta?.unlockReq,
        },
        locked: unit.locked,
        upcoming: unit.upcoming,
        unlockMessage: unit.upcomingMeta?.unlockReq,
      });
      return;
    }
    if (unit.routePath) {
      navigate(unit.routePath);
    }
  };

  const normQ = normalizeArabicCatalogText(searchQuery);
  const searchHits = useMemo(() => {
    if (!normQ) return [];
    const hits: Array<{
      id: string;
      gradeNum: 1 | 5;
      title: string;
      meta: string;
      available: boolean;
      pct: number;
      progressText: string;
      onClick: () => void;
    }> = [];

    for (const g of model.grades) {
      const gMatch = normalizeArabicCatalogText(g.title).includes(normQ);
      for (const u of g.units) {
        const uMatch =
          gMatch || normalizeArabicCatalogText(`${u.title} ${u.kicker}`).includes(normQ);
        if (u.lessons.length) {
          for (const l of u.lessons) {
            if (
              uMatch ||
              normalizeArabicCatalogText(`${l.title} ${l.kicker}`).includes(normQ)
            ) {
              hits.push({
                id: l.id,
                gradeNum: g.num,
                title: l.title,
                meta: `${g.title} · ${u.title}`,
                available: l.available,
                pct: l.pct,
                progressText: l.progressText,
                onClick: () => activateLesson(l),
              });
            }
          }
        } else if (uMatch) {
          hits.push({
            id: u.id,
            gradeNum: g.num,
            title: u.title,
            meta: g.title,
            available: u.available,
            pct: u.pct,
            progressText: u.upcoming ? 'قريباً' : `${u.pct}%`,
            onClick: () => activateUnit(u),
          });
        }
      }
    }
    return hits;
  }, [normQ, model]);

  return (
    <div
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
        انتقل إلى اختيار المغامرة
      </a>

      <PageHeader />

      <main
        id="grades-main-content"
        className="mx-auto w-full max-w-5xl px-3 pt-4 pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))] sm:px-5 sm:pt-6 lg:pb-12"
      >
        {/* Centered concise Adventure Headline */}
        <section className="mb-5 text-center space-y-1">
          <h1 className="font-[family-name:var(--font-heading)] text-[length:var(--text-3xl)] sm:text-[length:var(--text-display)] font-extrabold tracking-tight text-[var(--jw-ink-primary)]">
            اختر مغامرتك!
          </h1>
          <p className="text-sm sm:text-base font-bold text-[var(--ink-slate)]">
            رحلتك نحو المعرفة تبدأ هنا
          </p>
        </section>

        {/* Primary Grade Worlds Grid (1 column on small phones, 2 columns on tablet/desktop) */}
        <section
          id="grades-grid"
          aria-label="عوالم الصفوف الدراسية"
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

        {/* Compact below-fold quick lesson search & topic index */}
        <section
          aria-label="البحث واستعراض المواضيع"
          className="mt-6 rounded-[22px] border border-[rgba(11,96,73,0.14)] bg-[rgba(255,252,245,0.92)] p-3.5 sm:p-4 shadow-xs space-y-3"
        >
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-[var(--muted)]"
              >
                <Search className="h-4 w-4" />
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ماذا تريد أن تتعلّم؟"
                aria-label="ابحث عن صف أو وحدة أو درس"
                autoComplete="off"
                className="min-h-[44px] w-full rounded-xl border border-[rgba(11,96,73,0.18)] bg-[var(--surface-card)] ps-9 pe-11 py-2 text-sm font-bold text-[var(--ink-dark)] placeholder:font-normal placeholder:text-[var(--muted)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="مسح البحث"
                  className="absolute inset-y-0 end-0.5 my-auto inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[var(--muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <Tabs
              ariaLabel="طريقة عرض المنهج"
              activeId={book.catalog.tab}
              onChange={(tab) => {
                setCatalog({ tab });
                setSearchQuery('');
              }}
              items={[
                { id: 'grades', label: 'الصفوف' },
                { id: 'topics', label: 'المواضيع' },
              ]}
            />
          </div>

          {normQ ? (
            searchHits.length ? (
              <div className="space-y-2.5 pt-1" role="list">
                {searchHits.map((hit) => (
                  <LessonCard
                    key={hit.id}
                    title={hit.title}
                    kicker={hit.meta}
                    gradeTag={hit.gradeNum}
                    available={hit.available}
                    pct={hit.pct}
                    progressText={hit.progressText}
                    onClick={hit.onClick}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-[var(--border-muted)] bg-[var(--surface-soft)] p-4 text-center space-y-2.5">
                <p className="text-sm font-extrabold text-[var(--ink-dark)]">
                  لم نعثر على نتائج مطابقة لـ «{searchQuery}»
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {['الموقع والاتجاه', 'الملايين', 'الضرب الذهني'].map((sug) => (
                    <SecondaryButton
                      key={sug}
                      size="sm"
                      onClick={() => setSearchQuery(sug)}
                    >
                      {sug}
                    </SecondaryButton>
                  ))}
                </div>
              </div>
            )
          ) : book.catalog.tab === 'topics' ? (
            <div className="space-y-2.5 pt-1" role="tabpanel" aria-label="قائمة المواضيع">
              {model.topics.map((t) => (
                <LessonCard
                  key={t.lesson.id}
                  title={t.lesson.title}
                  kicker={`${t.gradeTitle} · ${t.unitTitle}`}
                  gradeTag={t.gradeNum}
                  available={t.lesson.available}
                  pct={t.lesson.pct}
                  progressText={t.lesson.progressText}
                  onClick={() => activateLesson(t.lesson)}
                />
              ))}
            </div>
          ) : null}
        </section>
      </main>

      <BottomNavigation />
    </div>
  );
}
