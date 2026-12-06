import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  deactivateGrade5WorkspaceDom,
  ensureGrade5RuntimeReady,
  setGrade5Navigator,
  syncLiveTutorContextFromGrade5,
} from '../grade5/grade5RuntimeAdapter';

/**
 * Native React route (`/lesson/unit1_exam/play`) hosting the Unit 1 Comprehensive Exam
 * (3 practice sections, 21-question formal exam, filterable diagnostic report,
 * Socratic hint-only AI Tutor mode, and cross-lesson lab launcher).
 */
export function Unit1ExamPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    let disposed = false;
    setStatus('loading');

    const params = new URLSearchParams(location.search);
    const mode = params.get('mode') || 'formal';
    const section = Number(params.get('section') || 0);
    const resume = params.get('resume') === '1';

    setGrade5Navigator((targetPath) => navigate(targetPath), 'unit1_exam');

    ensureGrade5RuntimeReady(['exam', 'lesson2', 'lesson3', 'lesson4', 'lesson5'])
      .then((win) => {
        if (disposed) return;

        if (mode === 'section') {
          win.Unit1ExamEngine?.openSection?.(Number.isFinite(section) ? section : 0);
        } else if (mode === 'report') {
          win.Unit1ExamEngine?.openLastReport?.();
        } else {
          win.Unit1ExamEngine?.openFormalExam?.({ resume });
        }

        syncLiveTutorContextFromGrade5();
        setStatus('ready');
      })
      .catch((err) => {
        console.error('Failed to mount Unit 1 Exam:', err);
        if (!disposed) setStatus('error');
      });

    return () => {
      disposed = true;
      deactivateGrade5WorkspaceDom();
      setGrade5Navigator(null);
    };
  }, [location.search, navigate]);

  if (status === 'ready') {
    return null;
  }

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-canvas-desk p-6 text-center">
      <div className="max-w-sm rounded-[var(--radius-card)] border border-[var(--border-muted)] bg-[var(--surface-card)] px-6 py-5 shadow-[var(--shadow-sm)]">
        <p className="font-[family-name:var(--font-heading)] text-[var(--text-lg)] font-bold text-[var(--brand-primary-dark)]">
          {status === 'error'
            ? 'تعذّر تحميل اختبار نهاية الوحدة الأولى.'
            : 'جارٍ تجهيز اختبار نهاية الوحدة الأولى...'}
        </p>
        <button
          type="button"
          onClick={() => navigate('/lesson/unit1_exam')}
          className="mt-4 inline-flex min-h-[var(--touch-min)] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-4 py-2 text-[var(--text-sm)] font-bold text-[var(--ink-dark)] hover:bg-[var(--surface-subtle)] cursor-pointer"
        >
          العودة إلى بوابة الاختبار
        </button>
      </div>
    </div>
  );
}
