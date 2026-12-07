import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  GRADE1_HOST_CONFIGS,
  Grade1LessonShell,
} from '../components/grade1/Grade1LessonShell';
import { PositionAbovePilotSlide } from '../components/grade1/pilots/PositionAbovePilotSlide';
import {
  activateGrade1HostDom,
  bindGrade1Navigator,
  deactivateGrade1HostDom,
  loadGrade1LessonBundle,
  resolveGrade1Slug,
  syncGrade1MuteFromAudioModule,
  syncGrade1RuntimeFromStore,
  type Grade1LessonController,
} from '../grade1/grade1RuntimeAdapter';
import { stopAllSpeech } from '../services/audioService';
import { useBookStore } from '../stores/useBookStore';
import { useTutorStore } from '../stores/useTutorStore';

const U0_LESSON1_SLIDE_IDS = [
  'slide-01-above',
  'slide-02-under',
  'slide-03-infront',
  'slide-04-behind',
  'slide-05-right',
  'slide-06-left',
  'slide-07-cat-front',
  'slide-08-rooster-behind',
  'slide-09-rabbit-above',
  'slide-10-chick-under',
  'slide-11-path-part1',
  'slide-12-path-part2',
  'slide-13-path-part3',
  'slide-14-path-full',
  'slide-15-talk-summary',
  'slide-16-home-activity',
] as const;

/**
 * Static map of slide IDs owned by native React components (`LessonLayout`).
 * Renderer selection depends solely on canonical slide ID — never on
 * completion state, answer phase, retry state, or navigation history.
 */
const REACT_SLIDE_RENDERED_IDS = new Set<string>(['slide-01-above']);

/**
 * Native React page hosting all 5 Grade 1 Unit 0 interactive lessons (`u0-lesson1..5`)
 * and `cars-preview`. Uses the unified `LessonLayout` pilot architecture strictly
 * for canonical Slide ID `slide-01-above` (`u0-lesson1`), blocking any fallback
 * to Legacy `G1Slide01Above` while preserving Slides 2-16 and Lessons 2-5 untouched.
 */
