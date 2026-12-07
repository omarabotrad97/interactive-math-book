import { useId } from 'react';
import type { JordanWorldId } from '../../data/jordanJourneyData';

export interface RegionLandmarksSvgProps {
  worldId: JordanWorldId;
  className?: string;
}

/**
 * Storybook cartoon SVG scenes for each of the 6 Jordanian Adventure World regions.
 * Uses CSS design tokens (`--jw-*`) and `useId()` to keep SVG defs collision-free.
 */
export function RegionLandmarksSvg({ worldId, className }: RegionLandmarksSvgProps) {
  const uid = useId().replace(/:/g, '');

  if (worldId === 'north-forests') {
    const hillGrad = `${uid}-nf-hill`;
    const pineGrad = `${uid}-nf-pine`;
    return (
      <svg
        viewBox="0 0 360 112"
        aria-hidden="true"
        className={className}
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <linearGradient id={hillGrad} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--jw-pine-hi)" />
            <stop offset="100%" stopColor="var(--jw-pine-mid)" />
          </linearGradient>
          <linearGradient id={pineGrad} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--jw-pine-mid)" />
            <stop offset="100%" stopColor="var(--jw-pine-deep)" />
          </linearGradient>
        </defs>

        {/* Sun & Soft Clouds */}
        <circle cx="54" cy="28" r="14" fill="var(--jw-sun-halo)" />
        <circle cx="54" cy="28" r="9" fill="var(--jw-sun-gold)" />
        <path
          d="M 110 24 Q 116 14 128 18 Q 138 11 149 19 Q 158 18 159 27 Q 159 32 151 32 L 114 32 Q 106 31 110 24 Z"
          fill="var(--surface-card)"
          opacity="0.86"
        />
        <path
          d="M 240 20 Q 246 12 256 15 Q 264 10 272 17 Q 280 17 280 24 L 243 24 Q 237 24 240 20 Z"
          fill="var(--surface-card)"
          opacity="0.78"
        />

        {/* Rolling Ajloun Hills */}
        <path
          d="M 0 88 Q 70 50 155 78 Q 235 44 360 76 L 360 112 L 0 112 Z"
          fill="var(--jw-pine-hi)"
          opacity="0.45"
        />
        <path
          d="M 0 94 Q 105 62 215 86 Q 295 66 360 88 L 360 112 L 0 112 Z"
          fill={`url(#${hillGrad})`}
        />

        {/* Ajloun Castle on Hilltop (Left) */}
        <g transform="translate(36 30)">
          <rect
            x="10"
            y="24"
            width="60"
            height="34"
            rx="4"
            fill="var(--jw-stone-mid)"
            stroke="var(--jw-stone-outline)"
            strokeWidth="2"
          />
          <rect
            x="2"
            y="16"
            width="20"
            height="42"
            rx="3"
            fill="var(--jw-stone-light)"
            stroke="var(--jw-stone-outline)"
            strokeWidth="2"
          />
          <rect
            x="56"
            y="18"
            width="20"
            height="40"
            rx="3"
            fill="var(--jw-stone-light)"
            stroke="var(--jw-stone-outline)"
            strokeWidth="2"
          />
          {/* Battlements */}
          <path
            d="M 2 16 V 10 H 8 V 14 H 14 V 10 H 22 V 16 M 28 24 V 18 H 35 V 22 H 43 V 18 H 50 V 24 M 56 18 V 12 H 63 V 16 H 69 V 12 H 76 V 18"
            fill="var(--jw-stone-light)"
            stroke="var(--jw-stone-outline)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Arched Gate */}
          <path
            d="M 32 58 V 42 Q 40 33 48 42 V 58 Z"
            fill="var(--jw-stone-outline)"
          />
          <rect x="9" y="27" width="6" height="10" rx="3" fill="var(--jw-stone-outline)" />
          <rect x="63" y="29" width="6" height="10" rx="3" fill="var(--jw-stone-outline)" />
        </g>

        {/* Jerash Fluted Columns (Right) */}
        <g transform="translate(244 26)">
          <rect
            x="0"
            y="60"
            width="86"
            height="9"
            rx="3"
            fill="var(--jw-stone-mid)"
            stroke="var(--jw-stone-outline)"
            strokeWidth="1.8"
          />
          <rect
            x="6"
            y="12"
            width="74"
            height="8"
            rx="2"
            fill="var(--jw-stone-light)"
            stroke="var(--jw-stone-outline)"
            strokeWidth="1.8"
          />
          {[14, 38, 62].map((cx) => (
            <g key={cx}>
              <rect
                x={cx}
                y="20"
                width="10"
                height="40"
                fill="var(--jw-stone-light)"
                stroke="var(--jw-stone-outline)"
                strokeWidth="1.7"
              />
              <rect
                x={cx - 2}
                y="19"
                width="14"
                height="4"
                rx="1.5"
                fill="var(--jw-stone-mid)"
                stroke="var(--jw-stone-outline)"
                strokeWidth="1.4"
              />
              <line
                x1={cx + 5}
                y1="24"
                x2={cx + 5}
                y2="58"
                stroke="var(--jw-stone-deep)"
                strokeWidth="1.2"
              />
            </g>
          ))}
        </g>

        {/* Cartoon Pine Trees */}
        {[148, 178, 206, 336].map((tx, idx) => (
          <g key={tx} transform={`translate(${tx} ${idx % 2 === 0 ? 52 : 58})`}>
            <rect x="-3" y="26" width="6" height="16" rx="2" fill="var(--jw-stone-outline)" />
            <polygon
              points="0,0 -15,24 15,24"
              fill={`url(#${pineGrad})`}
              stroke="var(--jw-pine-deep)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <polygon
              points="0,-10 -12,11 12,11"
              fill="var(--jw-pine-hi)"
              stroke="var(--jw-pine-deep)"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </g>
        ))}
      </svg>
    );
  }

  if (worldId === 'edu-city') {
    return (
      <svg
        viewBox="0 0 360 112"
        aria-hidden="true"
        className={className}
        preserveAspectRatio="xMidYMax slice"
      >
        <circle cx="305" cy="26" r="14" fill="var(--jw-sun-halo)" />
        <circle cx="305" cy="26" r="9" fill="var(--jw-sun-gold)" />

        {/* Amman Soft Terraced Hills */}
        <path
          d="M 0 88 Q 95 62 190 80 Q 280 58 360 82 L 360 112 L 0 112 Z"
          fill="var(--jw-sand-hi)"
          opacity="0.55"
        />

        {/* Amman Roman Theater Bowl (Center-Left) */}
        <g transform="translate(26 36)">
          <path
            d="M 8 54 A 58 46 0 0 1 124 54 Z"
            fill="var(--jw-stone-mid)"
            stroke="var(--jw-stone-outline)"
            strokeWidth="2"
          />
          <path
            d="M 20 54 A 46 35 0 0 1 112 54"
            fill="none"
            stroke="var(--jw-stone-outline)"
            strokeWidth="2"
          />
          <path
            d="M 32 54 A 34 24 0 0 1 100 54"
            fill="none"
            stroke="var(--jw-stone-outline)"
            strokeWidth="2"
          />
          <path
            d="M 46 54 A 20 13 0 0 1 86 54 Z"
            fill="var(--jw-stone-light)"
            stroke="var(--jw-stone-outline)"
            strokeWidth="1.8"
          />
          {/* Theater Stage Pillars */}
          <rect
            x="4"
            y="54"
            width="124"
            height="12"
            rx="3"
            fill="var(--jw-stone-light)"
            stroke="var(--jw-stone-outline)"
            strokeWidth="1.8"
          />
        </g>

        {/* Cute Amman Heritage Houses (Right) */}
        <g transform="translate(182 32)">
          <rect
            x="0"
            y="24"
            width="54"
            height="46"
            rx="5"
            fill="var(--jw-stone-light)"
            stroke="var(--jw-stone-outline)"
            strokeWidth="2"
          />
          <polygon
            points="-4,24 27,6 58,24"
            fill="var(--jw-rose-mid)"
            stroke="var(--jw-rose-deep)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M 12 70 V 49 Q 20 41 28 49 V 70 Z" fill="var(--jw-north-node-bg)" />
          <rect x="35" y="34" width="11" height="14" rx="5.5" fill="var(--jw-sea-hi)" stroke="var(--jw-stone-outline)" strokeWidth="1.5" />

          {/* Second Limestone Building */}
          <rect
            x="64"
            y="14"
            width="58"
            height="56"
            rx="5"
            fill="var(--jw-stone-mid)"
            stroke="var(--jw-stone-outline)"
            strokeWidth="2"
          />
          <rect
            x="62"
            y="8"
            width="62"
            height="8"
            rx="3"
            fill="var(--jw-stone-light)"
            stroke="var(--jw-stone-outline)"
            strokeWidth="1.6"
          />
          {[74, 96].map((wx) => (
            <g key={wx}>
              <rect
                x={wx}
                y="24"
                width="13"
                height="16"
                rx="6.5"
                fill="var(--jw-sea-hi)"
                stroke="var(--jw-stone-outline)"
                strokeWidth="1.5"
              />
              <rect
                x={wx}
                y="46"
                width="13"
                height="16"
                rx="6.5"
                fill="var(--jw-sun-gold)"
                stroke="var(--jw-stone-outline)"
                strokeWidth="1.5"
              />
            </g>
          ))}
        </g>

        {/* Cobblestone Road Foreground */}
        <path
          d="M 0 102 Q 180 90 360 102 L 360 112 L 0 112 Z"
          fill="var(--jw-stone-deep)"
          opacity="0.45"
        />
      </svg>
    );
  }

  if (worldId === 'mosaic-castle') {
    return (
      <svg
        viewBox="0 0 360 112"
        aria-hidden="true"
        className={className}
        preserveAspectRatio="xMidYMax slice"
      >
        <path
          d="M 0 90 Q 90 72 180 86 Q 270 70 360 88 L 360 112 L 0 112 Z"
          fill="var(--jw-stone-mid)"
          opacity="0.55"
        />

        {/* Madaba Mosaic Arch & Geometric Medallion (Left) */}
        <g transform="translate(26 24)">
          <rect
            x="0"
            y="14"
            width="98"
            height="68"
            rx="10"
            fill="var(--jw-stone-light)"
            stroke="var(--jw-stone-outline)"
            strokeWidth="2"
          />
          <circle cx="49" cy="48" r="24" fill="var(--jw-mosaic-sky)" stroke="var(--jw-mosaic-path-edge)" strokeWidth="2.5" />
          {/* Eight-point Mosaic Star */}
          <polygon
            points="49,28 55,42 69,48 55,54 49,68 43,54 29,48 43,42"
            fill="var(--jw-mosaic-node-bg)"
            stroke="var(--jw-sun-gold)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="49" cy="48" r="6" fill="var(--jw-sun-gold)" />
          {/* Corner Mosaic Tiles */}
          <rect x="8" y="22" width="10" height="10" rx="2" fill="var(--jw-rose-mid)" />
          <rect x="80" y="22" width="10" height="10" rx="2" fill="var(--jw-pine-mid)" />
          <rect x="8" y="64" width="10" height="10" rx="2" fill="var(--jw-pine-mid)" />
          <rect x="80" y="64" width="10" height="10" rx="2" fill="var(--jw-rose-mid)" />
        </g>

        {/* Karak Castle Arched Courtyard & Towers (Right) */}
        <g transform="translate(188 20)">
          <rect
            x="8"
            y="24"
            width="124"
            height="62"
            rx="4"
            fill="var(--jw-stone-mid)"
            stroke="var(--jw-stone-outline)"
            strokeWidth="2"
          />
          <rect
            x="0"
            y="16"
            width="28"
            height="70"
            rx="3"
            fill="var(--jw-stone-light)"
            stroke="var(--jw-stone-outline)"
            strokeWidth="2"
          />
          <rect
            x="112"
            y="16"
            width="28"
            height="70"
            rx="3"
            fill="var(--jw-stone-light)"
            stroke="var(--jw-stone-outline)"
            strokeWidth="2"
          />
          <path
            d="M 0 16 V 9 H 8 V 13 H 18 V 9 H 28 V 16 M 38 24 V 18 H 48 V 22 H 58 V 18 H 70 V 22 H 80 V 18 H 92 V 22 H 102 V 18 H 112 M 112 16 V 9 H 122 V 13 H 130 V 9 H 140 V 16"
            fill="var(--jw-stone-light)"
            stroke="var(--jw-stone-outline)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Stone Arches */}
          <path d="M 42 86 V 58 Q 52 46 62 58 V 86 Z" fill="var(--jw-mosaic-path-edge)" />
          <path d="M 78 86 V 58 Q 88 46 98 58 V 86 Z" fill="var(--jw-mosaic-path-edge)" />
        </g>
      </svg>
    );
  }

  if (worldId === 'petra-kingdom') {
    const cliffGrad = `${uid}-pk-cliff`;
    return (
      <svg
        viewBox="0 0 360 112"
        aria-hidden="true"
        className={className}
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <linearGradient id={cliffGrad} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--jw-rose-hi)" />
            <stop offset="100%" stopColor="var(--jw-rose-mid)" />
          </linearGradient>
        </defs>

        {/* Left & Right Siq Canyon Cliffs */}
        <path
          d="M 0 12 L 88 22 L 106 112 L 0 112 Z"
          fill={`url(#${cliffGrad})`}
          stroke="var(--jw-rose-deep)"
          strokeWidth="2"
        />
        <path
          d="M 360 10 L 272 20 L 254 112 L 360 112 Z"
          fill={`url(#${cliffGrad})`}
          stroke="var(--jw-rose-deep)"
          strokeWidth="2"
        />

        {/* Carved Treasury Facade (Al-Khazneh) */}
        <g transform="translate(114 14)">
          <rect
            x="4"
            y="8"
            width="124"
            height="86"
            rx="4"
            fill="var(--jw-rose-hi)"
            stroke="var(--jw-rose-deep)"
            strokeWidth="2"
          />
          {/* Upper Broken Pediment + Tholos Urn */}
          <polygon
            points="16,24 44,12 44,24"
            fill="var(--jw-rose-mid)"
            stroke="var(--jw-rose-deep)"
            strokeWidth="1.6"
          />
          <polygon
            points="116,24 88,12 88,24"
            fill="var(--jw-rose-mid)"
            stroke="var(--jw-rose-deep)"
            strokeWidth="1.6"
          />
          <rect
            x="54"
            y="14"
            width="24"
            height="28"
            rx="3"
            fill="var(--jw-stone-light)"
            stroke="var(--jw-rose-deep)"
            strokeWidth="1.7"
          />
          <path d="M 52 14 Q 66 4 80 14 Z" fill="var(--jw-sun-gold)" stroke="var(--jw-rose-deep)" strokeWidth="1.5" />

          {/* Lower Pediment & Classical Columns */}
          <polygon
            points="12,48 66,35 120,48"
            fill="var(--jw-stone-light)"
            stroke="var(--jw-rose-deep)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {[18, 38, 86, 106].map((cx) => (
            <rect
              key={cx}
              x={cx}
              y="48"
              width="8"
              height="42"
              fill="var(--jw-stone-light)"
              stroke="var(--jw-rose-deep)"
              strokeWidth="1.6"
            />
          ))}
          <rect
            x="56"
            y="60"
            width="20"
            height="34"
            rx="2"
            fill="var(--jw-rose-deep)"
          />
          <rect
            x="8"
            y="90"
            width="116"
            height="8"
            rx="2"
            fill="var(--jw-stone-mid)"
            stroke="var(--jw-rose-deep)"
            strokeWidth="1.6"
          />
        </g>
      </svg>
    );
  }

  if (worldId === 'wadi-rum') {
    const duneGrad = `${uid}-wr-dune`;
    return (
      <svg
        viewBox="0 0 360 112"
        aria-hidden="true"
        className={className}
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <linearGradient id={duneGrad} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--jw-sand-hi)" />
            <stop offset="100%" stopColor="var(--jw-sand-mid)" />
          </linearGradient>
        </defs>

        {/* Glowing Desert Sun */}
        <circle cx="290" cy="30" r="18" fill="var(--jw-sun-halo)" />
        <circle cx="290" cy="30" r="12" fill="var(--jw-sun-gold)" />

        {/* Wadi Rum Sandstone Buttes & Rock Pillars */}
        <path
          d="M 16 86 L 26 24 L 54 20 L 66 44 L 84 26 L 106 30 L 118 86 Z"
          fill="var(--jw-sand-deep)"
          opacity="0.82"
        />
        <path
          d="M 218 86 L 230 34 L 264 30 L 274 86 Z"
          fill="var(--jw-sand-deep)"
          opacity="0.72"
        />

        {/* Sweeping Golden Sand Dunes */}
        <path
          d="M 0 78 Q 85 52 175 76 Q 265 50 360 76 L 360 112 L 0 112 Z"
          fill="var(--jw-sand-mid)"
        />
        <path
          d="M 0 92 Q 115 68 235 90 Q 305 74 360 88 L 360 112 L 0 112 Z"
          fill={`url(#${duneGrad})`}
        />

        {/* Bedouin Striped Camp Tent (Right) */}
        <g transform="translate(242 54)">
          <polygon
            points="0,38 42,6 84,38"
            fill="var(--jw-petra-node-bg)"
            stroke="var(--jw-rum-path-edge)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <polygon points="42,6 26,38 58,38" fill="var(--jw-stone-light)" />
          <polygon points="42,16 33,38 51,38" fill="var(--jw-rum-node-shadow)" />
        </g>

        {/* Friendly Cartoon Camel Silhouette (Center-Left) */}
        <g transform="translate(114 48)" fill="var(--jw-rum-badge-bg)">
          <ellipse cx="26" cy="24" rx="14" ry="10" />
          <circle cx="26" cy="13" r="8" />
          <path d="M 36 22 Q 44 20 46 10 L 52 9 Q 55 12 52 16 L 46 17 Q 45 27 36 28 Z" />
          <rect x="15" y="30" width="4" height="16" rx="2" />
          <rect x="22" y="31" width="4" height="15" rx="2" />
          <rect x="31" y="30" width="4" height="16" rx="2" />
        </g>
      </svg>
    );
  }

  /* World 6: شاطئ العقبة (البحر الأحمر والاحتفال) */
  const seaGrad = `${uid}-aq-sea`;
  return (
    <svg
      viewBox="0 0 360 112"
      aria-hidden="true"
      className={className}
      preserveAspectRatio="xMidYMax slice"
    >
      <defs>
        <linearGradient id={seaGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--jw-sea-hi)" />
          <stop offset="100%" stopColor="var(--jw-sea-mid)" />
        </linearGradient>
      </defs>

      {/* Sun & Celebration Bunting Pennants */}
      <circle cx="62" cy="28" r="14" fill="var(--jw-sun-halo)" />
      <circle cx="62" cy="28" r="9" fill="var(--jw-sun-gold)" />
      <path d="M 92 14 Q 180 30 268 14" fill="none" stroke="var(--jw-stone-outline)" strokeWidth="1.6" />
      {[
        { x: 112, y: 18, c: 'var(--jw-petra-node-bg)' },
        { x: 144, y: 21, c: 'var(--jw-sun-gold)' },
        { x: 180, y: 22, c: 'var(--jw-north-node-bg)' },
        { x: 216, y: 21, c: 'var(--jw-mosaic-node-bg)' },
        { x: 248, y: 18, c: 'var(--jw-petra-node-bg)' },
      ].map((f) => (
        <polygon key={f.x} points={`${f.x - 7},${f.y} ${f.x + 7},${f.y} ${f.x},${f.y + 13}`} fill={f.c} />
      ))}

      {/* Red Sea Turquoise Waves */}
      <path
        d="M 0 64 Q 45 54 90 64 T 180 64 T 270 64 T 360 64 L 360 112 L 0 112 Z"
        fill={`url(#${seaGrad})`}
      />
      <path
        d="M 0 82 Q 45 74 90 82 T 180 82 T 270 82 T 360 82 L 360 112 L 0 112 Z"
        fill="var(--jw-sea-deep)"
        opacity="0.32"
      />

      {/* Sandy Beach Curve (Right Corner) */}
      <path
        d="M 238 112 Q 268 78 360 76 L 360 112 Z"
        fill="var(--jw-sand-hi)"
      />

      {/* Swaying Palm Tree on Aqaba Shore (Right) */}
      <g transform="translate(298 22)">
        <path d="M 10 64 Q 4 38 12 16" fill="none" stroke="var(--jw-stone-outline)" strokeWidth="6" strokeLinecap="round" />
        <path d="M 12 16 Q -6 8 -14 20 Q 0 18 12 16 Z" fill="var(--jw-pine-mid)" />
        <path d="M 12 16 Q 0 0 -10 4 Q 2 8 12 16 Z" fill="var(--jw-pine-hi)" />
        <path d="M 12 16 Q 28 4 36 16 Q 22 16 12 16 Z" fill="var(--jw-pine-hi)" />
        <path d="M 12 16 Q 32 16 32 28 Q 20 22 12 16 Z" fill="var(--jw-pine-mid)" />
      </g>

      {/* Cheerful Sailboat */}
      <g transform="translate(152 28)">
        <line x1="22" y1="4" x2="22" y2="38" stroke="var(--jw-stone-outline)" strokeWidth="2.5" />
        <polygon points="22,6 42,32 22,32" fill="var(--surface-card)" stroke="var(--jw-sea-deep)" strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points="20,11 4,32 20,32" fill="var(--jw-sun-gold)" stroke="var(--jw-sea-deep)" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M 0 36 L 46 36 L 38 46 L 8 46 Z" fill="var(--jw-petra-node-bg)" stroke="var(--jw-stone-outline)" strokeWidth="1.8" strokeLinejoin="round" />
      </g>

      {/* Playful Reef Fish in Water */}
      {[
        { x: 56, y: 86, fill: 'var(--jw-sun-gold)' },
        { x: 108, y: 94, fill: 'var(--jw-rose-hi)' },
      ].map((fish) => (
        <g key={fish.x} transform={`translate(${fish.x} ${fish.y})`}>
          <ellipse cx="0" cy="0" rx="10" ry="6" fill={fish.fill} stroke="var(--jw-sea-deep)" strokeWidth="1.4" />
          <polygon points="-9,0 -16,-5 -16,5" fill={fish.fill} stroke="var(--jw-sea-deep)" strokeWidth="1.3" strokeLinejoin="round" />
          <circle cx="5" cy="-1.5" r="1.4" fill="var(--ink-dark)" />
        </g>
      ))}
    </svg>
  );
}
