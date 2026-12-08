import { useId } from 'react';

function useCleanId(prefix: string): string {
  const raw = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return `${prefix}-${raw}`;
}

export function FlowerSvg({
  color,
  className = 'h-11 w-11',
}: {
  color: 'yellow' | 'red';
  className?: string;
}) {
  const petal = color === 'yellow' ? '#f5c23b' : '#e04848';
  const stroke = color === 'yellow' ? '#a6760f' : '#8f1f24';
  const center = color === 'yellow' ? '#d96b1f' : '#f7d154';
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <path d="M32 34 L32 58" stroke="#2f854d" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M32 48 C40 44, 46 46, 44 52 C38 54, 34 52, 32 48 Z" fill="#3da362" stroke="#1e6138" strokeWidth="1.2" />
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse
          key={deg}
          cx="32"
          cy="17"
          rx="8"
          ry="11"
          fill={petal}
          stroke={stroke}
          strokeWidth="1.5"
          transform={`rotate(${deg} 32 28)`}
        />
      ))}
      <circle cx="32" cy="28" r="8" fill={center} stroke={stroke} strokeWidth="1.5" />
    </svg>
  );
}

export function VaseSvg({ count, color }: { count: number; color: 'yellow' | 'red' }) {
  const gid = useCleanId('vase');
  return (
    <svg viewBox="0 0 140 130" aria-hidden="true" className="h-28 w-32">
      <defs>
        <linearGradient id={gid} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6bb5d6" />
          <stop offset="100%" stopColor="#266b8a" />
        </linearGradient>
      </defs>
      {/* Placed flowers peeking out */}
      {Array.from({ length: count }).map((_, idx) => {
        const offsets = [-30, -15, 0, 15, 30];
        const dx = offsets[idx % offsets.length];
        return (
          <g key={idx} transform={`translate(${70 + dx} ${26 + (idx % 2) * 5})`}>
            <line x1="0" y1="8" x2={-dx * 0.4} y2="34" stroke="#2f854d" strokeWidth="2.8" />
            <circle
              r="9"
              fill={color === 'yellow' ? '#f5c23b' : '#e04848'}
              stroke={color === 'yellow' ? '#a6760f' : '#8f1f24'}
              strokeWidth="1.4"
            />
            <circle r="3.6" fill={color === 'yellow' ? '#d96b1f' : '#f7d154'} />
          </g>
        );
      })}
      <ellipse cx="70" cy="120" rx="34" ry="5.5" fill="rgba(22,46,38,0.14)" />
      <path
        d="M50 54 L90 54 L84 68 C102 80, 102 108, 86 118 L54 118 C38 108, 38 80, 56 68 Z"
        fill={`url(#${gid})`}
        stroke="#184961"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <ellipse cx="70" cy="54" rx="22" ry="5" fill="#9cd6f0" stroke="#184961" strokeWidth="2" />
    </svg>
  );
}

export function TeddyBearSvg({ className = 'h-12 w-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <circle cx="19" cy="16" r="7" fill="#b87a44" stroke="#69401c" strokeWidth="1.8" />
      <circle cx="19" cy="16" r="3.5" fill="#e6be93" />
      <circle cx="45" cy="16" r="7" fill="#b87a44" stroke="#69401c" strokeWidth="1.8" />
      <circle cx="45" cy="16" r="3.5" fill="#e6be93" />
      <ellipse cx="32" cy="44" rx="15" ry="14" fill="#b87a44" stroke="#69401c" strokeWidth="1.8" />
      <ellipse cx="32" cy="45" rx="9" ry="8" fill="#e6be93" />
      <circle cx="32" cy="24" r="13" fill="#b87a44" stroke="#69401c" strokeWidth="1.8" />
      <ellipse cx="32" cy="28" rx="6.5" ry="5" fill="#e6be93" />
      <circle cx="27" cy="21" r="2" fill="#1e2422" />
      <circle cx="37" cy="21" r="2" fill="#1e2422" />
      <ellipse cx="32" cy="26" rx="2.6" ry="1.8" fill="#4f2d14" />
    </svg>
  );
}

