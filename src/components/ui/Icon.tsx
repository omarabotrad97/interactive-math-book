import type { SVGProps } from 'react';

export type IconName =
  | 'sprout'
  | 'compass'
  | 'crown'
  | 'star'
  | 'starOutline'
  | 'trophy'
  | 'medal'
  | 'chart'
  | 'volume'
  | 'volumeMute'
  | 'refresh'
  | 'map'
  | 'lock'
  | 'unlock'
  | 'gear'
  | 'book'
  | 'hand'
  | 'lightbulb'
  | 'target'
  | 'infinity'
  | 'sparkle'
  | 'spark'
  | 'dice'
  | 'flask'
  | 'printer'
  | 'pencil'
  | 'speaker'
  | 'close'
  | 'mic'
  | 'micOff'
  | 'trash'
  | 'check'
  | 'flame'
  | 'owl'
  | 'city'
  | 'numbers'
  | 'rocket'
  | 'sun'
  | 'link'
  | 'bridge'
  | 'eye'
  | 'speech'
  | 'plane'
  | 'puzzle'
  | 'brain'
  | 'search'
  | 'million-reader'
  | 'zero-hunter'
  | 'formula-architect'
  | 'chevronDown'
  | 'chevronUp'
  | 'chevronLeft'
  | 'chevronRight'
  | 'arrowLeft'
  | 'arrowRight'
  | 'info'
  | 'alert'
  | 'menu'
  | 'home'
  | 'heartOn'
  | 'heartOff'
  | 'table'
  | 'layers'
  | 'shieldCheck'
  | 'moreHorizontal';

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName | string;
  size?: number;
}

/**
 * Crisp inline vector icon system matching legacy `getIconSVG` plus UI navigation primitives.
 * Strictly avoids emoji across all surfaces.
 */
