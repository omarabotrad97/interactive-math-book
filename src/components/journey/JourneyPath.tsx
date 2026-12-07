import { buildSegmentSvgPathD, type MapCoordinate } from '../../data/jordanJourneyData';

export interface JourneyPathProps {
  waypoints: readonly MapCoordinate[];
  aspectWidth: number;
  aspectHeight: number;
}

/**
 * Multi-layered smooth sandy winding country trail rendered inside the exact
 * natural coordinate frame (`aspectWidth x aspectHeight`) behind lesson medallions (`z-[4]`).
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
      className="pointer-events-none absolute inset-0 z-[4] h-full w-full"
    >
      {/* Layer 1: Soft ground cast shadow */}
      <path
        d={pathD}
        transform="translate(0 3.5)"
        fill="none"
        stroke="var(--jw-road-shadow)"
        strokeWidth={24}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Layer 2: Warm sandstone path edge */}
      <path
        d={pathD}
        fill="none"
        stroke="var(--jw-road-edge)"
        strokeWidth={22}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Layer 3: Light sandy path surface blending naturally into green meadow */}
      <path
        d={pathD}
        fill="none"
        stroke="var(--jw-road-fill)"
        strokeWidth={16}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Layer 4: Subtle center dotted trail markers */}
      <path
        d={pathD}
        fill="none"
        stroke="var(--jw-road-dash)"
        strokeOpacity={0.55}
        strokeWidth={3.6}
        strokeLinecap="round"
        strokeDasharray="6 14"
      />
    </svg>
  );
}
