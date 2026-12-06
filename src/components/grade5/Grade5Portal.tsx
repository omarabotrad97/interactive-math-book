import { Suspense, lazy } from 'react';
import { useGrade5WorkspaceStore } from '../../stores/useGrade5WorkspaceStore';

const LazyGrade5WorkspaceHost = lazy(() =>
  import('./Grade5WorkspaceHost').then((m) => ({ default: m.Grade5WorkspaceHost })),
);

/**
 * Lazy singleton portal that mounts Grade 5 interactive hosts only after
 * the student opens a Grade 5 station, Exit Ticket, Lab, Exam, or Project.
 */
export function Grade5Portal() {
  const mounted = useGrade5WorkspaceStore((s) => s.mounted);
  const active = useGrade5WorkspaceStore((s) => s.active);

  if (!mounted) return null;

  return (
    <div id="g5-workspace-portal" hidden={!active} aria-hidden={!active || undefined}>
      <Suspense fallback={null}>
        <LazyGrade5WorkspaceHost />
      </Suspense>
    </div>
  );
}