export function Grade1LessonPage() {
  const { lessonKey } = useParams<{ lessonKey: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const slug = resolveGrade1Slug(lessonKey);
  const config = GRADE1_HOST_CONFIGS[slug];
  const [isLoading, setIsLoading] = useState(true);
  const setGrade1LastActive = useBookStore((s) => s.setGrade1LastActive);
  const setSlideContext = useTutorStore((s) => s.setSlideContext);

  const searchParams = new URLSearchParams(location.search);
  const slideRaw = searchParams.get('slide');
  const parsedSlide =
    slideRaw !== null && /^\d+$/.test(slideRaw) ? Number(slideRaw) : undefined;
  const isFresh =
    searchParams.get('fresh') === '1' || searchParams.get('fresh') === 'true';

  const resolvedL1Index = (() => {
    if (slug !== 'u0-lesson1') return parsedSlide ?? 0;
    const maxIdx = U0_LESSON1_SLIDE_IDS.length - 1;
    if (isFresh) return 0;
    if (parsedSlide !== undefined) {
      return Math.max(0, Math.min(maxIdx, parsedSlide));
    }
    const saved = useBookStore.getState().book.grade1?.u0Lesson1?.lastSlideIndex ?? 0;
    return Math.max(0, Math.min(maxIdx, Number(saved) || 0));
  })();

  const activeSlideId =
    slug === 'u0-lesson1' ? U0_LESSON1_SLIDE_IDS[resolvedL1Index] : undefined;

  const usePilotSlide1 = Boolean(
    activeSlideId && REACT_SLIDE_RENDERED_IDS.has(activeSlideId),
  );

  // Normalize `/g1/u0-lesson1` (or `?fresh=1` / out-of-range `?slide=`) to explicit `?slide=<index>`
  // so browser Back/Forward and page reloads stay deterministically bound to the visited slide ID.
  useEffect(() => {
    if (slug !== 'u0-lesson1') return;
    if (parsedSlide === undefined || isFresh || parsedSlide !== resolvedL1Index) {
      const nextParams = new URLSearchParams(location.search);
      nextParams.delete('fresh');
      nextParams.set('slide', String(resolvedL1Index));
      navigate(`/g1/u0-lesson1?${nextParams.toString()}`, { replace: true });
    }
  }, [slug, parsedSlide, isFresh, resolvedL1Index, location.search, navigate]);

  const handleExitToMap = useCallback(() => {
    deactivateGrade1HostDom();
    navigate('/grade/1/u0');
  }, [navigate]);

  const handleExitFromPilot = useCallback(() => {
    syncGrade1RuntimeFromStore();
    deactivateGrade1HostDom();
    navigate('/grade/1/u0');
  }, [navigate]);

  useEffect(() => {
    if (usePilotSlide1) {
      return;
    }
    if (slug === 'u0-lesson1' && parsedSlide === undefined) {
      return;
    }

    let disposed = false;
    let activeController: Grade1LessonController | null = null;
    const params = new URLSearchParams(location.search);
    const sRaw = params.get('slide');
    const stRaw = params.get('step');
    const slideNum = sRaw !== null && /^\d+$/.test(sRaw) ? Number(sRaw) : undefined;
    const stepNum = stRaw !== null && /^\d+$/.test(stRaw) ? Number(stRaw) : undefined;
    const freshFlag = params.get('fresh') === '1' || params.get('fresh') === 'true';
    const skipWarmup = params.get('skipWarmup') === '1';

    bindGrade1Navigator((targetPath) => navigate(targetPath));
    activateGrade1HostDom(config);
    if (config.storeKey) {
      setGrade1LastActive(config.storeKey);
    }

    setSlideContext({
      grade: 'grade1',
      g1LessonKey: config.storeKey || slug,
      lesson: 1,
      lessonTitle: config.ariaLabel,
      stationTitle: config.progressLabel,
      slideTitle: config.ariaLabel,
    });

    setIsLoading(true);
    loadGrade1LessonBundle(slug)
      .then((controller) => {
        if (disposed || !controller) return;
        activeController = controller;
        setIsLoading(false);

        const openOpts: Parameters<NonNullable<Grade1LessonController['open']>>[0] = {
          fromUserGesture: true,
          onExit: () => {
            deactivateGrade1HostDom();
            navigate('/grade/1/u0');
          },
        };
        if (slideNum !== undefined) openOpts.slideIndex = slideNum;
        if (stepNum !== undefined) openOpts.stepIndex = stepNum;
        if (freshFlag) openOpts.fresh = true;
        if (skipWarmup) openOpts.skipWarmup = true;
        if (slug === 'u0-lesson1') {
          openOpts.externalSlideIds = Array.from(REACT_SLIDE_RENDERED_IDS);
          openOpts.onExternalSlide = (targetIdx) => {
            navigate(`/g1/u0-lesson1?slide=${targetIdx}`);
          };
        }

        controller.open?.(openOpts);
        const hostEl = document.getElementById(config.hostId);
        if (hostEl) hostEl.hidden = false;
        syncGrade1MuteFromAudioModule();
      })
      .catch((err) => {
        console.error('Failed to load Grade 1 lesson:', err);
        setIsLoading(false);
      });

    return () => {
      disposed = true;
      try {
        activeController?.close?.({ notifyExit: false });
      } catch {}
      stopAllSpeech();
      deactivateGrade1HostDom();
      bindGrade1Navigator(null);
      setSlideContext(null);
    };
  }, [
    usePilotSlide1,
    slug,
    parsedSlide,
    config,
    location.search,
    navigate,
    setGrade1LastActive,
    setSlideContext,
  ]);

  if (usePilotSlide1) {
    return (
      <PositionAbovePilotSlide
        key={activeSlideId}
        onExit={handleExitFromPilot}
        onContinueToNextSlide={() => navigate('/g1/u0-lesson1?slide=1')}
      />
    );
  }

  return (
    <Grade1LessonShell
      key={`${slug}:${slug === 'u0-lesson1' ? resolvedL1Index : location.search}`}
      config={config}
      isLoading={isLoading}
      onExitBeforeReady={handleExitToMap}
    />
  );
}
