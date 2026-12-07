import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  GRADE1_HOST_CONFIGS,
  Grade1LessonShell,
} from '../components/grade1/Grade1LessonShell';
import { DirectionDragSlide } from '../components/grade1/lesson1/DirectionDragSlide';
import { FlowerPathMazeSlide } from '../components/grade1/lesson1/FlowerPathMazeSlide';
import { HomeActivitySlide } from '../components/grade1/lesson1/HomeActivitySlide';
import {
  U0_LESSON1_SLIDE_IDS,
  type U0Lesson1SlideId,
} from '../components/grade1/lesson1/lesson1Data';
import { PositionalSceneSlide } from '../components/grade1/lesson1/PositionalSceneSlide';
import { SpatialCheckChoiceSlide } from '../components/grade1/lesson1/SpatialCheckChoiceSlide';
import { TalkSummarySlide } from '../components/grade1/lesson1/TalkSummarySlide';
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

/**
 * Static map of slide IDs owned by native React components (`LessonLayout`).
 * Renderer selection depends solely on canonical slide ID — never on
 * completion state, answer phase, retry state, or navigation history.
 */
const REACT_SLIDE_RENDERED_IDS = new Set<string>(U0_LESSON1_SLIDE_IDS);

function renderLesson1ReactSlide(
  slideId: U0Lesson1SlideId,
  onExit: () => void,
  onGoToSlide: (slideIndex: number) => void,
) {
  switch (slideId) {
    case 'slide-01-above':
    case 'slide-02-under':
    case 'slide-03-infront':
    case 'slide-04-behind':
      return (
        <PositionalSceneSlide
          key={slideId}
          slideId={slideId}
          onExit={onExit}
          onGoToSlide={onGoToSlide}
        />
      );
    case 'slide-05-right':
    case 'slide-06-left':
      return (
        <DirectionDragSlide
          key={slideId}
          slideId={slideId}
          onExit={onExit}
          onGoToSlide={onGoToSlide}
        />
      );
    case 'slide-07-cat-front':
    case 'slide-08-rooster-behind':
    case 'slide-09-rabbit-above':
    case 'slide-10-chick-under':
      return (
        <SpatialCheckChoiceSlide
          key={slideId}
          slideId={slideId}
          onExit={onExit}
          onGoToSlide={onGoToSlide}
        />
      );
    case 'slide-11-path-part1':
    case 'slide-12-path-part2':
    case 'slide-13-path-part3':
    case 'slide-14-path-full':
      return (
        <FlowerPathMazeSlide
          key={slideId}
          slideId={slideId}
          onExit={onExit}
          onGoToSlide={onGoToSlide}
        />
      );
    case 'slide-15-talk-summary':
      return <TalkSummarySlide key={slideId} onExit={onExit} onGoToSlide={onGoToSlide} />;
    case 'slide-16-home-activity':
      return <HomeActivitySlide key={slideId} onExit={onExit} onGoToSlide={onGoToSlide} />;
  }
}

/**
 * Native React page hosting all 5 Grade 1 Unit 0 interactive lessons (`u0-lesson1..5`)
 * and `cars-preview`. Renders all 16 slides of `u0-lesson1` natively through unified
 * React `LessonLayout` components, blocking any fallback to legacy renderers.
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

  const useReactSlide = Boolean(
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

  const handleExitFromReactSlide = useCallback(() => {
    syncGrade1RuntimeFromStore();
    deactivateGrade1HostDom();
    navigate('/grade/1/u0');
  }, [navigate]);

  const handleGoToL1Slide = useCallback(
    (targetIdx: number) => {
      const maxIdx = U0_LESSON1_SLIDE_IDS.length - 1;
      const clamped = Math.max(0, Math.min(maxIdx, targetIdx));
      navigate(`/g1/u0-lesson1?slide=${clamped}`);
    },
    [navigate],
  );

  useEffect(() => {
    if (useReactSlide) {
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
    useReactSlide,
    slug,
    parsedSlide,
    config,
    location.search,
    navigate,
    setGrade1LastActive,
    setSlideContext,
  ]);

  if (useReactSlide && activeSlideId) {
    return renderLesson1ReactSlide(
      activeSlideId,
      handleExitFromReactSlide,
      handleGoToL1Slide,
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
