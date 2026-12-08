import { useId } from 'react';

function useCleanId(prefix: string): string {
  const raw = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return `${prefix}-${raw}`;
}

export function AppleSvg({ className = 'h-12 w-12' }: { className?: string }) {
  const gid = useCleanId('apple');
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id={gid} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ff8b7b" />
          <stop offset="55%" stopColor="#d93b3b" />
          <stop offset="100%" stopColor="#991f24" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="56" rx="16" ry="4" fill="rgba(22,46,38,0.14)" />
      <path d="M32 14 C33 8, 37 6, 40 7" fill="none" stroke="#6c4527" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M33 13 C40 8, 49 10, 48 16 C42 18, 36 16, 33 13 Z" fill="#3a9d5d" stroke="#1e6338" strokeWidth="1.4" />
      <path
        d="M32 18 C22 14, 12 22, 13 35 C14 48, 22 55, 29 54 C31 53.5, 33 53.5, 35 54 C42 55, 50 48, 51 35 C52 22, 42 14, 32 18 Z"
        fill={`url(#${gid})`}
        stroke="#7f1a20"
        strokeWidth="1.8"
      />
      <ellipse cx="23" cy="28" rx="4" ry="7" transform="rotate(-18 23 28)" fill="#ffffff" opacity="0.38" />
    </svg>
  );
}

