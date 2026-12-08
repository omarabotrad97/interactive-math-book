import { Suspense, lazy } from 'react';
import { useGrade5WorkspaceStore } from '../../stores/useGrade5WorkspaceStore';

const LazyGrade5WorkspaceHost = lazy(() =>
  import('./Grade5WorkspaceHost').then((m) => ({ default: m.Grade5WorkspaceHost })),
);
const LazyComparisonLab = lazy(() =>
  import('./labs/ComparisonLab').then((m) => ({ default: m.ComparisonLab })),
);
const LazyTableStrategyLab = lazy(() =>
  import('./labs/TableStrategyLab').then((m) => ({ default: m.TableStrategyLab })),
);

/**
 * Lazy singleton portal that mounts Grade 5 interactive hosts only after
 * the student opens a Grade 5 station, Exit Ticket, Lab, Exam, or Project,
 * plus renders native React Grade 5 lab overlays invoked from inside stations.
 */
export function Grade5Portal() {
  const mounted = useGrade5WorkspaceStore((s) => s.mounted);
  const active = useGrade5WorkspaceStore((s) => s.active);
  const activeNativeLab = useGrade5WorkspaceStore((s) => s.activeNativeLab);
  const closeNativeLab = useGrade5WorkspaceStore((s) => s.closeNativeLab);

  return (
    <>
      {mounted ? (
        <div id="g5-workspace-portal" hidden={!active} aria-hidden={!active || undefined}>
          <Suspense fallback={null}>
            <LazyGrade5WorkspaceHost />
          </Suspense>
        </div>
      ) : null}

      {activeNativeLab ? (
        <Suspense fallback={null}>
          {activeNativeLab.kind === 'compare' ? (
            <LazyComparisonLab
              initialA={activeNativeLab.a}
              initialB={activeNativeLab.b}
              onClose={closeNativeLab}
            />
          ) : (
            <LazyTableStrategyLab
              initialPreset={activeNativeLab.preset}
              onClose={closeNativeLab}
            />
          )}
        </Suspense>
      ) : null}
    </>
  );
}
