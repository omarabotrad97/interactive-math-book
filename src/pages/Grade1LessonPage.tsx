import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  GRADE1_HOST_CONFIGS,
  Grade1LessonShell,
} from '../components/grade1/Grade1LessonShell';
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
 * and `cars-preview`, with per-lesson Vite code splitting, lossless Zustand persistence,
 * and zero iframe overhead.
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

  useEffect(() => {
    let disposed = false;
    let activeController: Grade1LessonController | null = null;
    const params = new URLSearchParams(location.search);
    const slideRaw = params.get('slide');
    const stepRaw = params.get('step');
    const parsedSlide = slideRaw !== null && /^\d+$/.test(slideRaw) ? Number(slideRaw) : undefined;
    const parsedStep = stepRaw !== null && /^\d+$/.test(stepRaw) ? Number(stepRaw) : undefined;
    const isFresh = params.get('fresh') === '1' || params.get('fresh') === 'true';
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
        if (parsedSlide !== undefined) openOpts.slideIndex = parsedSlide;
        if (parsedStep !== undefined) openOpts.stepIndex = parsedStep;
        if (isFresh) openOpts.fresh = true;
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
  }, [slug, config, location.search, navigate, setGrade1LastActive, setSlideContext]);

  return (
    <Grade1LessonShell
      key={`${slug}:${location.search}`}
      config={config}
      isLoading={isLoading}
      onExitBeforeReady={() => navigate('/grade/1/u0')}
    />
  );
}
