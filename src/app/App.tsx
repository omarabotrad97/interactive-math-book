import { Suspense, useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ErrorBoundary } from './ErrorBoundary';
import { LegacyBridgeHost } from '../legacy-bridge/LegacyBridgeHost';
import { resolveLegacyLocation } from '../utils/legacyUrlResolver';

function LegacyEntryRedirect() {
  const navigate = useNavigate();

  useEffect(() => {
    const resolved = resolveLegacyLocation(window.location.search, window.location.hash);
    if (resolved) {
      navigate(resolved.reactPath, { replace: true });
    }
  }, [navigate]);

  return <LegacyBridgeHost />;
}

function LoadingFallback() {
  return (
    <div
      dir="rtl"
      className="flex min-h-[100dvh] items-center justify-center bg-canvas-desk p-6 text-sm font-bold text-ink-muted"
      role="status"
      aria-live="polite"
    >
      جارٍ تجهيز الشاشة التعليمية…
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <HashRouter>
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              <Route path="/" element={<LegacyEntryRedirect />} />
              <Route path="/grades" element={<LegacyBridgeHost />} />
              <Route path="/grade/:gradeId" element={<LegacyBridgeHost />} />
              <Route path="/grade/:gradeId/:unitId" element={<LegacyBridgeHost />} />
              <Route path="/lesson/:lessonKey" element={<LegacyBridgeHost />} />
              <Route path="/lesson/:lessonKey/station/:stationId" element={<LegacyBridgeHost />} />
              <Route path="/g1/:lessonKey" element={<LegacyBridgeHost />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </HashRouter>
      </MotionConfig>
    </ErrorBoundary>
  );
}

export default App;
