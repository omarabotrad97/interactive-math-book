import { Suspense, lazy, useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { Direction } from 'radix-ui';
import { ErrorBoundary } from './ErrorBoundary';
import { AppShell } from '../components/shell';
import { GlobalOverlaysHost } from '../components/shell/GlobalOverlaysHost';
import { LoadingScreen } from '../components/ui';
import { BridgeRedirectPage } from '../pages/BridgeRedirectPage';
import { resolveLegacyLocation } from '../utils/legacyUrlResolver';

const CatalogPage = lazy(() =>
  import('../pages/CatalogPage').then((m) => ({ default: m.CatalogPage })),
);
const JourneyWorldPage = lazy(() =>
  import('../pages/JourneyWorldPage').then((m) => ({ default: m.JourneyWorldPage })),
);
const LessonMapPage = lazy(() =>
  import('../pages/LessonMapPage').then((m) => ({ default: m.LessonMapPage })),
);
const Grade1LessonPage = lazy(() =>
  import('../pages/Grade1LessonPage').then((m) => ({ default: m.Grade1LessonPage })),
);
const Grade5StationPage = lazy(() =>
  import('../pages/Grade5StationPage').then((m) => ({ default: m.Grade5StationPage })),
);
const Unit1ExamPage = lazy(() =>
  import('../pages/Unit1ExamPage').then((m) => ({ default: m.Unit1ExamPage })),
);
const Grade5ProjectPage = lazy(() =>
  import('../pages/Grade5ProjectPage').then((m) => ({ default: m.Grade5ProjectPage })),
);

function LoadingFallback() {
  return (
    <LoadingScreen
      title="جارٍ تحميل كتاب الرياضيات التفاعلي..."
      subtitle="يتم تحضير الدروس والأنشطة التفاعلية."
    />
  );
}

/**
 * Resolves initial `?view=...`, `?grade=...`, or `#hash` entry URLs into canonical React Router paths.
 */
function LegacyEntryRedirect() {
  const navigate = useNavigate();
  const initialResolution = resolveLegacyLocation(window.location.search, window.location.hash);

  useEffect(() => {
    if (initialResolution && initialResolution.reactPath !== '/') {
      navigate(initialResolution.reactPath, { replace: true });
    }
  }, [initialResolution, navigate]);

  if (initialResolution && initialResolution.reactPath !== '/') {
    return <LoadingFallback />;
  }

  return (
    <AppShell>
      <CatalogPage />
    </AppShell>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <Direction.DirectionProvider dir="rtl">
        <MotionConfig reducedMotion="user">
          <HashRouter>
            <Suspense fallback={<LoadingFallback />}>
              <Routes>
              <Route path="/" element={<LegacyEntryRedirect />} />
              <Route
                path="/grades"
                element={
                  <AppShell>
                    <CatalogPage />
                  </AppShell>
                }
              />
              <Route
                path="/grade/:gradeId"
                element={
                  <AppShell>
                    <CatalogPage />
                  </AppShell>
                }
              />
              <Route
                path="/grade/1/u0"
                element={
                  <AppShell>
                    <JourneyWorldPage />
                  </AppShell>
                }
              />
              <Route
                path="/journey/grade1"
                element={
                  <AppShell>
                    <JourneyWorldPage />
                  </AppShell>
                }
              />
              <Route
                path="/grade/:gradeId/:unitId"
                element={
                  <AppShell>
                    <CatalogPage />
                  </AppShell>
                }
              />
              <Route
                path="/lesson/:lessonKey"
                element={
                  <AppShell>
                    <LessonMapPage />
                  </AppShell>
                }
              />
              <Route path="/lesson/unit1_exam/play" element={<Unit1ExamPage />} />
              <Route
                path="/lesson/:lessonKey/lab"
                element={<Grade5StationPage modeOverride="lab" />}
              />
              <Route
                path="/lesson/:lessonKey/station/:stationId"
                element={<Grade5StationPage modeOverride="station" />}
              />
              <Route
                path="/lesson/lesson1/infinite"
                element={<Grade5StationPage modeOverride="infinite" />}
              />
              <Route path="/project/:projectId" element={<Grade5ProjectPage />} />
              <Route path="/g1/:lessonKey" element={<Grade1LessonPage />} />
              <Route path="/bridge" element={<BridgeRedirectPage />} />
              <Route path="*" element={<Navigate to="/grades" replace />} />
            </Routes>
          </Suspense>
            <GlobalOverlaysHost />
          </HashRouter>
        </MotionConfig>
      </Direction.DirectionProvider>
    </ErrorBoundary>
  );
}
