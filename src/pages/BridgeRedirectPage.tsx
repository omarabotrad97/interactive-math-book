import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTutorStore } from '../stores/useTutorStore';
import { resolveLegacyLocation } from '../utils/legacyUrlResolver';

const VALID_LAB_LESSONS = new Set([
  'lesson1',
  'lesson2',
  'lesson3',
  'lesson4',
  'lesson5',
  'u2_lesson1',
]);

function resolveBridgeDestination(params: URLSearchParams): {
  path: string;
  openAiTutor: boolean;
} {
  const action = (params.get('action') || params.get('bridgeAction') || '').trim();
  const to = (params.get('to') || '').trim();
  const safeTo = to.startsWith('/') && !to.startsWith('/bridge') ? to : '';
  const rawLesson = (params.get('lesson') || 'lesson1').trim();
  const labLesson = VALID_LAB_LESSONS.has(rawLesson) ? rawLesson : 'lesson1';
  const station = (params.get('station') || '0').trim();
  const projectId = (params.get('id') || 'u2').trim() === 'u1' ? 'u1' : 'u2';

  if (action === 'infinite') {
    return { path: '/lesson/lesson1/infinite', openAiTutor: false };
  }
  if (action === 'lab') {
    return { path: `/lesson/${labLesson}/lab`, openAiTutor: false };
  }
  if (action === 'exam') {
    return { path: '/lesson/unit1_exam/play', openAiTutor: false };
  }
  if (action === 'project') {
    return { path: `/project/${projectId}`, openAiTutor: false };
  }
  if (action === 'station') {
    return { path: `/lesson/${labLesson}/station/${encodeURIComponent(station)}`, openAiTutor: false };
  }
  if (action === 'aiTutor') {
    return { path: safeTo || '/grade/5/u1', openAiTutor: true };
  }
  if (safeTo) {
    return { path: safeTo, openAiTutor: false };
  }
  if (params.has('view') || params.has('grade') || params.has('slide')) {
    const resolved = resolveLegacyLocation(`?${params.toString()}`, '');
    if (resolved?.reactPath) {
      return { path: resolved.reactPath, openAiTutor: false };
    }
  }
  return { path: '/grades', openAiTutor: false };
}

/**
 * Translates any remaining `/bridge?...` bookmark or deep-link queries directly
 * into native React Router destinations without mounting an iframe fallback.
 */
export function BridgeRedirectPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const { path, openAiTutor } = resolveBridgeDestination(searchParams);
    navigate(path, { replace: true });
    if (openAiTutor) {
      queueMicrotask(() => {
        useTutorStore.getState().openTutor();
      });
    }
  }, [navigate, searchParams]);

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-canvas-desk p-6 text-center">
      <div className="rounded-[var(--radius-card)] border border-[var(--border-muted)] bg-[var(--surface-card)] px-6 py-4 shadow-[var(--shadow-sm)]">
        <p className="font-[family-name:var(--font-heading)] text-[var(--text-lg)] font-bold text-[var(--brand-primary-dark)]">
          جارٍ تحويلك إلى المسار التفاعلي...
        </p>
      </div>
    </div>
  );
}
