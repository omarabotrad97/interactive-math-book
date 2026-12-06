import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useBookStore } from '../stores/useBookStore';
import { reactRouteToLegacyUrl } from '../utils/legacyUrlResolver';

type LegacyWindow = Window & {
  state?: { viewMode?: string; mapSubView?: string };
  updateViewDom?: (...args: unknown[]) => unknown;
  closeGrade1Lesson?: (...args: unknown[]) => unknown;
  showDuolingoMap?: (...args: unknown[]) => unknown;
  openNode?: (id: number) => void;
  openLesson2Node?: (id: number) => void;
  openLesson3Node?: (id: number) => void;
  openLesson4Node?: (id: number) => void;
  openLesson5Node?: (id: number) => void;
  openU2L1Node?: (id: number) => void;
  openComparisonLab?: () => void;
  openOperationsLab?: () => void;
  openNegativeNumbersLab?: () => void;
  openTableStrategyLab?: () => void;
  openMentalMulLab?: () => void;
  openUnit2Project?: (tab?: string) => void;
  showCurriculumSheet?: (id: string) => void;
  startInfiniteMode?: (skill?: string) => void;
  exitInfiniteMode?: () => void;
  openAiTutor?: () => void;
  Unit1ExamEngine?: {
    openFormalExam?: (opts?: { resume?: boolean }) => void;
    openSection?: (id: number) => void;
    openLastReport?: () => void;
  };
};

/**
 * Strangler-Fig bridge host rendering unmigrated interactive lessons, labs, and AI Tutor
 * in a same-origin `./legacy.html` iframe while synchronizing `localStorage` and React return paths.
 */
