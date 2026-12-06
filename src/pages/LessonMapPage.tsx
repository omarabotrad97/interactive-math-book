import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  computeWindingOffset,
  getNextLessonTransition,
} from '../../lib/duolingo-nav';
import { UNIT1_CURRICULUM_ITEMS } from '../data/curriculumCatalog';
import {
  getLessonMapContext,
  getUnifiedLessonTheme,
  isLesson2UnlockedState,
  isLesson3UnlockedState,
  isLesson4UnlockedState,
  isLesson5UnlockedState,
  isUnit1ExamUnlockedState,
  isUnit2UnlockedState,
} from '../data/lessonMapsData';
import { CompanionRail } from '../components/maps/CompanionRail';
import { QuickStrip } from '../components/maps/QuickStrip';
import { AlertBanner, BidiNumber, Button, Card, Icon, ProgressBar } from '../components/ui';
import { useBookStore } from '../stores/useBookStore';
import { useModalStore } from '../stores/useModalStore';
import type { Grade5LessonKey } from '../types/book';
import { ar } from '../utils/arabicMath';

const VALID_LESSON_KEYS = new Set<string>([
  'lesson1',
  'lesson2',
  'lesson3',
  'lesson4',
  'lesson5',
  'u2_lesson1',
  'unit1_exam',
]);

const EXAM_SECTIONS = [
  {
    id: 0,
    title: 'القسم الأول: أسئلة الاختيار من متعدد',
    desc: 'تحديد المنزلة والقيمة المنزلية، والمقارنة، والجمع والطرح، والأعداد السالبة.',
    total: 8,
  },
  {
    id: 1,
    title: 'القسم الثاني: المقارنة وإكمال الصيغ',
    desc: 'وضع الرموز (< ، > ، =)، والصيغتين القياسية والتحليلية، والترتيب.',
    total: 7,
  },
  {
    id: 2,
    title: 'القسم الثالث: مسائل التفكير والحل',
    desc: 'مسائل حياتية، وإنشاء جدول منظم، وتبرير الإجابات واختبار الإتقان.',
    total: 6,
  },
];

/**
 * Interactive Lesson Path Map (`/lesson/:lessonKey`) covering Grade 5 Unit 1 Lessons 1-5,
 * Unit 1 Final Exam Hub, and Unit 2 Lesson 1 Mental Multiplication.
 */
