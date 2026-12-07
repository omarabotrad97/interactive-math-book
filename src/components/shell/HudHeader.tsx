import { useLocation, useNavigate } from 'react-router-dom';
import { MILESTONE_BADGES } from '../../data/curriculumCatalog';
import { getLessonMapContext } from '../../data/lessonMapsData';
import { computeLevelMeta } from '../../data/reportDiagnostics';
import { useBookStore } from '../../stores/useBookStore';
import { useModalStore } from '../../stores/useModalStore';
import { useToastStore } from '../../stores/useToastStore';
import { useTutorStore } from '../../stores/useTutorStore';
import type { Grade5LessonKey } from '../../types/book';
import { ar } from '../../utils/arabicMath';
import { BidiNumber, HeartsDisplay, Icon, ProgressBar } from '../ui';
import { BookBrandMark } from './BookBrandMark';

const LAB_LABELS: Partial<Record<Grade5LessonKey, { label: string; icon: string }>> = {
  lesson2: { label: 'مختبر المقارنة', icon: 'table' },
  lesson3: { label: 'مختبر العمليات', icon: 'layers' },
  lesson4: { label: 'مختبر الأعداد', icon: 'bridge' },
  lesson5: { label: 'مختبر الجداول', icon: 'table' },
  u2_lesson1: { label: 'مختبر الضرب الذهني', icon: 'sparkle' },
};

/**
 * Responsive application HUD bar displaying level, hearts, lesson progress bar, points,
 * milestone badges, contextual math labs, sound toggle, reset, AI Tutor, and Display Prefs.
 */
