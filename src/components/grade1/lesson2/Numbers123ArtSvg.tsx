export function ButterflySvg({
  color,
  className = 'h-11 w-12',
}: {
  color: 'yellow' | 'blue' | 'red';
  className?: string;
}) {
  const pal = {
    yellow: { wing: '#f6c93b', inner: '#ffea94', stroke: '#9c710c' },
    blue: { wing: '#3687cf', inner: '#9cd0fa', stroke: '#194d80' },
    red: { wing: '#df4848', inner: '#ff9d96', stroke: '#8c1d22' },
  }[color];
  return (
    <svg viewBox="0 0 68 56" aria-hidden="true" className={className}>
      <ellipse cx="20" cy="22" rx="14" ry="12" fill={pal.wing} stroke={pal.stroke} strokeWidth="1.8" />
      <ellipse cx="48" cy="22" rx="14" ry="12" fill={pal.wing} stroke={pal.stroke} strokeWidth="1.8" />
      <ellipse cx="22" cy="36" rx="10" ry="9" fill={pal.inner} stroke={pal.stroke} strokeWidth="1.6" />
      <ellipse cx="46" cy="36" rx="10" ry="9" fill={pal.inner} stroke={pal.stroke} strokeWidth="1.6" />
      <rect x="31" y="15" width="6" height="28" rx="3" fill="#3a2c24" />
      <path d="M32 16 C28 9, 24 8, 22 10 M36 16 C40 9, 44 8, 46 10" fill="none" stroke="#3a2c24" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function ShellSvg({
  color,
  className = 'h-12 w-12',
}: {
  color: 'red' | 'orange' | 'blue';
  className?: string;
}) {
  const pal = {
    red: { fill: '#e04f54', stroke: '#8a1e24', rib: '#ffa6a8' },
    orange: { fill: '#ef8f2c', stroke: '#9c4e0c', rib: '#ffd194' },
    blue: { fill: '#3588d4', stroke: '#184b7d', rib: '#a6d6ff' },
  }[color];
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <path
        d="M32 50 C18 50, 10 38, 12 24 C16 14, 48 14, 52 24 C54 38, 46 50, 32 50 Z"
        fill={pal.fill}
        stroke={pal.stroke}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M32 48 L22 20 M32 48 L32 17 M32 48 L42 20" stroke={pal.rib} strokeWidth="2.2" strokeLinecap="round" />
      <rect x="26" y="48" width="12" height="5" rx="2.5" fill={pal.stroke} />
    </svg>
  );
}

export function BirdSpeciesSvg({
  species,
  className = 'h-12 w-12',
}: {
  species: 'sparrow' | 'chick' | 'pigeon' | 'duck';
  className?: string;
}) {
  const pal = {
    sparrow: { body: '#a87448', wing: '#754b28', beak: '#e59a28' },
    chick: { body: '#f7d13b', wing: '#e2b214', beak: '#e57c23' },
    pigeon: { body: '#8da4b8', wing: '#5b7285', beak: '#d99038' },
    duck: { body: '#f2f5f2', wing: '#c7d4cf', beak: '#ef8e24' },
  }[species];
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <ellipse cx="30" cy="38" rx="16" ry="12" fill={pal.body} stroke="#3c2f24" strokeWidth="1.8" />
      <circle cx="42" cy="24" r="10" fill={pal.body} stroke="#3c2f24" strokeWidth="1.8" />
      <circle cx="46" cy="22" r="2.2" fill="#182220" />
      <polygon points="51,23 60,26 51,29" fill={pal.beak} stroke="#7d4a14" strokeWidth="1" />
      <ellipse cx="26" cy="40" rx="9" ry="5.5" fill={pal.wing} />
      <polygon points="14,36 6,31 9,42" fill={pal.wing} />
      <line x1="27" y1="50" x2="27" y2="57" stroke="#c8791e" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="35" y1="50" x2="35" y2="57" stroke="#c8791e" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function SpoonSvg({ className = 'h-12 w-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <ellipse cx="32" cy="18" rx="10" ry="13" fill="#cfd9de" stroke="#5c6e78" strokeWidth="2" />
      <ellipse cx="30" cy="16" rx="4" ry="6" fill="#ffffff" opacity="0.5" />
      <rect x="29" y="30" width="6" height="27" rx="3" fill="#b8c6cd" stroke="#5c6e78" strokeWidth="1.8" />
    </svg>
  );
}
