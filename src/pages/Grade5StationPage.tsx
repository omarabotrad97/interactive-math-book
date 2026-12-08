import { Suspense, lazy, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { AlertBanner, LoadingScreen, SecondaryButton } from '../components/ui';

const TableStrategyLab = lazy(() =>
  import('../components/grade5/labs/TableStrategyLab').then((m) => ({
    default: m.TableStrategyLab,
  })),
);
const ComparisonLab = lazy(() =>
  import('../components/grade5/labs/ComparisonLab').then((m) => ({
    default: m.ComparisonLab,
  })),
);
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
  const isNativeReactLab =
    resolvedMode === 'lab' && (lessonKey === 'lesson5' || lessonKey === 'lesson2');
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    if (isNativeReactLab) {
      setStatus('ready');
      return;
    }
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
  }, [isNativeReactLab, lessonKey, stationId, resolvedMode, location.pathname, location.search, navigate]);

  if (isNativeReactLab) {
    const closeLab = () => navigate(`/lesson/${lessonKey}`);
    return (
      <Suspense fallback={<LoadingScreen title="جارٍ تحميل المختبر التفاعلي..." />}>
        {lessonKey === 'lesson5' ? (
          <TableStrategyLab onClose={closeLab} />
        ) : (
          <ComparisonLab onClose={closeLab} />
        )}
      </Suspense>
    );
  }

  if (status === 'ready') {
    return null;
  }

  if (status === 'error') {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[var(--canvas-desk)] p-6 text-center">
        <div className="w-full max-w-sm space-y-4 rounded-[var(--radius-panel)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-6 shadow-[var(--shadow-sm)]">
          <AlertBanner tone="error">
            تعذّر تحميل النشاط التفاعلي. تحقّق من الاتصال وأعد المحاولة.
          </AlertBanner>
          <SecondaryButton onClick={() => navigate(`/lesson/${lessonKey}`)}>
            العودة إلى خريطة الدرس
          </SecondaryButton>
        </div>
      </div>
    );
  }

  return (
    <LoadingScreen
      title="جارٍ تجهيز النشاط التفاعلي..."
      onCancel={() => navigate(`/lesson/${lessonKey}`)}
      cancelLabel="العودة إلى خريطة الدرس"
    />
  );
}
