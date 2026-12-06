import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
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
import { Button, Card, Icon, InteractiveCard, ProgressBar, Tabs } from '../components/ui';
import { useBookStore } from '../stores/useBookStore';
import { useModalStore } from '../stores/useModalStore';
import type { Grade5LessonKey } from '../types/book';
import { BidiNumber } from '../components/ui/BidiNumber';

/**
 * Interactive Grade & Curriculum Catalog View (`/`, `/grades`, `/grade/:gradeId`, `/grade/:gradeId/:unitId`).
 * Preserves Grade 1 & Grade 5 cards, Unit drawers, Arabic instant search, Topics view, and quick resume.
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

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
      <div className="min-w-0 flex-1 space-y-4">
        <QuickStrip mode={stripMode} />

        {/* Smart Resume Card */}
        {hasG1Resume || hasG5Resume ? (
          <div>
            <Button
              variant="info"
              size="md"
              fullWidth
              startIcon={<Icon name="arrowLeft" size={18} />}
              onClick={() => {
                if (preferG1Resume) {
                  navigate(
                    `/g1/${resumeG1Entry.curriculumId.replace('g1_u0_l', 'u0-lesson')}`,
                  );
                } else {
                  navigate(`/lesson/${resume.key}`);
                }
              }}
            >
              {preferG1Resume
                ? `متابعة: ${resumeG1Entry.shortTitle} (${resumeG1Entry.unitWord} ${resumeG1Idx + 1} من ${resumeG1Metrics?.total ?? resumeG1Entry.defaultTotalSlides})`
                : `متابعة: ${resume.title}`}
            </Button>
          </div>
        ) : null}

        {/* Instant Arabic Catalog Search */}
        <div className="relative">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 start-3.5 flex items-center text-[var(--muted)]"
          >
            <Icon name="search" size={18} />
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ماذا تريد أن تتعلّم؟"
            aria-label="ابحث عن صف أو وحدة أو درس"
            autoComplete="off"
            className="min-h-[var(--control-lg)] w-full rounded-[var(--radius-panel)] border border-[var(--border-neutral)] bg-[var(--surface-card)] ps-10 pe-11 py-2.5 text-[var(--text-md)] text-[var(--ink-dark)] shadow-[var(--shadow-xs)] placeholder:text-[var(--muted)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="مسح البحث"
              className="absolute inset-y-0 end-1.5 my-auto inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] text-[var(--muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <Icon name="close" size={16} />
            </button>
          ) : null}
        </div>

        {/* Main Unified Catalog Card */}
        <Card id="grades-grid" tone="elevated" padding="md" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-[family-name:var(--font-heading)] text-[var(--text-xl)] font-bold text-[var(--ink-dark)]">
              فهرس الصفوف والوحدات والدروس
            </h1>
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
              <div className="space-y-2" role="list">
                {searchHits.map((hit) => (
                  <InteractiveCard
                    key={hit.id}
                    padding="sm"
                    onClick={hit.onClick}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={[
                            'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] font-extrabold text-white',
                            hit.gradeNum === 1
                              ? 'bg-[var(--brand-primary)]'
                              : 'bg-[var(--action-info)]',
                          ].join(' ')}
                        >
                          <BidiNumber value={hit.gradeNum} />
                        </span>
                        <div className="min-w-0">
                          <strong className="block truncate text-[var(--text-sm)] font-bold text-[var(--ink-dark)]">
                            {hit.title}
                          </strong>
                          <small className="block truncate text-[var(--text-xs)] text-[var(--muted)]">
                            {hit.meta}
                          </small>
                        </div>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-[var(--text-xs)] font-bold text-[var(--ink-slate)]">
                        <span className="rounded-[var(--radius-pill)] border border-[var(--border-muted)] bg-[var(--surface-muted)] px-2.5 py-0.5">
                          {hit.progressText}
                        </span>
                        <Icon name={hit.available ? 'chevronLeft' : 'lock'} size={15} />
                      </span>
                    </div>
                  </InteractiveCard>
                ))}
              </div>
            ) : (
              <div className="rounded-[var(--radius-card)] border border-[var(--border-muted)] bg-[var(--surface-muted)] p-5 text-center space-y-2.5">
                <p className="text-[var(--text-md)] font-bold text-[var(--ink-dark)]">
                  لم نعثر على نتائج مطابقة لـ «{searchQuery}»
                </p>
                <p className="text-[var(--text-xs)] text-[var(--muted)]">
                  جرّب البحث باسم درس أو مفهوم:
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {['الموقع والاتجاه', 'الملايين', 'الضرب الذهني'].map((sug) => (
                    <Button
                      key={sug}
                      variant="secondary"
                      size="sm"
                      onClick={() => setSearchQuery(sug)}
                    >
                      {sug}
                    </Button>
                  ))}
                </div>
              </div>
            )
          ) : book.catalog.tab === 'topics' ? (
            <div className="space-y-2" role="tabpanel" aria-label="قائمة المواضيع">
              {model.topics.map((t) => (
                <InteractiveCard
                  key={t.lesson.id}
                  padding="sm"
                  onClick={() => activateLesson(t.lesson)}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={[
                          'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] font-extrabold text-white',
                          t.gradeNum === 1
                            ? 'bg-[var(--brand-primary)]'
                            : 'bg-[var(--action-info)]',
                        ].join(' ')}
                      >
                        <BidiNumber value={t.gradeNum} />
                      </span>
                      <div className="min-w-0">
                        <strong className="block truncate text-[var(--text-sm)] font-bold text-[var(--ink-dark)]">
                          {t.lesson.title}
                        </strong>
                        <small className="block truncate text-[var(--text-xs)] text-[var(--muted)]">
                          {t.gradeTitle} · {t.unitTitle}
                        </small>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-[var(--text-xs)] font-bold">
                      <span
                        className={[
                          'rounded-[var(--radius-pill)] border px-2.5 py-0.5',
                          t.lesson.pct >= 100
                            ? 'border-[var(--success-border)] bg-[var(--success-wash)] text-[var(--success-ink)]'
                            : 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--ink-slate)]',
                        ].join(' ')}
                      >
                        {t.lesson.progressText}
                      </span>
                      <Icon name="chevronLeft" size={15} className="text-[var(--muted)]" />
                    </span>
                  </div>
                </InteractiveCard>
              ))}
            </div>
          ) : (
            <div className="space-y-3" role="tabpanel" aria-label="قائمة الصفوف">
              {model.grades.map((grade) => {
                const isGradeOpen = expandedGrade === grade.id;
                return (
                  <div
                    key={grade.id}
                    data-grade-card={grade.id}
                    className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-neutral)] bg-[var(--surface-card)]"
                  >
                    <button
                      type="button"
                      data-open-grade={grade.id}
                      aria-expanded={isGradeOpen}
                      aria-controls={`units-drawer-${grade.id}`}
                      onClick={() =>
                        navigate(isGradeOpen ? '/grades' : grade.routePath)
                      }
                      className="flex w-full min-h-[72px] items-center gap-3 p-3.5 text-start transition-colors hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--focus-ring)] cursor-pointer"
                    >
                      <span
                        className={[
                          'inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-md)] text-[var(--text-2xl)] font-extrabold text-white shadow-[var(--shadow-xs)]',
                          grade.num === 1
                            ? 'bg-[var(--brand-primary)]'
                            : 'bg-[var(--action-info)]',
                        ].join(' ')}
                      >
                        <BidiNumber value={grade.num} />
                      </span>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <strong className="font-[family-name:var(--font-heading)] text-[var(--text-lg)] font-bold text-[var(--ink-dark)]">
                            {grade.title}
                          </strong>
                          <Icon
                            name={isGradeOpen ? 'chevronDown' : 'chevronLeft'}
                            size={18}
                            className="text-[var(--ink-slate)]"
                          />
                        </div>

                        <div className="flex items-center gap-2.5">
                          <div className="min-w-0 flex-1">
                            <ProgressBar
                              value={grade.pct}
                              size="sm"
                              label={`تقدّم ${grade.title}`}
                              accent={
                                grade.num === 1 ? 'var(--brand-primary)' : 'var(--action-info)'
                              }
                            />
                          </div>
                          <span className="shrink-0 text-[var(--text-xs)] font-bold text-[var(--ink-slate)]">
                            <BidiNumber value={grade.counterLabel} />
                          </span>
                          <Icon
                            name="trophy"
                            size={16}
                            className={
                              grade.pct >= 100
                                ? 'text-[var(--brand-gold)]'
                                : 'text-[var(--border-soft)]'
                            }
                          />
                        </div>
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isGradeOpen ? (
                        <motion.div
                          id={`units-drawer-${grade.id}`}
                          role="region"
                          aria-label={`وحدات ${grade.title}`}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.16 }}
                          className="space-y-2.5 border-t border-[var(--border-muted)] bg-[var(--surface-muted)] p-3"
                        >
                          {grade.units.map((unit) => {
                            const isUnitOpen = unit.available && expandedUnit === unit.id;
                            const availCount = unit.lessons.filter((l) => l.available).length;
                            return (
                              <div
                                key={unit.id}
                                className="overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-card)]"
                              >
                                <button
                                  type="button"
                                  aria-expanded={unit.available ? isUnitOpen : undefined}
                                  onClick={() => activateUnit(unit, isUnitOpen)}
                                  className={[
                                    'flex w-full min-h-[var(--touch-min)] items-center justify-between gap-2 px-3 py-2.5 text-start transition-colors hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--focus-ring)] cursor-pointer',
                                    !unit.available ? 'opacity-75' : '',
                                  ].join(' ')}
                                >
                                  <div className="min-w-0">
                                    <span className="block text-[var(--text-sm)] font-bold text-[var(--ink-dark)]">
                                      {unit.title}
                                    </span>
                                    <small className="text-[var(--text-xs)] text-[var(--muted)]">
                                      {unit.kicker}
                                    </small>
                                  </div>
                                  <span className="inline-flex shrink-0 items-center gap-1.5 text-[var(--text-xs)] font-bold">
                                    {unit.available ? (
                                      <>
                                        <span className="rounded-[var(--radius-pill)] border border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] px-2.5 py-0.5 text-[var(--brand-primary-dark)]">
                                          {unit.pct > 0 ? (
                                            <BidiNumber value={`${unit.pct}%`} />
                                          ) : (
                                            `${availCount} متاح`
                                          )}
                                        </span>
                                        <Icon
                                          name={isUnitOpen ? 'chevronDown' : 'chevronLeft'}
                                          size={16}
                                        />
                                      </>
                                    ) : (
                                      <>
                                        <span className="rounded-[var(--radius-pill)] border border-[var(--border-muted)] bg-[var(--surface-muted)] px-2.5 py-0.5 text-[var(--muted)]">
                                          {unit.upcoming ? 'قريباً' : 'مقفل'}
                                        </span>
                                        <Icon name="lock" size={14} className="text-[var(--muted)]" />
                                      </>
                                    )}
                                  </span>
                                </button>

                                {isUnitOpen && unit.lessons.length ? (
                                  <div className="space-y-1.5 border-t border-[var(--border-muted)] bg-[var(--canvas-desk)] p-2.5">
                                    {unit.lessons.map((lesson) => (
                                      <InteractiveCard
                                        key={lesson.id}
                                        padding="sm"
                                        onClick={() => activateLesson(lesson)}
                                      >
                                        <div className="flex items-center justify-between gap-2">
                                          <div className="flex min-w-0 items-center gap-2.5">
                                            <span
                                              className={[
                                                'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-chip)] text-[var(--text-xs)] font-extrabold',
                                                lesson.available
                                                  ? 'bg-[var(--brand-primary-tint)] text-[var(--brand-primary-dark)] border border-[var(--brand-primary-border)]'
                                                  : 'bg-[var(--surface-muted)] text-[var(--muted)] border border-[var(--border-muted)]',
                                              ].join(' ')}
                                            >
                                              {lesson.badgeType === 'project' ? (
                                                <Icon name="map" size={15} />
                                              ) : lesson.badgeType === 'exam' ? (
                                                <Icon name="shieldCheck" size={15} />
                                              ) : lesson.badgeType === 'locked' ? (
                                                <Icon name="lock" size={14} />
                                              ) : (
                                                <BidiNumber value={lesson.badgeNum} />
                                              )}
                                            </span>
                                            <div className="min-w-0">
                                              <strong className="block truncate text-[var(--text-sm)] font-bold text-[var(--ink-dark)]">
                                                {lesson.title}
                                              </strong>
                                              <small className="text-[var(--text-2xs)] text-[var(--muted)]">
                                                {lesson.kicker}
                                              </small>
                                            </div>
                                          </div>
                                          <span className="inline-flex shrink-0 items-center gap-1.5 text-[var(--text-xs)] font-bold">
                                            <span
                                              className={[
                                                'rounded-[var(--radius-pill)] border px-2 py-0.5',
                                                lesson.pct >= 100
                                                  ? 'border-[var(--success-border)] bg-[var(--success-wash)] text-[var(--success-ink)]'
                                                  : 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--ink-slate)]',
                                              ].join(' ')}
                                            >
                                              {lesson.progressText}
                                            </span>
                                            <Icon
                                              name={lesson.available ? 'chevronLeft' : 'lock'}
                                              size={14}
                                              className="text-[var(--muted)]"
                                            />
                                          </span>
                                        </div>
                                      </InteractiveCard>
                                    ))}
                                  </div>
                                ) : null}
                              </div>
                            );
                          })}
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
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
