import { useNavigate } from 'react-router-dom';
import {
  GRADE1_U0_CURRICULUM_ITEMS,
  computeCurriculumOverview,
} from '../../data/curriculumCatalog';
import { GRADE1_LESSONS } from '../../data/grade1Registry';
import { useBookStore } from '../../stores/useBookStore';
import { useModalStore } from '../../stores/useModalStore';
import { BidiNumber, Button, DialogModal, Icon, InteractiveCard } from '../ui';

export interface LessonPickerSheetProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Quick curriculum switcher sheet allowing students/teachers to jump between
 * Grade 1 Unit 0 lessons, Grade 5 Unit 1 lessons/exam, and Grade 5 Unit 2.
 */
export function LessonPickerSheet({ open, onClose }: LessonPickerSheetProps) {
  const navigate = useNavigate();
  const book = useBookStore((s) => s.book);
  const testModeEnabled = useBookStore((s) => s.testModeEnabled);
  const openCurriculumInfo = useModalStore((s) => s.openCurriculumInfo);

  const ov = computeCurriculumOverview(book, testModeEnabled);

  const g5Unit1Links = [
    {
      id: 'lesson1',
      title: 'الدرس 1: القيمة المنزلية ضمن الملايين',
      pages: 'ص 8 - 11',
      metrics: ov.lesson1,
      to: '/lesson/lesson1',
    },
    {
      id: 'lesson2',
      title: 'الدرس 2: مقارنة الأعداد وترتيبها',
      pages: 'ص 12 - 15',
      metrics: ov.lesson2,
      to: '/lesson/lesson2',
    },
    {
      id: 'lesson3',
      title: 'الدرس 3: جمع الأعداد الكلية وطرحها',
      pages: 'ص 16 - 19',
      metrics: ov.lesson3,
      to: '/lesson/lesson3',
    },
    {
      id: 'lesson4',
      title: 'الدرس 4: الأعداد السالبة',
      pages: 'ص 20 - 23',
      metrics: ov.lesson4,
      to: '/lesson/lesson4',
    },
    {
      id: 'lesson5',
      title: 'الدرس 5: خطة حل المسألة: أنشئ جدولاً',
      pages: 'ص 24 - 25',
      metrics: ov.lesson5,
      to: '/lesson/lesson5',
    },
    {
      id: 'unit1_exam',
      title: 'اختبار نهاية الوحدة الأولى',
      pages: 'ص 26 - 27',
      metrics: ov.unit1_exam,
      to: '/lesson/unit1_exam',
    },
  ];

  const handleGo = (to: string, locked: boolean, title: string, unlockMessage?: string) => {
    if (locked) {
      onClose();
      openCurriculumInfo({
        item: {
          id: to,
          kicker: 'محتوى مقفل',
          title,
          sub: unlockMessage || 'أكمل الدروس السابقة أولًا بالترتيب لفتح هذا المحتوى.',
          desc: unlockMessage || 'أكمل الدروس السابقة أولًا بالترتيب لفتح هذا المحتوى.',
          duration: 'متسلسل',
          points: 'محفوظة',
          kind: 'درس متدرّج',
        },
        locked: true,
        upcoming: false,
        unlockMessage,
      });
      return;
    }
    onClose();
    navigate(to);
  };

  return (
    <DialogModal
      open={open}
      onClose={onClose}
      title="اختيار الصف أو الوحدة أو الدرس"
      subtitle="انتقل مباشرة بين الصفوف والوحدات والدروس وتابع تقدمك المحفوظ"
      variant="sheet"
      maxWidthClass="max-w-xl"
      footer={
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            className="flex-1"
            onClick={() => {
              onClose();
              navigate('/grades');
            }}
          >
            فهرس الصفوف الكامل
          </Button>
          <Button variant="primary" size="sm" onClick={onClose}>
            إغلاق
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        <section aria-labelledby="lp-g1-heading" className="space-y-2">
          <h3
            id="lp-g1-heading"
            className="text-[var(--text-sm)] font-bold text-[var(--brand-primary-dark)]"
          >
            الصف الأول الأساسي · الوحدة التمهيدية
          </h3>
          <div className="space-y-1.5">
            {GRADE1_LESSONS.map((entry) => {
              const m = ov.g1.lessons[entry.storeKey];
              const meta = GRADE1_U0_CURRICULUM_ITEMS.find((x) => x.id === entry.curriculumId);
              return (
                <InteractiveCard
                  key={entry.curriculumId}
                  padding="sm"
                  onClick={() => {
                    onClose();
                    navigate(`/g1/${entry.curriculumId.replace('g1_u0_l', 'u0-lesson')}`);
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <strong className="block truncate text-[var(--text-sm)] font-bold text-[var(--ink-dark)]">
                        {entry.title}
                      </strong>
                      <small className="text-[var(--text-xs)] text-[var(--muted)]">
                        {meta?.kicker ?? `${entry.defaultTotalSlides} ${entry.unitWord}`}
                      </small>
                    </div>
                    <span className="shrink-0 rounded-[var(--radius-pill)] border border-[var(--border-muted)] bg-[var(--brand-primary-tint)] px-2.5 py-1 text-[var(--text-xs)] font-bold text-[var(--brand-primary-dark)]">
                      <BidiNumber value={`${m?.done ?? 0}/${entry.defaultTotalSlides}`} />
                    </span>
                  </div>
                </InteractiveCard>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="lp-g5-u1-heading" className="space-y-2">
          <h3
            id="lp-g5-u1-heading"
            className="text-[var(--text-sm)] font-bold text-[var(--brand-primary-dark)]"
          >
            الصف الخامس · الوحدة 1: الأعداد جمعها وطرحها
          </h3>
          <div className="space-y-1.5">
            <InteractiveCard
              padding="sm"
              onClick={() => {
                onClose();
                navigate('/project/u1');
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--text-sm)] font-bold text-[var(--ink-dark)]">
                  مشروع الوحدة: الرياضيات والاجتماعيات
                </span>
                <span className="rounded-[var(--radius-pill)] border border-[var(--border-muted)] bg-[var(--surface-muted)] px-2.5 py-1 text-[var(--text-xs)] font-bold text-[var(--ink-slate)]">
                  {ov.project.pct >= 100 ? 'منجز' : 'متاح'}
                </span>
              </div>
            </InteractiveCard>

            {g5Unit1Links.map((item) => {
              const locked = item.metrics.statusKey === 'locked';
              const done = item.metrics.statusKey === 'completed';
              return (
                <InteractiveCard
                  key={item.id}
                  padding="sm"
                  onClick={() =>
                    handleGo(
                      item.to,
                      locked,
                      item.title,
                      'أكمل المحطات السابقة (أو فعّل وضع الاختبار للمعلّم) لفتح هذا الدرس.',
                    )
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <strong className="block truncate text-[var(--text-sm)] font-bold text-[var(--ink-dark)]">
                        {item.title}
                      </strong>
                      <small className="text-[var(--text-xs)] text-[var(--muted)]">
                        {item.pages}
                      </small>
                    </div>
                    <span
                      className={[
                        'inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-pill)] border px-2.5 py-1 text-[var(--text-xs)] font-bold',
                        done
                          ? 'border-[var(--success-border)] bg-[var(--success-wash)] text-[var(--success-ink)]'
                          : locked
                            ? 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--muted)]'
                            : 'border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] text-[var(--brand-primary-dark)]',
                      ].join(' ')}
                    >
                      {locked ? <Icon name="lock" size={12} /> : null}
                      <span>{locked ? 'مقفل' : <BidiNumber value={`${item.metrics.pct}%`} />}</span>
                    </span>
                  </div>
                </InteractiveCard>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="lp-g5-u2-heading" className="space-y-2">
          <h3
            id="lp-g5-u2-heading"
            className="text-[var(--text-sm)] font-bold text-[var(--u2-ink)]"
          >
            الصف الخامس · الوحدة 2: الضرب والقسمة
          </h3>
          <div className="space-y-1.5">
            <InteractiveCard
              padding="sm"
              onClick={() =>
                handleGo(
                  '/project/u2',
                  ov.u2_project.statusKey === 'locked',
                  'مشروع الوحدة: أبحث وأكتشف (الخطوط والشبكية)',
                  'يفتح بعد اجتياز اختبار نهاية الوحدة الأولى (أو تفعيل وضع الاختبار).',
                )
              }
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--text-sm)] font-bold text-[var(--ink-dark)]">
                  مشروع الوحدة 2: أبحث وأكتشف
                </span>
                <span className="rounded-[var(--radius-pill)] border border-[var(--border-muted)] bg-[var(--u2-primary-tint)] px-2.5 py-1 text-[var(--text-xs)] font-bold text-[var(--u2-ink)]">
                  {ov.u2_project.statusKey === 'locked'
                    ? 'مقفل'
                    : ov.u2_project.pct >= 100
                      ? 'منجز'
                      : 'متاح'}
                </span>
              </div>
            </InteractiveCard>

            <InteractiveCard
              padding="sm"
              onClick={() =>
                handleGo(
                  '/lesson/u2_lesson1',
                  ov.u2_lesson1.statusKey === 'locked',
                  'الدرس 1: الضرب الذهني',
                  'يفتح بعد اجتياز اختبار نهاية الوحدة الأولى (أو تفعيل وضع الاختبار).',
                )
              }
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <strong className="block truncate text-[var(--text-sm)] font-bold text-[var(--ink-dark)]">
                    الدرس 1: الضرب الذهني
                  </strong>
                  <small className="text-[var(--text-xs)] text-[var(--muted)]">
                    المضاعفة والتنصيف · ص 30 - 33
                  </small>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-pill)] border border-[var(--u2-primary-border)] bg-[var(--u2-primary-tint)] px-2.5 py-1 text-[var(--text-xs)] font-bold text-[var(--u2-ink)]">
                  {ov.u2_lesson1.statusKey === 'locked' ? (
                    <>
                      <Icon name="lock" size={12} />
                      <span>مقفل</span>
                    </>
                  ) : (
                    <BidiNumber value={`${ov.u2_lesson1.pct}%`} />
                  )}
                </span>
              </div>
            </InteractiveCard>
          </div>
        </section>
      </div>
    </DialogModal>
  );
}
