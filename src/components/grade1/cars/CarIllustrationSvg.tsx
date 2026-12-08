import { useId } from 'react';

export type CarColorKey = 'red' | 'green' | 'blue';

export interface CarColorPalette {
  ar: string;
  swatchHex: string;
  fillMain: string;
  fillHi: string;
  fillDeep: string;
  stripe: string;
  total: number;
  choiceOrder: readonly number[];
}

export const CAR_PALETTES: Record<CarColorKey, CarColorPalette> = {
  red: {
    ar: 'حمراء',
    swatchHex: '#d94848',
    fillMain: '#d94848',
    fillHi: '#f27874',
    fillDeep: '#9e2629',
    stripe: '#fff0c2',
    total: 6,
    choiceOrder: [5, 6, 7],
  },
  green: {
    ar: 'خضراء',
    swatchHex: '#25965e',
    fillMain: '#25965e',
    fillHi: '#5ac48a',
    fillDeep: '#15623c',
    stripe: '#e6f9ee',
    total: 7,
    choiceOrder: [6, 7, 8],
  },
  blue: {
    ar: 'زرقاء',
    swatchHex: '#2b7bc4',
    fillMain: '#2b7bc4',
    fillHi: '#62a8e8',
    fillDeep: '#184e84',
    stripe: '#e2f1ff',
    total: 8,
    choiceOrder: [7, 8, 9],
  },
};

export interface CarIllustrationSvgProps {
  color: CarColorKey;
  countNum?: number;
  showBadge?: boolean;
  showHelperHalo?: boolean;
  entryDx?: number;
  wheelRotDeg?: number;
  className?: string;
}

/**
 * Storybook-quality parametric SVG car illustration (book-illustration & book-motion):
 * - Unique per-instance gradient IDs via React `useId()` (zero duplicate IDs across 21 cars)
 * - Non-color structural motif per color family (stripe / roof rack / twin dots)
 * - Stationary ground shadow separated from moving car body wrapper
 * - Outer `translate(24 -21)` wrapper separated from inner count badge
 */