export function Icon({
  name,
  size = 20,
  className = '',
  'aria-hidden': ariaHidden = true,
  ...rest
}: IconProps) {
  const baseClass = `svg-ico inline-block shrink-0 ${className}`.trim();

  if (name === 'owl') {
    return (
      <svg
        viewBox="0 0 32 32"
        width={size}
        height={size}
        className={baseClass}
        fill="none"
        aria-hidden={ariaHidden}
        {...rest}
      >
        <ellipse cx="16" cy="18" rx="12" ry="11" fill="var(--brand-mascot-body)" />
        <ellipse cx="12" cy="15" rx="4.5" ry="5" fill="#ffffff" />
        <ellipse cx="20" cy="15" rx="4.5" ry="5" fill="#ffffff" />
        <circle cx="12" cy="15" r="2" fill="var(--ink-dark)" />
        <circle cx="20" cy="15" r="2" fill="var(--ink-dark)" />
        <polygon points="16,18 18,22 14,22" fill="var(--brand-mascot-accent)" />
      </svg>
    );
  }

  const strokeProps = {
    viewBox: '0 0 24 24',
    width: size,
    height: size,
    className: baseClass,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': ariaHidden,
    ...rest,
  };

  switch (name) {
    case 'sprout':
      return (
        <svg {...strokeProps}>
          <path d="M7 20h10" />
          <path d="M10 20c0-7 3-7 3-12" />
          <path d="M13 8c2.5-3 6.5-2.5 7 0-1 4-5 4-7 4" />
          <path d="M13 11c-2.5-2-5.5-1.5-6 .5 1 3.5 4.5 3.5 6 3.5" />
        </svg>
      );
    case 'compass':
      return (
        <svg {...strokeProps}>
          <circle cx="12" cy="12" r="10" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </svg>
      );
    case 'crown':
      return (
        <svg {...strokeProps}>
          <path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z" />
          <circle cx="12" cy="19" r="1" />
        </svg>
      );
    case 'star':
      return (
        <svg
          viewBox="0 0 24 24"
          width={size}
          height={size}
          className={baseClass}
          fill="currentColor"
          stroke="none"
          aria-hidden={ariaHidden}
          {...rest}
        >
          <polygon points="12,2 15.2,8.5 22.8,9.4 17.1,14.6 18.7,22 12,18.2 5.3,22 6.9,14.6 1.2,9.4 8.8,8.5" />
        </svg>
      );
    case 'starOutline':
      return (
        <svg {...strokeProps}>
          <polygon points="12,2 15.2,8.5 22.8,9.4 17.1,14.6 18.7,22 12,18.2 5.3,22 6.9,14.6 1.2,9.4 8.8,8.5" />
        </svg>
      );
    case 'trophy':
      return (
        <svg {...strokeProps}>
          <path d="M6 9H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2" />
          <path d="M18 9h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2" />
          <path d="M4 3h16v6a8 8 0 0 1-16 0V3z" />
          <path d="M12 17v4" />
          <path d="M8 21h8" />
        </svg>
      );
    case 'medal':
      return (
        <svg {...strokeProps}>
          <circle cx="12" cy="8" r="6" />
          <path d="M15.5 13.5L18 22l-6-3-6 3 2.5-8.5" />
        </svg>
      );
    case 'chart':
      return (
        <svg {...strokeProps}>
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
          <line x1="2" y1="20" x2="22" y2="20" />
        </svg>
      );
    case 'volume':
    case 'speaker':
      return (
        <svg {...strokeProps}>
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
        </svg>
      );
    case 'volumeMute':
      return (
        <svg {...strokeProps}>
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      );
    case 'refresh':
      return (
        <svg {...strokeProps}>
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
        </svg>
      );
    case 'map':
      return (
        <svg {...strokeProps}>
          <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
          <line x1="8" y1="2" x2="8" y2="18" />
          <line x1="16" y1="6" x2="16" y2="22" />
        </svg>
      );
    case 'lock':
      return (
        <svg {...strokeProps}>
          <rect x="3" y="11" width="18" height="11" rx="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      );
    case 'unlock':
      return (
        <svg {...strokeProps}>
          <rect x="3" y="11" width="18" height="11" rx="2" />
          <path d="M7 11V7a5 5 0 0 1 9.9-1" />
        </svg>
      );
    case 'gear':
      return (
        <svg {...strokeProps}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
    case 'book':
      return (
        <svg {...strokeProps}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      );
    case 'hand':
      return (
        <svg {...strokeProps}>
          <path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v4" />
          <path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v7" />
          <path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8" />
          <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.83L7 15" />
        </svg>
      );
    case 'lightbulb':
      return (
        <svg {...strokeProps}>
          <path d="M9 18h6" />
          <path d="M10 22h4" />
          <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5.76.76 1.23 1.52 1.41 2.5z" />
        </svg>
      );
    case 'target':
      return (
        <svg {...strokeProps}>
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="6" />
          <circle cx="12" cy="12" r="2" />
        </svg>
      );
    case 'infinity':
      return (
        <svg {...strokeProps}>
          <path d="M18.178 8c5.096 0 5.096 8 0 8-2.673 0-4.577-2.617-6.178-5.322-1.6 2.705-3.505 5.322-6.178 5.322-5.096 0-5.096-8 0-8 2.673 0 4.577 2.617 6.178 5.322 1.6-2.705 3.505-5.322 6.178-5.322z" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg
          viewBox="0 0 24 24"
          width={size}
          height={size}
          className={baseClass}
          fill="currentColor"
          stroke="none"
          aria-hidden={ariaHidden}
          {...rest}
        >
          <polygon points="12,2 14.5,9.5 22,12 14.5,14.5 12,22 9.5,14.5 2,12 9.5,9.5" />
        </svg>
      );
    case 'spark':
      return (
        <svg {...strokeProps}>
          <polygon
            points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"
            fill="var(--brand-gold)"
            stroke="var(--gold-ink)"
          />
        </svg>
      );
    case 'dice':
      return (
        <svg {...strokeProps}>
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <circle cx="8" cy="8" r="1" fill="currentColor" />
          <circle cx="16" cy="8" r="1" fill="currentColor" />
          <circle cx="8" cy="16" r="1" fill="currentColor" />
          <circle cx="16" cy="16" r="1" fill="currentColor" />
          <circle cx="12" cy="12" r="1" fill="currentColor" />
        </svg>
      );
    case 'flask':
      return (
        <svg {...strokeProps}>
          <path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2" />
          <line x1="8.5" y1="2" x2="15.5" y2="2" />
          <line x1="8.5" y1="14" x2="15.5" y2="14" />
        </svg>
      );
    case 'printer':
      return (
        <svg {...strokeProps}>
          <polyline points="6 9 6 2 18 2 18 9" />
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
          <rect x="6" y="14" width="12" height="8" />
        </svg>
      );
    case 'pencil':
      return (
        <svg {...strokeProps}>
          <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
        </svg>
      );
    case 'close':
      return (
        <svg {...strokeProps} strokeWidth={2.5}>
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      );
    case 'mic':
      return (
        <svg {...strokeProps}>
          <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
          <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
          <line x1="12" y1="19" x2="12" y2="23" />
          <line x1="8" y1="23" x2="16" y2="23" />
        </svg>
      );
    case 'micOff':
      return (
        <svg {...strokeProps}>
          <line x1="1" y1="1" x2="23" y2="23" />
          <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6" />
          <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23" />
          <line x1="12" y1="19" x2="12" y2="23" />
          <line x1="8" y1="23" x2="16" y2="23" />
        </svg>
      );
    case 'trash':
      return (
        <svg {...strokeProps}>
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        </svg>
      );
    case 'check':
      return (
        <svg {...strokeProps} strokeWidth={3}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
      );
    case 'flame':
      return (
        <svg {...strokeProps}>
          <path
            d="M8.5 14.5A3.5 3.5 0 0 0 12 18a3.5 3.5 0 0 0 3.5-3.5c0-2-1.5-3.5-2.5-5 0 0-.5 1.5-1.5 1.5s-1.5-1.5-1.5-1.5c-1 1.5-1.5 3.5-1.5 5z"
            fill="var(--brand-mascot-accent)"
          />
          <path
            d="M12 2c1 3 4 5.5 4 10a4 4 0 0 1-8 0c0-4.5 3-7 4-10z"
            stroke="var(--gold)"
          />
        </svg>
      );
    case 'city':
      return (
        <svg {...strokeProps}>
          <rect x="4" y="2" width="16" height="20" rx="2" />
          <line x1="9" y1="6" x2="9" y2="6.01" />
          <line x1="15" y1="6" x2="15" y2="6.01" />
          <line x1="9" y1="10" x2="9" y2="10.01" />
          <line x1="15" y1="10" x2="15" y2="10.01" />
          <line x1="9" y1="14" x2="9" y2="14.01" />
          <line x1="15" y1="14" x2="15" y2="14.01" />
          <line x1="9" y1="18" x2="15" y2="18" />
        </svg>
      );
    case 'numbers':
      return (
        <svg {...strokeProps}>
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M8 8h2v8" />
          <path d="M14 8h2v4h-2v4h2" />
        </svg>
      );
    case 'rocket':
      return (
        <svg {...strokeProps}>
          <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
          <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
          <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
          <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
        </svg>
      );
    case 'sun':
      return (
        <svg {...strokeProps}>
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
      );
    case 'link':
      return (
        <svg {...strokeProps}>
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
      );
    case 'bridge':
      return (
        <svg {...strokeProps}>
          <path d="M4 19V5" />
          <path d="M20 19V5" />
          <path d="M4 10h16" />
          <path d="M4 15c4-3 12-3 16 0" />
        </svg>
      );
    case 'eye':
      return (
        <svg {...strokeProps}>
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case 'speech':
      return (
        <svg {...strokeProps}>
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
    case 'plane':
      return (
        <svg {...strokeProps}>
          <path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3.5c-.5-.5-2.5 0-4 1.5L13.5 8.5 5.3 6.7c-.8-.2-1.5.2-1.8.9l-.3.7c-.3.7 0 1.5.6 2l5.7 4.2-2.5 2.5-3-.5c-.5-.1-1 .1-1.3.5l-.2.2c-.3.4-.2 1 .2 1.4l2.4 2.4c.4.4 1 .5 1.4.2l.2-.2c.4-.3.6-.8.5-1.3l-.5-3 2.5-2.5 4.2 5.7c.5.6 1.3.9 2 .6l.7-.3c.7-.3 1.1-1 .9-1.8z" />
        </svg>
      );
    case 'puzzle':
      return (
        <svg {...strokeProps}>
          <path d="M19.439 7.85c0-1.57-1.28-2.85-2.85-2.85h-1.71a2.85 2.85 0 0 1-5.7 0H7.469C5.9 5 4.62 6.28 4.62 7.85v1.71a2.85 2.85 0 0 0 0 5.7v1.71c0 1.57 1.28 2.85 2.85 2.85h1.71a2.85 2.85 0 0 1 5.7 0h1.71c1.57 0 2.85-1.28 2.85-2.85v-1.71a2.85 2.85 0 0 0 0-5.7V7.85z" />
        </svg>
      );
    case 'brain':
      return (
        <svg {...strokeProps}>
          <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-5.04z" />
          <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-5.04z" />
        </svg>
      );
    case 'search':
      return (
        <svg {...strokeProps}>
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      );
    case 'million-reader':
      return (
        <svg {...strokeProps} strokeWidth={2.2}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path
            d="M6.5 2H20v14H6.5A2.5 2.5 0 0 1 4 14.5v-10A2.5 2.5 0 0 1 6.5 2z"
            fill="currentColor"
            fillOpacity={0.22}
          />
          <polygon
            points="12,5 13.5,8.5 17,9 14.5,11.5 15,15 12,13 9,15 9.5,11.5 7,9 10.5,8.5"
            fill="currentColor"
          />
        </svg>
      );
    case 'zero-hunter':
      return (
        <svg {...strokeProps} strokeWidth={2.2}>
          <circle cx="12" cy="12" r="9.5" />
          <ellipse cx="8.5" cy="12" rx="1.8" ry="3.2" fill="currentColor" fillOpacity={0.3} />
          <ellipse cx="15.5" cy="12" rx="1.8" ry="3.2" fill="currentColor" fillOpacity={0.3} />
          <line x1="12" y1="2.5" x2="12" y2="5.5" />
          <line x1="12" y1="18.5" x2="12" y2="21.5" />
        </svg>
      );
    case 'formula-architect':
      return (
        <svg {...strokeProps} strokeWidth={2.2}>
          <circle cx="12" cy="12" r="9.5" />
          <path d="M7 18.5l5-13 5 13" />
          <line x1="9" y1="13.5" x2="15" y2="13.5" />
          <circle cx="12" cy="5.5" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'chevronDown':
      return (
        <svg {...strokeProps} strokeWidth={2.2}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      );
    case 'chevronUp':
      return (
        <svg {...strokeProps} strokeWidth={2.2}>
          <polyline points="18 15 12 9 6 15" />
        </svg>
      );
    case 'chevronLeft':
      return (
        <svg {...strokeProps} strokeWidth={2.2}>
          <polyline points="15 18 9 12 15 6" />
        </svg>
      );
    case 'chevronRight':
      return (
        <svg {...strokeProps} strokeWidth={2.2}>
          <polyline points="9 18 15 12 9 6" />
        </svg>
      );
    case 'arrowLeft':
      return (
        <svg {...strokeProps} strokeWidth={2.2}>
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
      );
    case 'arrowRight':
      return (
        <svg {...strokeProps} strokeWidth={2.2}>
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        </svg>
      );
    case 'info':
      return (
        <svg {...strokeProps}>
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="16" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
      );
    case 'alert':
      return (
        <svg {...strokeProps}>
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      );
    case 'menu':
      return (
        <svg {...strokeProps}>
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="18" x2="20" y2="18" />
        </svg>
      );
    case 'home':
      return (
        <svg {...strokeProps}>
          <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z" />
        </svg>
      );
    case 'heartOn':
      return (
        <svg
          viewBox="0 0 24 24"
          width={size}
          height={size}
          className={baseClass}
          fill="currentColor"
          stroke="none"
          aria-hidden={ariaHidden}
          {...rest}
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      );
    case 'heartOff':
      return (
        <svg {...strokeProps}>
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      );
    case 'table':
      return (
        <svg {...strokeProps}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <line x1="3" y1="10" x2="21" y2="10" />
          <line x1="9" y1="4" x2="9" y2="20" />
        </svg>
      );
    case 'layers':
      return (
        <svg {...strokeProps}>
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 12 12 17 22 12" />
          <polyline points="2 17 12 22 22 17" />
        </svg>
      );
    case 'shieldCheck':
      return (
        <svg {...strokeProps}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      );
    case 'moreHorizontal':
      return (
        <svg {...strokeProps}>
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
          <circle cx="19" cy="12" r="1.5" fill="currentColor" />
          <circle cx="5" cy="12" r="1.5" fill="currentColor" />
        </svg>
      );
    default:
      return (
        <svg {...strokeProps}>
          <circle cx="12" cy="12" r="10" />
        </svg>
      );
  }
}
