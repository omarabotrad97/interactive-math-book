import { lazy, Suspense } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LoadingScreen } from '../components/ui';
import type { ExamLaunchMode } from '../components/grade5/exam/Unit1ExamRunner';

const LazyUnit1ExamRunner = lazy(() =>
  import('../components/grade5/exam/Unit1ExamRunner').then((m) => ({
    default: m.Unit1ExamRunner,
  })),
);

/**
 * 100% Native React route (`/lesson/unit1_exam/play`) hosting the Unit 1 Comprehensive Exam
 * (3 practice sections, 21-question formal exam, filterable diagnostic report,
 * printable Unit 1 certificate, Socratic hint-only AI Tutor mode, and native React lab launcher).
 */
export function Unit1ExamPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const params = new URLSearchParams(location.search);
  const rawMode = params.get('mode');
  const initialMode: ExamLaunchMode =
    rawMode === 'section' || rawMode === 'report' ? rawMode : 'formal';
  const rawSection = Number(params.get('section') || 0);
  const initialSectionId = Number.isFinite(rawSection) ? rawSection : 0;
  const resumeFormal = params.get('resume') === '1';

  return (
    <Suspense
      fallback={
        <LoadingScreen
          title="جارٍ تجهيز اختبار نهاية الوحدة الأولى..."
          onCancel={() => navigate('/lesson/unit1_exam')}
          cancelLabel="العودة إلى بوابة الاختبار"
        />
      }
    >
      <LazyUnit1ExamRunner
        key={location.search || 'formal'}
        initialMode={initialMode}
        initialSectionId={initialSectionId}
        resumeFormal={resumeFormal}
        onExitToHub={() => navigate('/lesson/unit1_exam')}
        onJumpToLesson={(lessonKey) => navigate(`/lesson/${lessonKey}`)}
      />
    </Suspense>
  );
}
