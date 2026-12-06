import { useNavigate } from 'react-router-dom';
import { MILESTONE_BADGES } from '../../data/curriculumCatalog';
import { computeLessonDiagnosticReport } from '../../data/reportDiagnostics';
import { useBookStore } from '../../stores/useBookStore';
import { useModalStore } from '../../stores/useModalStore';
import type { Grade5LessonKey } from '../../types/book';
import { AlertBanner, BidiNumber, Button, Card, DialogModal, Icon, ProgressBar } from '../ui';

export interface FinishReportDialogProps {
  open: boolean;
  lessonKeyOverride?: Grade5LessonKey;
  onClose: () => void;
}

/**
 * Unified Student Mastery & Skill Diagnostic Report Modal + Printable Excellence Certificate.
 * Preserves the Independent Mastery Triad dashboard (Progress vs Independence vs Exit Ticket).
 */
export function FinishReportDialog({
  open,
  lessonKeyOverride,
  onClose,
}: FinishReportDialogProps) {
  const navigate = useNavigate();
  const book = useBookStore((s) => s.book);
  const testModeEnabled = useBookStore((s) => s.testModeEnabled);
  const setStudentName = useBookStore((s) => s.setStudentName);
  const resetAllProgress = useBookStore((s) => s.resetAllProgress);
  const openBadge = useModalStore((s) => s.openBadge);

  const report = computeLessonDiagnosticReport(book, testModeEnabled, lessonKeyOverride);
  const isL1 = report.lessonKey === 'lesson1';
  const studentDisplayName =
    book.studentName.trim() || 'بطل/بطلة رحلة الملايين';

  const dateText = (() => {
    try {
      return (
        'التاريخ: ' +
        new Intl.DateTimeFormat('ar-JO-u-nu-latn', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        }).format(new Date())
      );
    } catch {
      return '';
    }
  })();

  const handleOpenExitTicket = () => {
    onClose();
    navigate(`/lesson/${report.lessonKey}/station/${report.exitTargetNodeId}`);
  };

  const handleTrainWeakest = () => {
    const sorted = report.rows
      .slice()
      .sort(
        (a, b) =>
          (a.assessed ? (a.verifiedScore ?? 0) : a.progressPct) -
          (b.assessed ? (b.verifiedScore ?? 0) : b.progressPct),
      );
    const pick = sorted[0];
    onClose();
    if (isL1 && pick) {
      navigate(`/lesson/lesson1/infinite?skill=${encodeURIComponent(pick.key)}`);
    } else if (pick) {
      navigate(`/lesson/${report.lessonKey}/station/${pick.targetNodeId}`);
    } else {
      navigate(`/lesson/${report.lessonKey}`);
    }
  };

  const handleTrainRow = (rowKey: string, targetNodeId: number) => {
    onClose();
    if (isL1) {
      navigate(`/lesson/lesson1/infinite?skill=${encodeURIComponent(rowKey)}`);
    } else {
      navigate(`/lesson/${report.lessonKey}/station/${targetNodeId}`);
    }
  };

  const masteredList = report.rows.filter((r) => r.assessed && r.status === 'متقن');
  const reviewList = report.rows.filter((r) => r.assessed && r.needsReview);
  const independenceRatio = report.totalPassedSteps
    ? Math.round((report.totalIndependent / report.totalPassedSteps) * 100)
    : 0;

  return (
    <DialogModal
      open={open}
      onClose={onClose}
      title={report.title}
      subtitle={report.eyebrow}
      maxWidthClass="max-w-3xl"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              startIcon={<Icon name="printer" size={16} />}
              onClick={() => window.print()}
            >
              طباعة الشهادة
            </Button>
            <Button
              variant="secondary"
              size="sm"
              startIcon={<Icon name="infinity" size={16} />}
              onClick={() => {
                onClose();
                navigate('/lesson/lesson1/infinite');
              }}
            >
              تحدٍّ متجدد
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                resetAllProgress();
                onClose();
                navigate('/grades');
              }}
            >
              العب من جديد
            </Button>
          </div>
          <Button variant="primary" size="sm" onClick={onClose}>
            أكمل التصفح
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <p className="text-[var(--text-sm)] text-[var(--muted)]">{report.subtitle}</p>

        {/* 4 Summary Metrics */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Card tone="subtle" padding="sm" className="text-center">
            <strong className="block text-[var(--text-2xl)] font-extrabold text-[var(--brand-primary-dark)]">
              <BidiNumber value={report.points} format />
            </strong>
            <small className="text-[var(--text-xs)] text-[var(--muted)]">
              {report.statLabels[0]}
            </small>
          </Card>
          <Card tone="subtle" padding="sm" className="text-center">
            <strong className="block text-[var(--text-2xl)] font-extrabold text-[var(--ink-dark)]">
              <BidiNumber value={`${report.doneStations} / ${report.totalStations}`} />
            </strong>
            <small className="text-[var(--text-xs)] text-[var(--muted)]">
              {report.statLabels[1]}
            </small>
          </Card>
          <Card tone="subtle" padding="sm" className="text-center">
            <strong className="block text-[var(--text-2xl)] font-extrabold text-[var(--ink-dark)]">
              <BidiNumber value={report.thirdStatValue} format />
            </strong>
            <small className="text-[var(--text-xs)] text-[var(--muted)]">
              {report.statLabels[2]}
            </small>
          </Card>
          <Card tone="subtle" padding="sm" className="text-center">
            <strong className="block text-[var(--text-2xl)] font-extrabold text-[var(--ink-dark)]">
              <BidiNumber value={report.errorsCount} format />
            </strong>
            <small className="text-[var(--text-xs)] text-[var(--muted)]">
              {report.statLabels[3]}
            </small>
          </Card>
        </div>

        {/* Exit Ticket Callout */}
        <AlertBanner
          tone={report.hasExitTicket ? (report.verifiedScore === 100 ? 'success' : 'warning') : 'info'}
          icon="target"
          title="بطاقة خروج الدرس (التقييم المستقل المعتمد)"
          action={
            <Button variant="primary" size="sm" onClick={handleOpenExitTicket}>
              {report.hasExitTicket
                ? 'عرض أو إعادة التقييم'
                : `بدء التقييم (${report.exitQCount} أسئلة)`}
            </Button>
          }
        >
          {report.hasExitTicket
            ? report.verifiedScore === 100
              ? 'أحسنت! أثبتّ إتقانك لجميع أهداف الدرس بنتيجة 100% دون مساعدة.'
              : `حققت ${report.verifiedScore}% في بطاقة الخروج. يمكنك مراجعة المهارات وإعادة التقييم.`
            : `تنبيه تربوي: مشاهدة المحتوى أو إكمال التدريبات لا يمنح الإتقان التام تلقائيًا. قدّم بطاقة الخروج (${report.exitQCount} أسئلة مستقلة) لاعتماد إتقانك.`}
        </AlertBanner>

        {/* Mastery Triad Dashboard */}
        <div className="grid gap-2.5 sm:grid-cols-3">
          <Card tone="default" padding="sm">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[var(--text-xs)] font-bold text-[var(--muted)]">
                1. التقدم التعليمي
              </span>
              <BidiNumber
                value={`${report.progressPct}%`}
                className="text-[var(--text-sm)] font-extrabold text-[var(--ink-dark)]"
              />
            </div>
            <ProgressBar value={report.progressPct} size="sm" label="نسبة التقدم التعليمي" />
            <p className="mt-1.5 text-[var(--text-xs)] text-[var(--muted)]">
              أنجزت <BidiNumber value={report.doneStations} /> من{' '}
              <BidiNumber value={report.totalStations} /> محطة (
              <BidiNumber value={`${report.totalPassedSteps}/${report.totalStepsAll}`} /> تمرين)
            </p>
          </Card>

          <Card tone="default" padding="sm">
            <div className="mb-1 flex items-center justify-between gap-1">
              <span className="text-[var(--text-xs)] font-bold text-[var(--muted)]">
                2. الاستقلالية
              </span>
              <span className="text-[var(--text-xs)] font-bold text-[var(--brand-primary-dark)]">
                <BidiNumber value={report.totalIndependent} /> مستقل ·{' '}
                <BidiNumber value={report.totalAssisted} /> بمساعدة
              </span>
            </div>
            <ProgressBar value={independenceRatio} size="sm" label="نسبة الحل المستقل" />
            <p className="mt-1.5 text-[var(--text-xs)] text-[var(--muted)]">
              {report.totalAssisted > 0
                ? `استعنت بالمساعدة في ${report.totalAssisted} تمرين؛ يلزم التحقق المستقل.`
                : 'جميع التدريبات المنجزة حُلّت باستقلالية.'}
            </p>
          </Card>

          <Card
            tone={
              report.hasExitTicket
                ? report.verifiedScore === 100
                  ? 'success'
                  : 'warning'
                : 'subtle'
            }
            padding="sm"
          >
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[var(--text-xs)] font-bold">3. الإتقان المعتمد</span>
              <strong className="text-[var(--text-sm)] font-extrabold">
                {report.hasExitTicket ? <BidiNumber value={`${report.verifiedScore}%`} /> : '—'}
              </strong>
            </div>
            <strong className="block text-[var(--text-xs)] font-bold">
              {report.verifiedStatus}
            </strong>
            <p className="mt-1 text-[var(--text-xs)] opacity-90">
              {report.hasExitTicket
                ? report.verifiedScore === 100
                  ? 'أثبتّ إتقان جميع الأهداف بنجاح.'
                  : 'توجد مهارات بحاجة لمراجعة.'
                : 'يتحدد حصرًا باختبار بطاقة الخروج.'}
            </p>
          </Card>
        </div>

        {/* Summary Tags */}
        {report.hasExitTicket ? (
          <div className="grid gap-2 sm:grid-cols-2">
            <Card tone="success" padding="sm">
              <strong className="flex items-center gap-1.5 text-[var(--text-xs)] font-bold">
                <Icon name="check" size={14} />
                <span>المهارات المتقنة ({masteredList.length}):</span>
              </strong>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {masteredList.length ? (
                  masteredList.map((s) => (
                    <span
                      key={s.key}
                      className="rounded-[var(--radius-pill)] bg-[var(--surface-card)] px-2 py-0.5 text-[var(--text-xs)] font-semibold text-[var(--success-ink)] border border-[var(--success-border)]"
                    >
                      {s.name}
                    </span>
                  ))
                ) : (
                  <small className="text-[var(--text-xs)]">لا توجد مهارات متقنة بالكامل بعد</small>
                )}
              </div>
            </Card>
            <Card tone="warning" padding="sm">
              <strong className="flex items-center gap-1.5 text-[var(--text-xs)] font-bold">
                <Icon name="alert" size={14} />
                <span>تحتاج إلى مراجعة ({reviewList.length}):</span>
              </strong>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {reviewList.length ? (
                  reviewList.map((s) => (
                    <span
                      key={s.key}
                      className="rounded-[var(--radius-pill)] bg-[var(--surface-card)] px-2 py-0.5 text-[var(--text-xs)] font-semibold text-[var(--warn-ink)] border border-[var(--warn-border)]"
                    >
                      {s.name} (<BidiNumber value={`${s.verifiedScore ?? 0}%`} />)
                    </span>
                  ))
                ) : (
                  <small className="text-[var(--text-xs)]">جميع المهارات متقنة بنسبة 100%.</small>
                )}
              </div>
            </Card>
          </div>
        ) : null}

        {/* Detailed Skill Breakdown */}
        <section className="space-y-2.5" aria-label={report.skillDiagHeading}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[var(--text-md)] font-bold text-[var(--ink-dark)]">
              {report.skillDiagHeading}
            </h3>
            <Button
              variant="info"
              size="sm"
              startIcon={<Icon name="target" size={15} />}
              onClick={handleTrainWeakest}
            >
              درّبني على المهارة الأضعف
            </Button>
          </div>

          <div className="space-y-2">
            {report.rows.map((row) => (
              <Card key={row.key} tone="default" padding="sm">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong className="text-[var(--text-sm)] font-bold text-[var(--ink-dark)]">
                        {row.name}
                      </strong>
                      <span className="rounded-[var(--radius-pill)] border border-[var(--border-muted)] bg-[var(--surface-muted)] px-2 py-0.5 text-[var(--text-xs)] font-bold text-[var(--ink-slate)]">
                        {row.status}
                        {row.assessed && row.verifiedScore !== null ? (
                          <>
                            {' '}
                            · <BidiNumber value={`${row.verifiedScore}%`} />
                          </>
                        ) : null}
                      </span>
                    </div>
                    <ProgressBar
                      value={row.assessed ? (row.verifiedScore ?? 0) : row.progressPct}
                      size="sm"
                      label={`إتقان ${row.name}`}
                      accent={
                        row.status === 'متقن'
                          ? 'var(--success-ink)'
                          : row.status === 'قيد الإتقان'
                            ? 'var(--brand-gold)'
                            : row.status === 'يحتاج إلى تدريب'
                              ? 'var(--red)'
                              : 'var(--brand-primary)'
                      }
                    />
                    <p className="text-[var(--text-xs)] text-[var(--muted)]">
                      التقدم في التدريب: <BidiNumber value={`${row.progressPct}%`} /> (
                      <BidiNumber value={`${row.passedSteps}/${row.totalSteps}`} /> تمرين ·{' '}
                      <BidiNumber value={row.independentCount} /> مستقل ·{' '}
                      <BidiNumber value={row.assistedCount} /> بمساعدة)
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    startIcon={<Icon name={isL1 ? 'infinity' : 'target'} size={15} />}
                    onClick={() => handleTrainRow(row.key, row.targetNodeId)}
                  >
                    تدريب
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Excellence Certificate */}
        <section className="space-y-2.5" aria-label="شهادة التفوق">
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
            <label
              htmlFor="react-student-name-input"
              className="inline-flex items-center gap-1.5 text-[var(--text-sm)] font-bold text-[var(--ink-dark)]"
            >
              <Icon name="pencil" size={15} />
              <span>اسم بطل/بطلة الأعداد:</span>
            </label>
            <input
              id="react-student-name-input"
              type="text"
              maxLength={40}
              value={book.studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="اكتب اسمك ليظهر في الشهادة..."
              className="min-h-[var(--touch-min)] w-full sm:w-64 rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--surface-card)] px-3 py-2 text-[var(--text-sm)] text-[var(--ink-dark)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]"
            />
          </div>

          <Card tone="highlighted" padding="lg" className="text-center border-[var(--brand-gold-border)]">
            <span className="text-[var(--text-xs)] font-bold text-[var(--gold-ink)]">
              المملكة الأردنية الهاشمية · الرياضيات · الصف الخامس
            </span>
            <h3 className="mt-1 font-[family-name:var(--font-heading)] text-[var(--text-2xl)] font-bold text-[var(--brand-primary-dark)]">
              {report.certTitle}
            </h3>
            <p className="mt-1 text-[var(--text-xs)] text-[var(--muted)]">
              تُمنح هذه الشهادة بفخر إلى
            </p>
            <div className="my-2 text-[var(--text-2xl)] font-extrabold text-[var(--ink-dark)]">
              {studentDisplayName}
            </div>
            <p className="text-[var(--text-xs)] leading-relaxed text-[var(--ink-slate)]">
              {report.hasExitTicket && report.verifiedScore === 100
                ? `أثبت إتقانه التام لجميع أهداف الدرس (${report.certScope}) بنسبة 100% في بطاقة خروج الدرس المعتمدة.`
                : report.hasExitTicket
                  ? `أنجز تدريبات الدرس (${report.certScope}) وحقق نسبة إتقان معتمدة ${report.verifiedScore}% في بطاقة خروج الدرس.`
                  : `أنجز تدريبات الدرس (${report.certScope}) (بانتظار تقديم بطاقة الخروج لاعتماد الإتقان التام).`}
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-2 text-[var(--text-xs)] font-bold text-[var(--ink-slate)]">
              <span className="rounded-[var(--radius-pill)] border border-[var(--border-muted)] bg-[var(--surface-card)] px-2.5 py-1">
                النقاط: <BidiNumber value={report.points} format />
              </span>
              <span className="rounded-[var(--radius-pill)] border border-[var(--border-muted)] bg-[var(--surface-card)] px-2.5 py-1">
                المستوى: {report.levelName}
              </span>
              {dateText ? (
                <span className="rounded-[var(--radius-pill)] border border-[var(--border-muted)] bg-[var(--surface-card)] px-2.5 py-1">
                  {dateText}
                </span>
              ) : null}
            </div>
          </Card>
        </section>

        {/* Lesson 1 Milestone Badges */}
        {isL1 ? (
          <section aria-label="شارات المحطات الإتقانية" className="space-y-2">
            <div className="flex items-center gap-1.5 text-[var(--text-sm)] font-bold text-[var(--ink-dark)]">
              <Icon name="medal" size={17} className="text-[var(--brand-gold)]" />
              <span>شارات المحطات الإتقانية</span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {MILESTONE_BADGES.map((b) => {
                const unlocked = book.badges.includes(b.id);
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => openBadge(b, !unlocked)}
                    className={[
                      'flex flex-col items-center gap-1 rounded-[var(--radius-card)] border p-3 text-center transition-colors cursor-pointer min-h-[var(--touch-min)]',
                      unlocked
                        ? 'border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] text-[var(--gold-ink)]'
                        : 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--muted)] opacity-75 hover:opacity-100',
                    ].join(' ')}
                  >
                    <Icon name={b.icon} size={22} />
                    <strong className="text-[var(--text-xs)] font-bold">{b.title}</strong>
                    <small className="text-[var(--text-2xs)]">
                      {unlocked ? 'مكتمل بإتقان' : b.tag}
                    </small>
                  </button>
                );
              })}
            </div>
          </section>
        ) : null}
      </div>
    </DialogModal>
  );
}
