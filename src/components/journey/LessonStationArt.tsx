import { useId } from 'react';
import type { StationIconKind } from '../../data/jordanJourneyData';

export interface LessonStationArtProps {
  kind: StationIconKind;
  isLocked?: boolean;
  className?: string;
}

/**
 * Custom 2D flat storybook cartoon SVG emblems rendered inside each circular map node.
 * Zero emoji, zero external icon font dependency for game-world stations, and unique
 * instance IDs so multiple medallions on the same viewport never collide.
 */
export function LessonStationArt({
  kind,
  isLocked = false,
  className = 'w-9 h-9 sm:w-11 sm:h-11',
}: LessonStationArtProps) {
  const uid = useId().replace(/:/g, '');
  const resolvedKind: StationIconKind = isLocked ? 'locked' : kind;

  if (resolvedKind === 'direction') {
    // Storybook smiling little monkey pointing along right/left arrows
    return (
      <svg
        viewBox="0 0 64 64"
        className={className}
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id={`dirBg_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#d7f3e4" />
            <stop offset="100%" stopColor="#9ed9b6" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="29" fill={`url(#dirBg_${uid})`} />
        {/* Warm hillside arc */}
        <path d="M 8 44 Q 32 36 56 44 L 56 56 Q 32 62 8 56 Z" fill="#50a361" />
        {/* Left & Right directional trail arrows */}
        <path
          d="M 18 24 L 10 30 L 18 36 L 18 32 L 24 32 L 24 28 L 18 28 Z"
          fill="#f28c18"
          stroke="#753d00"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M 46 24 L 54 30 L 46 36 L 46 32 L 40 32 L 40 28 L 46 28 Z"
          fill="#f28c18"
          stroke="#753d00"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Friendly cartoon monkey head */}
        <circle cx="22" cy="27" r="4.8" fill="#8b532b" stroke="#532d12" strokeWidth="1.5" />
        <circle cx="42" cy="27" r="4.8" fill="#8b532b" stroke="#532d12" strokeWidth="1.5" />
        <circle cx="22" cy="27" r="2.6" fill="#f7c89c" />
        <circle cx="42" cy="27" r="2.6" fill="#f7c89c" />
        <circle cx="32" cy="29" r="10.5" fill="#8b532b" stroke="#532d12" strokeWidth="1.8" />
        <ellipse cx="32" cy="32" rx="7.6" ry="6.2" fill="#f7c89c" />
        <circle cx="28.8" cy="27.2" r="3" fill="#f7c89c" />
        <circle cx="35.2" cy="27.2" r="3" fill="#f7c89c" />
        <circle cx="29" cy="27.4" r="1.45" fill="#231812" />
        <circle cx="35" cy="27.4" r="1.45" fill="#231812" />
        <path
          d="M 28.5 33.4 Q 32 36.4 35.5 33.4"
          fill="none"
          stroke="#532d12"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        {/* Body base */}
        <ellipse cx="32" cy="45" rx="7.5" ry="6.5" fill="#8b532b" stroke="#532d12" strokeWidth="1.6" />
        <ellipse cx="32" cy="45.5" rx="4.6" ry="4.5" fill="#f7c89c" />
      </svg>
    );
  }

  if (resolvedKind === 'count123') {
    // Three bright glossy counting abacus cubes stacked smoothly (1, 2, 3)
    return (
      <svg
        viewBox="0 0 64 64"
        className={className}
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id={`c123Bg_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fff4d2" />
            <stop offset="100%" stopColor="#ffe19c" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="29" fill={`url(#c123Bg_${uid})`} />
        {/* Bottom-left block 1 */}
        <rect
          x="10"
          y="33"
          width="19"
          height="19"
          rx="5"
          fill="#2d9d62"
          stroke="#135933"
          strokeWidth="1.8"
        />
        <rect x="13" y="36" width="5" height="2.4" rx="1.2" fill="#8ae8b2" />
        <path d="M 19.5 47 V 38.5 L 17 40.5" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        {/* Bottom-right block 2 */}
        <rect
          x="35"
          y="33"
          width="19"
          height="19"
          rx="5"
          fill="#2885c7"
          stroke="#124b78"
          strokeWidth="1.8"
        />
        <rect x="38" y="36" width="5" height="2.4" rx="1.2" fill="#8ed3ff" />
        <path
          d="M 41.2 40.2 C 41.2 38.2 47.2 38.2 47.2 40.6 C 47.2 42.8 41.2 44.5 41.2 46.8 H 47.6"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Top center block 3 */}
        <rect
          x="22.5"
          y="12"
          width="19"
          height="19"
          rx="5"
          fill="#ea6a28"
          stroke="#8a3307"
          strokeWidth="1.8"
        />
        <rect x="25.5" y="15" width="5" height="2.4" rx="1.2" fill="#ffba8f" />
        <path
          d="M 29 18.2 H 35 L 31.8 21.4 C 34.4 21.4 35.4 22.8 35.4 24.4 C 35.4 26 33.8 27 29.2 26.5"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (resolvedKind === 'count45') {
    // Cheerful 5-petal wildflower & ladybug representing counting 4 and 5
    return (
      <svg
        viewBox="0 0 64 64"
        className={className}
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id={`c45Bg_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fdecf4" />
            <stop offset="100%" stopColor="#f9d0e4" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="29" fill={`url(#c45Bg_${uid})`} />
        {/* Stem & leaf */}
        <path d="M 32 36 V 56" stroke="#2c8a47" strokeWidth="3.6" strokeLinecap="round" />
        <path d="M 32 49 Q 44 43 46 50 Q 38 55 32 49 Z" fill="#47b364" stroke="#206834" strokeWidth="1.4" />
        {/* 5 balanced cartoon petals */}
        <circle cx="32" cy="17" r="7.5" fill="#f0598c" stroke="#9e1e4f" strokeWidth="1.6" />
        <circle cx="43.5" cy="25.5" r="7.5" fill="#f0598c" stroke="#9e1e4f" strokeWidth="1.6" />
        <circle cx="39" cy="38.5" r="7.5" fill="#f0598c" stroke="#9e1e4f" strokeWidth="1.6" />
        <circle cx="25" cy="38.5" r="7.5" fill="#f0598c" stroke="#9e1e4f" strokeWidth="1.6" />
        <circle cx="20.5" cy="25.5" r="7.5" fill="#f0598c" stroke="#9e1e4f" strokeWidth="1.6" />
        {/* Flower center */}
        <circle cx="32" cy="29" r="8.2" fill="#ffd243" stroke="#9e6200" strokeWidth="1.8" />
        <circle cx="29.4" cy="27.8" r="1.25" fill="#4f2f00" />
        <circle cx="34.6" cy="27.8" r="1.25" fill="#4f2f00" />
        <path d="M 29.2 31.4 Q 32 33.8 34.8 31.4" fill="none" stroke="#4f2f00" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (resolvedKind === 'zero') {
    // Empty woven picnic basket illustrating zero count cleanly
    return (
      <svg
        viewBox="0 0 64 64"
        className={className}
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id={`zBg_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e6f5ff" />
            <stop offset="100%" stopColor="#cbe8fc" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="29" fill={`url(#zBg_${uid})`} />
        {/* Basket handle */}
        <path
          d="M 19 31 C 19 16 45 16 45 31"
          fill="none"
          stroke="#8a5020"
          strokeWidth="4"
          strokeLinecap="round"
        />
        {/* Empty oval rim showing zero items */}
        <ellipse cx="32" cy="32" rx="18" ry="5.5" fill="#f3c67f" stroke="#7d4718" strokeWidth="1.8" />
        <ellipse cx="32" cy="32.4" rx="14" ry="3.2" fill="#b4783e" />
        {/* Woven basket body */}
        <path
          d="M 14.5 32.5 L 19.5 49 C 20 51.5 24 53 32 53 C 40 53 44 51.5 44.5 49 L 49.5 32.5 Z"
          fill="#dfa252"
          stroke="#7d4718"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <line x1="17" y1="39.5" x2="47" y2="39.5" stroke="#9e6223" strokeWidth="1.8" />
        <line x1="18.8" y1="45.5" x2="45.2" y2="45.5" stroke="#9e6223" strokeWidth="1.8" />
        <line x1="25" y1="34" x2="26.5" y2="52" stroke="#9e6223" strokeWidth="1.6" />
        <line x1="32" y1="34" x2="32" y2="52" stroke="#9e6223" strokeWidth="1.6" />
        <line x1="39" y1="34" x2="37.5" y2="52" stroke="#9e6223" strokeWidth="1.6" />
        {/* Clear crisp '0' badge on basket */}
        <circle cx="32" cy="43" r="6.8" fill="#ffffff" stroke="#7d4718" strokeWidth="1.5" />
        <ellipse cx="32" cy="43" rx="2.7" ry="3.8" fill="none" stroke="#166047" strokeWidth="2.1" />
      </svg>
    );
  }

  if (resolvedKind === 'count678') {
    // Cheerful red toy car from Lesson 5 matching Explore Cars activity
    return (
      <svg
        viewBox="0 0 64 64"
        className={className}
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id={`c678Bg_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e8f9e4" />
            <stop offset="100%" stopColor="#c7efc0" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="29" fill={`url(#c678Bg_${uid})`} />
        {/* Road stripe */}
        <path d="M 8 46 Q 32 42 56 46 L 56 54 Q 32 61 8 54 Z" fill="#63747c" />
        {/* Red car body */}
        <path
          d="M 19 29 L 24 21 C 25.2 19.3 27 18.5 29 18.5 H 39 C 41.2 18.5 43 19.6 44.2 21.4 L 47.5 28.5 L 52.5 30 C 54.4 30.6 55.5 32.3 55.5 34.4 V 40.5 H 10.5 V 34.8 C 10.5 32 12.6 29.8 15.5 29.4 Z"
          fill="#e24334"
          stroke="#7e1a12"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Windows */}
        <path
          d="M 24.5 28 L 27.6 22 H 34 V 28 Z"
          fill="#d6f2ff"
          stroke="#7e1a12"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M 36.5 28 V 22 H 41.6 L 44.2 28 Z"
          fill="#d6f2ff"
          stroke="#7e1a12"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Headlight & white door badge */}
        <circle cx="52.5" cy="34.5" r="2.2" fill="#ffe162" />
        {/* Wheels */}
        <circle cx="21" cy="41.5" r="5.8" fill="#2d3438" stroke="#14181a" strokeWidth="1.5" />
        <circle cx="21" cy="41.5" r="2.5" fill="#e6ecf0" />
        <circle cx="43.5" cy="41.5" r="5.8" fill="#2d3438" stroke="#14181a" strokeWidth="1.5" />
        <circle cx="43.5" cy="41.5" r="2.5" fill="#e6ecf0" />
      </svg>
    );
  }

  // Locked future/gated station padlock
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <circle cx="32" cy="32" r="29" fill="#e4eae7" />
      <path
        d="M 23 28 V 22 C 23 16.8 27 13 32 13 C 37 13 41 16.8 41 22 V 28"
        fill="none"
        stroke="#62736c"
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <rect
        x="18"
        y="27"
        width="28"
        height="22"
        rx="6"
        fill="#99aba3"
        stroke="#4f6059"
        strokeWidth="2"
      />
      <circle cx="32" cy="36.5" r="3.2" fill="#3a4a43" />
      <path d="M 32 39 V 44" stroke="#3a4a43" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}