export function HudHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const book = useBookStore((s) => s.book);
  const totalPoints = useBookStore((s) => s.totalPoints);
  const testModeEnabled = useBookStore((s) => s.testModeEnabled);
  const toggleMuted = useBookStore((s) => s.toggleMuted);
  const openReport = useModalStore((s) => s.openReport);
  const openPrefs = useModalStore((s) => s.openPrefs);
  const openReset = useModalStore((s) => s.openReset);
  const openBadge = useModalStore((s) => s.openBadge);
  const openTutor = useTutorStore((s) => s.openTutor);
  const showGuide = useToastStore((s) => s.showGuide);

  const l1Ctx = getLessonMapContext('lesson1', book, testModeEnabled);
  const level = computeLevelMeta(book);
  const l1Pct = Math.round((l1Ctx.doneCount / Math.max(1, l1Ctx.totalCount)) * 100);
  const unlockedBadgesCount = MILESTONE_BADGES.filter((b) => book.badges.includes(b.id)).length;

  const lessonRouteMatch = location.pathname.match(/^\/lesson\/(lesson[1-5]|u2_lesson1|unit1_exam)$/);
  const activeLessonKey = (lessonRouteMatch?.[1] as Grade5LessonKey | 'unit1_exam' | undefined) ?? undefined;
  const labMeta =
    activeLessonKey && activeLessonKey !== 'unit1_exam'
      ? LAB_LABELS[activeLessonKey]
      : undefined;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-muted)] bg-[var(--surface-card)]/95 backdrop-blur-sm">
      <section
        aria-label="شريط التنقل والمحطة والتقدم"
        className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4"
      >
        {/* Start: Brand (Mobile/Tablet) & Contextual Back */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/grades')}
            aria-label="كتاب الرياضيات: العودة إلى الصفوف الدراسية"
            className="flex lg:hidden min-h-[var(--touch-min)] items-center gap-2 rounded-[var(--radius-sm)] px-1.5 text-start hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
          >
            <BookBrandMark size={34} />
            <span className="leading-tight">
              <strong className="block font-[family-name:var(--font-heading)] text-[var(--text-md)] font-bold text-[var(--ink-dark)]">
                كتاب الرياضيات
              </strong>
              <small className="hidden text-[var(--text-2xs)] text-[var(--muted)] sm:block">
                الصفوف الدراسية · تعلّم تفاعلي
              </small>
            </span>
          </button>

          {activeLessonKey ? (
            <button
              type="button"
              onClick={() =>
                navigate(activeLessonKey === 'u2_lesson1' ? '/grade/5/u2' : '/grade/5/u1')
              }
              aria-label="العودة إلى الفهرس"
              className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-3 py-1.5 text-[var(--text-xs)] font-bold text-[var(--ink-dark)] hover:bg-[var(--surface-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
            >
              <Icon name="chevronRight" size={16} />
              <span>الفهرس</span>
            </button>
          ) : null}
        </div>

        {/* Center Metrics (Desktop / Tablet) */}
        <div className="hidden md:flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-muted)] px-2.5 py-1.5">
            <Icon name={level.icon} size={18} className="text-[var(--brand-gold)]" />
            <div className="leading-tight">
              <small className="block text-[var(--text-2xs)] text-[var(--muted)]">مستواك</small>
              <strong className="text-[var(--text-xs)] font-bold text-[var(--ink-dark)]">
                {level.name}
              </strong>
            </div>
          </div>

          <div className="flex flex-col items-center rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-muted)] px-2.5 py-1.5">
            <HeartsDisplay hearts={book.hearts} size={16} />
            <small className="mt-0.5 text-[var(--text-2xs)] text-[var(--muted)]">كل محاولة تعلّم</small>
          </div>

          <div className="w-40 space-y-1">
            <div className="flex items-center justify-between text-[var(--text-2xs)] font-bold text-[var(--muted)]">
              <span className="truncate">
                مسارك · <BidiNumber value={l1Ctx.doneCount} />/<BidiNumber value={l1Ctx.totalCount} />
              </span>
              <BidiNumber value={`${l1Pct}%`} className="text-[var(--ink-dark)]" />
            </div>
            <ProgressBar value={l1Pct} size="sm" label="تقدّم المسار الرئيسي" />
          </div>

          {book.streak >= 2 ? (
            <div
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-1 rounded-[var(--radius-pill)] border border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] px-2.5 py-1 text-[var(--text-xs)] font-bold text-[var(--gold-ink)]"
            >
              <Icon name="flame" size={14} />
              <BidiNumber value={book.streak} />
            </div>
          ) : null}
        </div>

        {/* End: Points, Badges & Tool Buttons */}
        <div className="flex items-center gap-1.5">
          <div
            title={`نقاطك: ${ar(totalPoints)}`}
            className="inline-flex min-h-[var(--touch-min)] items-center gap-1 rounded-[var(--radius-pill)] border border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] px-2.5 py-1 text-[var(--text-xs)] font-extrabold text-[var(--gold-ink)]"
          >
            <span className="sr-only">نقاطك:</span>
            <Icon name="star" size={14} className="text-[var(--brand-gold)]" />
            <BidiNumber value={totalPoints} format />
            <span className="hidden sm:inline font-semibold">نقطة</span>
          </div>

          {/* Desktop 4 badges */}
          <div
            role="group"
            aria-label="شارات الإتقان"
            className="hidden xl:inline-flex items-center gap-1"
          >
            {MILESTONE_BADGES.map((b) => {
              const unlocked = book.badges.includes(b.id);
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => openBadge(b, !unlocked)}
                  aria-label={`${b.title}${unlocked ? ' (مكتمل)' : ` (يُفتح عند إنهاء ${b.tag})`}`}
                  title={b.title}
                  className={[
                    'inline-flex min-h-[var(--touch-min)] min-w-[var(--touch-min)] items-center justify-center rounded-[var(--radius-sm)] border transition-colors cursor-pointer',
                    unlocked
                      ? 'border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] text-[var(--gold-ink)]'
                      : 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--muted)] opacity-60 hover:opacity-100',
                  ].join(' ')}
                >
                  <Icon name={b.icon} size={17} />
                </button>
              );
            })}
          </div>

          {/* Mobile compact badge button */}
          <button
            type="button"
            onClick={() => {
              const nextBadge =
                MILESTONE_BADGES.find((b) => !book.badges.includes(b.id)) ?? MILESTONE_BADGES[0];
              openBadge(nextBadge, !book.badges.includes(nextBadge.id));
            }}
            aria-label={`${ar(unlockedBadgesCount)}/4 أوسمة الإتقان`}
            className="xl:hidden inline-flex min-h-[var(--touch-min)] items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-muted)] px-2 text-[var(--text-xs)] font-bold text-[var(--ink-dark)] hover:bg-[var(--surface-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
          >
            <Icon
              name="medal"
              size={16}
              className={unlockedBadgesCount > 0 ? 'text-[var(--brand-gold)]' : 'text-[var(--muted)]'}
            />
            <BidiNumber value={`${unlockedBadgesCount}/4`} />
          </button>

          {labMeta && activeLessonKey ? (
            <button
              type="button"
              onClick={() => navigate(`/lesson/${activeLessonKey}/lab`)}
              className="hidden sm:inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--action-info-border)] bg-[var(--action-info-wash)] px-3 py-1.5 text-[var(--text-xs)] font-bold text-[var(--action-info)] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
            >
              <Icon name={labMeta.icon} size={16} />
              <span>{labMeta.label}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={() =>
              openReport(
                activeLessonKey && activeLessonKey !== 'unit1_exam'
                  ? activeLessonKey
                  : undefined,
              )
            }
            aria-label="تقرير المهارات والشهادة"
            title="تقرير المهارات والشهادة"
            className="hidden sm:inline-flex min-h-[var(--touch-min)] min-w-[var(--touch-min)] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-card)] text-[var(--ink)] hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
          >
            <Icon name="chart" size={18} />
          </button>

          <button
            type="button"
            onClick={() => {
              toggleMuted();
              showGuide(book.muted ? 'تم تشغيل الصوت.' : 'تم كتم الصوت.', 2400, 'info');
            }}
            aria-label={book.muted ? 'تشغيل الصوت' : 'كتم الصوت'}
            aria-pressed={book.muted}
            title={book.muted ? 'تشغيل الصوت' : 'كتم الصوت'}
            className="inline-flex min-h-[var(--touch-min)] min-w-[var(--touch-min)] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-card)] text-[var(--ink)] hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
          >
            <Icon name={book.muted ? 'volumeMute' : 'volume'} size={18} />
          </button>

          <button
            type="button"
            onClick={() => openReset()}
            aria-label="إعادة بدء الكتاب"
            title="إعادة بدء الكتاب"
            className="hidden sm:inline-flex min-h-[var(--touch-min)] min-w-[var(--touch-min)] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-card)] text-[var(--ink)] hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
          >
            <Icon name="refresh" size={18} />
          </button>

          <button
            type="button"
            id="ai-tutor-hud-btn"
            onClick={() => openTutor()}
            aria-label="المعلم الذكي"
            title="المعلم الذكي"
            className="hidden sm:inline-flex min-h-[var(--touch-min)] min-w-[var(--touch-min)] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] text-[var(--brand-primary-dark)] hover:bg-[var(--brand-primary-tint-deep)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
          >
            <Icon name="sparkle" size={18} />
          </button>

          <button
            type="button"
            onClick={openPrefs}
            aria-label="إعدادات العرض: حجم الخط والتباين والحركة"
            title="إعدادات العرض"
            className="inline-flex min-h-[var(--touch-min)] min-w-[var(--touch-min)] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-card)] text-[var(--text-sm)] font-extrabold text-[var(--ink-dark)] hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
          >
            Aa
          </button>
        </div>
      </section>
    </header>
  );
}
