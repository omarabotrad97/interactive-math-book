import { useEffect, useRef } from 'react';
import type { JourneyLessonItem, JourneyWorldSection } from '../../data/jordanJourneyData';
import { WorldSegment } from './WorldSegment';

export interface AdventureMapProps {
  worlds: readonly JourneyWorldSection[];
  onSelectLesson: (lesson: JourneyLessonItem) => void;
}

/**
 * Vertical stitched world-map stack that auto-scrolls smoothly once on initial mount
 * to the student's current active lesson node while respecting `prefers-reduced-motion`.
 */
export function AdventureMap({ worlds, onSelectLesson }: AdventureMapProps) {
  const currentNodeRef = useRef<HTMLButtonElement | null>(null);
  const didAutoFocusRef = useRef(false);

  useEffect(() => {
    if (didAutoFocusRef.current) return;
    didAutoFocusRef.current = true;

    const timer = window.setTimeout(() => {
      const target = currentNodeRef.current;
      if (!target) return;
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({
        block: 'center',
        inline: 'nearest',
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    }, 90);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="jw-adventure-column">
      {worlds.map((section, idx) => (
        <WorldSegment
          key={section.worldId}
          section={section}
          currentNodeRef={currentNodeRef}
          isLastSegment={idx === worlds.length - 1}
          onSelectLesson={onSelectLesson}
        />
      ))}
    </div>
  );
}