export function LessonMapPage() {
  const { lessonKey: rawKey } = useParams<{ lessonKey: string }>();
  const lessonKey =
    rawKey && VALID_LESSON_KEYS.has(rawKey)
      ? (rawKey as Grade5LessonKey | 'unit1_exam')
      : 'lesson1';

  const navigate = useNavigate();
  const book = useBookStore((s) => s.book);
  const testModeEnabled = useBookStore((s) => s.testModeEnabled);
  const setActiveGrade = useBookStore((s) => s.setActiveGrade);
  const setMapSubView = useBookStore((s) => s.setMapSubView);
  const setLastActiveLesson = useBookStore((s) => s.setLastActiveLesson);
  const openStationInfo = useModalStore((s) => s.openStationInfo);
  const openReport = useModalStore((s) => s.openReport);

  const [compactMobile, setCompactMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= 420,
  );
  const frontierRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onResize = () => setCompactMobile(window.innerWidth <= 420);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (book.activeGrade !== 'grade5') setActiveGrade('grade5');
    if (book.mapSubView !== lessonKey) setMapSubView(lessonKey);
    if (lessonKey !== 'unit1_exam' && book.lastActiveLesson !== lessonKey) {
      setLastActiveLesson(lessonKey);
    }
  }, [
    lessonKey,
    book.activeGrade,
    book.mapSubView,
    book.lastActiveLesson,
    setActiveGrade,
    setMapSubView,
    setLastActiveLesson,
  ]);

  const theme = getUnifiedLessonTheme(lessonKey);
  const isUnit2 = lessonKey === 'u2_lesson1';
  const stripMode = isUnit2 ? 'g5_u2' : 'g5_u1';

  const ctx = useMemo(
    () =>
      lessonKey === 'unit1_exam'
        ? null
        : getLessonMapContext(lessonKey, book, testModeEnabled),
    [lessonKey, book, testModeEnabled],
  );

  const nextTransition = useMemo(
    () =>
      lessonKey === 'u2_lesson1' || lessonKey === 'unit1_exam'
        ? null
        : getNextLessonTransition(lessonKey),
    [lessonKey],
  );

  const isNextUnlocked = useMemo(() => {
    if (!nextTransition) return false;
    switch (nextTransition.targetKey) {
      case 'lesson2':
        return isLesson2UnlockedState(book, testModeEnabled);
      case 'lesson3':
        return isLesson3UnlockedState(book, testModeEnabled);
      case 'lesson4':
        return isLesson4UnlockedState(book, testModeEnabled);
      case 'lesson5':
        return isLesson5UnlockedState(book, testModeEnabled);
      case 'unit1_exam':
        return isUnit1ExamUnlockedState(book, testModeEnabled);
      default:
        return true;
    }
  }, [nextTransition, book, testModeEnabled]);

  const lessonPct = ctx
    ? Math.round((ctx.doneCount / Math.max(1, ctx.totalCount)) * 100)
    : 0;

  const examFormal = book.unit1Exam?.formal;
  const answeredFormalCount = Object.keys(examFormal?.answers || {}).length;
  const incompleteLessonsCount = useMemo(() => {
    const keys: Grade5LessonKey[] = ['lesson1', 'lesson2', 'lesson3', 'lesson4', 'lesson5'];
    return keys.filter((k) => {
      const c = getLessonMapContext(k, book, testModeEnabled);
      return c.doneCount < c.totalCount;
    }).length;
  }, [book, testModeEnabled]);

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
      <div className="min-w-0 flex-1 space-y-4">
        <QuickStrip mode={stripMode} activeLessonKey={lessonKey} />

        {/* Sticky Themed Hero Banner */}
        <section
          aria-label="سياق الدرس والتقدم"
          className="rounded-[var(--radius-xl)] border p-4 text-white shadow-[var(--shadow-sm)]"
          style={{
            backgroundColor: theme.bannerBg,
            borderColor: theme.bannerBorder,
          }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <nav aria-label="مسار التنقل" className="flex items-center gap-1.5 text-[var(--text-xs)] text-white/85">
                <button
                  type="button"
                  onClick={() => navigate('/grade/5')}
                  className="hover:underline cursor-pointer"
                >
                  الوحدة <BidiNumber value={isUnit2 ? 2 : 1} />
                </button>
                <span aria-hidden="true">/</span>
                <button
                  type="button"
                  onClick={() => navigate(isUnit2 ? '/grade/5/u2' : '/grade/5/u1')}
                  className="hover:underline cursor-pointer"
                >
                  القسم <BidiNumber value={isUnit2 ? 2 : 1} />
                </button>
                <span aria-hidden="true">/</span>
                <span className="font-bold text-white">{theme.shortLabel}</span>
              </nav>

              <p className="text-[var(--text-xs)] font-semibold text-white/90">
                {ctx
                  ? `${isUnit2 ? 'الوحدة 2 · الدرس 1' : `القسم 1 · الدرس ${ar(theme.num)} من 5`} · المرحلة ${ar(ctx.curStage.num)} — ${ctx.curStage.title}`
                  : 'القسم 1 · التقويم الختامي للوحدة الأولى'}
              </p>

              <h1 className="font-[family-name:var(--font-heading)] text-[var(--text-2xl)] font-bold leading-snug text-white">
                {theme.title}
              </h1>

              <p className="text-[var(--text-xs)] text-white/85">
                الصفحات <BidiNumber value={theme.pages} /> ·{' '}
                {ctx
                  ? ctx.allDone
                    ? 'مكتمل بإتقان'
                    : ctx.doneCount > 0
                      ? `أنجزت ${ar(ctx.doneCount)} من ${ar(ctx.totalCount)}`
                      : 'جاهز للبدء'
                  : examFormal?.passed
                    ? 'مجتاز بنجاح'
                    : 'تقييم شامل مستقل'}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (lessonKey === 'unit1_exam') {
                    navigate('/lesson/unit1_exam/play?mode=formal');
                  } else if (lessonKey === 'lesson1') {
                    navigate('/lesson/lesson1/station/0');
                  } else {
                    navigate(`/bridge?action=lab&lesson=${lessonKey}`);
                  }
                }}
                className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-[var(--radius-sm)] border border-white/30 bg-white/15 px-3 py-1.5 text-[var(--text-xs)] font-bold text-white hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-white cursor-pointer"
              >
                <Icon name="book" size={15} />
                <span>{theme.labLabel}</span>
              </button>
            </div>
          </div>

          {ctx ? (
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] bg-black/15 p-2.5">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex justify-between text-[var(--text-xs)] font-bold text-white/95">
                  <span>تقدّم الدرس</span>
                  <BidiNumber value={`${lessonPct}%`} />
                </div>
                <div
                  role="progressbar"
                  aria-label="نسبة التقدّم في الدرس"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={lessonPct}
                  className="h-2.5 w-full overflow-hidden rounded-[var(--radius-pill)] bg-white/25"
                >
                  <div
                    className="h-full rounded-[var(--radius-pill)] bg-white transition-all duration-300"
                    style={{ width: `${lessonPct}%` }}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/lesson/${lessonKey}/station/${ctx.frontier}`)}
                className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-[var(--radius-sm)] bg-white px-4 py-2 text-[var(--text-sm)] font-extrabold shadow-[var(--shadow-xs)] hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-white cursor-pointer"
                style={{ color: theme.accentText }}
              >
                <span>{ctx.allDone ? 'مراجعة الدرس' : ctx.doneCount > 0 ? 'تابع التعلم' : 'ابدأ التعلم'}</span>
                <Icon name="arrowLeft" size={16} />
              </button>
            </div>
          ) : null}
        </section>

        {/* Unit 1 Final Exam Hub OR Winding Lesson Map */}
        {lessonKey === 'unit1_exam' ? (
          <div className="space-y-4">
            {incompleteLessonsCount > 0 && isUnit1ExamUnlockedState(book, testModeEnabled) ? (
              <AlertBanner tone="warning" icon="info">
                اختبار الوحدة مفتوح عبر وضع الاختبار للمعلّم. لإتقان أفضل يُوصى بمراجعة الدروس المتبقية (
                <BidiNumber value={`${incompleteLessonsCount} من 5`} />).
              </AlertBanner>
            ) : null}

            <Card tone={examFormal?.passed ? 'success' : 'elevated'} padding="lg" className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-[var(--radius-pill)] border border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] px-2.5 py-0.5 text-[var(--text-xs)] font-bold text-[var(--gold-ink)]">
                      التقييم الختامي · ص <BidiNumber value="26 – 27" />
                    </span>
                    <span className="rounded-[var(--radius-pill)] border border-[var(--border-muted)] bg-[var(--surface-muted)] px-2.5 py-0.5 text-[var(--text-xs)] font-bold text-[var(--ink-dark)]">
                      {examFormal?.passed ? 'مجتاز بنجاح' : 'تقييم شامل مستقل'}
                    </span>
                  </div>
                  <h2 className="font-[family-name:var(--font-heading)] text-[var(--text-xl)] font-bold text-[var(--ink-dark)]">
                    الاختبار الشامل المتواصل للوحدة الأولى
                  </h2>
                  <p className="text-[var(--text-sm)] leading-relaxed text-[var(--ink-slate)]">
                    خُض الأسئلة الـ <BidiNumber value={21} /> متواصلة مع تنقل حر ومراجعة قبل التسليم، ثم احصل
                    على تقرير تشخيصي وشهادة الوحدة عند تحقيق <BidiNumber value="80%" /> فأكثر.
                  </p>
                </div>
                <span className="hidden sm:inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] text-[var(--gold-ink)]">
                  <Icon name="shieldCheck" size={28} />
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <Card tone="subtle" padding="sm">
                  <strong className="block text-[var(--text-xl)] font-extrabold text-[var(--ink-dark)]">
                    <BidiNumber value={21} />
                  </strong>
                  <small className="text-[var(--text-xs)] text-[var(--muted)]">سؤالاً من الكتاب</small>
                </Card>
                <Card tone="subtle" padding="sm">
                  <strong className="block text-[var(--text-xl)] font-extrabold text-[var(--brand-primary-dark)]">
                    <BidiNumber
                      value={
                        examFormal && examFormal.attempts > 0
                          ? `${examFormal.bestPct}%`
                          : '80%'
                      }
                    />
                  </strong>
                  <small className="text-[var(--text-xs)] text-[var(--muted)]">
                    {examFormal && examFormal.attempts > 0 ? 'أفضل نتيجة لك' : 'نسبة الاجتياز'}
                  </small>
                </Card>
                <Card tone="subtle" padding="sm">
                  <strong className="block text-[var(--text-xl)] font-extrabold text-[var(--gold-ink)]">
                    <BidiNumber value={answeredFormalCount} /> / <BidiNumber value={21} />
                  </strong>
                  <small className="text-[var(--text-xs)] text-[var(--muted)]">إجابات محفوظة</small>
                </Card>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  variant="primary"
                  size="md"
                  endIcon={<Icon name="arrowLeft" size={16} />}
                  onClick={() =>
                    navigate(
                      `/lesson/unit1_exam/play?mode=formal${answeredFormalCount > 0 ? '&resume=1' : ''}`,
                    )
                  }
                >
                  {examFormal?.status === 'in_progress' && answeredFormalCount > 0
                    ? 'استكمل الاختبار الشامل'
                    : examFormal && examFormal.attempts > 0
                      ? 'إعادة الاختبار الشامل'
                      : 'ابدأ الاختبار الشامل (21 سؤالاً)'}
                </Button>
                {examFormal?.lastResult ? (
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => navigate('/lesson/unit1_exam/play?mode=report')}
                  >
                    {examFormal.passed ? 'عرض التقرير وشهادة الوحدة' : 'عرض تقرير آخر محاولة'}
                  </Button>
                ) : null}
              </div>
            </Card>

            <div className="space-y-2.5">
              <h2 className="font-[family-name:var(--font-heading)] text-[var(--text-lg)] font-bold text-[var(--ink-dark)]">
                أو تدرّب أولاً على أقسام الاختبار الثلاثة
              </h2>
              <div className="grid gap-3 sm:grid-cols-3">
                {EXAM_SECTIONS.map((sec) => {
                  const rec = book.unit1Exam?.sections[sec.id as 0 | 1 | 2];
                  const passedCount = rec?.completed
                    ? sec.total
                    : Math.min(sec.total, rec?.passed?.length ?? 0);
                  const pct = Math.round((passedCount / sec.total) * 100);
                  return (
                    <Card key={sec.id} tone="default" padding="md" className="flex flex-col justify-between gap-3">
                      <div className="space-y-1.5">
                        <strong className="block text-[var(--text-sm)] font-bold text-[var(--ink-dark)]">
                          {sec.title}
                        </strong>
                        <p className="text-[var(--text-xs)] text-[var(--muted)] leading-relaxed">
                          {sec.desc}
                        </p>
                      </div>
                      <div className="space-y-2">
                        <ProgressBar value={pct} showValueText label={`تقدّم القسم ${sec.id + 1}`} size="sm" />
                        <Button
                          variant="secondary"
                          size="sm"
                          fullWidth
                          onClick={() =>
                            navigate(`/lesson/unit1_exam/play?mode=section&section=${sec.id}`)
                          }
                        >
                          {rec?.completed ? 'مراجعة القسم' : 'تدرّب على هذا القسم'}
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          </div>
        ) : ctx ? (
          <div className="space-y-6">
            {ctx.stages.map((stage) => {
              const stNodes = stage.nodeIds
                .map((id) => ctx.nodes[id])
                .filter(Boolean);
              const doneInStage = stNodes.filter((n) => ctx.isCompleted(n.id)).length;
              const isStageDone = stNodes.length > 0 && doneInStage === stNodes.length;
              const isCurrentStage = stage.id === ctx.curStage.id && !ctx.allDone;

              return (
                <section
                  key={stage.id}
                  aria-label={stage.title}
                  className="space-y-4 rounded-[var(--radius-xl)] border border-[var(--border-muted)] bg-[var(--surface-card)] p-4 shadow-[var(--shadow-xs)]"
                >
                  {/* Stage Header Divider */}
                  <header className="flex items-center gap-3">
                    <span className="h-px flex-1 bg-[var(--border-muted)]" aria-hidden="true" />
                    <div
                      className={[
                        'inline-flex items-center gap-2.5 rounded-[var(--radius-pill)] border px-3.5 py-1.5',
                        isStageDone
                          ? 'border-[var(--success-border)] bg-[var(--success-wash)] text-[var(--success-ink)]'
                          : isCurrentStage
                            ? 'border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] text-[var(--brand-primary-dark)]'
                            : 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--ink-slate)]',
                      ].join(' ')}
                    >
                      <span
                        className={[
                          'inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--text-xs)] font-extrabold text-white',
                          isStageDone ? 'bg-[var(--success-ink)]' : 'bg-[var(--brand-primary)]',
                        ].join(' ')}
                      >
                        {isStageDone ? <Icon name="check" size={13} /> : <BidiNumber value={stage.num} />}
                      </span>
                      <div className="text-start leading-tight">
                        <h2 className="text-[var(--text-sm)] font-bold text-[var(--ink-dark)]">
                          {stage.title}
                        </h2>
                        <small className="text-[var(--text-2xs)] text-[var(--muted)]">
                          المرحلة <BidiNumber value={stage.num} /> من <BidiNumber value={ctx.stages.length} />{' '}
                          · <BidiNumber value={`${doneInStage}/${stNodes.length}`} />
                        </small>
                      </div>
                    </div>
                    <span className="h-px flex-1 bg-[var(--border-muted)]" aria-hidden="true" />
                  </header>

                  {/* Winding Path Nodes */}
                  <div className="relative flex flex-col items-center gap-6 py-2">
                    {stNodes.map((node, idx) => {
                      const offset = computeWindingOffset(idx, compactMobile);
                      const completed = ctx.isCompleted(node.id);
                      const unlocked = ctx.isUnlocked(node.id);
                      const isFront = node.id === ctx.frontier && !ctx.allDone;
                      const prog = ctx.getProgress(node.id);
                      const stars = ctx.getStars(node.id);
                      const cleanTitle = node.title.replace(/^\d+\.\s*/, '');

                      return (
                        <div
                          key={node.id}
                          ref={isFront ? frontierRef : undefined}
                          style={{ transform: `translateX(${offset}px)` }}
                          className="relative flex flex-col items-center text-center"
                        >
                          {isFront ? (
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/lesson/${lessonKey}/station/${node.id}`)
                              }
                              className="mb-2 inline-flex min-h-[36px] items-center gap-1 rounded-[var(--radius-pill)] border border-[var(--brand-primary-border)] bg-[var(--surface-card)] px-3.5 py-1 text-[var(--text-xs)] font-extrabold text-[var(--brand-primary-dark)] shadow-[var(--shadow-sm)] hover:bg-[var(--brand-primary-tint)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
                            >
                              <span>{ctx.doneCount > 0 ? 'تابع' : 'ابدأ'}</span>
                            </button>
                          ) : null}

                          <button
                            type="button"
                            onClick={() => openStationInfo(lessonKey, node.id)}
                            aria-current={isFront ? 'step' : undefined}
                            aria-label={`${cleanTitle} — ${completed ? 'مكتملة' : isFront ? 'المحطة الحالية' : unlocked ? 'متاحة' : 'مقفلة'}`}
                            className={[
                              'relative inline-flex h-[74px] w-[74px] items-center justify-center rounded-full border-2 transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer',
                              completed
                                ? 'border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] text-[var(--gold-ink)] shadow-[0_4px_0_0_var(--brand-gold-border)]'
                                : isFront
                                  ? 'text-white shadow-[0_4px_0_0_var(--action-primary-shadow)]'
                                  : unlocked
                                    ? 'border-[var(--brand-primary-border)] bg-[var(--surface-card)] text-[var(--brand-primary)] shadow-[0_4px_0_0_var(--border-neutral)]'
                                    : 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--muted)] opacity-75',
                            ].join(' ')}
                            style={
                              isFront
                                ? {
                                    backgroundColor: theme.bannerBg,
                                    borderColor: theme.bannerBorder,
                                  }
                                : undefined
                            }
                          >
                            {isFront && !node.isGate ? (
                              <svg
                                viewBox="0 0 104 104"
                                aria-hidden="true"
                                className="pointer-events-none absolute -inset-2 h-[86px] w-[86px] -rotate-90"
                              >
                                <circle
                                  cx="52"
                                  cy="52"
                                  r="46"
                                  fill="none"
                                  stroke="var(--border-muted)"
                                  strokeWidth="6"
                                  pathLength={100}
                                />
                                <circle
                                  cx="52"
                                  cy="52"
                                  r="46"
                                  fill="none"
                                  stroke={theme.bannerBg}
                                  strokeWidth="6"
                                  strokeLinecap="round"
                                  pathLength={100}
                                  strokeDasharray={100}
                                  strokeDashoffset={Math.max(0, 100 - prog.pct)}
                                />
                              </svg>
                            ) : null}

                            <Icon
                              name={
                                completed
                                  ? 'check'
                                  : !unlocked
                                    ? 'lock'
                                    : node.icon
                              }
                              size={26}
                            />

                            {completed && !node.isGate ? (
                              <span
                                aria-hidden="true"
                                className="absolute -bottom-2 inline-flex items-center gap-0.5 rounded-[var(--radius-pill)] border border-[var(--brand-gold-border)] bg-[var(--surface-card)] px-1.5 py-0.5"
                              >
                                {[1, 2, 3].map((sIdx) => (
                                  <Icon
                                    key={sIdx}
                                    name={sIdx <= stars ? 'star' : 'starOutline'}
                                    size={11}
                                    className={
                                      sIdx <= stars
                                        ? 'text-[var(--brand-gold)]'
                                        : 'text-[var(--border-soft)]'
                                    }
                                  />
                                ))}
                              </span>
                            ) : null}
                          </button>

                          <div className="mt-2 max-w-[165px] leading-snug">
                            <span className="block text-[var(--text-xs)] font-bold text-[var(--ink-dark)]">
                              {cleanTitle}
                            </span>
                            <small className="text-[var(--text-2xs)] text-[var(--muted)]">
                              {completed
                                ? 'مكتملة'
                                : isFront
                                  ? 'المحطة الحالية'
                                  : unlocked
                                    ? 'متاحة'
                                    : 'مقفلة'}
                            </small>
                          </div>

                          {idx === 1 && isCurrentStage ? (
                            <span
                              aria-hidden="true"
                              className={[
                                'hidden sm:inline-flex absolute top-3 items-center justify-center rounded-full border border-[var(--border-muted)] bg-[var(--surface-card)] p-1.5 shadow-[var(--shadow-xs)]',
                                offset < 0 ? '-end-24' : '-start-24',
                              ].join(' ')}
                            >
                              <Icon name="owl" size={30} />
                            </span>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}

            {/* Next Lesson Transition Card */}
            {nextTransition ? (
              <Card
                tone={ctx.allDone ? 'highlighted' : 'subtle'}
                padding="md"
                className="flex flex-wrap items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <strong className="block text-[var(--text-md)] font-bold text-[var(--ink-dark)]">
                    الخطوة التالية: {nextTransition.title}
                  </strong>
                  <small className="text-[var(--text-xs)] text-[var(--muted)]">
                    {isNextUnlocked
                      ? 'متاح الآن للانتقال المباشر ومتابعة رحلتك'
                      : 'أكمل محطات هذا الدرس لفتح الخطوة التالية بالترتيب'}
                  </small>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openReport(lessonKey)}
                  >
                    عرض تقرير المهارات
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={!isNextUnlocked}
                    endIcon={<Icon name={isNextUnlocked ? 'arrowLeft' : 'lock'} size={15} />}
                    onClick={() => navigate(`/lesson/${nextTransition.targetKey}`)}
                  >
                    {UNIT1_CURRICULUM_ITEMS.find((x) => x.id === nextTransition.targetKey)?.title ??
                      nextTransition.ctaLabel}
                  </Button>
                </div>
              </Card>
            ) : null}
          </div>
        ) : null}

        {/* Floating Jump-to-Current Button */}
        {ctx && !ctx.allDone ? (
          <div className="flex justify-center pt-1">
            <Button
              variant="secondary"
              size="sm"
              startIcon={<Icon name="target" size={16} />}
              onClick={() =>
                frontierRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
              }
            >
              محطتي الحالية (<BidiNumber value={`${ctx.frontier + 1}/${ctx.totalCount}`} />)
            </Button>
          </div>
        ) : null}
      </div>

      <CompanionRail scope={stripMode} activeLessonKey={lessonKey} />
    </div>
  );
}
