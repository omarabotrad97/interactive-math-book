import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  deactivateGrade5WorkspaceDom,
  ensureGrade5RuntimeReady,
  setGrade5Navigator,
  syncLiveTutorContextFromGrade5,
  type Grade5BundleGroup,
} from '../grade5/grade5RuntimeAdapter';
import type { Grade5LessonKey } from '../types/book';

export interface Grade5StationPageProps {
  modeOverride?: 'station' | 'infinite' | 'lab';
}

function normalizeG5LessonKey(raw?: string): Grade5LessonKey {
  if (
    raw === 'lesson1' ||
    raw === 'lesson2' ||
    raw === 'lesson3' ||
    raw === 'lesson4' ||
    raw === 'lesson5' ||
    raw === 'u2_lesson1'
  ) {
    return raw;
  }
  return 'lesson1';
}

function getNeededBundleGroups(lessonKey: Grade5LessonKey): Grade5BundleGroup[] {
  if (lessonKey === 'lesson2') return ['lesson2'];
  if (lessonKey === 'lesson3') return ['lesson3'];
  if (lessonKey === 'lesson4') return ['lesson4'];
  if (lessonKey === 'lesson5') return ['lesson5'];
  if (lessonKey === 'u2_lesson1') return ['u2'];
  return ['lesson1'];
}

/**
 * Native React page hosting Grade 5 interactive learning stations,
 * Exit Ticket assessment, Infinite Practice Mode, and Lesson Labs
 * inside `<Grade5Portal />` with zero iframe overhead.
 */
export function Grade5StationPage({ modeOverride }: Grade5StationPageProps) {
  const { lessonKey: rawLessonKey, stationId } = useParams<{
    lessonKey?: string;
    stationId?: string;
  }>();
  const location = useLocation();
  const navigate = useNavigate();

  const lessonKey = normalizeG5LessonKey(rawLessonKey);
  const resolvedMode =
    modeOverride ?? (location.pathname.endsWith('/infinite') ? 'infinite' : 'station');
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    let disposed = false;
    setStatus('loading');

    const params = new URLSearchParams(location.search);
    const groups = getNeededBundleGroups(lessonKey);

    setGrade5Navigator((targetPath) => navigate(targetPath), lessonKey);

    ensureGrade5RuntimeReady(groups)
      .then((win) => {
        if (disposed) return;

        if (resolvedMode === 'infinite') {
          const skill = params.get('skill') || 'all';
          win.L1Runner?.openInfinite?.(skill) ?? win.startInfiniteMode?.(skill);
        } else if (resolvedMode === 'lab') {
          const onDialogClose = () => {
            if (!disposed) {
              deactivateGrade5WorkspaceDom();
              navigate(`/lesson/${lessonKey}`);
            }
          };
          const prepLabDialog = (dlgId: string) => {
            const dlg = document.getElementById(dlgId);
            if (dlg) {
              dlg.removeAttribute('inert');
              dlg.removeAttribute('aria-hidden');
              dlg.addEventListener('close', onDialogClose, { once: true });
            }
          };
          if (lessonKey === 'lesson2') {
            prepLabDialog('cmp-lab-dialog');
            win.openComparisonLab?.();
          } else if (lessonKey === 'lesson3') {
            prepLabDialog('ops-lab-dialog');
            win.openOperationsLab?.();
          } else if (lessonKey === 'lesson4') {
            prepLabDialog('neg-lab-dialog');
            win.openNegativeNumbersLab?.();
          } else if (lessonKey === 'lesson5') {
            prepLabDialog('table-lab-dialog');
            win.openTableStrategyLab?.();
          } else if (lessonKey === 'u2_lesson1') {
            prepLabDialog('mental-mul-lab-dialog');
            win.openMentalMulLab?.();
          }
        } else {
          const nid = Number(stationId);
          const safeNodeId = Number.isFinite(nid) && nid >= 0 ? Math.trunc(nid) : 0;
          if (lessonKey === 'lesson1') {
            if (safeNodeId === 20) {
              const forceNew = params.get('fresh') === '1';
              win.startExitTicket?.(forceNew);
            } else {
              win.L1Runner?.openNode?.(safeNodeId) ?? win.openNode?.(safeNodeId);
            }
          } else if (lessonKey === 'lesson2') {
            win.L1Runner?.openLesson2Node?.(safeNodeId) ?? win.openLesson2Node?.(safeNodeId);
          } else if (lessonKey === 'lesson3') {
            win.L1Runner?.openLesson3Node?.(safeNodeId) ?? win.openLesson3Node?.(safeNodeId);
          } else if (lessonKey === 'lesson4') {
            win.L1Runner?.openLesson4Node?.(safeNodeId) ?? win.openLesson4Node?.(safeNodeId);
          } else if (lessonKey === 'lesson5') {
            win.L1Runner?.openLesson5Node?.(safeNodeId) ?? win.openLesson5Node?.(safeNodeId);
          } else if (lessonKey === 'u2_lesson1') {
            win.L1Runner?.openU2L1Node?.(safeNodeId) ?? win.openU2L1Node?.(safeNodeId);
          }
        }

        syncLiveTutorContextFromGrade5();
        setStatus('ready');
      })
      .catch((err) => {
        console.error('Failed to mount Grade 5 station:', err);
        if (!disposed) setStatus('error');
      });

    return () => {
      disposed = true;
      deactivateGrade5WorkspaceDom();
      setGrade5Navigator(null);
    };
  }, [lessonKey, stationId, resolvedMode, location.pathname, location.search, navigate]);

  if (status === 'ready') {
    return null;
  }

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-canvas-desk p-6 text-center">
      <div className="max-w-sm rounded-[var(--radius-card)] border border-[var(--border-muted)] bg-[var(--surface-card)] px-6 py-5 shadow-[var(--shadow-sm)]">
        <p className="font-[family-name:var(--font-heading)] text-[var(--text-lg)] font-bold text-[var(--brand-primary-dark)]">
          {status === 'error'
            ? 'تعذّر تحميل النشاط التفاعلي.'
            : 'جارٍ تجهيز النشاط التفاعلي...'}
        </p>
        <button
          type="button"
          onClick={() => navigate(`/lesson/${lessonKey}`)}
          className="mt-4 inline-flex min-h-[var(--touch-min)] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-4 py-2 text-[var(--text-sm)] font-bold text-[var(--ink-dark)] hover:bg-[var(--surface-subtle)] cursor-pointer"
        >
          العودة إلى خريطة الدرس
        </button>
      </div>
    </div>
  );
}
