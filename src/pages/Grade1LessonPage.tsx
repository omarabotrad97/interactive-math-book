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
  type Grade1LessonController,
} from '../grade1/grade1RuntimeAdapter';
import { stopAllSpeech } from '../services/audioService';
import { useBookStore } from '../stores/useBookStore';
import { useTutorStore } from '../stores/useTutorStore';

/**
 * Native React page hosting all 5 Grade 1 Unit 0 interactive lessons (`u0-lesson1..5`)
 * and `cars-preview`. Uses the unified `LessonLayout` pilot architecture for
 * `u0-lesson1` Slide 1 (`?slide=0` / default initial slide) while preserving
 * Slides 2-16 and Lessons 2-5 untouched until pilot approval.
 */
export function Grade1LessonPage() {
  const { lessonKey } = useParams<{ lessonKey: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const slug = resolveGrade1Slug(lessonKey);
  const config = GRADE1_HOST_CONFIGS[slug];
  const [isLoading, setIsLoading] = useState(true);
  const lastSavedL1Slide = useBookStore(
    (s) => s.book.grade1?.u0Lesson1?.lastSlideIndex ?? 0,
  );
  const setGrade1LastActive = useBookStore((s) => s.setGrade1LastActive);
  const setSlideContext = useTutorStore((s) => s.setSlideContext);

  const searchParams = new URLSearchParams(location.search);
  const slideRaw = searchParams.get('slide');
  const parsedSlide =
    slideRaw !== null && /^\d+$/.test(slideRaw) ? Number(slideRaw) : undefined;
  const isFresh =
    searchParams.get('fresh') === '1' || searchParams.get('fresh') === 'true';

  // Render the Pilot React LessonLayout on Grade 1 Lesson 1 Slide 1 (`?slide=0`, `?fresh=1`, or default Slide 0)
  const usePilotSlide1 =
    slug === 'u0-lesson1' &&
    (parsedSlide === 0 ||
      isFresh ||
      (parsedSlide === undefined && lastSavedL1Slide === 0));

  const handleExitToMap = useCallback(() => {
    deactivateGrade1HostDom();
    navigate('/grade/1/u0');
  }, [navigate]);

  useEffect(() => {
    if (usePilotSlide1) {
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
    config,
    location.search,
    navigate,
    setGrade1LastActive,
    setSlideContext,
  ]);

  if (usePilotSlide1) {
    return (
      <PositionAbovePilotSlide
        onExit={handleExitToMap}
        onContinueToNextSlide={() => navigate('/g1/u0-lesson1?slide=1')}
      />
    );
  }

  return (
    <Grade1LessonShell
      key={`${slug}:${location.search}`}
      config={config}
      isLoading={isLoading}
      onExitBeforeReady={handleExitToMap}
    />
  );
}
