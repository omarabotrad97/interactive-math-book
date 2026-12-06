import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { reactRouteToLegacyUrl } from '../utils/legacyUrlResolver';

/**
 * Temporary Strangler-Fig bridge host used during Phases 1-6.
 * Renders unmigrated screens from `./legacy.html` in an isolated document context
 * sharing `localStorage` without interfering with React Router or Zustand state.
 */
export function LegacyBridgeHost() {
  const location = useLocation();

  const targetSrc = useMemo(
    () => reactRouteToLegacyUrl(location.pathname, location.search),
    [location.pathname, location.search],
  );

  return (
    <div className="relative min-h-[100dvh] w-full bg-canvas-desk">
      <iframe
        key={targetSrc}
        src={targetSrc}
        title="كتاب الرياضيات التفاعلي"
        className="block h-[100dvh] w-full border-0 bg-canvas-desk"
        allow="microphone"
      />
    </div>
  );
}