export function CarIllustrationSvg({
  color,
  countNum = 0,
  showBadge = true,
  showHelperHalo = false,
  entryDx = 0,
  wheelRotDeg = 0,
  className,
}: CarIllustrationSvgProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const meta = CAR_PALETTES[color];
  const bodyGradId = `car-body-${uid}`;
  const glassGradId = `car-glass-${uid}`;
  const isCounted = countNum > 0;

  const entryTransform = entryDx !== 0 ? `translate(${entryDx.toFixed(1)} 0)` : undefined;
  const wheelTransform = wheelRotDeg !== 0 ? `rotate(${wheelRotDeg.toFixed(1)})` : undefined;

  const renderWheel = () => (
    <g transform={wheelTransform}>
      <circle cx="0" cy="0" r="6.8" fill="#2c3a37" />
      <circle cx="0" cy="0" r="3.6" fill="#dce5e1" />
      <circle cx="0" cy="0" r="1.3" fill="#2c3a37" />
      <line x1="-2.9" y1="0" x2="-1.5" y2="0" stroke="#2c3a37" strokeWidth="1.1" strokeLinecap="round" />
      <line x1="1.5" y1="0" x2="2.9" y2="0" stroke="#2c3a37" strokeWidth="1.1" strokeLinecap="round" />
      <line x1="0" y1="-2.9" x2="0" y2="-1.5" stroke="#2c3a37" strokeWidth="1.1" strokeLinecap="round" />
      <line x1="0" y1="1.5" x2="0" y2="2.9" stroke="#2c3a37" strokeWidth="1.1" strokeLinecap="round" />
    </g>
  );

  return (
    <svg
      viewBox="-40 -34 82 58"
      aria-hidden="true"
      className={className ?? 'h-auto w-full max-w-[92px] overflow-visible'}
    >
      <defs>
        <linearGradient id={bodyGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={meta.fillHi} />
          <stop offset="44%" stopColor={meta.fillMain} />
          <stop offset="100%" stopColor={meta.fillDeep} />
        </linearGradient>
        <linearGradient id={glassGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#eaf6ff" />
          <stop offset="100%" stopColor="#9ec8e6" />
        </linearGradient>
      </defs>

      {/* Level 1 helper halo around uncounted target cars */}
      {showHelperHalo && !isCounted ? (
        <rect
          x="-36"
          y="-27"
          width="74"
          height="50"
          rx="11"
          fill="none"
          stroke="#c88d21"
          strokeWidth="2.4"
          strokeDasharray="5 3"
          pointerEvents="none"
        />
      ) : null}

      {/* Stationary contact shadow */}
      <ellipse cx="0" cy="17" rx="27" ry="4.4" fill="rgba(22, 46, 38, 0.16)" />

      {/* Moving car body + rotating wheels */}
      <g transform={entryTransform}>
        <path
          d="M 21 -6 L 28 -11 L 30.5 -8.5 L 25.5 -2.5 Z"
          fill={meta.fillDeep}
          stroke={meta.fillDeep}
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path
          d="M -27 8 Q -29 -3 -16.5 -5 L -5 -17.5 Q 2 -20.5 15 -17.5 L 23.5 -7 Q 28.5 -5 28.5 4 L 27.5 8 Z"
          fill={`url(#${bodyGradId})`}
          stroke={meta.fillDeep}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M -23 -2 Q -18 -4 -14 -4"
          fill="none"
          stroke={meta.fillHi}
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.88"
        />
        <path
          d="M -13 -5 L -3.5 -14.8 L 12 -14.8 L 19 -5 Z"
          fill={`url(#${glassGradId})`}
          stroke={meta.fillDeep}
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <path d="M -9 -6.5 L -2.5 -13.4 L 0.2 -13.4 L -5.5 -6.5 Z" fill="#ffffff" opacity="0.62" />
        <line x1="3.5" y1="-14.8" x2="3.5" y2="-5" stroke={meta.fillDeep} strokeWidth="1.5" />
        <path d="M 3.5 -4.5 L 3.5 6.5" stroke={meta.fillDeep} strokeWidth="1" opacity="0.55" />
        <rect x="6" y="-2.2" width="3.8" height="1.6" rx="0.8" fill={meta.fillDeep} opacity="0.72" />
        <rect x="-29.5" y="4.5" width="5" height="3.2" rx="1.4" fill="#dce5e1" stroke={meta.fillDeep} strokeWidth="0.9" />
        <rect x="24.5" y="4.5" width="4.8" height="3.2" rx="1.4" fill="#dce5e1" stroke={meta.fillDeep} strokeWidth="0.9" />
        <ellipse cx="-25.5" cy="1.5" rx="3.1" ry="2.2" fill="#ffe79a" stroke={meta.fillDeep} strokeWidth="0.9" />
        <rect x="24.8" y="-1.5" width="3.4" height="4.2" rx="1.2" fill="#ff8f6b" />

        {/* Non-color distinguishing motif */}
        {color === 'red' ? (
          <>
            <path d="M -21 1 L 23 1" stroke={meta.stripe} strokeWidth="2.1" strokeLinecap="round" opacity="0.92" />
            <path d="M -14 4 L 16 4" stroke={meta.stripe} strokeWidth="1.3" strokeLinecap="round" opacity="0.72" />
          </>
        ) : color === 'green' ? (
          <>
            <path d="M -5 -20 L 12 -20" stroke={meta.fillDeep} strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="1" cy="-21.2" r="1.4" fill={meta.stripe} />
            <circle cx="8" cy="-21.2" r="1.4" fill={meta.stripe} />
          </>
        ) : (
          <>
            <circle cx="4" cy="0.5" r="2.4" fill={meta.stripe} />
            <circle cx="12" cy="0.5" r="2.4" fill={meta.stripe} />
            <path
              d="M -20 -1 Q -12 -3 -5 -1"
              fill="none"
              stroke={meta.stripe}
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.84"
            />
          </>
        )}

        <path d="M -22.5 8.5 A 7.6 7.6 0 0 1 -7.5 8.5 Z" fill={meta.fillDeep} opacity="0.55" />
        <path d="M 7.5 8.5 A 7.6 7.6 0 0 1 22.5 8.5 Z" fill={meta.fillDeep} opacity="0.55" />
        <g transform="translate(-15 10)">{renderWheel()}</g>
        <g transform="translate(15 10)">{renderWheel()}</g>
      </g>

      {/* Outer translate wrapper separated from inner badge */}
      {showBadge && isCounted ? (
        <g transform="translate(24 -21)" pointerEvents="none">
          <g data-count-badge="true" data-visible="true">
            <circle cx="0" cy="0" r="11.5" fill="#116b55" stroke="#ffffff" strokeWidth="2.2" />
            <text
              x="0"
              y="4.3"
              textAnchor="middle"
              fontSize="13"
              fontWeight="900"
              fontFamily="var(--font-num)"
              fill="#ffffff"
            >
              {countNum}
            </text>
          </g>
        </g>
      ) : null}
    </svg>
  );
}
