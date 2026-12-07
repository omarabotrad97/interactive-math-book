import type { RefObject } from 'react';
import type { JourneyLessonItem, JourneyWorldSection } from '../../data/jordanJourneyData';
import { LessonPath } from './LessonPath';
import { RegionHeader } from './RegionHeader';

export interface JourneySectionProps {
  world: JourneyWorldSection;
  compactMobile: boolean;
  sectionRef?: (el: HTMLElement | null) => void;
  currentNodeRef?: RefObject<HTMLDivElement | null>;
  onSelectLesson: (lesson: JourneyLessonItem) => void;
}

/**
 * One thematic Jordanian world section combining a scenic `RegionHeader`
 * landmark banner with its winding vertical `LessonPath`.
 */
export function JourneySection({
  world,
  compactMobile,
  sectionRef,
  currentNodeRef,
  onSelectLesson,
}: JourneySectionProps) {
  return (
    <section
      ref={sectionRef}
      id={`journey-world-${world.worldId}`}
      data-world-id={world.worldId}
      data-world-theme={world.visualTheme.themeKey}
      aria-label={`${world.worldName}: ${world.regionSubtitle}`}
      className="jw-section-card overflow-hidden rounded-[var(--radius-xl)] border-2 shadow-[var(--shadow-sm)]"
      style={{
        borderColor: 'var(--jw-border)',
        backgroundColor: 'var(--jw-ground)',
      }}
    >
      <RegionHeader world={world} />
      <LessonPath
        lessons={world.lessons}
        compactMobile={compactMobile}
        currentNodeRef={currentNodeRef}
        onSelectLesson={onSelectLesson}
      />
    </section>
  );
}
