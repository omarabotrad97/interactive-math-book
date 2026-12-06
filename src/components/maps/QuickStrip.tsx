import { useNavigate } from 'react-router-dom';
import { getUnifiedLessonTheme } from '../../data/lessonMapsData';
import { computeCurriculumOverview } from '../../data/curriculumCatalog';
import { GRADE1_LESSONS } from '../../data/grade1Registry';
import { useBookStore } from '../../stores/useBookStore';
import { useModalStore } from '../../stores/useModalStore';
import { ar } from '../../utils/arabicMath';
import { BidiNumber, Icon } from '../ui';

export interface QuickStripProps {
  mode: 'grades' | 'g1' | 'g5_u1' | 'g5_u2';
  activeLessonKey?: string;
}

/**
 * Compact workspace context bar + quick navigation chip strip allowing 1-tap switching
 * between grades, units, and Grade 5 Unit 1 lessons.
 */
export function QuickStrip({ mode, activeLessonKey }: QuickStripProps) {
  const navigate = useNavigate();
  const book = useBookStore((s) => s.book);
  const totalPoints = useBookStore((s) => s.totalPoints);
  const testModeEnabled = useBookStore((s) => s.testModeEnabled);
  const openLessonPicker = useModalStore((s) => s.openLessonPicker);

  const ov = computeCurriculumOverview(book, testModeEnabled);
  const activeTheme = activeLessonKey ? getUnifiedLessonTheme(activeLessonKey) : null;

  return (
    <div className="mb-3 space-y-2.5">
      {/* Compact Header & Lesson Picker Trigger */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-panel)] border border-[var(--border-muted)] bg-[var(--surface-card)] px-3.5 py-2.5 shadow-[var(--shadow-xs)]">
        <div className="min-w-0">
          <strong className="block text-[var(--text-md)] font-bold text-[var(--ink-dark)]">
            {mode === 'g1'
              ? 'الصف الأول الأساسي'
              : mode === 'g5_u2'
                ? 'الصف الخامس · الوحدة 2'
                : mode === 'g5_u1'
                  ? 'الصف الخامس · الوحدة 1'
                  : 'فهرس الصفوف الدراسية'}
          </strong>
          <div className="mt-0.5 flex flex-wrap items-center gap-3 text-[var(--text-xs)] text-[var(--muted)]">
            {mode === 'g1' ? (
              <>
                <span>
                  الشاشات: <BidiNumber value={`${ov.g1.done}/${ov.g1.total}`} />
                </span>
                <span>
                  الإنجاز: <BidiNumber value={`${ov.g1.pct}%`} />
                </span>
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1">
                  <Icon name="flame" size={13} className="text-[var(--brand-gold)]" />
                  <BidiNumber value={book.streak} />
                </span>
                <span className="inline-flex items-center gap-1">
                  <Icon name="star" size={13} className="text-[var(--brand-gold)]" />
                  <BidiNumber value={totalPoints} format />
                </span>
                <span className="inline-flex items-center gap-1">
                  <Icon name="heartOn" size={13} className="text-[var(--red)]" />
                  <BidiNumber value={book.hearts} />
                </span>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={openLessonPicker}
          aria-haspopup="dialog"
          className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-3 py-1.5 text-[var(--text-xs)] font-bold text-[var(--ink-dark)] hover:bg-[var(--surface-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
        >
          <Icon name="layers" size={15} className="text-[var(--brand-primary)]" />
          <span>{activeTheme ? activeTheme.shortLabel : 'تبديل الدرس'}</span>
          <Icon name="chevronDown" size={14} />
        </button>
      </div>

      {/* Horizontal Quick Navigation Strip */}
      <nav
        aria-label="التنقل السريع بين الوحدات والدروس"
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
      >
        <button
          type="button"
          onClick={() => navigate('/grades')}
          className={[
            'inline-flex min-h-[var(--touch-min)] shrink-0 items-center gap-1.5 rounded-[var(--radius-pill)] border px-3 py-1.5 text-[var(--text-xs)] font-bold transition-colors cursor-pointer',
            mode === 'grades' && !activeLessonKey
              ? 'border-[var(--brand-primary-border)] bg-[var(--brand-primary)] text-white'
              : 'border-[var(--border-muted)] bg-[var(--surface-card)] text-[var(--ink-dark)] hover:bg-[var(--surface-muted)]',
          ].join(' ')}
        >
          <Icon name="book" size={14} />
          <span>الصفوف</span>
        </button>

        {mode === 'grades' ? (
          <>
            <button
              type="button"
              onClick={() => navigate('/grade/1')}
              className="inline-flex min-h-[var(--touch-min)] shrink-0 items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--border-muted)] bg-[var(--surface-card)] px-3 py-1.5 text-[var(--text-xs)] font-bold text-[var(--ink-dark)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <BidiNumber value={1} />
              <span>الصف الأول</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/grade/5')}
              className="inline-flex min-h-[var(--touch-min)] shrink-0 items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--border-muted)] bg-[var(--surface-card)] px-3 py-1.5 text-[var(--text-xs)] font-bold text-[var(--ink-dark)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <BidiNumber value={5} />
              <span>الصف الخامس</span>
            </button>
          </>
        ) : mode === 'g1' ? (
          <>
            {GRADE1_LESSONS.map((entry) => (
              <button
                key={entry.curriculumId}
                type="button"
                onClick={() =>
                  navigate(`/g1/${entry.curriculumId.replace('g1_u0_l', 'u0-lesson')}`)
                }
                className="inline-flex min-h-[var(--touch-min)] shrink-0 items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--border-muted)] bg-[var(--surface-card)] px-3 py-1.5 text-[var(--text-xs)] font-bold text-[var(--ink-dark)] hover:bg-[var(--brand-primary-tint)] cursor-pointer"
              >
                <BidiNumber value={entry.num} />
                <span>{entry.shortTitle}</span>
              </button>
            ))}
          </>
        ) : mode === 'g5_u2' ? (
          <>
            <button
              type="button"
              onClick={() => navigate('/grade/5/u2')}
              className="inline-flex min-h-[var(--touch-min)] shrink-0 items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--border-muted)] bg-[var(--surface-card)] px-3 py-1.5 text-[var(--text-xs)] font-bold text-[var(--ink-dark)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <Icon name="layers" size={14} />
              <span>الوحدة 2</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/project/u2')}
              className="inline-flex min-h-[var(--touch-min)] shrink-0 items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--u2-primary-border)] bg-[var(--u2-primary-tint)] px-3 py-1.5 text-[var(--text-xs)] font-bold text-[var(--u2-ink)] hover:brightness-95 cursor-pointer"
            >
              <Icon name={book.unit2ProjectDone ? 'check' : 'map'} size={14} />
              <span>مشروع الوحدة 2</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/lesson/u2_lesson1')}
              className={[
                'inline-flex min-h-[var(--touch-min)] shrink-0 items-center gap-1.5 rounded-[var(--radius-pill)] border px-3 py-1.5 text-[var(--text-xs)] font-bold cursor-pointer',
                activeLessonKey === 'u2_lesson1'
                  ? 'border-[var(--u2-primary)] bg-[var(--u2-primary)] text-white'
                  : 'border-[var(--border-muted)] bg-[var(--surface-card)] text-[var(--ink-dark)] hover:bg-[var(--u2-primary-tint)]',
              ].join(' ')}
            >
              <BidiNumber value={1} />
              <span>الضرب الذهني</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/grade/5/u1')}
              className="inline-flex min-h-[var(--touch-min)] shrink-0 items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--border-muted)] bg-[var(--surface-card)] px-3 py-1.5 text-[var(--text-xs)] font-bold text-[var(--muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <span>الوحدة 1</span>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => navigate('/grade/5/u1')}
              className="inline-flex min-h-[var(--touch-min)] shrink-0 items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--border-muted)] bg-[var(--surface-card)] px-3 py-1.5 text-[var(--text-xs)] font-bold text-[var(--ink-dark)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <Icon name="layers" size={14} />
              <span>الأقسام</span>
            </button>
            {(['lesson1', 'lesson2', 'lesson3', 'lesson4', 'lesson5', 'unit1_exam'] as const).map(
              (lk, idx) => {
                const theme = getUnifiedLessonTheme(lk);
                const m = ov[lk];
                const isActive = activeLessonKey === lk;
                const isDone = m.statusKey === 'completed';
                const isLocked = m.statusKey === 'locked';
                return (
                  <button
                    key={lk}
                    type="button"
                    disabled={isLocked}
                    onClick={() => navigate(`/lesson/${lk}`)}
                    className={[
                      'inline-flex min-h-[var(--touch-min)] shrink-0 items-center gap-1.5 rounded-[var(--radius-pill)] border px-3 py-1.5 text-[var(--text-xs)] font-bold transition-colors cursor-pointer',
                      'disabled:opacity-50 disabled:cursor-not-allowed',
                      isActive
                        ? 'text-white'
                        : isDone
                          ? 'border-[var(--success-border)] bg-[var(--success-wash)] text-[var(--success-ink)]'
                          : 'border-[var(--border-muted)] bg-[var(--surface-card)] text-[var(--ink-dark)] hover:bg-[var(--surface-muted)]',
                    ].join(' ')}
                    style={
                      isActive
                        ? {
                            backgroundColor: theme.bannerBg,
                            borderColor: theme.bannerBorder,
                          }
                        : undefined
                    }
                  >
                    {isLocked ? (
                      <Icon name="lock" size={12} />
                    ) : isDone ? (
                      <Icon name="check" size={12} />
                    ) : (
                      <BidiNumber value={lk === 'unit1_exam' ? ar(21) : idx + 1} />
                    )}
                    <span>{theme.shortLabel}</span>
                  </button>
                );
              },
            )}
          </>
        )}
      </nav>
    </div>
  );
}
