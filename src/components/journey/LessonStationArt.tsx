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
  className = 'w-[84%] h-[84%]',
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

  if (resolvedKind === 'project') {
    // Storybook rolled treasure map & golden compass representing Unit Project
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`projBg_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fff2d6" />
            <stop offset="100%" stopColor="#f8d89c" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="29" fill={`url(#projBg_${uid})`} />
        <rect x="14" y="18" width="36" height="28" rx="5" fill="#fffaf0" stroke="#8a4f16" strokeWidth="2" />
        <path d="M 21 38 Q 27 26 33 32 T 44 24" fill="none" stroke="#c85c28" strokeWidth="2.4" strokeDasharray="3 2.5" strokeLinecap="round" />
        <circle cx="21" cy="38" r="3" fill="#0b6049" />
        <circle cx="44" cy="24" r="3.4" fill="#e24334" stroke="#7e1a12" strokeWidth="1.2" />
        <circle cx="44" cy="44" r="9.5" fill="#f5b82e" stroke="#7a4b06" strokeWidth="1.8" />
        <path d="M 44 37.5 L 46.5 44 L 44 50.5 L 41.5 44 Z" fill="#0b6049" />
      </svg>
    );
  }

  if (resolvedKind === 'placeValue') {
    // Three-period place value towers (Ones, Thousands, Millions)
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`pvBg_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e5f7ee" />
            <stop offset="100%" stopColor="#b8e5ce" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="29" fill={`url(#pvBg_${uid})`} />
        <rect x="13" y="34" width="11" height="16" rx="3" fill="#2d9d62" stroke="#135933" strokeWidth="1.8" />
        <rect x="26.5" y="25" width="11" height="25" rx="3" fill="#2885c7" stroke="#124b78" strokeWidth="1.8" />
        <rect x="40" y="16" width="11" height="34" rx="3" fill="#ea6a28" stroke="#8a3307" strokeWidth="1.8" />
        <line x1="10" y1="50" x2="54" y2="50" stroke="#164636" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="45.5" cy="11.5" r="2.8" fill="#f5b82e" stroke="#7a4b06" strokeWidth="1.2" />
      </svg>
    );
  }

  if (resolvedKind === 'compare') {
    // Golden desert balance scale representing Comparing & Ordering Numbers
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`cmpBg_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e8f3ff" />
            <stop offset="100%" stopColor="#c4dffb" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="29" fill={`url(#cmpBg_${uid})`} />
        <path d="M 32 16 V 48" stroke="#7a4b06" strokeWidth="3.2" strokeLinecap="round" />
        <rect x="21" y="46" width="22" height="5" rx="2.5" fill="#98600d" />
        <line x1="14" y1="24" x2="50" y2="21" stroke="#c88116" strokeWidth="3" strokeLinecap="round" />
        <path d="M 14 24 L 10 35 H 18 Z" fill="none" stroke="#7a4b06" strokeWidth="1.5" />
        <path d="M 9 35 Q 14 41 19 35 Z" fill="#f5b82e" stroke="#7a4b06" strokeWidth="1.5" />
        <path d="M 50 21 L 46 32 H 54 Z" fill="none" stroke="#7a4b06" strokeWidth="1.5" />
        <path d="M 45 32 Q 50 38 55 32 Z" fill="#f5b82e" stroke="#7a4b06" strokeWidth="1.5" />
        <circle cx="32" cy="22.5" r="3.4" fill="#0b6049" stroke="#ffffff" strokeWidth="1.4" />
      </svg>
    );
  }

  if (resolvedKind === 'addSub') {
    // Bright mosaic Plus & Minus tiles for Addition & Subtraction
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`asBg_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fff1e6" />
            <stop offset="100%" stopColor="#ffd7ba" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="29" fill={`url(#asBg_${uid})`} />
        <rect x="12" y="16" width="22" height="22" rx="6" fill="#0b6049" stroke="#063d2e" strokeWidth="1.8" />
        <path d="M 23 21 V 33 M 17 27 H 29" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" />
        <rect x="30" y="28" width="22" height="22" rx="6" fill="#d95c26" stroke="#7e2c0a" strokeWidth="1.8" />
        <path d="M 35 39 H 47" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (resolvedKind === 'negative') {
    // Thermometer & sea-level horizon representing Negative Numbers
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`negBg_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e6f6ff" />
            <stop offset="100%" stopColor="#b8e2f8" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="29" fill={`url(#negBg_${uid})`} />
        <rect x="26" y="11" width="12" height="31" rx="6" fill="#ffffff" stroke="#185b86" strokeWidth="2" />
        <circle cx="32" cy="45" r="9" fill="#2885c7" stroke="#185b86" strokeWidth="2" />
        <rect x="29.5" y="24" width="5" height="19" rx="2.5" fill="#2885c7" />
        <line x1="14" y1="30" x2="22" y2="30" stroke="#e24334" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M 43 22 H 51 M 47 18 V 26" stroke="#0b6049" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (resolvedKind === 'tablePlan') {
    // Organized data table card & golden checkmark
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`tblBg_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f3ecff" />
            <stop offset="100%" stopColor="#d9c6fa" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="29" fill={`url(#tblBg_${uid})`} />
        <rect x="14" y="16" width="36" height="32" rx="6" fill="#ffffff" stroke="#5b349e" strokeWidth="2" />
        <rect x="14" y="16" width="36" height="9" rx="4" fill="#6e42bd" />
        <line x1="14" y1="32" x2="50" y2="32" stroke="#b9a3e3" strokeWidth="1.6" />
        <line x1="14" y1="40" x2="50" y2="40" stroke="#b9a3e3" strokeWidth="1.6" />
        <line x1="26" y1="25" x2="26" y2="48" stroke="#b9a3e3" strokeWidth="1.6" />
        <line x1="38" y1="25" x2="38" y2="48" stroke="#b9a3e3" strokeWidth="1.6" />
      </svg>
    );
  }

  if (resolvedKind === 'exam') {
    // Golden trophy shield medal for Unit Final Exam
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`exBg_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fff4cf" />
            <stop offset="100%" stopColor="#ffd772" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="29" fill={`url(#exBg_${uid})`} />
        <path
          d="M 32 12 L 48 18 V 33 C 48 43 41 49 32 53 C 23 49 16 43 16 33 V 18 Z"
          fill="#f5b82e"
          stroke="#7a4b06"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M 32 22 L 34.8 28 L 41.2 28.8 L 36.4 33.2 L 37.8 39.5 L 32 36.2 L 26.2 39.5 L 27.6 33.2 L 22.8 28.8 L 29.2 28 Z"
          fill="#ffffff"
          stroke="#98600d"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (resolvedKind === 'gridMultiply') {
    // Lattice & intersecting lines for Unit 2 Project
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`gmBg_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffefe0" />
            <stop offset="100%" stopColor="#fad0a7" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="29" fill={`url(#gmBg_${uid})`} />
        <line x1="16" y1="24" x2="48" y2="24" stroke="#9e470f" strokeWidth="3" strokeLinecap="round" />
        <line x1="16" y1="40" x2="48" y2="40" stroke="#9e470f" strokeWidth="3" strokeLinecap="round" />
        <line x1="24" y1="16" x2="24" y2="48" stroke="#0b6049" strokeWidth="3" strokeLinecap="round" />
        <line x1="40" y1="16" x2="40" y2="48" stroke="#0b6049" strokeWidth="3" strokeLinecap="round" />
        <circle cx="24" cy="24" r="3.4" fill="#f5b82e" stroke="#7a4b06" strokeWidth="1.3" />
        <circle cx="40" cy="24" r="3.4" fill="#f5b82e" stroke="#7a4b06" strokeWidth="1.3" />
        <circle cx="24" cy="40" r="3.4" fill="#f5b82e" stroke="#7a4b06" strokeWidth="1.3" />
        <circle cx="40" cy="40" r="3.4" fill="#f5b82e" stroke="#7a4b06" strokeWidth="1.3" />
      </svg>
    );
  }

  if (resolvedKind === 'mentalMath') {
    // Crisp multiplication sparkle & golden bolt for Mental Multiplication
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`mmBg_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e8f8f0" />
            <stop offset="100%" stopColor="#bde8d1" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="29" fill={`url(#mmBg_${uid})`} />
        <rect x="16" y="16" width="32" height="32" rx="10" fill="#9e470f" stroke="#5f2704" strokeWidth="2" />
        <path d="M 24 24 L 40 40 M 40 24 L 24 40" stroke="#ffe382" strokeWidth="4.2" strokeLinecap="round" />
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
