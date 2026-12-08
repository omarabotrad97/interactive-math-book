export function StarItemSvg({
  color,
  className = 'h-11 w-11',
}: {
  color: 'blue' | 'green' | 'red';
  className?: string;
}) {
  const palette = {
    blue: { fill: '#3588d4', stroke: '#194d80' },
    green: { fill: '#2fa368', stroke: '#165e39' },
    red: { fill: '#e04848', stroke: '#8c1d22' },
  }[color];
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <polygon
        points="32,6 39.5,22 57,24.2 44,36.2 47.4,54 32,45.2 16.6,54 20,36.2 7,24.2 24.5,22"
        fill={palette.fill}
        stroke={palette.stroke}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="28" cy="24" r="3" fill="#ffffff" opacity="0.45" />
    </svg>
  );
}

export function Lesson5ObjectSvg({
  kind,
  className = 'h-11 w-11',
}: {
  kind: 'banana' | 'cherry' | 'mug' | 'book' | 'smiley';
  className?: string;
}) {
  if (kind === 'banana') {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
        <path
          d="M14 44 C26 52, 48 44, 52 16 C48 14, 44 16, 43 21 C38 35, 25 40, 15 39 Z"
          fill="#f4cb38"
          stroke="#9c7511"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M51 14 L54 11" stroke="#6c4a1d" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'cherry') {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
        <path d="M24 38 C26 22, 34 14, 40 12 C38 20, 42 28, 42 38" fill="none" stroke="#2f7d48" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M36 14 C44 10, 52 14, 50 20 C44 22, 38 18, 36 14 Z" fill="#3fa360" stroke="#1e5e34" strokeWidth="1.3" />
        <circle cx="22" cy="43" r="11" fill="#d92b3a" stroke="#80141e" strokeWidth="1.8" />
        <circle cx="42" cy="45" r="11" fill="#c92232" stroke="#80141e" strokeWidth="1.8" />
        <circle cx="19" cy="39" r="2.6" fill="#ffffff" opacity="0.42" />
        <circle cx="39" cy="41" r="2.6" fill="#ffffff" opacity="0.42" />
      </svg>
    );
  }
  if (kind === 'mug') {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
        <path d="M44 24 C53 24, 54 40, 44 40" fill="none" stroke="#1d658a" strokeWidth="4.5" strokeLinecap="round" />
        <rect x="14" y="18" width="30" height="32" rx="6" fill="#4aa0c9" stroke="#184d69" strokeWidth="2" />
        <ellipse cx="29" cy="18" rx="15" ry="4" fill="#d9eef8" stroke="#184d69" strokeWidth="1.8" />
      </svg>
    );
  }
  if (kind === 'book') {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
        <rect x="12" y="12" width="40" height="42" rx="5" fill="#1e7b62" stroke="#0d4a3a" strokeWidth="2" />
        <rect x="12" y="12" width="9" height="42" rx="3" fill="#135745" />
        <rect x="26" y="20" width="18" height="6" rx="2" fill="#f3d485" />
        <line x1="26" y1="33" x2="44" y2="33" stroke="#e4f2ed" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <circle cx="32" cy="32" r="22" fill="#f7cf46" stroke="#a67c0e" strokeWidth="2.2" />
      <circle cx="24" cy="27" r="3" fill="#2c2414" />
      <circle cx="40" cy="27" r="3" fill="#2c2414" />
      <path d="M22 37 Q32 47 42 37" fill="none" stroke="#2c2414" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}
