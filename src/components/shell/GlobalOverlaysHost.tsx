import { Suspense, lazy, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTutorStore } from '../../stores/useTutorStore';
import { Grade5Portal } from '../grade5/Grade5Portal';
import { SharedModalsHost } from '../modals/SharedModalsHost';
import { ToastGuide } from '../ui';

const LazyAiTutorDrawer = lazy(() =>
  import('../tutor/AiTutorDrawer').then((m) => ({ default: m.AiTutorDrawer })),
);

/**
 * Root-level persistent overlays shared across all routes (HUD shells, Grade 1 lessons,
 * Grade 5 interactive stations, Exam & Projects): ToastGuide, SharedModalsHost, LazyAiTutorDrawer,
 * and the lazy-mounted Grade 5 workspace portal.
 */
export function GlobalOverlaysHost() {
  const location = useLocation();
  const tutorOpen = useTutorStore((s) => s.isOpen);
  const syncRoutePath = useTutorStore((s) => s.syncRoutePath);
  const [tutorMounted, setTutorMounted] = useState(tutorOpen);

  useEffect(() => {
    syncRoutePath(location.pathname);
  }, [location.pathname, syncRoutePath]);

  useEffect(() => {
    if (tutorOpen) setTutorMounted(true);
  }, [tutorOpen]);

  return (
    <>
      <Grade5Portal />
      <ToastGuide />
      <SharedModalsHost />
      {tutorMounted ? (
        <Suspense fallback={null}>
          <LazyAiTutorDrawer />
        </Suspense>
      ) : null}
    </>
  );
}
