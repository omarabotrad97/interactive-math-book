import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertBanner, LoadingScreen, SecondaryButton } from '../components/ui';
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

  if (status === 'error') {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[var(--canvas-desk)] p-6 text-center">
        <div className="w-full max-w-sm space-y-4 rounded-[var(--radius-panel)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-6 shadow-[var(--shadow-sm)]">
          <AlertBanner tone="error">
            تعذّر تحميل اختبار نهاية الوحدة الأولى.
          </AlertBanner>
          <SecondaryButton onClick={() => navigate('/lesson/unit1_exam')}>
            العودة إلى بوابة الاختبار
          </SecondaryButton>
        </div>
      </div>
    );
  }

  return (
    <LoadingScreen
      title="جارٍ تجهيز اختبار نهاية الوحدة الأولى..."
      onCancel={() => navigate('/lesson/unit1_exam')}
      cancelLabel="العودة إلى بوابة الاختبار"
    />
  );
}