export function WovenBasketSvg({
  itemKind = 'empty',
  count = 0,
  className = 'h-32 w-44',
}: {
  itemKind?: 'empty' | 'apples' | 'oranges';
  count?: number;
  className?: string;
}) {
  const gid = useCleanId('basket');
  const slots = [
    { x: 76, y: 74 },
    { x: 110, y: 72 },
    { x: 144, y: 74 },
    { x: 94, y: 58 },
    { x: 128, y: 58 },
  ];
  return (
    <svg viewBox="0 0 220 150" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={gid} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#e8ba78" />
          <stop offset="100%" stopColor="#b57a37" />
        </linearGradient>
      </defs>
      {/* Handle */}
      <path d="M54 78 C54 22, 166 22, 166 78" fill="none" stroke="#9e6728" strokeWidth="9" strokeLinecap="round" />
      <path d="M54 78 C54 22, 166 22, 166 78" fill="none" stroke="#ddb06c" strokeWidth="4" strokeLinecap="round" />
      {/* Interior rim */}
      <ellipse cx="110" cy="80" rx="66" ry="16" fill="#7d4f1e" />
      {/* Optional fruits inside */}
      {itemKind !== 'empty' &&
        slots.slice(0, count).map((pos, idx) => (
          <g key={idx} transform={`translate(${pos.x} ${pos.y})`}>
            <circle
              r="14"
              fill={itemKind === 'oranges' ? '#ef8c24' : '#d93b3b'}
              stroke={itemKind === 'oranges' ? '#a6530d' : '#8a1e22'}
              strokeWidth="1.8"
            />
            <circle cx="-4" cy="-4" r="3.2" fill="#ffffff" opacity="0.38" />
            <path d="M0 -13 C4 -18, 9 -17, 8 -13 Z" fill="#2e8b57" />
          </g>
        ))}
      {/* Ground shadow */}
      <ellipse cx="110" cy="138" rx="64" ry="8" fill="rgba(22,46,38,0.14)" />
      {/* Front woven body */}
      <path
        d="M44 80 L58 130 C64 138, 156 138, 162 130 L176 80 C150 92, 70 92, 44 80 Z"
        fill={`url(#${gid})`}
        stroke="#7f4f1c"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Weave lines */}
      <path d="M52 98 Q110 108 168 98" fill="none" stroke="#8f5a22" strokeWidth="2" opacity="0.55" />
      <path d="M57 116 Q110 125 163 116" fill="none" stroke="#8f5a22" strokeWidth="2" opacity="0.55" />
      <line x1="80" y1="88" x2="86" y2="133" stroke="#8f5a22" strokeWidth="2" opacity="0.45" />
      <line x1="110" y1="90" x2="110" y2="135" stroke="#8f5a22" strokeWidth="2" opacity="0.45" />
      <line x1="140" y1="88" x2="134" y2="133" stroke="#8f5a22" strokeWidth="2" opacity="0.45" />
      {/* Top rim roll */}
      <path d="M40 79 Q110 95 180 79" fill="none" stroke="#e8ba78" strokeWidth="7" strokeLinecap="round" />
      <path d="M40 79 Q110 95 180 79" fill="none" stroke="#8a5620" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function BirdcageSvg({ birdCount }: { birdCount: number }) {
  const gid = useCleanId('cage');
  const birdColors = [
    { body: '#e85b48', wing: '#b83728', x: 76, y: 118 },
    { body: '#2c84c8', wing: '#1c5d91', x: 110, y: 112 },
    { body: '#e5a928', wing: '#b87d14', x: 144, y: 118 },
  ];
  return (
    <svg viewBox="0 0 220 190" aria-hidden="true" className="h-44 w-52 max-w-full">
      <defs>
        <linearGradient id={gid} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fdf8ec" />
          <stop offset="100%" stopColor="#e8f3ef" />
        </linearGradient>
      </defs>
      {/* Hook */}
      <circle cx="110" cy="16" r="8" fill="none" stroke="#9b7338" strokeWidth="3.5" />
      {/* Cage background */}
      <path
        d="M46 154 L46 82 C46 38, 174 38, 174 82 L174 154 Z"
        fill={`url(#${gid})`}
        stroke="#9b7338"
        strokeWidth="3.5"
      />
      {/* Perch bar */}
      <line x1="52" y1="132" x2="168" y2="132" stroke="#8b5a2b" strokeWidth="5" strokeLinecap="round" />
      {/* Songbirds inside */}
      {birdColors.slice(0, birdCount).map((b, idx) => (
        <g key={idx} transform={`translate(${b.x} ${b.y})`}>
          <ellipse cx="0" cy="4" rx="14" ry="10" fill={b.body} stroke="#3c2a1e" strokeWidth="1.4" />
          <circle cx="9" cy="-5" r="8" fill={b.body} stroke="#3c2a1e" strokeWidth="1.4" />
          <circle cx="12" cy="-7" r="1.8" fill="#1b2622" />
          <polygon points="16,-6 23,-3 16,-1" fill="#f3a833" stroke="#8b5a14" strokeWidth="0.8" />
          <ellipse cx="-3" cy="5" rx="8" ry="5" fill={b.wing} />
          <polygon points="-13,3 -22,-2 -20,8" fill={b.wing} />
        </g>
      ))}
      {/* Front bars */}
      {[72, 92, 110, 128, 148].map((x) => (
        <line key={x} x1={x} y1="45" x2={x} y2="154" stroke="#b08442" strokeWidth="2.4" opacity="0.65" />
      ))}
      {/* Open door indicator when empty */}
      {birdCount === 0 ? (
        <rect
          x="156"
          y="96"
          width="28"
          height="46"
          rx="4"
          fill="rgba(255,255,255,0.65)"
          stroke="#9b7338"
          strokeWidth="2.4"
          transform="skewY(-12)"
        />
      ) : null}
      {/* Base */}
      <rect x="38" y="152" width="144" height="18" rx="8" fill="#c69650" stroke="#7d5320" strokeWidth="2.5" />
      <ellipse cx="110" cy="178" rx="68" ry="6" fill="rgba(22,46,38,0.14)" />
    </svg>
  );
}

export function OrangeBowlSvg({
  count,
  tappedIndices = [],
  showNumbers = false,
  onTapItem,
}: {
  count: number;
  tappedIndices?: number[];
  showNumbers?: boolean;
  onTapItem?: (index: number) => void;
}) {
  const gid = useCleanId('obowl');
  const positions = [
    { x: 74, y: 78 },
    { x: 110, y: 76 },
    { x: 146, y: 78 },
    { x: 110, y: 52 },
  ];
  return (
    <svg viewBox="0 0 220 150" aria-hidden="true" className="h-36 w-52 max-w-full">
      <defs>
        <linearGradient id={gid} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#6eb4d1" />
          <stop offset="100%" stopColor="#2c6f8e" />
        </linearGradient>
      </defs>
      <ellipse cx="110" cy="136" rx="66" ry="8" fill="rgba(22,46,38,0.14)" />
      {/* Back bowl rim */}
      <ellipse cx="110" cy="84" rx="74" ry="18" fill="#1e546d" />
      {/* Oranges */}
      {positions.slice(0, count).map((pos, idx) => {
        const tapOrder = tappedIndices.indexOf(idx);
        const badgeVal = tapOrder >= 0 ? tapOrder + 1 : showNumbers ? idx + 1 : 0;
        return (
          <g
            key={idx}
            transform={`translate(${pos.x} ${pos.y})`}
            onClick={onTapItem ? () => onTapItem(idx) : undefined}
            className={onTapItem ? 'cursor-pointer' : undefined}
          >
            <circle r="19" fill="#f28f24" stroke="#9e4d0a" strokeWidth="2" />
            <circle cx="-6" cy="-6" r="4.5" fill="#ffd28a" opacity="0.6" />
            <path d="M0 -18 C5 -25, 12 -23, 10 -17 Z" fill="#2d8a52" />
            {badgeVal > 0 ? (
              <g transform="translate(12 -14)">
                <circle r="10" fill="#116b55" stroke="#ffffff" strokeWidth="2" />
                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="900"
                  fill="#ffffff"
                  fontFamily="var(--font-num)"
                >
                  {badgeVal}
                </text>
              </g>
            ) : null}
          </g>
        );
      })}
      {/* Front ceramic bowl */}
      <path
        d="M36 84 C40 124, 72 134, 110 134 C148 134, 180 124, 184 84 C154 98, 66 98, 36 84 Z"
        fill={`url(#${gid})`}
        stroke="#1b4d66"
        strokeWidth="2.4"
      />
      <path d="M52 104 Q110 116 168 104" fill="none" stroke="#ffffff" strokeWidth="2.5" opacity="0.35" strokeLinecap="round" />
    </svg>
  );
}

export function FishbowlSvg({ count, showNumbers = false }: { count: number; showNumbers?: boolean }) {
  const gid = useCleanId('water');
  return (
    <svg viewBox="0 0 220 164" aria-hidden="true" className="h-40 w-52 max-w-full">
      <defs>
        <radialGradient id={gid} cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#e2f6ff" />
          <stop offset="70%" stopColor="#9cd6f0" />
          <stop offset="100%" stopColor="#63aed1" />
        </radialGradient>
      </defs>
      <ellipse cx="110" cy="150" rx="58" ry="8" fill="rgba(22,46,38,0.14)" />
      {/* Glass globe */}
      <circle cx="110" cy="88" r="60" fill={`url(#${gid})`} stroke="#397c9c" strokeWidth="3" />
      {/* Pebbles */}
      <ellipse cx="86" cy="136" rx="12" ry="6" fill="#c9a56e" />
      <ellipse cx="112" cy="139" rx="14" ry="6" fill="#b38d58" />
      <ellipse cx="136" cy="135" rx="11" ry="5.5" fill="#d4b37e" />
      {/* Water surface */}
      <ellipse cx="110" cy="46" rx="44" ry="9" fill="#ffffff" opacity="0.55" />
      {/* Rim */}
      <ellipse cx="110" cy="34" rx="34" ry="8" fill="#eef9ff" stroke="#397c9c" strokeWidth="2.6" />
      {/* Optional goldfish */}
      {count >= 1 ? (
        <g transform="translate(108 92)">
          <polygon points="-24,0 -38,-12 -36,12" fill="#f07e22" stroke="#9e4308" strokeWidth="1.6" />
          <ellipse cx="0" cy="0" rx="22" ry="13" fill="#ff9933" stroke="#9e4308" strokeWidth="1.8" />
          <path d="M-4 -12 Q6 -22 12 -10" fill="#ffb74d" stroke="#9e4308" strokeWidth="1.4" />
          <circle cx="12" cy="-3" r="2.6" fill="#182220" />
          <circle cx="13" cy="-4" r="0.9" fill="#ffffff" />
          {showNumbers ? (
            <g transform="translate(18 -20)">
              <circle r="10.5" fill="#116b55" stroke="#ffffff" strokeWidth="2" />
              <text x="0" y="4" textAnchor="middle" fontSize="12" fontWeight="900" fill="#ffffff" fontFamily="var(--font-num)">
                1
              </text>
            </g>
          ) : null}
        </g>
      ) : null}
      {/* Glass shine */}
      <path d="M68 62 Q60 84 68 106" fill="none" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" opacity="0.58" />
    </svg>
  );
}

export function PeachBranchSvg({
  count,
  showNumbers = false,
}: {
  count: number;
  showNumbers?: boolean;
}) {
  const slots = [
    { x: 54, y: 84 },
    { x: 92, y: 90 },
    { x: 130, y: 82 },
    { x: 168, y: 88 },
    { x: 204, y: 78 },
  ];
  return (
    <svg viewBox="0 0 260 132" aria-hidden="true" className="h-32 w-full max-w-[280px]">
      {/* Woody branch */}
      <path d="M18 54 Q120 42 242 58" fill="none" stroke="#7c4f2b" strokeWidth="10" strokeLinecap="round" />
      <path d="M18 54 Q120 42 242 58" fill="none" stroke="#a36c3e" strokeWidth="4" strokeLinecap="round" />
      {/* Leaves */}
      <path d="M74 48 C68 26, 90 22, 94 45 Z" fill="#3a9d5d" stroke="#1e6338" strokeWidth="1.4" />
      <path d="M168 48 C166 24, 190 22, 188 47 Z" fill="#3a9d5d" stroke="#1e6338" strokeWidth="1.4" />
      <path d="M214 54 C224 34, 244 38, 232 58 Z" fill="#4cb370" stroke="#1e6338" strokeWidth="1.4" />
      {/* Peaches */}
      {slots.slice(0, count).map((pos, idx) => (
        <g key={idx} transform={`translate(${pos.x} ${pos.y})`}>
          <line x1="0" y1="-26" x2="0" y2="-15" stroke="#6c4527" strokeWidth="2.4" />
          <circle r="17" fill="#f58a5b" stroke="#a64322" strokeWidth="1.8" />
          <path d="M-2 -14 C4 -4, 4 6, -2 15" fill="none" stroke="#d45d35" strokeWidth="1.6" opacity="0.7" />
          <ellipse cx="-6" cy="-5" rx="4" ry="6" fill="#ffd2b0" opacity="0.55" />
          {showNumbers ? (
            <g transform="translate(12 -14)">
              <circle r="10" fill="#116b55" stroke="#ffffff" strokeWidth="2" />
              <text x="0" y="4" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#ffffff" fontFamily="var(--font-num)">
                {idx + 1}
              </text>
            </g>
          ) : null}
        </g>
      ))}
    </svg>
  );
}

export function EmptyBackpackSvg() {
  const gid = useCleanId('bag');
  return (
    <svg viewBox="0 0 220 156" aria-hidden="true" className="h-36 w-52 max-w-full">
      <defs>
        <linearGradient id={gid} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#358f74" />
          <stop offset="100%" stopColor="#1b5c49" />
        </linearGradient>
      </defs>
      {/* Desk surface */}
      <rect x="20" y="128" width="180" height="14" rx="6" fill="#d9c2a3" stroke="#9e7f57" strokeWidth="2" />
      {/* Handle */}
      <path d="M90 36 C90 16, 130 16, 130 36" fill="none" stroke="#144a3a" strokeWidth="7" strokeLinecap="round" />
      {/* Backpack body */}
      <rect x="58" y="34" width="104" height="96" rx="22" fill={`url(#${gid})`} stroke="#103d30" strokeWidth="2.6" />
      {/* Open top cavity showing empty interior */}
      <path d="M70 50 Q110 38 150 50 L146 78 Q110 86 74 78 Z" fill="#0f352a" stroke="#103d30" strokeWidth="2" />
      {/* Front zip pocket */}
      <rect x="74" y="88" width="72" height="32" rx="10" fill="#25735c" stroke="#103d30" strokeWidth="2" />
      <line x1="84" y1="98" x2="136" y2="98" stroke="#e2c374" strokeWidth="2.5" strokeDasharray="4 3" />
    </svg>
  );
}

export function CozyRoomSvg() {
  return (
    <svg viewBox="0 0 240 132" aria-hidden="true" className="h-32 w-full max-w-[260px]">
      <rect x="8" y="8" width="224" height="116" rx="16" fill="#f6efe2" stroke="#c8b89b" strokeWidth="2.4" />
      {/* Window */}
      <rect x="30" y="22" width="58" height="46" rx="6" fill="#cfe9f7" stroke="#8a6c49" strokeWidth="2.4" />
      <line x1="59" y1="22" x2="59" y2="68" stroke="#8a6c49" strokeWidth="2" />
      <line x1="30" y1="45" x2="88" y2="45" stroke="#8a6c49" strokeWidth="2" />
      {/* Floor */}
      <rect x="10" y="92" width="220" height="30" rx="4" fill="#dfc7a2" />
      {/* Sofa */}
      <rect x="112" y="64" width="96" height="34" rx="10" fill="#2d7a64" stroke="#174a3b" strokeWidth="2" />
      <rect x="106" y="74" width="14" height="28" rx="6" fill="#21614f" stroke="#174a3b" strokeWidth="1.8" />
      <rect x="200" y="74" width="14" height="28" rx="6" fill="#21614f" stroke="#174a3b" strokeWidth="1.8" />
      {/* Rug */}
      <ellipse cx="120" cy="110" rx="58" ry="8" fill="#e6c478" opacity="0.7" />
    </svg>
  );
}
