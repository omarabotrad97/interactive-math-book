import { useNavigate } from 'react-router-dom';
import {
  UNIT1_CURRICULUM_ITEMS,
  computeCurriculumOverview,
} from '../../data/curriculumCatalog';
import { GRADE1_LESSONS } from '../../data/grade1Registry';
import { useBookStore } from '../../stores/useBookStore';
import { useModalStore } from '../../stores/useModalStore';
import { useTutorStore } from '../../stores/useTutorStore';
import type { Grade5LessonKey } from '../../types/book';
import { BidiNumber, Button, Card, Icon, ProgressBar } from '../ui';

export interface CompanionRailProps {
  scope: 'grades' | 'g1' | 'g5_u1' | 'g5_u2';
  activeLessonKey?: string;
}

/**
 * Desktop sidebar companion card stack displaying live student metrics,
 * current unit lesson roadmap, unit progress bar, and AI Tutor / Report shortcuts.
 */
export function CompanionRail({ scope, activeLessonKey }: CompanionRailProps) {
  const navigate = useNavigate();
  const book = useBookStore((s) => s.book);
  const totalPoints = useBookStore((s) => s.totalPoints);
  const testModeEnabled = useBookStore((s) => s.testModeEnabled);
  const openReport = useModalStore((s) => s.openReport);
  const openTutor = useTutorStore((s) => s.openTutor);

  const ov = computeCurriculumOverview(book, testModeEnabled);
  const unitMetrics =
    scope === 'g1'
      ? { pct: ov.g1.pct, done: ov.g1.done, total: ov.g1.total, unitTitle: 'تقدّمك في الوحدة التمهيدية' }
      : scope === 'g5_u2'
        ? { pct: ov.unit2.pct, done: ov.unit2.done, total: ov.unit2.total, unitTitle: 'تقدّمك في الوحدة 2' }
        : { pct: ov.unit1.pct, done: ov.unit1.done, total: ov.unit1.total, unitTitle: 'تقدّمك في الوحدة 1' };

  const activeG5ForReport: Grade5LessonKey | undefined =
    activeLessonKey === 'lesson1' ||
    activeLessonKey === 'lesson2' ||
    activeLessonKey === 'lesson3' ||
    activeLessonKey === 'lesson4' ||
    activeLessonKey === 'lesson5' ||
    activeLessonKey === 'u2_lesson1'
      ? activeLessonKey
      : undefined;

  return (
    <aside
      aria-label="إحصائياتك وخريطة دروس الوحدة"
      className="hidden lg:flex w-[290px] shrink-0 flex-col gap-3"
    >
      {/* Live Stats Card */}
      <Card tone="default" padding="sm">
        <div className="flex items-center justify-around gap-2 text-center">
          <div>
            <span className="inline-flex items-center gap-1 text-[var(--text-md)] font-extrabold text-[var(--ink-dark)]">
              <Icon name="flame" size={17} className="text-[var(--brand-gold)]" />
              <BidiNumber value={book.streak} />
            </span>
            <small className="block text-[var(--text-2xs)] text-[var(--muted)]">السلسلة</small>
          </div>
          <div className="h-7 w-px bg-[var(--border-muted)]" />
          <div>
            <span className="inline-flex items-center gap-1 text-[var(--text-md)] font-extrabold text-[var(--gold-ink)]">
              <Icon name="star" size={17} className="text-[var(--brand-gold)]" />
              <BidiNumber value={totalPoints} format />
            </span>
            <small className="block text-[var(--text-2xs)] text-[var(--muted)]">النقاط</small>
          </div>
          <div className="h-7 w-px bg-[var(--border-muted)]" />
          <div>
            <span className="inline-flex items-center gap-1 text-[var(--text-md)] font-extrabold text-[var(--red)]">
              <Icon name="heartOn" size={17} />
              <BidiNumber value={book.hearts} />
            </span>
            <small className="block text-[var(--text-2xs)] text-[var(--muted)]">القلوب</small>
          </div>
        </div>
      </Card>

      {/* Unit Roadmap Card */}
      <Card tone="default" padding="md">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-[var(--text-sm)] font-extrabold text-[var(--ink-dark)]">
            {scope === 'g1'
              ? 'دروس الوحدة التمهيدية'
              : scope === 'g5_u2'
                ? 'دروس الوحدة 2'
                : 'دروس الوحدة 1'}
          </h2>
          <button
            type="button"
            onClick={() => navigate('/grades')}
            className="inline-flex min-h-[var(--touch-min)] min-w-[var(--touch-min)] items-center rounded-[var(--radius-sm)] px-2.5 text-[var(--text-xs)] font-bold text-[var(--brand-primary)] hover:bg-[var(--brand-primary-tint)] hover:underline focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
          >
            كل الصفوف
          </button>
        </div>

        <div className="space-y-1.5">
          {scope === 'g1' ? (
            GRADE1_LESSONS.map((entry) => {
              const m = ov.g1.lessons[entry.storeKey];
              return (
                <button
                  key={entry.curriculumId}
                  type="button"
                  onClick={() =>
                    navigate(`/g1/${entry.curriculumId.replace('g1_u0_l', 'u0-lesson')}`)
                  }
                  className="flex w-full min-h-[var(--touch-min)] items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-muted)] px-2.5 py-1.5 text-start text-[var(--text-xs)] font-bold text-[var(--ink-dark)] hover:bg-[var(--brand-primary-tint)] cursor-pointer"
                >
                  <span className="truncate">{entry.railLabel}</span>
                  <BidiNumber value={`${m?.pct ?? 0}%`} className="text-[var(--brand-primary-dark)]" />
                </button>
              );
            })
          ) : scope === 'g5_u2' ? (
            <button
              type="button"
              disabled={ov.u2_lesson1.statusKey === 'locked'}
              onClick={() => navigate('/lesson/u2_lesson1')}
              className={[
                'flex w-full min-h-[var(--touch-min)] items-center justify-between gap-2 rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-start text-[var(--text-xs)] font-bold cursor-pointer',
                activeLessonKey === 'u2_lesson1'
                  ? 'border-[var(--u2-primary-border)] bg-[var(--u2-primary-tint)] text-[var(--u2-ink)]'
                  : 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--ink-dark)]',
              ].join(' ')}
            >
              <span className="truncate">الدرس 1: الضرب الذهني</span>
              <BidiNumber value={`${ov.u2_lesson1.pct}%`} />
            </button>
          ) : (
            UNIT1_CURRICULUM_ITEMS.filter((it) => it.id !== 'project').map((it) => {
              const m = (ov as unknown as Record<string, typeof ov.lesson1>)[it.id];
              const isAct = activeLessonKey === it.id;
              const isLocked = m?.statusKey === 'locked';
              return (
                <button
                  key={it.id}
                  type="button"
                  disabled={isLocked}
                  onClick={() => navigate(`/lesson/${it.id}`)}
                  className={[
                    'flex w-full min-h-[var(--touch-min)] items-center justify-between gap-2 rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-start text-[var(--text-xs)] font-bold transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed',
                    isAct
                      ? 'border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] text-[var(--brand-primary-dark)]'
                      : 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--ink-dark)] hover:bg-[var(--surface-subtle)]',
                  ].join(' ')}
                >
                  <span className="truncate">{it.title}</span>
                  <span className="shrink-0">
                    {isLocked ? <Icon name="lock" size={13} /> : <BidiNumber value={`${m?.pct ?? 0}%`} />}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </Card>

      {/* Progress & Quick Actions Card */}
      <Card tone="default" padding="md">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-[var(--text-sm)] font-extrabold text-[var(--ink-dark)]">
            {unitMetrics.unitTitle}
          </h2>
          <BidiNumber
            value={`${unitMetrics.pct}%`}
            className="text-[var(--text-sm)] font-extrabold text-[var(--brand-primary-dark)]"
          />
        </div>
        <ProgressBar value={unitMetrics.pct} label={unitMetrics.unitTitle} />
        <p className="mt-2 text-[var(--text-xs)] text-[var(--muted)]">
          أنجزت <BidiNumber value={unitMetrics.done} /> من <BidiNumber value={unitMetrics.total} /> · واصل
          بخطوات قصيرة يوميًا.
        </p>

        <div className="mt-3 space-y-2">
          <Button
            variant="primary"
            size="sm"
            fullWidth
            startIcon={<Icon name="sparkle" size={16} />}
            onClick={() => openTutor()}
          >
            اسأل المعلم الذكي
          </Button>
          <Button
            variant="secondary"
            size="sm"
            fullWidth
            startIcon={<Icon name="chart" size={16} />}
            onClick={() => openReport(activeG5ForReport)}
          >
            تقرير المهارات
          </Button>
        </div>
      </Card>
    </aside>
  );
}
