import { Suspense, lazy } from 'react';
import { useGrade5WorkspaceStore } from '../../stores/useGrade5WorkspaceStore';

const LazyGrade5WorkspaceHost = lazy(() =>
  import('./Grade5WorkspaceHost').then((m) => ({ default: m.Grade5WorkspaceHost })),
);
const LazyComparisonLab = lazy(() =>
  import('./labs/ComparisonLab').then((m) => ({ default: m.ComparisonLab })),
);
const LazyOperationsLab = lazy(() =>
  import('./labs/OperationsLab').then((m) => ({ default: m.OperationsLab })),
);
const LazyNegativeNumbersLab = lazy(() =>
  import('./labs/NegativeNumbersLab').then((m) => ({ default: m.NegativeNumbersLab })),
);
const LazyTableStrategyLab = lazy(() =>
  import('./labs/TableStrategyLab').then((m) => ({ default: m.TableStrategyLab })),
);
const LazyMentalMulLab = lazy(() =>
  import('./labs/MentalMulLab').then((m) => ({ default: m.MentalMulLab })),
);
const LazyUnit2ProjectDialog = lazy(() =>
  import('./labs/Unit2ProjectDialog').then((m) => ({ default: m.Unit2ProjectDialog })),
);

/**
 * Lazy singleton portal that mounts Grade 5 interactive hosts only after
 * the student opens a Grade 5 station, Exit Ticket, or Exam, plus renders
 * all 5 native React Grade 5 Labs and the Unit 2 Project dialog.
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
          ) : activeNativeLab.kind === 'ops' ? (
            <LazyOperationsLab
              initialA={activeNativeLab.a}
              initialB={activeNativeLab.b}
              initialOp={activeNativeLab.op}
              onClose={closeNativeLab}
            />
          ) : activeNativeLab.kind === 'neg' ? (
            <LazyNegativeNumbersLab
              initialMode={activeNativeLab.mode}
              initialValue={activeNativeLab.val}
              onClose={closeNativeLab}
            />
          ) : activeNativeLab.kind === 'table' ? (
            <LazyTableStrategyLab
              initialPreset={activeNativeLab.preset}
              onClose={closeNativeLab}
            />
          ) : activeNativeLab.kind === 'mental' ? (
            <LazyMentalMulLab onClose={closeNativeLab} />
          ) : (
            <LazyUnit2ProjectDialog
              initialTab={activeNativeLab.tab}
              onClose={closeNativeLab}
            />
          )}
        </Suspense>
      ) : null}
    </>
  );
}
