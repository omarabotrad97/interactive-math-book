import { buildSegmentSvgPathD, type MapCoordinate } from '../../data/jordanJourneyData';

export interface JourneyPathProps {
  waypoints: readonly MapCoordinate[];
  aspectWidth: number;
  aspectHeight: number;
}

/**
 * Layer 3: Synchronized continuous Bezier SVG winding path rendered in the exact
 * natural coordinate space `(aspectWidth x aspectHeight)` of the terrain image so
 * path dashes and curvature stay sharp and aligned at every viewport size.
 */
export function JourneyPath({
  waypoints,
  aspectWidth,
  aspectHeight,
}: JourneyPathProps) {
  const pathD = buildSegmentSvgPathD(waypoints, aspectWidth, aspectHeight);
  if (!pathD) return null;

  return (
    <svg
      viewBox={`0 0 ${aspectWidth} ${aspectHeight}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute inset-0 z-[5] h-full w-full"
    >
      {/* Subtle dark drop outline beneath crisp detached stepping dots */}
      <path
        d={pathD}
        fill="none"
        stroke="var(--jw-trail-stroke)"
        strokeOpacity={0.38}
        strokeWidth={11}
        strokeLinecap="round"
        strokeDasharray="10 18"
      />
      {/* Detached warm cream stepping dots directly on natural meadow terrain */}
      <path
        d={pathD}
        fill="none"
        stroke="var(--jw-trail-cream)"
        strokeWidth={7}
        strokeLinecap="round"
        strokeDasharray="10 18"
      />
    </svg>
  );
}
