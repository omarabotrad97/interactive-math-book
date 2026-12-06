import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, Card, Icon } from '../components/ui';
import { UNIT1_CURRICULUM_ITEMS } from '../data/curriculumCatalog';
import {
  deactivateGrade5WorkspaceDom,
  ensureGrade5RuntimeReady,
  setGrade5Navigator,
} from '../grade5/grade5RuntimeAdapter';
import { useAudioFeedback } from '../hooks/useAudioFeedback';
import { useBookStore } from '../stores/useBookStore';
import { useToastStore } from '../stores/useToastStore';

/**
 * Native React page (`/project/:projectId`) handling both Unit 1 Project ("الرياضيات والاجتماعيات")
 * and Unit 2 Project ("الضرب بالخطوط والطريقة الشبكية") without legacy iframe.
 */
export function Grade5ProjectPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const isU2 = projectId === 'u2';

  const unitProjectDone = useBookStore((s) => s.book.unitProjectDone);
  const setBookState = useBookStore((s) => s.setBookState);
  const showGuide = useToastStore((s) => s.showGuide);
  const { playTone } = useAudioFeedback();

  const [u2Status, setU2Status] = useState<'loading' | 'ready' | 'error'>(
    isU2 ? 'loading' : 'ready',
  );

  useEffect(() => {
    if (!isU2) return;
    let disposed = false;
    let navigatedByProject = false;
    setU2Status('loading');

    setGrade5Navigator(
      (targetPath) => {
        navigatedByProject = true;
        navigate(targetPath);
      },
      'u2_lesson1',
    );

    ensureGrade5RuntimeReady(['u2'])
      .then((win) => {
        if (disposed) return;
        const dlg = document.getElementById('u2-project-dialog');
        if (dlg) {
          dlg.removeAttribute('inert');
          dlg.removeAttribute('aria-hidden');
          dlg.addEventListener(
            'close',
            () => {
              setTimeout(() => {
                if (!disposed && !navigatedByProject) {
                  deactivateGrade5WorkspaceDom();
                  navigate('/grade/5/u2');
                }
              }, 20);
            },
            { once: true },
          );
        }
        win.openUnit2Project?.('overview');
        setU2Status('ready');
      })
      .catch((err) => {
        console.error('Failed to mount Unit 2 project:', err);
        if (!disposed) setU2Status('error');
      });

    return () => {
      disposed = true;
      deactivateGrade5WorkspaceDom();
      setGrade5Navigator(null);
    };
  }, [isU2, navigate]);

  if (isU2) {
    if (u2Status === 'ready') return null;
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-canvas-desk p-6 text-center">
        <div className="max-w-sm rounded-[var(--radius-card)] border border-[var(--border-muted)] bg-[var(--surface-card)] px-6 py-5 shadow-[var(--shadow-sm)]">
          <p className="font-[family-name:var(--font-heading)] text-[var(--text-lg)] font-bold text-[var(--brand-primary-dark)]">
            {u2Status === 'error'
              ? 'تعذّر تحميل مشروع الوحدة الثانية.'
              : 'جارٍ تجهيز مشروع الوحدة الثانية...'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/grade/5/u2')}
            className="mt-4 inline-flex min-h-[var(--touch-min)] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-4 py-2 text-[var(--text-sm)] font-bold text-[var(--ink-dark)] hover:bg-[var(--surface-subtle)] cursor-pointer"
          >
            العودة إلى الوحدة الثانية
          </button>
        </div>
      </div>
    );
  }

  const projectItem =
    UNIT1_CURRICULUM_ITEMS.find((item) => item.id === 'project') ?? UNIT1_CURRICULUM_ITEMS[0];

  const handleCompleteUnit1Project = () => {
    setBookState((prev) => ({ ...prev, unitProjectDone: true }));
    playTone(true);
    showGuide('أحسنت! أتممت مشروع الوحدة الأولى (الرياضيات والاجتماعيات) وحصلت على 25 نقطة.', 5000, 'success');
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:py-10">
      <Card tone="elevated" className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] px-3 py-0.5 text-[var(--text-2xs)] font-extrabold text-[var(--gold-ink)]">
              <Icon name="compass" size={14} />
              <span>{projectItem.kicker}</span>
            </span>
            <h1 className="mt-2 font-[family-name:var(--font-heading)] text-[var(--text-2xl)] font-extrabold text-[var(--ink-dark)]">
              {projectItem.title}
            </h1>
          </div>
          <Button
            variant="secondary"
            size="sm"
            startIcon={<Icon name="arrowLeft" size={16} />}
            onClick={() => navigate('/grade/5/u1')}
          >
            الوحدة 1
          </Button>
        </div>

        <p className="text-[var(--text-base)] font-semibold text-[var(--ink)]">{projectItem.sub}</p>
        <p className="text-[var(--text-sm)] leading-relaxed text-[var(--muted)]">{projectItem.desc}</p>

        <div className="rounded-[var(--radius-md)] border border-[var(--border-muted)] bg-[var(--surface-muted)] p-4 text-[var(--text-sm)] text-[var(--ink-dark)]">
          <strong className="block font-extrabold text-[var(--brand-primary-dark)]">
            خطوات تنفيذ المشروع:
          </strong>
          <ul className="mt-2 list-disc space-y-1.5 ps-5 text-[var(--ink)]">
            <li>اختر ثلاث محافظات أردنية واكتب عدد سكانها بالصيغة القياسية.</li>
            <li>اقرأ الأعداد بالصيغة اللفظية مستعينًا بدورات الآحاد والألوف والملايين.</li>
            <li>حلّل عدد سكان إحدى المحافظات بالصيغة التحليلية ثم رتبها تنازليًا.</li>
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Button
            variant="primary"
            onClick={handleCompleteUnit1Project}
            disabled={unitProjectDone}
            startIcon={<Icon name={unitProjectDone ? 'check' : 'star'} size={16} />}
          >
            {unitProjectDone ? 'تم إنجاز المشروع (+25 نقطة)' : 'اعتماد إنجاز المشروع (+25 نقطة)'}
          </Button>
          <Button variant="secondary" onClick={() => navigate('/lesson/lesson1')}>
            الانتقال إلى الدرس 1
          </Button>
        </div>
      </Card>
    </div>
  );
}
