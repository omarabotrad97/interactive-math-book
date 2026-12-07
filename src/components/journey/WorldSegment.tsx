import type { RefObject } from 'react';
import type { JourneyLessonItem, JourneyWorldSection } from '../../data/jordanJourneyData';
import { JourneyPath } from './JourneyPath';
import { LessonNode } from './LessonNode';
import { TerrainLayer } from './TerrainLayer';
import { TERRAIN_IMAGE_BY_WORLD } from './terrainAssets';

export interface WorldSegmentProps {
  section: JourneyWorldSection;
  currentNodeRef: RefObject<HTMLButtonElement | null>;
  isLastSegment: boolean;
  onSelectLesson: (lesson: JourneyLessonItem) => void;
}

/**
 * Synchronized world-segment stack combining Layer 1 terrain artwork, Layer 3
 * continuous Bezier trail path, and Layer 4/5 clickable circular lesson medallions
 * in one locked aspect-ratio canvas.
 */
export function WorldSegment({
  section,
  currentNodeRef,
  isLastSegment,
  onSelectLesson,
}: WorldSegmentProps) {
  const terrainSrc = TERRAIN_IMAGE_BY_WORLD[section.worldId] ?? '';

  return (
    <section
      aria-label={section.worldName}
      data-world-segment={section.worldId}
      className="relative w-full overflow-hidden"
      style={{ aspectRatio: `${section.aspectWidth} / ${section.aspectHeight}` }}
    >
      <TerrainLayer
        src={terrainSrc}
        alt={section.terrainAlt}
        width={section.aspectWidth}
        height={section.aspectHeight}
        fadeBottomSeam={!isLastSegment}
      />

      <JourneyPath
        waypoints={section.pathWaypoints}
        aspectWidth={section.aspectWidth}
        aspectHeight={section.aspectHeight}
      />

      {/* Coordinate overlay uses physical LTR so percentage X matches terrain pixel space */}
      <div dir="ltr" className="absolute inset-0 z-10">
        {section.lessons.map((lesson) => {
          const isCurrent = lesson.lessonStatus === 'current';
          return (
            <LessonNode
              key={lesson.lessonId}
              ref={isCurrent ? currentNodeRef : undefined}
              lesson={lesson}
              onSelect={onSelectLesson}
            />
          );
        })}
      </div>
    </section>
  );
}