export function FruitItemSvg({
  kind,
  className = 'h-12 w-12',
}: {
  kind: 'strawberry' | 'pineapple' | 'grape' | 'greenApple' | 'cube';
  className?: string;
}) {
  if (kind === 'strawberry') {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
        <path
          d="M32 56 C18 46, 13 30, 18 20 C22 14, 42 14, 46 20 C51 30, 46 46, 32 56 Z"
          fill="#df3c44"
          stroke="#8a1a21"
          strokeWidth="1.8"
        />
        <path d="M22 18 L32 10 L42 18 L36 22 L32 16 L28 22 Z" fill="#2f8f54" stroke="#1b5933" strokeWidth="1.3" />
        {[
          [25, 28],
          [34, 27],
          [39, 34],
          [28, 38],
          [33, 45],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.5" fill="#ffe082" />
        ))}
      </svg>
    );
  }
  if (kind === 'pineapple') {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
        <path d="M32 6 L26 20 L32 16 L38 20 Z" fill="#2f8f54" stroke="#1b5933" strokeWidth="1.3" />
        <path d="M22 12 L28 22 L20 22 Z M42 12 L36 22 L44 22 Z" fill="#3da362" stroke="#1b5933" strokeWidth="1.2" />
        <ellipse cx="32" cy="39" rx="14" ry="18" fill="#f0b429" stroke="#9e6d0d" strokeWidth="1.8" />
        <path d="M22 30 L42 46 M22 46 L42 30" stroke="#b57c16" strokeWidth="1.5" opacity="0.6" />
      </svg>
    );
  }
  if (kind === 'grape') {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
        <path d="M32 10 C35 6, 40 6, 42 10" fill="none" stroke="#5e3c1f" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M24 14 C28 10, 36 10, 38 15 C33 18, 27 18, 24 14 Z" fill="#3da362" stroke="#1b5933" strokeWidth="1.2" />
        {[
          [24, 24],
          [32, 24],
          [40, 24],
          [28, 33],
          [36, 33],
          [32, 42],
          [32, 50],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="6.5" fill="#7c47a6" stroke="#4c236e" strokeWidth="1.5" />
        ))}
      </svg>
    );
  }
  if (kind === 'greenApple') {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
        <path d="M32 15 C33 9, 37 7, 40 8" fill="none" stroke="#6c4527" strokeWidth="3" strokeLinecap="round" />
        <path
          d="M32 19 C22 15, 13 23, 14 36 C15 48, 23 55, 32 53 C41 55, 49 48, 50 36 C51 23, 42 15, 32 19 Z"
          fill="#58b353"
          stroke="#256926"
          strokeWidth="1.8"
        />
        <ellipse cx="24" cy="29" rx="3.5" ry="6.5" transform="rotate(-18 24 29)" fill="#ffffff" opacity="0.38" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <rect x="12" y="14" width="40" height="40" rx="8" fill="#1d856b" stroke="#0c4d3c" strokeWidth="2.2" />
      <rect x="18" y="20" width="12" height="12" rx="3" fill="#ffffff" opacity="0.28" />
    </svg>
  );
}

export function AntTeacherSvg({ className = 'h-20 w-24' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true" className={`g1n-ant-svg ${className}`}>
      <ellipse cx="60" cy="80" rx="40" ry="6" fill="rgba(22,46,38,0.14)" />
      {/* Legs */}
      <path d="M44 58 L34 74 M56 58 L54 74 M68 58 L76 74 M78 56 L92 72" stroke="#4a2518" strokeWidth="2.8" strokeLinecap="round" />
      {/* Abdomen + Thorax + Head */}
      <ellipse cx="84" cy="52" rx="18" ry="13" fill="#a8442a" stroke="#4a2518" strokeWidth="2" />
      <ellipse cx="60" cy="52" rx="11" ry="9" fill="#c75436" stroke="#4a2518" strokeWidth="2" />
      <circle cx="38" cy="44" r="14" fill="#c75436" stroke="#4a2518" strokeWidth="2" />
      {/* Antennae */}
      <path d="M32 32 C26 20, 18 18, 16 22 M40 31 C38 18, 46 14, 50 18" fill="none" stroke="#4a2518" strokeWidth="2.4" strokeLinecap="round" />
      {/* Friendly face */}
      <circle cx="33" cy="41" r="2.4" fill="#182220" />
      <circle cx="43" cy="41" r="2.4" fill="#182220" />
      <path d="M33 49 Q38 54 43 49" fill="none" stroke="#4a2518" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