export function LegacyBridgeHost() {
  const location = useLocation();
  const navigate = useNavigate();
  const refreshFromStorage = useBookStore((s) => s.refreshFromStorage);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const targetSrc = useMemo(
    () => reactRouteToLegacyUrl(location.pathname, location.search),
    [location.pathname, location.search],
  );

  const returnTarget = useMemo(() => {
    if (location.pathname.startsWith('/g1/')) return '/grade/1/u0';
    if (location.pathname.startsWith('/project/u2')) return '/grade/5/u2';
    if (location.pathname.startsWith('/project/u1')) return '/grade/5/u1';
    const lessonStation = location.pathname.match(/^\/lesson\/([^/]+)/);
    if (lessonStation?.[1]) return `/lesson/${lessonStation[1]}`;
    return '/grades';
  }, [location.pathname]);

  const handleReturnToReact = useCallback(() => {
    refreshFromStorage();
    if (window.history.length > 1 && location.pathname === '/bridge') {
      navigate(-1);
    } else {
      navigate(returnTarget);
    }
  }, [refreshFromStorage, navigate, returnTarget, location.pathname]);

  const observerRef = useRef<MutationObserver | null>(null);

  const handleIframeLoad = useCallback(() => {
    const win = iframeRef.current?.contentWindow as LegacyWindow | null | undefined;
    if (!win || !win.document?.body) return;

    observerRef.current?.disconnect();
    let returned = false;
    const triggerReturn = () => {
      if (returned) return;
      returned = true;
      observerRef.current?.disconnect();
      observerRef.current = null;
      setTimeout(() => handleReturnToReact(), 80);
    };

    const bodyEl = win.document.body;
    let wasInLessonView = Boolean(bodyEl.dataset.view && bodyEl.dataset.view !== 'map');
    const obs = new MutationObserver(() => {
      const curView = bodyEl.dataset.view || 'map';
      if (curView !== 'map') {
        wasInLessonView = true;
      } else if (wasInLessonView && curView === 'map') {
        wasInLessonView = false;
        triggerReturn();
      }
    });
    obs.observe(bodyEl, { attributes: true, attributeFilter: ['data-view'] });
    observerRef.current = obs;

    if (typeof win.showDuolingoMap === 'function') {
      const origShowMap = win.showDuolingoMap.bind(win);
      win.showDuolingoMap = (...args: unknown[]) => {
        const res = origShowMap(...args);
        triggerReturn();
        return res;
      };
    }

    if (typeof win.exitInfiniteMode === 'function') {
      const origExitInf = win.exitInfiniteMode.bind(win);
      win.exitInfiniteMode = () => {
        origExitInf();
        triggerReturn();
      };
    }

    // Dispatch temporary bridge actions cleanly on same-origin load
    const queryPart = targetSrc.split('?')[1]?.split('#')[0] || '';
    const params = new URLSearchParams(queryPart);
    const action = params.get('bridgeAction');

    if (!action) {
      // Ensure L1 station deep links mount cleanly if needed
      const l1StationMatch = location.pathname.match(/^\/lesson\/lesson1\/station\/(\d+)$/);
      if (l1StationMatch && bodyEl.dataset.view === 'map' && typeof win.openNode === 'function') {
        setTimeout(() => win.openNode?.(Number(l1StationMatch[1])), 80);
      }
      return;
    }

    setTimeout(() => {
      if (action === 'station') {
        const lesson = params.get('lesson');
        const station = Number(params.get('station') || 0);
        if (lesson === 'lesson2') win.openLesson2Node?.(station);
        else if (lesson === 'lesson3') win.openLesson3Node?.(station);
        else if (lesson === 'lesson4') win.openLesson4Node?.(station);
        else if (lesson === 'lesson5') win.openLesson5Node?.(station);
        else if (lesson === 'u2_lesson1') win.openU2L1Node?.(station);
      } else if (action === 'exam') {
        const mode = params.get('mode') || 'formal';
        if (mode === 'section') {
          win.Unit1ExamEngine?.openSection?.(Number(params.get('section') || 0));
        } else if (mode === 'report') {
          win.Unit1ExamEngine?.openLastReport?.();
        } else {
          win.Unit1ExamEngine?.openFormalExam?.({ resume: params.get('resume') === '1' });
        }
      } else if (action === 'lab') {
        const lesson = params.get('lesson');
        const dlgMap: Record<string, string> = {
          lesson2: 'cmp-lab-dialog',
          lesson3: 'ops-lab-dialog',
          lesson4: 'neg-lab-dialog',
          lesson5: 'tbl-lab-dialog',
          u2_lesson1: 'mental-lab-dialog',
        };
        if (lesson === 'lesson2') win.openComparisonLab?.();
        else if (lesson === 'lesson3') win.openOperationsLab?.();
        else if (lesson === 'lesson4') win.openNegativeNumbersLab?.();
        else if (lesson === 'lesson5') win.openTableStrategyLab?.();
        else if (lesson === 'u2_lesson1') win.openMentalMulLab?.();

        if (lesson && dlgMap[lesson]) {
          win.document
            .getElementById(dlgMap[lesson])
            ?.addEventListener('close', () => handleReturnToReact(), { once: true });
        }
      } else if (action === 'project') {
        const id = params.get('id');
        if (id === 'u2') {
          win.openUnit2Project?.('overview');
          win.document
            .getElementById('u2-project-dialog')
            ?.addEventListener('close', () => handleReturnToReact(), { once: true });
        } else {
          win.showCurriculumSheet?.('project');
          win.document
            .getElementById('station-sheet')
            ?.addEventListener('close', () => handleReturnToReact(), { once: true });
        }
      } else if (action === 'infinite') {
        win.startInfiniteMode?.(params.get('skill') || 'all');
      } else if (action === 'aiTutor') {
        win.openAiTutor?.();
        win.document
          .getElementById('ai-tutor-sheet')
          ?.addEventListener('close', () => handleReturnToReact(), { once: true });
      }
    }, 90);
  }, [targetSrc, location.pathname, handleReturnToReact]);

  useEffect(() => {
    return () => {
      observerRef.current?.disconnect();
      refreshFromStorage();
    };
  }, [refreshFromStorage]);

  return (
    <div className="relative min-h-[100dvh] w-full bg-canvas-desk">
      <iframe
        ref={iframeRef}
        key={targetSrc}
        src={targetSrc}
        onLoad={handleIframeLoad}
        title="كتاب الرياضيات التفاعلي"
        className="block h-[100dvh] w-full border-0 bg-canvas-desk"
        allow="microphone"
      />
    </div>
  );
}
