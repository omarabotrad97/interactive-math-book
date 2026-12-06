import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Search, X } from 'lucide-react';
import {
  buildUnifiedCatalogModel,
  computeCurriculumOverview,
  getResumeLessonInfo,
  normalizeArabicCatalogText,
  type CatalogLessonEntry,
  type CatalogUnitEntry,
} from '../data/curriculumCatalog';
import { GRADE1_LESSONS } from '../data/grade1Registry';
import { CompanionRail } from '../components/maps/CompanionRail';
import { QuickStrip } from '../components/maps/QuickStrip';
import { GradeCard, LessonCard, UnitCard } from '../components/catalog';
import {
  BidiNumber,
  Card,
  Icon,
  PrimaryButton,
  SecondaryButton,
  Tabs,
} from '../components/ui';
import { useBookStore } from '../stores/useBookStore';
import { useModalStore } from '../stores/useModalStore';

/**
 * Interactive Duolingo-inspired Home, Grade, Unit, and Lesson Catalog (`/`, `/grades`, `/grade/:gradeId/:unitId`).
 * Features a focused Welcome/Resume hero card, illustrated `GradeCard`s, expandable `UnitCard`s,
 * unified `LessonCard` items, instant Arabic search, and live Zustand progress.
 */
export function CatalogPage() {
  const { gradeId, unitId } = useParams<{ gradeId?: string; unitId?: string }>();
  const navigate = useNavigate();

  const book = useBookStore((s) => s.book);
  const testModeEnabled = useBookStore((s) => s.testModeEnabled);
  const setCatalog = useBookStore((s) => s.setCatalog);
  const setActiveGrade = useBookStore((s) => s.setActiveGrade);
  const setMapSubView = useBookStore((s) => s.setMapSubView);
  const openCurriculumInfo = useModalStore((s) => s.openCurriculumInfo);

  const [searchQuery, setSearchQuery] = useState('');

  const expandedGrade: 'grade1' | 'grade5' | null =
    gradeId === '1' ? 'grade1' : gradeId === '5' ? 'grade5' : null;
  const expandedUnit: string | null =
    unitId === 'u0'
      ? 'g1_u0'
      : unitId === 'u1'
        ? 'g5_u1'
        : unitId === 'u2'
          ? 'g5_u2'
          : null;

  useEffect(() => {
    const nextGrade = expandedGrade ?? 'grades';
    const nextSubView =
      expandedUnit === 'g1_u0'
        ? 'g1_u0_sections'
        : expandedGrade === 'grade1'
          ? 'g1_units'
          : expandedUnit === 'g5_u1'
            ? 'sections'
            : expandedUnit === 'g5_u2'
              ? 'u2_sections'
              : expandedGrade === 'grade5'
                ? 'units'
                : 'grades';

    if (book.activeGrade !== nextGrade) setActiveGrade(nextGrade);
    if (book.mapSubView !== nextSubView) setMapSubView(nextSubView);
    if (
      book.catalog.expandedGrade !== expandedGrade ||
      book.catalog.expandedUnit !== expandedUnit
    ) {
      setCatalog({ expandedGrade, expandedUnit });
    }
  }, [
    expandedGrade,
    expandedUnit,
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
  const resume = useMemo(
    () => getResumeLessonInfo(book, testModeEnabled, ov),
    [book, testModeEnabled, ov],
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

  const activateUnit = (unit: CatalogUnitEntry, isOpen: boolean) => {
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

    if (isOpen) {
      navigate(unit.gradeId === 'grade1' ? '/grade/1' : '/grade/5');
    } else if (unit.routePath) {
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
            onClick: () => activateUnit(u, false),
          });
        }
      }
    }
    return hits;
  }, [normQ, model]);

  const hasG1Resume = ov.g1.started;
  const hasG5Resume = ov.grade5.done > 0;
  const preferG1Resume = book.activeGrade === 'grade1' || (hasG1Resume && !hasG5Resume);
  const resumeG1Entry =
    GRADE1_LESSONS.find((e) => e.storeKey === ov.g1.lastActiveLesson) ?? GRADE1_LESSONS[0];
  const resumeG1Metrics = ov.g1.lessons[resumeG1Entry.storeKey];
  const resumeG1Idx = ov.g1.lastSlideIndices[resumeG1Entry.storeKey] ?? 0;

  const railScope =
    expandedUnit === 'g5_u2'
      ? 'g5_u2'
      : expandedGrade === 'grade1'
        ? 'g1'
        : expandedGrade === 'grade5'
          ? 'g5_u1'
          : 'grades';

  const stripMode =
    expandedUnit === 'g5_u2'
      ? 'g5_u2'
      : expandedGrade === 'grade1'
        ? 'g1'
        : expandedGrade === 'grade5'
          ? 'g5_u1'
          : 'grades';

  const handleResumeOrStart = () => {
    if (hasG1Resume || hasG5Resume) {
      if (preferG1Resume) {
        navigate(`/g1/${resumeG1Entry.curriculumId.replace('g1_u0_l', 'u0-lesson')}`);
      } else {
        navigate(`/lesson/${resume.key}`);
      }
      return;
    }
    navigate('/g1/u0-lesson1');
  };

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
      <div className="min-w-0 flex-1 space-y-4">
        {expandedGrade ? <QuickStrip mode={stripMode} /> : null}

        {/* Hero Lead Card — One clear eye anchor & CTA */}
        <section
          aria-label="الترحيب ومتابعة التعلّم"
          className="rounded-[var(--radius-panel)] border-2 border-[var(--brand-primary-border)] bg-[var(--surface-card)] p-4 sm:p-5 shadow-[var(--shadow-sm)]"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-1.5">
              <div className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] px-3 py-1 text-[var(--text-xs)] font-extrabold text-[var(--brand-primary-dark)]">
                <Icon name="owl" size={18} />
                <span>رحلتك اليومية في الرياضيات</span>
              </div>
              <h1 className="font-[family-name:var(--font-heading)] text-[var(--text-2xl)] sm:text-[var(--text-3xl)] font-extrabold leading-snug text-[var(--ink-dark)]">
                {hasG1Resume || hasG5Resume
                  ? preferG1Resume
                    ? `تابع درس ${resumeG1Entry.shortTitle}`
                    : `واصل رحلتك: ${resume.title}`
                  : 'اختر صفّك وابدأ التعلّم الممتع'}
              </h1>
              <p className="text-[var(--text-sm)] text-[var(--muted)] leading-relaxed max-w-[46ch]">
                {hasG1Resume || hasG5Resume
                  ? preferG1Resume
                    ? `${resumeG1Entry.unitWord} ${resumeG1Idx + 1} من ${resumeG1Metrics?.total ?? resumeG1Entry.defaultTotalSlides} — خطوة قصيرة وممتعة تثبّت مهارتك.`
                    : `تم إنجاز ${ov.grade5.done} من ${ov.grade5.total} محطات في مسار الصف الخامس.`
                  : 'أنشطة تفاعلية قصيرة بالصوت والرسوم المتحركة، مناسبة للهاتف والتابلت مع حفظ تلقائي للتقدّم.'}
              </p>
            </div>

            <div className="shrink-0">
              <PrimaryButton
                size="lg"
                tone={preferG1Resume || (!hasG1Resume && !hasG5Resume) ? 'emerald' : 'info'}
                fullWidth
                onClick={handleResumeOrStart}
                endIcon={<ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" />}
                className="sm:w-auto sm:min-w-[180px]"
              >
                {hasG1Resume || hasG5Resume ? 'متابعة التعلّم' : 'جرّب الدرس الأول'}
              </PrimaryButton>
            </div>
          </div>
        </section>

        {/* Instant Arabic Catalog Search */}
        <div className="relative">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 start-3.5 flex items-center text-[var(--muted)]"
          >
            <Search className="h-[18px] w-[18px]" />
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ماذا تريد أن تتعلّم؟"
            aria-label="ابحث عن صف أو وحدة أو درس"
            autoComplete="off"
            className="min-h-[var(--control-lg)] w-full rounded-[var(--radius-panel)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] ps-10 pe-12 py-2.5 text-[var(--text-md)] font-bold text-[var(--ink-dark)] shadow-[var(--shadow-xs)] placeholder:font-normal placeholder:text-[var(--muted)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="مسح البحث"
              className="absolute inset-y-0 end-1.5 my-auto inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-sm)] text-[var(--muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {/* Main Unified Catalog Section */}
        <Card id="grades-grid" tone="elevated" padding="md" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-[family-name:var(--font-heading)] text-[var(--text-xl)] font-extrabold text-[var(--ink-dark)]">
              الصفوف والوحدات الدراسية
            </h2>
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
              <div className="space-y-2.5" role="list">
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
              <div className="rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-muted)] p-5 text-center space-y-3">
                <p className="text-[var(--text-md)] font-extrabold text-[var(--ink-dark)]">
                  لم نعثر على نتائج مطابقة لـ «{searchQuery}»
                </p>
                <p className="text-[var(--text-xs)] text-[var(--muted)]">
                  جرّب البحث باسم درس أو مفهوم:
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
            <div className="space-y-2.5" role="tabpanel" aria-label="قائمة المواضيع">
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
          ) : (
            <div className="space-y-3.5" role="tabpanel" aria-label="قائمة الصفوف">
              {model.grades.map((grade) => {
                const isGradeOpen = expandedGrade === grade.id;
                const recommended =
                  book.activeGrade === grade.id ||
                  (book.activeGrade === 'grades' && grade.id === 'grade1');

                return (
                  <GradeCard
                    key={grade.id}
                    gradeId={grade.id as 'grade1' | 'grade5'}
                    gradeNum={grade.num}
                    title={grade.title}
                    subtitle={
                      grade.num === 1
                        ? 'الموقع والاتجاه، العدّ المبكر للأرقام 0–8'
                        : 'الأعداد الكبيرة، العمليات، الأعداد السالبة، والضرب الذهني'
                    }
                    pct={grade.pct}
                    counterLabel={grade.counterLabel}
                    isExpanded={isGradeOpen}
                    isRecommended={recommended}
                    onToggle={() => navigate(isGradeOpen ? '/grades' : grade.routePath)}
                  >
                    {grade.units.map((unit) => {
                      const isUnitOpen = unit.available && expandedUnit === unit.id;
                      const availCount = unit.lessons.filter((l) => l.available).length;

                      return (
                        <UnitCard
                          key={unit.id}
                          title={unit.title}
                          kicker={unit.kicker}
                          available={unit.available}
                          upcoming={unit.upcoming}
                          pct={unit.pct}
                          availableLessonsCount={availCount}
                          isExpanded={isUnitOpen}
                          onToggle={() => activateUnit(unit, isUnitOpen)}
                        >
                          {isUnitOpen && unit.lessons.length
                            ? unit.lessons.map((lesson) => (
                                <LessonCard
                                  key={lesson.id}
                                  title={lesson.title}
                                  kicker={lesson.kicker}
                                  badgeType={lesson.badgeType}
                                  badgeNum={lesson.badgeNum}
                                  available={lesson.available}
                                  pct={lesson.pct}
                                  progressText={lesson.progressText}
                                  onClick={() => activateLesson(lesson)}
                                />
                              ))
                            : null}
                        </UnitCard>
                      );
                    })}
                  </GradeCard>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      <CompanionRail scope={railScope} />
    </div>
  );
}
