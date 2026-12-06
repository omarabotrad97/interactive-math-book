/**
 * Pure TypeScript SVG scene renderer ported from js/features/concept-anim.js.
 * Renders all 6 educational animation families (place_periods, compare_sweep,
 * carry_borrow, neg_context, pattern_table, mental_mul) declaratively into an SVG root.
 */

export interface ConceptAnimConfig {
  kind?:
    | 'place_periods'
    | 'compare_sweep'
    | 'carry_borrow'
    | 'neg_context'
    | 'pattern_table'
    | 'mental_mul';
  mode?: string;
  caption?: string;
  num?: number | string;
  targetPlace?: number;
  scanRtl?: boolean;
  diffPos?: number;
  left?: string | number;
  right?: string | number;
  lenHint?: boolean;
  dir?: 'asc' | 'desc';
  keyDigit?: number;
  mag?: number;
  live?: boolean;
  start?: number;
  steps?: number | Array<[string | number, string | number]>;
  rows?: number;
  cols?: number;
  rightLabel?: string;
  leftLabel?: string;
  hideSpoiler?: string;
  target?: number;
  tensCount?: number;
  baseA?: number;
  baseB?: number;
  labelA?: string;
  labelB?: string;
  hideCol1Sum?: boolean;
  parts?: number[];
}

export interface NegInteractiveState {
  uid: string;
  val: number;
  hop: number;
  tweenFrom?: number;
}

export interface MentalMulState {
  stepIdx: number;
  prevIdx: number;
  maxIdx: number;
}

export interface NegBounds {
  min: number;
  max: number;
  step: number;
}

export interface NegModeMeta {
  isInteractive: boolean;
  mode: string;
  isLive: boolean;
  bounds: NegBounds;
  dragHint: string;
  polWord: string;
  badgeText: string;
  upLabel: string;
  downLabel: string;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

const PAL = {
  ink: '#102820',
  muted: '#4e665c',
  teal: '#116b55',
  tealSoft: '#ebf5f1',
  tealBorder: '#8ec4b4',
  gold: '#c88d21',
  goldInk: '#7a5006',
  goldSoft: '#fcf5e3',
  blue: '#0f5d84',
  blueSoft: '#e6f1f6',
  neg: '#b4232c',
  negSoft: '#fbe9ea',
  white: '#ffffff',
  surface: '#ffffff',
  track: '#e8eeea',
  grid: '#d4dfd8',
} as const;

function svgEl(
  tag: string,
  attrs?: Record<string, string | number>,
  text?: string,
): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== '' && v !== undefined) {
        el.setAttribute(k, String(v));
      }
    }
  }
  if (text !== undefined) {
    el.textContent = text;
  }
  return el;
}

export function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

export function formatSignedBadge(n: number, unit = ''): string {
  const v = Math.round(n);
  if (v > 0) return `+${v}${unit}`;
  if (v < 0) return `−${Math.abs(v)}${unit}`;
  return `0${unit}`;
}

function addGrad(
  defs: SVGElement,
  id: string,
  x1: string,
  y1: string,
  x2: string,
  y2: string,
  stops: Array<[string, string]>,
) {
  const lg = svgEl('linearGradient', { id, x1, y1, x2, y2 });
  stops.forEach(([off, col]) => {
    lg.append(svgEl('stop', { offset: off, 'stop-color': col }));
  });
  defs.append(lg);
}

function drawPlacePeriods(svg: SVGElement, cfg: ConceptAnimConfig, p: number) {
  const mode = cfg.mode || 'periods';
  if (mode === 'digit_diff') {
    const sameDigits = ['2', '4', '4', '0', '3', '1', '0'];
    const highlightIdx = Number.isFinite(cfg.diffPos) ? Number(cfg.diffPos) : 1;
    const colW = 36;
    const startX = 16;

    svg.append(
      svgEl('rect', {
        x: startX + highlightIdx * colW - 2,
        y: 12,
        width: colW,
        height: 68,
        rx: 7,
        fill: PAL.goldSoft,
        stroke: PAL.gold,
        'stroke-width': 1.8,
        opacity: 0.4 + 0.6 * p,
      }),
    );

    ['الرقم هنا', 'العدد الأصلي'].forEach((lb, r) => {
      const y = r === 0 ? 18 : 54;
      sameDigits.forEach((d, idx) => {
        const isTarget = idx === highlightIdx;
        const val = r === 0 && isTarget ? '4' : d;
        svg.append(
          svgEl('rect', {
            x: startX + idx * colW,
            y,
            width: colW - 6,
            height: 24,
            rx: 5,
            fill: isTarget ? PAL.gold : PAL.tealSoft,
            stroke: isTarget ? PAL.goldInk : PAL.tealBorder,
            'stroke-width': 1.2,
          }),
        );
        svg.append(
          svgEl(
            'text',
            {
              x: startX + idx * colW + (colW - 6) / 2,
              y: y + 16,
              'text-anchor': 'middle',
              fill: isTarget ? PAL.white : PAL.ink,
              'font-size': 13,
              class: 'ca-num-txt',
            },
            val,
          ),
        );
      });
      svg.append(
        svgEl(
          'text',
          {
            x: 298,
            y: r === 0 ? 35 : 71,
            'text-anchor': 'end',
            fill: PAL.muted,
            'font-size': 11,
            class: 'ca-ar-txt',
          },
          lb,
        ),
      );
    });
    svg.append(
      svgEl(
        'text',
        {
          x: startX + highlightIdx * colW + (colW - 6) / 2,
          y: 92,
          'text-anchor': 'middle',
          fill: PAL.goldInk,
          'font-size': 10,
          class: 'ca-ar-txt',
          opacity: p,
        },
        'نفس المنزلة',
      ),
    );
    return;
  }

  if (mode === 'expanded_eq') {
    const chips = ['+ □', '+ 40,000', '2,000,000'];
    chips.forEach((txt, i) => {
      const w = 82;
      const x = 22 + i * 94;
      const show = Math.min(1, Math.max(0, (p - i * 0.16) / 0.5));
      const isHole = txt.includes('□');
      svg.append(
        svgEl('rect', {
          x,
          y: 30,
          width: w,
          height: 34,
          rx: 8,
          fill: isHole ? PAL.goldSoft : PAL.tealSoft,
          stroke: isHole ? PAL.gold : PAL.tealBorder,
          'stroke-width': isHole ? 2 : 1.4,
          opacity: 0.25 + 0.75 * show,
        }),
      );
      svg.append(
        svgEl(
          'text',
          {
            x: x + w / 2,
            y: 52,
            'text-anchor': 'middle',
            fill: isHole ? PAL.goldInk : PAL.ink,
            'font-size': 12.5,
            class: 'ca-num-txt',
            opacity: 0.25 + 0.75 * show,
          },
          txt,
        ),
      );
    });
    svg.append(
      svgEl(
        'text',
        {
          x: 160,
          y: 18,
          'text-anchor': 'middle',
          fill: PAL.muted,
          'font-size': 10.5,
          class: 'ca-ar-txt',
        },
        'كل منزلة تساوي الرقم × أصفار يمينه',
      ),
    );
    return;
  }

  const rawStr = cfg.num !== undefined ? String(cfg.num) : '14582903';
  const padded = rawStr.padStart(9, ' ');
  const periods = [
    { title: 'الملايين', slice: padded.slice(0, 3), bg: PAL.goldSoft, stroke: PAL.gold, x: 12 },
    { title: 'الألوف', slice: padded.slice(3, 6), bg: PAL.blueSoft, stroke: PAL.blue, x: 112 },
    { title: 'الآحاد', slice: padded.slice(6, 9), bg: PAL.tealSoft, stroke: PAL.tealBorder, x: 212 },
  ];
  const targetP = Number.isFinite(cfg.targetPlace) ? Number(cfg.targetPlace) : -1;
  periods.forEach((pd, idx) => {
    const orderDelay = cfg.scanRtl === false ? idx : 2 - idx;
    const localP = Math.min(1, Math.max(0, (p - orderDelay * 0.18) / 0.55));
    svg.append(
      svgEl('rect', {
        x: pd.x,
        y: 12,
        width: 92,
        height: 70,
        rx: 9,
        fill: pd.bg,
        stroke: pd.stroke,
        'stroke-width': 1.5,
        opacity: 0.3 + 0.7 * localP,
      }),
    );
    svg.append(
      svgEl(
        'text',
        {
          x: pd.x + 46,
          y: 28,
          'text-anchor': 'middle',
          fill: PAL.ink,
          'font-size': 10.5,
          class: 'ca-ar-txt',
        },
        `دورة ${pd.title}`,
      ),
    );
    for (let j = 0; j < 3; j++) {
      const placeIdx = (2 - idx) * 3 + (2 - j);
      const ch = pd.slice[j];
      const isHit = placeIdx === targetP;
      const bx = pd.x + 8 + j * 26;
      svg.append(
        svgEl('rect', {
          x: bx,
          y: 38,
          width: 22,
          height: 32,
          rx: 5,
          fill: isHit ? PAL.gold : PAL.white,
          stroke: isHit ? PAL.goldInk : pd.stroke,
          'stroke-width': isHit ? 1.8 : 1,
        }),
      );
      svg.append(
        svgEl(
          'text',
          {
            x: bx + 11,
            y: 59,
            'text-anchor': 'middle',
            fill: isHit ? PAL.white : PAL.ink,
            'font-size': 14,
            class: 'ca-num-txt',
          },
          ch === ' ' ? '·' : ch,
        ),
      );
    }
  });
}

function drawCompareSweep(svg: SVGElement, cfg: ConceptAnimConfig, p: number) {
  const mode = cfg.mode || 'sweep';
  if (mode === 'order') {
    const asc = cfg.dir !== 'desc';
    const heights = asc ? [20, 40, 62] : [62, 40, 20];
    const labels = asc ? ['الأصغر', 'الأوسط', 'الأكبر'] : ['الأكبر', 'الأوسط', 'الأصغر'];
    heights.forEach((h, i) => {
      const bx = 242 - i * 86;
      const barH = Math.round(
        h * (0.35 + 0.65 * Math.min(1, Math.max(0, (p - i * 0.14) / 0.6))),
      );
      svg.append(
        svgEl('rect', {
          x: bx - 30,
          y: 74 - barH,
          width: 60,
          height: barH,
          rx: 7,
          fill: i === 1 ? PAL.blueSoft : PAL.tealSoft,
          stroke: i === 1 ? PAL.blue : PAL.tealBorder,
          'stroke-width': 1.6,
        }),
      );
      svg.append(
        svgEl(
          'text',
          {
            x: bx,
            y: 89,
            'text-anchor': 'middle',
            fill: PAL.ink,
            'font-size': 10.5,
            class: 'ca-ar-txt',
          },
          labels[i],
        ),
      );
    });
    svg.append(
      svgEl(
        'text',
        {
          x: 160,
          y: 15,
          'text-anchor': 'middle',
          fill: PAL.goldInk,
          'font-size': 10.5,
          class: 'ca-ar-txt',
        },
        asc ? 'من الأصغر ← إلى الأكبر' : 'من الأكبر ← إلى الأصغر',
      ),
    );
    return;
  }

  const leftDigits = String(cfg.left || '6450120').replace(/,/g, '').slice(0, 9);
  const rightDigits = String(cfg.right || '6710000').replace(/,/g, '').slice(0, 9);
  const maxLen = Math.max(leftDigits.length, rightDigits.length, 6);
  const boxW = Math.min(26, Math.floor(252 / maxLen));
  const startX = Math.round((320 - maxLen * (boxW + 3)) / 2);
  const sweepIdx = cfg.lenHint ? 0 : Math.min(maxLen - 1, Math.floor(p * Math.min(maxLen, 5)));
  const sweepX = startX + sweepIdx * (boxW + 3) - 2;

  svg.append(
    svgEl('rect', {
      x: sweepX,
      y: 18,
      width: boxW + 4,
      height: 64,
      rx: 6,
      fill: PAL.goldSoft,
      stroke: PAL.gold,
      'stroke-width': 1.8,
      opacity: 0.9,
    }),
  );
  svg.append(
    svgEl(
      'text',
      {
        x: 160,
        y: 13,
        'text-anchor': 'middle',
        fill: PAL.muted,
        'font-size': 10,
        class: 'ca-ar-txt',
      },
      cfg.lenHint ? 'قارن عدد المنازل أولًا ثم ابدأ من اليسار' : 'الفحص يبدأ من اليسار ←',
    ),
  );

  [leftDigits, rightDigits].forEach((digits, row) => {
    const pad = digits.padStart(maxLen, ' ');
    const y = row === 0 ? 23 : 52;
    for (let i = 0; i < maxLen; i++) {
      const ch = pad[i];
      const x = startX + i * (boxW + 3);
      const isBlank = ch === '□';
      svg.append(
        svgEl('rect', {
          x,
          y,
          width: boxW,
          height: 24,
          rx: 4,
          fill: isBlank ? PAL.goldSoft : ch === ' ' ? PAL.track : PAL.surface,
          stroke: isBlank ? PAL.gold : PAL.grid,
          'stroke-width': isBlank ? 1.8 : 1,
        }),
      );
      svg.append(
        svgEl(
          'text',
          {
            x: x + boxW / 2,
            y: y + 16,
            'text-anchor': 'middle',
            fill: isBlank ? PAL.goldInk : PAL.ink,
            'font-size': 12.5,
            class: 'ca-num-txt',
          },
          ch === ' ' ? '·' : ch,
        ),
      );
    }
  });

  svg.append(
    svgEl(
      'text',
      {
        x: 160,
        y: 92,
        'text-anchor': 'middle',
        fill: PAL.teal,
        'font-size': 10.5,
        class: 'ca-ar-txt',
        direction: 'rtl',
      },
      cfg.lenHint ? 'العدد الأكثر منازل هو الأكبر' : 'توقّف عند أول منزلة مختلفة',
    ),
  );
}

function drawCarryBorrow(svg: SVGElement, cfg: ConceptAnimConfig, p: number) {
  const mode = cfg.mode || 'carry_arc';
  if (mode === 'round_ruler') {
    const kDigit = Number.isFinite(cfg.keyDigit)
      ? Math.max(0, Math.min(9, Number(cfg.keyDigit)))
      : 6;
    const up = kDigit >= 5;
    svg.append(
      svgEl('rect', { x: 20, y: 34, width: 138, height: 24, rx: 6, fill: PAL.negSoft, stroke: PAL.neg }),
    );
    svg.append(
      svgEl('rect', {
        x: 162,
        y: 34,
        width: 138,
        height: 24,
        rx: 6,
        fill: PAL.tealSoft,
        stroke: PAL.tealBorder,
      }),
    );
    svg.append(
      svgEl(
        'text',
        { x: 89, y: 50, 'text-anchor': 'middle', fill: PAL.neg, 'font-size': 10.5, class: 'ca-ar-txt', direction: 'rtl' },
        '0–4: يبقى كما هو',
      ),
    );
    svg.append(
      svgEl(
        'text',
        { x: 231, y: 50, 'text-anchor': 'middle', fill: PAL.teal, 'font-size': 10.5, class: 'ca-ar-txt', direction: 'rtl' },
        '5–9: نضيف +1',
      ),
    );
    const targetX = up ? 231 : 89;
    const curX = 160 + (targetX - 160) * p;
    svg.append(
      svgEl('polygon', {
        points: `${curX - 6},18 ${curX + 6},18 ${curX},29`,
        fill: PAL.gold,
      }),
    );
    svg.append(
      svgEl(
        'text',
        { x: 160, y: 14, 'text-anchor': 'middle', fill: PAL.ink, 'font-size': 10.5, class: 'ca-ar-txt' },
        `انظر إلى الرقم المجاور: ${kDigit}`,
      ),
    );
    svg.append(
      svgEl(
        'text',
        { x: 160, y: 78, 'text-anchor': 'middle', fill: PAL.muted, 'font-size': 10, class: 'ca-ar-txt' },
        'نقرّب كل عدد لأعلى منزلة ← ثم نطبّق العملية',
      ),
    );
    return;
  }

  if (mode === 'inverse_loop') {
    const boxes = [
      { x: 24, lbl: 'الفرق' },
      { x: 118, lbl: 'المطروح' },
      { x: 214, lbl: 'المطروح منه' },
    ];
    boxes.forEach((b, i) => {
      svg.append(
        svgEl('rect', {
          x: b.x,
          y: 34,
          width: 82,
          height: 28,
          rx: 7,
          fill: i === 2 ? PAL.goldSoft : PAL.tealSoft,
          stroke: i === 2 ? PAL.gold : PAL.tealBorder,
          'stroke-width': 1.4,
        }),
      );
      svg.append(
        svgEl(
          'text',
          { x: b.x + 41, y: 52, 'text-anchor': 'middle', fill: PAL.ink, 'font-size': 11, class: 'ca-ar-txt' },
          b.lbl,
        ),
      );
    });
    svg.append(
      svgEl('text', { x: 111, y: 52, 'text-anchor': 'middle', fill: PAL.ink, 'font-size': 14, class: 'ca-num-txt' }, '+'),
    );
    svg.append(
      svgEl('text', { x: 207, y: 52, 'text-anchor': 'middle', fill: PAL.ink, 'font-size': 14, class: 'ca-num-txt' }, '='),
    );
    svg.append(
      svgEl('path', {
        d: 'M 255 30 Q 160 6 65 30',
        fill: 'none',
        stroke: PAL.blue,
        'stroke-width': 2,
        'stroke-dasharray': '180',
        'stroke-dashoffset': String(Math.round(180 * (1 - p))),
      }),
    );
    svg.append(
      svgEl(
        'text',
        { x: 160, y: 80, 'text-anchor': 'middle', fill: PAL.blue, 'font-size': 10.5, class: 'ca-ar-txt' },
        'للتحقق من الطرح نجمع الناتج + المطروح',
      ),
    );
    return;
  }

  const isBorrow = mode === 'borrow_arc';
  const cols = isBorrow ? ['مئات', 'عشرات', 'آحاد'] : ['م.ألوف', 'ع.ألوف', 'آ.ألوف'];
  cols.forEach((lbl, i) => {
    const cx = 82 + i * 78;
    svg.append(
      svgEl('rect', {
        x: cx - 28,
        y: 28,
        width: 56,
        height: 42,
        rx: 7,
        fill: i === 1 ? PAL.goldSoft : PAL.surface,
        stroke: i === 1 ? PAL.gold : PAL.grid,
        'stroke-width': 1.5,
      }),
    );
    svg.append(
      svgEl(
        'text',
        { x: cx, y: 42, 'text-anchor': 'middle', fill: PAL.muted, 'font-size': 9.5, class: 'ca-ar-txt' },
        lbl,
      ),
    );
    svg.append(
      svgEl(
        'text',
        { x: cx, y: 61, 'text-anchor': 'middle', fill: PAL.ink, 'font-size': 13, class: 'ca-num-txt' },
        i === 2 ? (isBorrow ? '+10' : '>= 10') : isBorrow ? '9 ← 0' : '+1',
      ),
    );
  });
  const arcPath = isBorrow ? 'M 94 24 Q 160 6 226 24' : 'M 226 24 Q 160 6 94 24';
  svg.append(
    svgEl('path', {
      d: arcPath,
      fill: 'none',
      stroke: isBorrow ? PAL.neg : PAL.teal,
      'stroke-width': 2.2,
      'stroke-dasharray': '160',
      'stroke-dashoffset': String(Math.round(160 * (1 - p))),
    }),
  );
  svg.append(
    svgEl(
      'text',
      {
        x: 160,
        y: 86,
        'text-anchor': 'middle',
        fill: isBorrow ? PAL.neg : PAL.teal,
        'font-size': 10.5,
        class: 'ca-ar-txt',
      },
      isBorrow
        ? 'الاستلاف: نقل 1 (10 أمثال) من المنزلة الأعلى'
        : 'الحمل: عندما يبلغ العمود 10 فأكثر نرفع +1 يسارًا',
    ),
  );
}

function drawNegContext(
  svg: SVGElement,
  cfg: ConceptAnimConfig,
  p: number,
  st: NegInteractiveState | null,
) {
  const mode = cfg.mode || 'line_sym';
  const uid = st?.uid || 'ca_rx';
  const isLive = Boolean(cfg.live);
  const defs = svgEl('defs');
  svg.append(defs);

  const clipId = `${uid}_clip`;
  const cp = svgEl('clipPath', { id: clipId });
  cp.append(svgEl('rect', { x: 0, y: 0, width: 320, height: 124, rx: 9 }));
  defs.append(cp);

  const g = svgEl('g', { 'clip-path': `url(#${clipId})` });
  svg.append(g);

  if (mode === 'sea') {
    const targetVal = st ? st.val : isLive ? -Math.abs(Number(cfg.mag || 10)) : -8;
    const curVal =
      st && st.tweenFrom !== undefined
        ? st.tweenFrom + (targetVal - st.tweenFrom) * p
        : targetVal * p;
    const yZero = 44;
    const minV = isLive ? -50 : -20;
    const maxV = isLive ? 10 : 12;
    const valToY = (v: number) =>
      v >= 0
        ? yZero - (v / Math.max(1, maxV)) * 28
        : yZero + (Math.abs(v) / Math.max(1, Math.abs(minV))) * 64;
    const actorY = Math.max(16, Math.min(108, valToY(curVal)));

    addGrad(defs, `${uid}_sky`, '0', '0', '0', '1', [
      ['0%', '#d7eefc'],
      ['100%', '#f5fbff'],
    ]);
    addGrad(defs, `${uid}_sea`, '0', '0', '0', '1', [
      ['0%', '#bfe6f7'],
      ['48%', '#6eb6d8'],
      ['100%', '#246689'],
    ]);

    g.append(svgEl('rect', { x: 0, y: 0, width: 320, height: yZero, fill: `url(#${uid}_sky)` }));
    g.append(svgEl('rect', { x: 0, y: yZero, width: 320, height: 124 - yZero, fill: `url(#${uid}_sea)` }));

    const sunG = svgEl('g', { class: 'ca-sun-pulse' });
    sunG.append(svgEl('circle', { cx: 292, cy: 17, r: 10, fill: '#f8d984', opacity: 0.7 }));
    sunG.append(svgEl('circle', { cx: 292, cy: 17, r: 6.5, fill: '#f2b830' }));
    g.append(sunG);

    const cloudG = svgEl('g', { class: 'ca-cloud-drift' });
    cloudG.append(
      svgEl('path', {
        d: 'M 218 22 h 28 a 6 6 0 0 0 0 -12 a 8 8 0 0 0 -15 -2 a 6 6 0 0 0 -13 4 a 5 5 0 0 0 0 10 z',
        fill: '#ffffff',
        opacity: 0.85,
      }),
    );
    g.append(cloudG);

    g.append(
      svgEl('path', {
        d: 'M 0 124 L 0 116 Q 60 109 130 117 T 260 114 T 320 118 L 320 124 Z',
        fill: '#194e6b',
        opacity: 0.45,
      }),
    );
    g.append(
      svgEl('path', {
        class: 'ca-wave-drift-slow',
        d: 'M -16 44 Q 4 40 24 44 T 64 44 T 104 44 T 144 44 T 184 44 T 224 44 T 264 44 T 304 44 T 344 44',
        fill: 'none',
        stroke: '#ffffff',
        'stroke-width': 2.2,
        opacity: 0.55,
      }),
    );
    g.append(
      svgEl('path', {
        class: 'ca-wave-drift',
        d: 'M -12 45 Q 10 49 32 45 T 76 45 T 120 45 T 164 45 T 208 45 T 252 45 T 296 45 T 340 45',
        fill: 'none',
        stroke: PAL.blue,
        'stroke-width': 2,
        opacity: 0.85,
      }),
    );

    g.append(svgEl('circle', { cx: 88, cy: 96, r: 2.6, fill: '#ffffff', opacity: 0.55, class: 'ca-bubble-rise' }));
    g.append(svgEl('circle', { cx: 118, cy: 102, r: 1.8, fill: '#ffffff', opacity: 0.5, class: 'ca-bubble-rise-delay' }));
    g.append(svgEl('circle', { cx: 256, cy: 92, r: 2.2, fill: '#ffffff', opacity: 0.45, class: 'ca-bubble-rise' }));

    g.append(svgEl('line', { x1: 42, y1: 14, x2: 42, y2: 112, stroke: '#ffffff', 'stroke-width': 1.5, opacity: 0.7 }));
    const seaTicks = isLive ? [0, -25, -50] : [10, 0, -10, -20];
    seaTicks.forEach((t) => {
      const ty = valToY(t);
      const isZ = t === 0;
      g.append(
        svgEl('line', {
          x1: 36,
          y1: ty,
          x2: isZ ? 49 : 46,
          y2: ty,
          stroke: isZ ? PAL.gold : '#ffffff',
          'stroke-width': isZ ? 2.2 : 1.3,
        }),
      );
      g.append(
        svgEl(
          'text',
          {
            x: 33,
            y: ty + 3.5,
            'text-anchor': 'end',
            fill: isZ ? PAL.goldInk : t > 0 ? PAL.blue : '#ffffff',
            'font-size': 9.5,
            class: 'ca-num-txt',
          },
          formatSignedBadge(t, ''),
        ),
      );
    });

    g.append(svgEl('line', { x1: 48, y1: yZero, x2: 314, y2: yZero, stroke: PAL.gold, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }));
    g.append(svgEl('rect', { x: 196, y: 27, width: 108, height: 19, rx: 9.5, fill: PAL.goldSoft, stroke: PAL.gold, 'stroke-width': 1.3 }));
    g.append(svgEl('text', { x: 250, y: 40, 'text-anchor': 'middle', fill: PAL.goldInk, 'font-size': 10, class: 'ca-ar-txt', direction: 'rtl' }, 'سطح البحر = 0 م'));

    const actorX = 104;
    const lineColor = curVal < -0.2 ? '#ffdad7' : curVal > 0.2 ? PAL.blue : PAL.gold;
    g.append(svgEl('line', { x1: actorX, y1: yZero, x2: actorX, y2: actorY, stroke: lineColor, 'stroke-width': 2.2, 'stroke-dasharray': '3 3' }));
    g.append(svgEl('circle', { cx: actorX, cy: yZero, r: 3.5, fill: PAL.gold, stroke: '#ffffff', 'stroke-width': 1.2 }));

    const actorG = svgEl('g', { transform: `translate(${actorX},${actorY.toFixed(1)})` });
    const bobG = svgEl('g', { class: 'ca-bob-gentle' });
    if (curVal > 0.5) {
      const balloonPath = 'M -10 -4.5 C -10 -13.5 10 -13.5 10 -4.5 C 10 1.5 5 5.5 4 7.5 L -4 7.5 C -5 5.5 -10 1.5 -10 -4.5 Z';
      bobG.append(svgEl('path', { d: balloonPath, fill: PAL.blue }));
      bobG.append(svgEl('path', { d: 'M -4.2 -10.8 C -5 -4 -3 3 -2.6 7.5 L 2.6 7.5 C 3 3 5 -4 4.2 -10.8 Q 0 -11.8 -4.2 -10.8 Z', fill: '#f59e0b' }));
      bobG.append(svgEl('path', { d: balloonPath, fill: 'none', stroke: '#102a24', 'stroke-width': 1.25 }));
      bobG.append(svgEl('rect', { x: -4.2, y: 10.4, width: 8.4, height: 5.2, rx: 1.4, fill: '#b45309', stroke: '#102a24', 'stroke-width': 1 }));
    } else {
      const hullCol = curVal < -0.5 ? '#c6363e' : '#d97706';
      const hullDark = curVal < -0.5 ? '#881337' : '#92400e';
      bobG.append(svgEl('path', { d: 'M -16 0 L -21 0', stroke: '#e2e8f0', 'stroke-width': 2.2 }));
      bobG.append(svgEl('path', { d: 'M -5 -7.5 L -4 -13.5 L 4 -13.5 L 5.5 -7.5 Z', fill: hullDark, stroke: '#ffffff', 'stroke-width': 1.2 }));
      bobG.append(svgEl('ellipse', { cx: 0, cy: 0, rx: 17.5, ry: 9.8, fill: hullCol, stroke: '#ffffff', 'stroke-width': 1.6 }));
      bobG.append(svgEl('circle', { cx: 6.5, cy: -0.5, r: 4.5, fill: '#e0f2fe', stroke: '#fde68a', 'stroke-width': 1.6 }));
      bobG.append(svgEl('circle', { cx: -3.5, cy: -0.5, r: 2.6, fill: '#bae6fd', stroke: '#fde68a', 'stroke-width': 1.1 }));
    }
    actorG.append(bobG);
    g.append(actorG);

    const dispVal = Math.round(curVal);
    const badgeFill = dispVal < 0 ? '#a82834' : dispVal > 0 ? PAL.blue : PAL.gold;
    const bY = Math.max(18, Math.min(104, actorY));
    g.append(svgEl('rect', { x: 130, y: bY - 12, width: 56, height: 24, rx: 12, fill: badgeFill, stroke: '#ffffff', 'stroke-width': 1.5 }));
    g.append(svgEl('text', { x: 158, y: bY + 4, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 11.5, class: 'ca-num-txt' }, formatSignedBadge(dispVal, ' m')));

    const zoneLbl = dispVal < 0 ? 'تحت سطح البحر (−)' : dispVal > 0 ? 'فوق سطح البحر (+)' : 'عند خط المرجع (0)';
    g.append(svgEl('rect', { x: 198, y: 94, width: 112, height: 21, rx: 10.5, fill: '#ffffff', opacity: 0.92 }));
    g.append(svgEl('text', { x: 254, y: 108, 'text-anchor': 'middle', fill: dispVal < 0 ? PAL.neg : dispVal > 0 ? PAL.blue : PAL.goldInk, 'font-size': 10, class: 'ca-ar-txt', direction: 'rtl' }, zoneLbl));
    return;
  }

  if (mode === 'tower' || mode === 'elevator' || mode === 'lift') {
    const targetVal = st ? st.val : isLive ? -Math.abs(Number(cfg.mag || 3)) : -2;
    const curVal =
      st && st.tweenFrom !== undefined
        ? st.tweenFrom + (targetVal - st.tweenFrom) * p
        : targetVal * p;
    const yGround = 62;
    const minF = isLive ? -50 : -3;
    const maxF = isLive ? 10 : 3;
    const floorToY = (f: number) =>
      f >= 0
        ? yGround - (f / Math.max(1, maxF)) * 44
        : yGround + (Math.abs(f) / Math.max(1, Math.abs(minF))) * 46;
    const cabY = Math.max(15, Math.min(106, floorToY(curVal)));

    addGrad(defs, `${uid}_ts`, '0', '0', '0', '1', [
      ['0%', '#dceffb'],
      ['100%', '#f6faee'],
    ]);
    addGrad(defs, `${uid}_te`, '0', '0', '0', '1', [
      ['0%', '#eadac2'],
      ['100%', '#c9ae87'],
    ]);
    g.append(svgEl('rect', { x: 0, y: 0, width: 320, height: yGround, fill: `url(#${uid}_ts)` }));
    g.append(svgEl('rect', { x: 0, y: yGround, width: 320, height: 124 - yGround, fill: `url(#${uid}_te)` }));

    const bX = 48;
    const bW = 86;
    g.append(svgEl('line', { x1: bX + bW / 2, y1: 4, x2: bX + bW / 2, y2: 12, stroke: PAL.teal, 'stroke-width': 2 }));
    g.append(svgEl('rect', { x: bX, y: 12, width: bW, height: yGround - 12, rx: 4, fill: '#1a5a7a', stroke: '#0f3d54', 'stroke-width': 1.5 }));
    g.append(svgEl('rect', { x: bX, y: yGround, width: bW, height: 54, rx: 4, fill: '#475569', stroke: '#334155', 'stroke-width': 1.5 }));
    [20, 34, 48].forEach((wy) => {
      [bX + 8, bX + 19, bX + bW - 27, bX + bW - 16].forEach((wx) => {
        g.append(svgEl('rect', { x: wx, y: wy, width: 8, height: 8, rx: 1.5, fill: '#bfe7f7', opacity: 0.88 }));
      });
    });

    const shaftX = bX + bW / 2 - 11;
    g.append(svgEl('rect', { x: shaftX, y: 14, width: 22, height: 100, rx: 3, fill: '#eef6fb', stroke: '#94a3b8', 'stroke-width': 1.2 }));
    g.append(svgEl('line', { x1: bX + bW / 2, y1: 14, x2: bX + bW / 2, y2: cabY - 7, stroke: '#64748b', 'stroke-width': 1.5 }));
    g.append(svgEl('line', { x1: 0, y1: yGround, x2: 320, y2: yGround, stroke: PAL.gold, 'stroke-width': 2.2, 'stroke-dasharray': '5 3' }));

    const flTicks = isLive ? [0, -25, -50] : [3, 2, 1, 0, -1, -2, -3];
    flTicks.forEach((f) => {
      const fy = floorToY(f);
      const isZ = f === 0;
      g.append(svgEl('line', { x1: 37, y1: fy, x2: 45, y2: fy, stroke: isZ ? PAL.gold : f > 0 ? PAL.blue : PAL.neg, 'stroke-width': isZ ? 2.2 : 1.3 }));
      g.append(
        svgEl(
          'text',
          { x: 33, y: fy + 3.5, 'text-anchor': 'end', fill: isZ ? PAL.goldInk : f > 0 ? PAL.blue : PAL.neg, 'font-size': 9.5, class: 'ca-num-txt' },
          formatSignedBadge(f, ''),
        ),
      );
    });

    const dispF = Math.round(curVal);
    const cabColor = dispF < 0 ? '#b4232c' : dispF > 0 ? '#0f5d84' : '#c88d21';
    g.append(svgEl('rect', { x: shaftX + 2, y: cabY - 7.5, width: 18, height: 15, rx: 3, fill: cabColor, stroke: '#ffffff', 'stroke-width': 1.5 }));
    g.append(svgEl('rect', { x: shaftX + 5, y: cabY - 4.5, width: 12, height: 6, rx: 1.5, fill: '#fef9e7', opacity: 0.9 }));

    g.append(svgEl('text', { x: 248, y: 24, 'text-anchor': 'middle', fill: PAL.blue, 'font-size': 10.5, class: 'ca-ar-txt', direction: 'rtl' }, 'طوابق عليا (+)'));
    g.append(svgEl('rect', { x: 192, y: 52, width: 112, height: 20, rx: 10, fill: PAL.goldSoft, stroke: PAL.gold, 'stroke-width': 1.3 }));
    g.append(svgEl('text', { x: 248, y: 66, 'text-anchor': 'middle', fill: PAL.goldInk, 'font-size': 10.5, class: 'ca-ar-txt', direction: 'rtl' }, 'سطح الأرض = 0'));
    g.append(svgEl('text', { x: 248, y: 112, 'text-anchor': 'middle', fill: PAL.neg, 'font-size': 10.5, class: 'ca-ar-txt', direction: 'rtl' }, 'مواقف تحت الأرض (−)'));

    const badgeY = Math.max(24, Math.min(102, cabY));
    g.append(svgEl('rect', { x: 140, y: badgeY - 11, width: 42, height: 22, rx: 11, fill: cabColor, stroke: '#ffffff', 'stroke-width': 1.4 }));
    g.append(svgEl('text', { x: 161, y: badgeY + 4, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 11, class: 'ca-num-txt' }, formatSignedBadge(dispF, '')));
    return;
  }

  if (mode === 'thermo' || mode === 'temp') {
    const targetVal = st ? st.val : isLive ? -Math.abs(Number(cfg.mag || 6)) : -4;
    const curVal =
      st && st.tweenFrom !== undefined
        ? st.tweenFrom + (targetVal - st.tweenFrom) * p
        : targetVal * p;
    const minT = isLive ? -50 : -10;
    const maxT = 10;
    const dispT = Math.round(curVal);
    const isCold = curVal < -0.2;
    const isWarm = curVal > 0.2;

    addGrad(defs, `${uid}_bgc`, '0', '0', '1', '0', [
      ['0%', '#dceef9'],
      ['50%', '#eef6fb'],
      ['100%', '#fdf6e4'],
    ]);
    g.append(svgEl('rect', { x: 0, y: 0, width: 320, height: 124, fill: `url(#${uid}_bgc)` }));

    const tubeX = 48;
    const tubeW = 240;
    const tubeY = 52;
    const tubeH = 20;
    const valToX = (v: number) => tubeX + ((v - minT) / Math.max(1, maxT - minT)) * tubeW;
    const zeroX = valToX(0);
    const curX = Math.max(tubeX + 4, Math.min(tubeX + tubeW - 4, valToX(curVal)));
    const mercColor = isCold ? '#b4232c' : isWarm ? '#0f5d84' : '#c88d21';

    g.append(svgEl('rect', { x: tubeX - 2, y: tubeY - 2, width: tubeW + 6, height: tubeH + 4, rx: 12, fill: '#ffffff', stroke: '#cbd5e1', 'stroke-width': 1.8 }));
    g.append(svgEl('rect', { x: tubeX + 2, y: tubeY + 2, width: tubeW - 2, height: tubeH - 4, rx: 8, fill: '#f1f5f9' }));
    g.append(svgEl('rect', { x: Math.min(zeroX, curX), y: tubeY + 4, width: Math.max(6, Math.abs(curX - zeroX)), height: tubeH - 8, rx: 6, fill: mercColor }));
    g.append(svgEl('circle', { cx: 36, cy: tubeY + tubeH / 2, r: 15, fill: '#ffffff', stroke: '#cbd5e1', 'stroke-width': 1.8 }));
    g.append(svgEl('circle', { cx: 36, cy: tubeY + tubeH / 2, r: 10.5, fill: mercColor }));

    g.append(svgEl('line', { x1: zeroX, y1: 35, x2: zeroX, y2: 86, stroke: PAL.gold, 'stroke-width': 2.4 }));
    g.append(svgEl('rect', { x: zeroX - 20, y: 14, width: 40, height: 19, rx: 9.5, fill: PAL.goldSoft, stroke: PAL.gold, 'stroke-width': 1.3 }));
    g.append(svgEl('text', { x: zeroX, y: 27, 'text-anchor': 'middle', fill: PAL.goldInk, 'font-size': 10.5, class: 'ca-num-txt' }, '0°C'));

    const tTicks = isLive ? [-50, -25, 0, 10] : [-10, -5, 0, 5, 10];
    tTicks.forEach((t) => {
      const tx = valToX(t);
      g.append(svgEl('line', { x1: tx, y1: tubeY + tubeH + 2, x2: tx, y2: tubeY + tubeH + 7, stroke: t === 0 ? PAL.gold : PAL.muted, 'stroke-width': t === 0 ? 2 : 1.2 }));
      g.append(
        svgEl(
          'text',
          { x: tx, y: tubeY + tubeH + 18, 'text-anchor': 'middle', fill: t < 0 ? PAL.neg : t === 0 ? PAL.goldInk : PAL.blue, 'font-size': 9.5, class: 'ca-num-txt' },
          formatSignedBadge(t, ''),
        ),
      );
    });

    g.append(svgEl('circle', { cx: curX, cy: tubeY + tubeH / 2, r: 9.5, fill: '#ffffff', stroke: mercColor, 'stroke-width': 2.6 }));
    g.append(svgEl('circle', { cx: curX, cy: tubeY + tubeH / 2, r: 3.5, fill: mercColor }));
    g.append(svgEl('text', { x: 96, y: 113, 'text-anchor': 'middle', fill: PAL.neg, 'font-size': 10, class: 'ca-ar-txt', direction: 'rtl' }, 'تحت الصفر (−)'));
    g.append(svgEl('text', { x: 244, y: 113, 'text-anchor': 'middle', fill: PAL.blue, 'font-size': 10, class: 'ca-ar-txt', direction: 'rtl' }, 'فوق الصفر (+)'));
    if (isLive) {
      g.append(svgEl('rect', { x: 130, y: 13, width: 62, height: 22, rx: 11, fill: mercColor, stroke: '#ffffff', 'stroke-width': 1.4 }));
      g.append(svgEl('text', { x: 161, y: 28, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 11, class: 'ca-num-txt' }, formatSignedBadge(dispT, '°C')));
    }
    return;
  }

  if (mode === 'shift') {
    const start = Number(cfg.start !== undefined ? cfg.start : 3);
    const totalSteps = Math.max(1, Number(cfg.steps || 8));
    const targetHop = st ? st.hop : totalSteps;
    const curHopFloat =
      st && st.tweenFrom !== undefined
        ? st.tweenFrom + (targetHop - st.tweenFrom) * p
        : targetHop * p;
    const minN = Math.min(-8, start - totalSteps - 1);
    const maxN = Math.max(6, start + 1);
    const span = Math.max(1, maxN - minN);
    const nToX = (n: number) => 24 + ((n - minN) / span) * (296 - 24);
    const yLine = 74;
    const zeroX = nToX(0);

    g.append(svgEl('rect', { x: 0, y: 0, width: zeroX, height: 124, fill: '#fdf3f3' }));
    g.append(svgEl('rect', { x: zeroX, y: 0, width: 320 - zeroX, height: 124, fill: '#f0f7fc' }));
    g.append(svgEl('line', { x1: zeroX, y1: 30, x2: zeroX, y2: 96, stroke: PAL.gold, 'stroke-width': 2.2, 'stroke-dasharray': '4 3' }));
    g.append(svgEl('rect', { x: zeroX - 13, y: 14, width: 26, height: 18, rx: 9, fill: PAL.goldSoft, stroke: PAL.gold, 'stroke-width': 1.2 }));
    g.append(svgEl('text', { x: zeroX, y: 26.5, 'text-anchor': 'middle', fill: PAL.goldInk, 'font-size': 10.5, class: 'ca-num-txt' }, '0'));
    g.append(svgEl('line', { x1: 16, y1: yLine, x2: 304, y2: yLine, stroke: PAL.ink, 'stroke-width': 2.2, 'stroke-linecap': 'round' }));

    for (let t = Math.ceil(minN); t <= Math.floor(maxN); t++) {
      const tx = nToX(t);
      const isMajor = t === 0 || t % 2 === 0;
      g.append(svgEl('line', { x1: tx, y1: yLine - (isMajor ? 7 : 4), x2: tx, y2: yLine + (isMajor ? 7 : 4), stroke: t === 0 ? PAL.gold : isMajor ? PAL.ink : PAL.muted, 'stroke-width': t === 0 ? 2.5 : isMajor ? 1.6 : 1 }));
      if (isMajor) {
        g.append(svgEl('text', { x: tx, y: yLine + 21, 'text-anchor': 'middle', fill: t < 0 ? PAL.neg : t === 0 ? PAL.goldInk : PAL.blue, 'font-size': 10, class: 'ca-num-txt' }, formatSignedBadge(t, '')));
      }
    }

    const sx = nToX(start);
    g.append(svgEl('circle', { cx: sx, cy: yLine, r: 5.5, fill: PAL.blue, stroke: '#ffffff', 'stroke-width': 1.6 }));
    g.append(svgEl('text', { x: sx, y: yLine - 12, 'text-anchor': 'middle', fill: PAL.blue, 'font-size': 9.5, class: 'ca-num-txt' }, formatSignedBadge(start, '')));

    const wholeHops = Math.floor(curHopFloat);
    const fracHop = curHopFloat - wholeHops;
    for (let h = 0; h < wholeHops; h++) {
      const x1 = nToX(start - h);
      const x2 = nToX(start - h - 1);
      const crossed = start - h - 1 < 0;
      g.append(svgEl('path', { d: `M ${x1.toFixed(1)} ${yLine - 5} Q ${((x1 + x2) / 2).toFixed(1)} ${yLine - 27} ${x2.toFixed(1)} ${yLine - 5}`, fill: 'none', stroke: crossed ? PAL.neg : PAL.teal, 'stroke-width': 2.1, 'stroke-linecap': 'round' }));
    }
    if (fracHop > 0.02 && wholeHops < totalSteps) {
      const x1 = nToX(start - wholeHops);
      const x2 = nToX(start - wholeHops - 1);
      const cx = x1 + (x2 - x1) * fracHop;
      const cy = yLine - 5 - Math.sin(fracHop * Math.PI) * 18;
      g.append(svgEl('path', { d: `M ${x1.toFixed(1)} ${yLine - 5} Q ${((x1 + cx) / 2).toFixed(1)} ${yLine - 24} ${cx.toFixed(1)} ${cy.toFixed(1)}`, fill: 'none', stroke: PAL.neg, 'stroke-width': 2.2 }));
    }

    const hopX = nToX(start - curHopFloat);
    const atEnd = curHopFloat >= totalSteps - 0.05;
    const crossedZero = start - curHopFloat < 0;
    g.append(svgEl('circle', { cx: hopX, cy: yLine, r: atEnd ? 10 : 7.5, fill: atEnd ? PAL.goldSoft : crossedZero ? PAL.neg : PAL.teal, stroke: atEnd ? PAL.gold : '#ffffff', 'stroke-width': 2 }));
    if (atEnd) {
      g.append(svgEl('text', { x: hopX, y: yLine + 4, 'text-anchor': 'middle', fill: PAL.goldInk, 'font-size': 11.5, class: 'ca-ar-txt' }, '؟'));
    }

    const statusTxt =
      curHopFloat <= 0.1
        ? 'نقطة البداية قبل الانخفاض'
        : crossedZero
          ? 'عبرنا الصفر نحو السالب (−)!'
          : 'نتحرك يسارًا نحو الصفر';
    g.append(svgEl('text', { x: 160, y: 112, 'text-anchor': 'middle', fill: crossedZero ? PAL.neg : PAL.ink, 'font-size': 10, class: 'ca-ar-txt', direction: 'rtl' }, statusTxt));
    return;
  }

  if (mode === 'bank') {
    const targetVal = st ? st.val : -Math.abs(Number(cfg.mag || 15));
    const curVal =
      st && st.tweenFrom !== undefined
        ? st.tweenFrom + (targetVal - st.tweenFrom) * p
        : targetVal * p;
    const minB = isLive ? -50 : -30;
    const maxB = isLive ? 10 : 30;
    const barLeft = 28;
    const barW = 264;
    const valToX = (v: number) => barLeft + ((v - minB) / Math.max(1, maxB - minB)) * barW;
    const zeroX = valToX(0);
    const curX = Math.max(barLeft + 6, Math.min(barLeft + barW - 6, valToX(curVal)));
    const dispB = Math.round(curVal);

    addGrad(defs, `${uid}_bk`, '0', '0', '1', '0', [
      ['0%', '#fdf1f1'],
      ['70%', '#f6f8f3'],
      ['100%', '#eaf5f1'],
    ]);
    g.append(svgEl('rect', { x: 0, y: 0, width: 320, height: 124, fill: `url(#${uid}_bk)` }));

    const coinG = svgEl('g', { class: 'ca-bob-gentle' });
    [0, 1, 2].forEach((i) => {
      const cx = 44 + i * 11;
      coinG.append(svgEl('circle', { cx: cx + 1, cy: 25, r: 8.5, fill: '#b45309', opacity: 0.45 }));
      coinG.append(svgEl('circle', { cx, cy: 24, r: 8.5, fill: '#f59e0b', stroke: '#92400e', 'stroke-width': 1.25 }));
      coinG.append(svgEl('circle', { cx, cy: 24, r: 6.2, fill: '#fde68a', stroke: '#d97706', 'stroke-width': 0.8 }));
    });
    coinG.append(svgEl('text', { x: 66, y: 27.5, 'text-anchor': 'middle', fill: '#78350f', 'font-size': 9.5, class: 'ca-ar-txt' }, 'د'));
    g.append(coinG);

    g.append(svgEl('line', { x1: zeroX, y1: 34, x2: zeroX, y2: 84, stroke: PAL.gold, 'stroke-width': 2.4 }));
    g.append(svgEl('rect', { x: zeroX - 42, y: 12, width: 84, height: 20, rx: 10, fill: PAL.goldSoft, stroke: PAL.gold, 'stroke-width': 1.3 }));
    g.append(svgEl('text', { x: zeroX, y: 25.5, 'text-anchor': 'middle', fill: PAL.goldInk, 'font-size': 10, class: 'ca-ar-txt', direction: 'rtl' }, 'الرصيد = 0'));

    g.append(svgEl('rect', { x: barLeft, y: 49, width: barW, height: 20, rx: 10, fill: '#ffffff', stroke: PAL.grid, 'stroke-width': 1.6 }));
    const fillColor = dispB < 0 ? '#b4232c' : dispB > 0 ? PAL.teal : PAL.gold;
    g.append(svgEl('rect', { x: Math.min(zeroX, curX), y: 53, width: Math.max(6, Math.abs(curX - zeroX)), height: 12, rx: 6, fill: fillColor }));
    g.append(svgEl('circle', { cx: curX, cy: 59, r: 10, fill: '#ffffff', stroke: fillColor, 'stroke-width': 2.6 }));
    g.append(svgEl('circle', { cx: curX, cy: 59, r: 3.5, fill: fillColor }));

    g.append(svgEl('rect', { x: 96, y: 88, width: 128, height: 24, rx: 12, fill: fillColor }));
    g.append(svgEl('text', { x: 160, y: 104, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 11, class: 'ca-num-txt' }, formatSignedBadge(dispB, ' JD')));
    return;
  }

  // line_sym
  const targetMag = Math.min(6, Math.max(0, Math.abs(st ? st.val : 4)));
  const curMag =
    st && st.tweenFrom !== undefined
      ? Math.abs(st.tweenFrom) + (targetMag - Math.abs(st.tweenFrom)) * p
      : targetMag * p;
  const yLine = 74;

  g.append(svgEl('rect', { x: 0, y: 0, width: 160, height: 124, fill: '#fdf3f3' }));
  g.append(svgEl('rect', { x: 160, y: 0, width: 160, height: 124, fill: '#eff6fc' }));
  g.append(svgEl('line', { x1: 160, y1: 14, x2: 160, y2: 108, stroke: PAL.gold, 'stroke-width': 2.2, 'stroke-dasharray': '4 3' }));

  g.append(svgEl('rect', { x: 120, y: 8, width: 80, height: 19, rx: 9.5, fill: PAL.goldSoft, stroke: PAL.gold, 'stroke-width': 1.2 }));
  g.append(svgEl('text', { x: 160, y: 21, 'text-anchor': 'middle', fill: PAL.goldInk, 'font-size': 10, class: 'ca-ar-txt', direction: 'rtl' }, 'المرآة: الصفر 0'));

  g.append(svgEl('line', { x1: 16, y1: yLine, x2: 304, y2: yLine, stroke: PAL.ink, 'stroke-width': 2.2, 'stroke-linecap': 'round' }));
  g.append(svgEl('path', { d: 'M 22 69 L 14 74 L 22 79', fill: 'none', stroke: PAL.neg, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  g.append(svgEl('path', { d: 'M 298 69 L 306 74 L 298 79', fill: 'none', stroke: PAL.blue, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));

  if (curMag > 0.08) {
    const spanPx = curMag * 21;
    const peakY = Math.max(30, yLine - 16 - curMag * 4.5);
    g.append(svgEl('path', { d: `M 160 ${yLine - 6} Q ${(160 - spanPx / 2).toFixed(1)} ${peakY.toFixed(1)} ${(160 - spanPx).toFixed(1)} ${yLine - 6}`, fill: 'none', stroke: PAL.neg, 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
    g.append(svgEl('path', { d: `M 160 ${yLine - 6} Q ${(160 + spanPx / 2).toFixed(1)} ${peakY.toFixed(1)} ${(160 + spanPx).toFixed(1)} ${yLine - 6}`, fill: 'none', stroke: PAL.blue, 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
    g.append(svgEl('circle', { cx: 160 - spanPx, cy: yLine, r: 7, fill: PAL.neg, stroke: '#ffffff', 'stroke-width': 2 }));
    g.append(svgEl('circle', { cx: 160 + spanPx, cy: yLine, r: 7, fill: PAL.blue, stroke: '#ffffff', 'stroke-width': 2 }));
  } else {
    g.append(svgEl('circle', { cx: 160, cy: yLine, r: 8, fill: PAL.gold, stroke: '#ffffff', 'stroke-width': 2 }));
  }

  for (let n = -6; n <= 6; n++) {
    const x = 160 + n * 21;
    const isSelected = targetMag > 0 ? Math.abs(n) === targetMag : n === 0;
    const isEven = n % 2 === 0;
    g.append(svgEl('line', { x1: x, y1: yLine - (isEven || isSelected ? 7 : 4), x2: x, y2: yLine + (isEven || isSelected ? 7 : 4), stroke: n === 0 ? PAL.gold : isSelected ? (n < 0 ? PAL.neg : PAL.blue) : PAL.muted, 'stroke-width': n === 0 || isSelected ? 2.4 : 1.3 }));
    if (isEven || isSelected) {
      g.append(svgEl('text', { x, y: yLine + 22, 'text-anchor': 'middle', fill: n < 0 ? PAL.neg : n === 0 ? PAL.goldInk : PAL.blue, 'font-size': isSelected ? 11.5 : 9.5, class: 'ca-num-txt' }, formatSignedBadge(n, '')));
    }
  }

  g.append(svgEl('text', { x: 64, y: 114, 'text-anchor': 'middle', fill: PAL.neg, 'font-size': 9.5, class: 'ca-ar-txt', direction: 'rtl' }, 'يسار الصفر: سالب (−)'));
  g.append(svgEl('text', { x: 256, y: 114, 'text-anchor': 'middle', fill: PAL.blue, 'font-size': 9.5, class: 'ca-ar-txt', direction: 'rtl' }, 'يمين الصفر: موجب (+)'));
}

function drawPatternTable(svg: SVGElement, cfg: ConceptAnimConfig, p: number) {
  const mode = cfg.mode || 'ratio_grow';
  if (mode === 'grid_pairs') {
    const rightN = Math.min(4, Number(cfg.rows || 3));
    const leftN = Math.min(5, Number(cfg.cols || 4));
    svg.append(svgEl('text', { x: 256, y: 12, 'text-anchor': 'middle', fill: PAL.goldInk, 'font-size': 10, class: 'ca-ar-txt' }, cfg.rightLabel || 'القمصان'));
    svg.append(svgEl('text', { x: 68, y: 12, 'text-anchor': 'middle', fill: PAL.blue, 'font-size': 10, class: 'ca-ar-txt' }, cfg.leftLabel || 'الربطات'));

    const rStep = rightN <= 2 ? 28 : 22;
    const rStart = rightN <= 2 ? 32 : 26;
    const lStep = leftN <= 3 ? 21 : 17;
    const lStart = leftN <= 3 ? 26 : 23;

    const maxLinks = Math.ceil(p * rightN);
    for (let i = 0; i < maxLinks; i++) {
      const sy = rStart + i * rStep;
      for (let j = 0; j < leftN; j++) {
        const ey = lStart + j * lStep;
        svg.append(svgEl('line', { x1: 245, y1: sy, x2: 78, y2: ey, stroke: i === 0 ? PAL.teal : PAL.tealBorder, 'stroke-width': i === 0 ? 1.6 : 0.9, opacity: i === 0 ? 0.92 : 0.4 }));
      }
    }
    for (let i = 0; i < rightN; i++) {
      const y = rStart + i * rStep;
      svg.append(svgEl('circle', { cx: 256, cy: y, r: 8.5, fill: i === 0 ? PAL.goldSoft : PAL.surface, stroke: PAL.gold, 'stroke-width': i === 0 ? 1.8 : 1.4 }));
      svg.append(svgEl('text', { x: 256, y: y + 3.5, 'text-anchor': 'middle', fill: PAL.goldInk, 'font-size': 10, class: 'ca-num-txt' }, String(i + 1)));
    }
    for (let j = 0; j < leftN; j++) {
      const y = lStart + j * lStep;
      svg.append(svgEl('circle', { cx: 68, cy: y, r: 6.5, fill: PAL.blueSoft, stroke: PAL.blue, 'stroke-width': 1.4 }));
      svg.append(svgEl('text', { x: 68, y: y + 3, 'text-anchor': 'middle', fill: PAL.blue, 'font-size': 9, class: 'ca-num-txt' }, String(j + 1)));
    }
    svg.append(svgEl('text', { x: 162, y: 91, 'text-anchor': 'middle', fill: PAL.teal, 'font-size': 10, class: 'ca-ar-txt' }, 'كل خيار من اليمين يرتبط بكل خيارات اليسار'));
    return;
  }

  if (mode === 'rope_pairs') {
    if (cfg.hideSpoiler === 'dup') {
      svg.append(svgEl('rect', { x: 188, y: 24, width: 112, height: 34, rx: 10, fill: PAL.goldSoft, stroke: PAL.gold, 'stroke-width': 1.6 }));
      svg.append(svgEl('text', { x: 244, y: 45, 'text-anchor': 'middle', fill: PAL.goldInk, 'font-size': 11.5, class: 'ca-ar-txt' }, 'ريما ولانا'));
      svg.append(svgEl('circle', { cx: 160, cy: 41, r: 14, fill: PAL.surface, stroke: PAL.tealBorder, 'stroke-width': 1.6, opacity: 0.4 + 0.6 * p }));
      svg.append(svgEl('text', { x: 160, y: 45, 'text-anchor': 'middle', fill: PAL.teal, 'font-size': 13, class: 'ca-ar-txt' }, '؟'));
      svg.append(svgEl('rect', { x: 20, y: 24, width: 112, height: 34, rx: 10, fill: PAL.tealSoft, stroke: PAL.tealBorder, 'stroke-width': 1.6, opacity: 0.35 + 0.65 * p }));
      svg.append(svgEl('text', { x: 76, y: 45, 'text-anchor': 'middle', fill: PAL.teal, 'font-size': 11.5, class: 'ca-ar-txt' }, 'لانا وريما'));
      svg.append(svgEl('text', { x: 160, y: 81, 'text-anchor': 'middle', fill: PAL.muted, 'font-size': 10.5, class: 'ca-ar-txt' }, 'هل تبديل ترتيب الاسمين يصنع زوجًا جديدًا؟'));
      return;
    }

    const names = ['ريما', 'لانا', 'سحر', 'ديمة'];
    const xs = [262, 194, 126, 58];
    const hideJump = cfg.hideSpoiler === 'jump';
    names.forEach((nm, i) => {
      const hold = i < 2;
      svg.append(svgEl('circle', { cx: xs[i], cy: 48, r: 16, fill: hold ? PAL.goldSoft : hideJump ? PAL.surface : PAL.tealSoft, stroke: hold ? PAL.gold : PAL.tealBorder, 'stroke-width': 1.8, 'stroke-dasharray': !hold && hideJump ? '3 3' : '' }));
      svg.append(svgEl('text', { x: xs[i], y: 52, 'text-anchor': 'middle', fill: PAL.ink, 'font-size': 10.5, class: 'ca-ar-txt' }, !hold && hideJump ? '؟' : nm));
    });
    svg.append(svgEl('path', { d: 'M 262 28 Q 228 10 194 28', fill: 'none', stroke: PAL.gold, 'stroke-width': 2.2, 'stroke-dasharray': '90', 'stroke-dashoffset': String(Math.round(90 * (1 - p))) }));
    svg.append(svgEl('path', { d: 'M 126 28 Q 92 10 58 28', fill: 'none', stroke: PAL.teal, 'stroke-width': 2.2, 'stroke-dasharray': '90', 'stroke-dashoffset': String(Math.round(90 * (1 - p))) }));
    svg.append(svgEl('text', { x: 228, y: 14, 'text-anchor': 'middle', fill: PAL.goldInk, 'font-size': 10, class: 'ca-ar-txt' }, 'تمسكان الحبل'));
    svg.append(svgEl('text', { x: 92, y: 14, 'text-anchor': 'middle', fill: PAL.teal, 'font-size': 10, class: 'ca-ar-txt' }, 'تقفزان'));
    svg.append(svgEl('text', { x: 160, y: 84, 'text-anchor': 'middle', fill: PAL.muted, 'font-size': 10, class: 'ca-ar-txt' }, hideJump ? 'الصديقات الأربع: ريما · لانا · سحر · ديمة' : 'نحصر كل الأزواج بانتظام دون تكرار'));
    return;
  }

  if (mode === 'coin_swap') {
    svg.append(svgEl('text', { x: 160, y: 16, 'text-anchor': 'middle', fill: PAL.ink, 'font-size': 10.5, class: 'ca-ar-txt' }, 'التبديل بين فئة 10 قروش وفئة 5 قروش'));
    svg.append(svgEl('circle', { cx: 232, cy: 48, r: 20, fill: PAL.goldSoft, stroke: PAL.gold, 'stroke-width': 2 }));
    svg.append(svgEl('text', { x: 232, y: 53, 'text-anchor': 'middle', fill: PAL.goldInk, 'font-size': 13, class: 'ca-num-txt' }, '10'));
    svg.append(svgEl('text', { x: 176, y: 53, 'text-anchor': 'middle', fill: PAL.ink, 'font-size': 15, class: 'ca-num-txt' }, '='));
    svg.append(svgEl('rect', { x: 46, y: 30, width: 102, height: 36, rx: 18, fill: PAL.tealSoft, stroke: PAL.tealBorder, 'stroke-width': 1.6, 'stroke-dasharray': '4 3', opacity: 0.35 + 0.65 * p }));
    svg.append(svgEl('text', { x: 97, y: 53, 'text-anchor': 'middle', fill: PAL.teal, 'font-size': 12.5, class: 'ca-num-txt', opacity: 0.35 + 0.65 * p }, '□ × 5'));
    svg.append(svgEl('text', { x: 160, y: 86, 'text-anchor': 'middle', fill: PAL.muted, 'font-size': 10, class: 'ca-ar-txt' }, 'كم قطعة من فئة 5 قروش تساوي 10 قروش؟'));
    return;
  }

  if (mode === 'coin_balance') {
    const target = Number(cfg.target || 50);
    const tensCount = Number.isFinite(cfg.tensCount) ? Number(cfg.tensCount) : 3;
    const fixedVal = tensCount * 10;
    const remVal = Math.max(0, target - fixedVal);
    svg.append(svgEl('text', { x: 160, y: 17, 'text-anchor': 'middle', fill: PAL.ink, 'font-size': 10.5, class: 'ca-ar-txt' }, 'توزيع المبلغ الكلي (50 قرشًا) بين الفئتين'));
    svg.append(svgEl('rect', { x: 24, y: 31, width: 272, height: 26, rx: 12, fill: PAL.white, stroke: PAL.grid, 'stroke-width': 1.5 }));
    const fixedW = Math.max(76, Math.round((fixedVal / target) * 268));
    const remMaxW = Math.max(60, 266 - fixedW);
    const remW = Math.round(remMaxW * Math.max(0.25, p));
    svg.append(svgEl('rect', { x: 26, y: 33, width: fixedW, height: 22, rx: 9, fill: PAL.goldSoft, stroke: PAL.gold, 'stroke-width': 1.4 }));
    svg.append(svgEl('text', { x: 26 + fixedW / 2, y: 48, 'text-anchor': 'middle', fill: PAL.goldInk, 'font-size': 11, class: 'ca-num-txt' }, `${tensCount} × 10 = ${fixedVal}`));
    svg.append(svgEl('rect', { x: 28 + fixedW, y: 33, width: remW, height: 22, rx: 9, fill: PAL.tealSoft, stroke: PAL.tealBorder, 'stroke-width': 1.4 }));
    svg.append(svgEl('text', { x: 28 + fixedW + remW / 2, y: 48, 'text-anchor': 'middle', fill: PAL.teal, 'font-size': 11, class: 'ca-num-txt', opacity: p }, `□ × 5 = ${remVal}`));
    svg.append(svgEl('text', { x: 160, y: 78, 'text-anchor': 'middle', fill: PAL.muted, 'font-size': 10, class: 'ca-ar-txt' }, 'اطرح قيمة العشرات من 50 ثم اقسم الباقي على 5'));
    return;
  }

  const a = Number(cfg.baseA || 1);
  const b = Number(cfg.baseB || 3);
  const hideSum = Boolean(cfg.hideCol1Sum);
  const colXs = [212, 134, 56];

  svg.append(svgEl('text', { x: 308, y: 24, 'text-anchor': 'end', fill: PAL.blue, 'font-size': 10, class: 'ca-ar-txt' }, cfg.labelA || 'الأول'));
  svg.append(svgEl('text', { x: 308, y: 46, 'text-anchor': 'end', fill: PAL.neg, 'font-size': 10, class: 'ca-ar-txt' }, cfg.labelB || 'الثاني'));
  svg.append(svgEl('text', { x: 308, y: 69, 'text-anchor': 'end', fill: PAL.goldInk, 'font-size': 10, class: 'ca-ar-txt' }, 'المجموع'));

  colXs.forEach((cx, i) => {
    const show = Math.min(1, Math.max(0, (p - i * 0.18) / 0.52));
    const isLast = i === 2;
    svg.append(svgEl('rect', { x: cx - 30, y: 8, width: 60, height: 68, rx: 7, fill: isLast ? PAL.goldSoft : PAL.surface, stroke: isLast ? PAL.gold : PAL.tealBorder, 'stroke-width': 1.4, opacity: 0.25 + 0.75 * show }));
    svg.append(svgEl('text', { x: cx, y: 24, 'text-anchor': 'middle', fill: PAL.blue, 'font-size': 11, class: 'ca-num-txt', opacity: 0.25 + 0.75 * show }, isLast ? '؟' : String(a * (i + 1))));
    svg.append(svgEl('line', { x1: cx - 22, y1: 31, x2: cx + 22, y2: 31, stroke: PAL.grid }));
    svg.append(svgEl('text', { x: cx, y: 46, 'text-anchor': 'middle', fill: PAL.neg, 'font-size': 11, class: 'ca-num-txt', opacity: 0.25 + 0.75 * show }, isLast ? '؟' : String(b * (i + 1))));
    svg.append(svgEl('line', { x1: cx - 22, y1: 53, x2: cx + 22, y2: 53, stroke: PAL.grid }));
    const sumTxt = isLast || hideSum ? '؟' : String((a + b) * (i + 1));
    svg.append(svgEl('text', { x: cx, y: 69, 'text-anchor': 'middle', fill: PAL.goldInk, 'font-size': 11, class: 'ca-num-txt', opacity: 0.25 + 0.75 * show }, sumTxt));
  });
  svg.append(svgEl('text', { x: 173, y: 46, 'text-anchor': 'middle', fill: PAL.goldInk, 'font-size': 11, class: 'ca-num-txt', opacity: p }, '←'));
  svg.append(svgEl('text', { x: 95, y: 46, 'text-anchor': 'middle', fill: PAL.goldInk, 'font-size': 11, class: 'ca-num-txt', opacity: p }, '←'));
  svg.append(svgEl('text', { x: 160, y: 91, 'text-anchor': 'middle', fill: PAL.ink, 'font-size': 10, class: 'ca-ar-txt' }, hideSum ? 'نجمع العددين في العمود الواحد لإيجاد المجموع' : 'في كل عمود نضاعف النسبة ونجمع حتى نصل للهدف'));
}

function drawMentalMul(
  svg: SVGElement,
  cfg: ConceptAnimConfig,
  p: number,
  mmState: MentalMulState | null,
) {
  const mode = cfg.mode || 'dh_balance';

  if (mode === 'simple_double') {
    const num = Number(cfg.num || 6);
    const doubled = num * 2;
    const stageIdx = mmState ? mmState.stepIdx : 1;
    const accent = '#3b6b18';
    const accentSoft = '#eef6e6';
    svg.append(svgEl('rect', { x: 0, y: 0, width: 320, height: 124, rx: 8, fill: '#fafcf8' }));

    if (stageIdx === 0) {
      const w = Math.round(124 * (0.65 + 0.35 * p));
      svg.append(svgEl('rect', { x: Math.round(160 - w / 2), y: 26, width: w, height: 48, rx: 10, fill: accentSoft, stroke: accent, 'stroke-width': 2 }));
      svg.append(svgEl('text', { x: 160, y: 56, 'text-anchor': 'middle', fill: accent, 'font-size': 20, class: 'ca-num-txt' }, String(num)));
      svg.append(svgEl('rect', { x: 42, y: 88, width: 236, height: 26, rx: 8, fill: PAL.white, stroke: PAL.grid, 'stroke-width': 1.4 }));
      svg.append(svgEl('text', { x: 160, y: 105, 'text-anchor': 'middle', fill: PAL.ink, 'font-size': 11, class: 'ca-ar-txt', direction: 'rtl' }, `العدد الأصلي: ${num} (نسخة واحدة)`));
    } else {
      const slideOffset = Math.round(18 * (1 - p));
      svg.append(svgEl('rect', { x: 34, y: 26, width: 106, height: 48, rx: 10, fill: accentSoft, stroke: accent, 'stroke-width': 2 }));
      svg.append(svgEl('text', { x: 87, y: 56, 'text-anchor': 'middle', fill: accent, 'font-size': 19, class: 'ca-num-txt' }, String(num)));
      svg.append(svgEl('text', { x: 160, y: 56, 'text-anchor': 'middle', fill: PAL.goldInk, 'font-size': 18, class: 'ca-num-txt', opacity: 0.3 + 0.7 * p }, '+'));
      svg.append(svgEl('rect', { x: 180 - slideOffset, y: 26, width: 106, height: 48, rx: 10, fill: '#e3f0d4', stroke: accent, 'stroke-width': 2, opacity: 0.25 + 0.75 * p }));
      svg.append(svgEl('text', { x: 233 - slideOffset, y: 56, 'text-anchor': 'middle', fill: accent, 'font-size': 19, class: 'ca-num-txt', opacity: 0.25 + 0.75 * p }, String(num)));
      svg.append(svgEl('rect', { x: 36, y: 88, width: 248, height: 26, rx: 8, fill: PAL.goldSoft, stroke: PAL.gold, 'stroke-width': 1.5 }));
      svg.append(svgEl('text', { x: 160, y: 105, 'text-anchor': 'middle', fill: PAL.goldInk, 'font-size': 12.5, class: 'ca-num-txt' }, `${num} × 2 = ${num} + ${num} = ${doubled}`));
    }
    return;
  }

  if (mode === 'simple_half') {
    const num = Number(cfg.num || 8);
    const halved = num / 2;
    const stageIdx = mmState ? mmState.stepIdx : 1;
    const accent = PAL.blue;
    const accentSoft = PAL.blueSoft;
    svg.append(svgEl('rect', { x: 0, y: 0, width: 320, height: 124, rx: 8, fill: '#fafcf8' }));

    if (stageIdx === 0) {
      const w = Math.round(220 * (0.7 + 0.3 * p));
      svg.append(svgEl('rect', { x: Math.round(160 - w / 2), y: 26, width: w, height: 48, rx: 10, fill: accentSoft, stroke: accent, 'stroke-width': 2 }));
      svg.append(svgEl('text', { x: 160, y: 56, 'text-anchor': 'middle', fill: accent, 'font-size': 20, class: 'ca-num-txt' }, String(num)));
      svg.append(svgEl('rect', { x: 42, y: 88, width: 236, height: 26, rx: 8, fill: PAL.white, stroke: PAL.grid, 'stroke-width': 1.4 }));
      svg.append(svgEl('text', { x: 160, y: 105, 'text-anchor': 'middle', fill: PAL.ink, 'font-size': 11, class: 'ca-ar-txt', direction: 'rtl' }, `العدد الكامل: ${num} (قبل القسمة على 2)`));
    } else {
      const gap = Math.round(12 * p);
      svg.append(svgEl('rect', { x: 44 - Math.round(gap / 2), y: 26, width: 112, height: 48, rx: 9, fill: accentSoft, stroke: accent, 'stroke-width': 2 }));
      svg.append(svgEl('text', { x: 100 - Math.round(gap / 2), y: 56, 'text-anchor': 'middle', fill: accent, 'font-size': 19, class: 'ca-num-txt' }, String(halved)));
      svg.append(svgEl('line', { x1: 160, y1: 20, x2: 160, y2: 80, stroke: accent, 'stroke-width': 1.8, 'stroke-dasharray': '4 3', opacity: 0.8 }));
      svg.append(svgEl('rect', { x: 164 + Math.round(gap / 2), y: 26, width: 112, height: 48, rx: 9, fill: PAL.white, stroke: accent, 'stroke-width': 1.5, 'stroke-dasharray': '4 3', opacity: 0.85 }));
      svg.append(svgEl('text', { x: 220 + Math.round(gap / 2), y: 56, 'text-anchor': 'middle', fill: PAL.muted, 'font-size': 18, class: 'ca-num-txt' }, String(halved)));
      svg.append(svgEl('rect', { x: 36, y: 88, width: 248, height: 26, rx: 8, fill: PAL.goldSoft, stroke: PAL.gold, 'stroke-width': 1.5 }));
      svg.append(svgEl('text', { x: 160, y: 105, 'text-anchor': 'middle', fill: PAL.goldInk, 'font-size': 12.5, class: 'ca-num-txt' }, `${num} ÷ 2 = ${halved}`));
    }
    return;
  }

  if (mode === 'ten_mult') {
    const baseA = Number(cfg.baseA || 3);
    const baseB = Number(cfg.baseB || 4);
    const prod = baseA * baseB;
    const stageIdx = mmState ? mmState.stepIdx : 1;
    const accent = '#3b6b18';
    const accentSoft = '#eef6e6';
    svg.append(svgEl('rect', { x: 0, y: 0, width: 320, height: 124, rx: 8, fill: '#fafcf8' }));
    svg.append(svgEl('rect', { x: 54, y: 18, width: 212, height: 34, rx: 9, fill: stageIdx === 0 ? accentSoft : PAL.white, stroke: accent, 'stroke-width': stageIdx === 0 ? 2 : 1.3 }));
    svg.append(svgEl('text', { x: 160, y: 40, 'text-anchor': 'middle', fill: accent, 'font-size': 15.5, class: 'ca-num-txt' }, `${baseA} × ${baseB} = ${prod}`));

    if (stageIdx >= 1) {
      svg.append(svgEl('rect', { x: 42, y: 62, width: 236, height: 42, rx: 10, fill: PAL.goldSoft, stroke: PAL.gold, 'stroke-width': 2, opacity: 0.25 + 0.75 * p }));
      svg.append(svgEl('text', { x: 160, y: 89, 'text-anchor': 'middle', fill: PAL.goldInk, 'font-size': 17.5, class: 'ca-num-txt', opacity: 0.25 + 0.75 * p }, `${baseA * 10} × ${baseB} = ${prod * 10}`));
    } else {
      svg.append(svgEl('rect', { x: 42, y: 68, width: 236, height: 30, rx: 8, fill: PAL.white, stroke: PAL.grid, 'stroke-width': 1.3 }));
      svg.append(svgEl('text', { x: 160, y: 87, 'text-anchor': 'middle', fill: PAL.muted, 'font-size': 11, class: 'ca-ar-txt', direction: 'rtl' }, 'أولاً: نستخدم حقيقة الضرب الأساسية'));
    }
    return;
  }

  if (mode === 'split_double' || mode === 'split_half') {
    const isHalf = mode === 'split_half';
    const num = Number(cfg.num || (isHalf ? 480 : 75));
    const parts = Array.isArray(cfg.parts) && cfg.parts.length >= 2 ? cfg.parts : isHalf ? [400, 80] : [70, 5];
    const stageIdx = mmState ? mmState.stepIdx : 2;
    const accent = isHalf ? PAL.blue : '#3b6b18';
    const accentSoft = isHalf ? PAL.blueSoft : '#eef6e6';
    const opText = isHalf ? '÷ 2' : '× 2';
    const results = parts.map((v) => (isHalf ? v / 2 : v * 2));
    const total = results.reduce((s, v) => s + v, 0);
    const sumPartsBase = parts.reduce((s, v) => s + Number(v || 0), 0) || 1;

    svg.append(svgEl('rect', { x: 0, y: 0, width: 320, height: 124, rx: 8, fill: '#fafcf8' }));
    svg.append(svgEl('rect', { x: 76, y: 7, width: 168, height: 23, rx: 8, fill: accentSoft, stroke: accent, 'stroke-width': 1.6 }));
    const topTxt = stageIdx === 0 ? `العدد: ${num}` : `${num} = ${parts.join(' + ')}`;
    svg.append(svgEl('text', { x: 160, y: 22.5, 'text-anchor': 'middle', fill: PAL.ink, 'font-size': 12, class: stageIdx === 0 ? 'ca-ar-txt' : 'ca-num-txt', direction: stageIdx === 0 ? 'rtl' : 'ltr' }, topTxt));

    const barStart = 24;
    const totalBarW = 272;
    if (stageIdx === 0) {
      const wAnim = Math.round(totalBarW * (0.4 + 0.6 * p));
      svg.append(svgEl('rect', { x: Math.round(160 - wAnim / 2), y: 42, width: wAnim, height: 34, rx: 8, fill: accentSoft, stroke: accent, 'stroke-width': 1.8 }));
      svg.append(svgEl('text', { x: 160, y: 63, 'text-anchor': 'middle', fill: accent, 'font-size': 13, class: 'ca-num-txt' }, String(num)));
    } else {
      const rawWidths = parts.map((v) => Math.max(58, Math.round((Number(v) / sumPartsBase) * (totalBarW - (parts.length - 1) * 8))));
      const sumW = rawWidths.reduce((s, w) => s + w, 0) + (parts.length - 1) * 8;
      const scale = totalBarW / Math.max(1, sumW);
      const segWidths = rawWidths.map((w) => Math.round(w * scale));
      let curX = barStart;

      parts.forEach((partVal, i) => {
        const sw = segWidths[i];
        const cx = curX + sw / 2;
        const segFill = i === 0 ? accentSoft : i === 1 ? PAL.goldSoft : PAL.tealSoft;
        const segStroke = i === 0 ? accent : i === 1 ? PAL.gold : PAL.teal;
        const segInk = i === 0 ? accent : i === 1 ? PAL.goldInk : PAL.teal;

        svg.append(svgEl('line', { x1: 160, y1: 30, x2: cx, y2: 38, stroke: segStroke, 'stroke-width': 1.3, opacity: 0.75 }));

        if (stageIdx === 1) {
          svg.append(svgEl('rect', { x: curX, y: 39, width: sw, height: 38, rx: 7, fill: segFill, stroke: segStroke, 'stroke-width': 1.6, opacity: 0.35 + 0.65 * p }));
          svg.append(svgEl('text', { x: cx, y: 62, 'text-anchor': 'middle', fill: segInk, 'font-size': 12.5, class: 'ca-num-txt' }, String(partVal)));
        } else if (!isHalf) {
          svg.append(svgEl('rect', { x: curX, y: 37, width: sw, height: 20, rx: 5, fill: segFill, stroke: segStroke, 'stroke-width': 1.4 }));
          svg.append(svgEl('text', { x: cx, y: 50.5, 'text-anchor': 'middle', fill: segInk, 'font-size': 10, class: 'ca-num-txt' }, String(partVal)));
          svg.append(svgEl('rect', { x: curX, y: 60, width: sw, height: 20, rx: 5, fill: segFill, stroke: segStroke, 'stroke-width': 1.4, opacity: 0.25 + 0.75 * p }));
          svg.append(svgEl('text', { x: cx, y: 73.5, 'text-anchor': 'middle', fill: segInk, 'font-size': 10, class: 'ca-num-txt', opacity: 0.25 + 0.75 * p }, `+ ${partVal} = ${results[i]}`));
        } else {
          svg.append(svgEl('rect', { x: curX, y: 38, width: sw, height: 40, rx: 7, fill: PAL.white, stroke: segStroke, 'stroke-width': 1.5 }));
          const halfW = Math.max(24, Math.round((sw - 4) / 2));
          svg.append(svgEl('rect', { x: curX + 2, y: 40, width: halfW, height: 36, rx: 5, fill: segFill, opacity: 0.35 + 0.65 * p }));
          svg.append(svgEl('line', { x1: cx, y1: 38, x2: cx, y2: 78, stroke: segStroke, 'stroke-width': 1.5, 'stroke-dasharray': '3 2' }));
          svg.append(svgEl('text', { x: curX + 2 + halfW / 2, y: 62, 'text-anchor': 'middle', fill: segInk, 'font-size': 10.5, class: 'ca-num-txt' }, String(results[i])));
          svg.append(svgEl('text', { x: curX + sw - halfW / 2 - 2, y: 62, 'text-anchor': 'middle', fill: PAL.muted, 'font-size': 10, class: 'ca-num-txt' }, String(results[i])));
        }
        curX += sw + 8;
      });
    }

    svg.append(svgEl('rect', { x: 34, y: 90, width: 252, height: 25, rx: 8, fill: stageIdx === 2 ? PAL.goldSoft : PAL.white, stroke: stageIdx === 2 ? PAL.gold : PAL.grid, 'stroke-width': 1.5 }));
    if (stageIdx === 0) {
      svg.append(svgEl('text', { x: 160, y: 106.5, 'text-anchor': 'middle', fill: PAL.muted, 'font-size': 10.5, class: 'ca-ar-txt', direction: 'rtl' }, 'العدد الكامل قبل التجزئة إلى منازل'));
    } else if (stageIdx === 1) {
      svg.append(svgEl('text', { x: 160, y: 106.5, 'text-anchor': 'middle', fill: accent, 'font-size': 11, class: 'ca-num-txt' }, parts.map((v) => `(${v} ${opText})`).join(' + ')));
    } else {
      svg.append(svgEl('text', { x: 160, y: 106.5, 'text-anchor': 'middle', fill: PAL.goldInk, 'font-size': 12, class: 'ca-num-txt' }, `${results.join(' + ')} = ${total}`));
    }
    return;
  }

  // dh_balance
  const steps = Array.isArray(cfg.steps) && cfg.steps.length ? cfg.steps : [['35', '16'], ['70', '8']];
  const count = Math.min(4, steps.length);
  const activeIdx = mmState ? Math.min(count - 1, mmState.stepIdx) : count - 1;
  const prevIdx = mmState && mmState.prevIdx !== undefined ? Math.min(count - 1, mmState.prevIdx) : activeIdx;

  svg.append(svgEl('rect', { x: 0, y: 0, width: 320, height: 124, rx: 8, fill: '#fafcf8' }));

  const rectPresets = [
    { w: 48, h: 72 },
    { w: 68, h: 51 },
    { w: 96, h: 36 },
    { w: 133, h: 26 },
  ];
  const rFrom = rectPresets[prevIdx] || rectPresets[0];
  const rTo = rectPresets[activeIdx] || rectPresets[0];
  const curW = rFrom.w + (rTo.w - rFrom.w) * p;
  const curH = rFrom.h + (rTo.h - rFrom.h) * p;
  const areaCx = 88;
  const areaCy = 60;
  const rx = areaCx - curW / 2;
  const ry = areaCy - curH / 2;

  svg.append(svgEl('rect', { x: 10, y: 8, width: 156, height: 108, rx: 9, fill: PAL.white, stroke: PAL.grid, 'stroke-width': 1.2 }));
  svg.append(svgEl('rect', { x: rx.toFixed(1), y: ry.toFixed(1), width: curW.toFixed(1), height: curH.toFixed(1), rx: 5, fill: '#e3f0d4', stroke: '#3b6b18', 'stroke-width': 2 }));

  if (activeIdx > 0) {
    svg.append(svgEl('line', { x1: areaCx.toFixed(1), y1: ry.toFixed(1), x2: areaCx.toFixed(1), y2: (ry + curH).toFixed(1), stroke: '#3b6b18', 'stroke-width': 1.2, 'stroke-dasharray': '3 2', opacity: 0.7 }));
  } else {
    svg.append(svgEl('line', { x1: rx.toFixed(1), y1: areaCy.toFixed(1), x2: (rx + curW).toFixed(1), y2: areaCy.toFixed(1), stroke: PAL.blue, 'stroke-width': 1.2, 'stroke-dasharray': '3 2', opacity: 0.65 }));
  }

  const curPair = steps[activeIdx] || steps[0];
  svg.append(svgEl('text', { x: areaCx, y: Math.max(19, ry - 5).toFixed(1), 'text-anchor': 'middle', fill: '#25450d', 'font-size': 11, class: 'ca-num-txt' }, String(curPair[1])));
  svg.append(svgEl('text', { x: Math.max(20, rx - 9).toFixed(1), y: (areaCy + 4).toFixed(1), 'text-anchor': 'middle', fill: PAL.blue, 'font-size': 10.5, class: 'ca-num-txt' }, String(curPair[0])));
  svg.append(svgEl('text', { x: 88, y: 109, 'text-anchor': 'middle', fill: '#25450d', 'font-size': 9.5, class: 'ca-ar-txt', direction: 'rtl' }, 'المساحة ثابتة = الناتج نفسه'));

  const rowH = count >= 4 ? 22 : count === 3 ? 27 : 34;
  const rowGap = count >= 4 ? 5 : 7;
  const stackH = count * rowH + (count - 1) * rowGap;
  const startY = Math.round((124 - stackH) / 2);

  steps.slice(0, count).forEach((pair, idx) => {
    const y = startY + idx * (rowH + rowGap);
    const isAct = idx === activeIdx;
    const isReached = idx <= activeIdx;
    svg.append(svgEl('rect', { x: 174, y, width: 136, height: rowH, rx: 7, fill: isAct ? '#eef6e6' : isReached ? PAL.white : '#f4f6f4', stroke: isAct ? '#3b6b18' : isReached ? PAL.tealBorder : PAL.grid, 'stroke-width': isAct ? 2 : 1.2, opacity: isReached ? 1 : 0.55 }));
    svg.append(svgEl('text', { x: 242, y: y + rowH / 2 + 4, 'text-anchor': 'middle', fill: isAct ? '#25450d' : isReached ? PAL.ink : PAL.muted, 'font-size': count >= 4 ? 11.5 : 12.5, class: 'ca-num-txt' }, `${pair[0]} × ${pair[1]}`));
  });
}

export function renderConceptSvgScene(
  svg: SVGSVGElement,
  cfg: ConceptAnimConfig,
  progress: number,
  negState: NegInteractiveState | null,
  mmState: MentalMulState | null,
) {
  while (svg.firstChild) svg.removeChild(svg.firstChild);
  const kind = cfg.kind || 'neg_context';
  if (kind === 'place_periods') drawPlacePeriods(svg, cfg, progress);
  else if (kind === 'compare_sweep') drawCompareSweep(svg, cfg, progress);
  else if (kind === 'carry_borrow') drawCarryBorrow(svg, cfg, progress);
  else if (kind === 'pattern_table') drawPatternTable(svg, cfg, progress);
  else if (kind === 'mental_mul') drawMentalMul(svg, cfg, progress, mmState);
  else drawNegContext(svg, cfg, progress, negState);
}

export function createInitialNegState(cfg: ConceptAnimConfig, uid: string): NegInteractiveState {
  const mode = cfg.mode || 'line_sym';
  const isLive = Boolean(cfg.live);
  let val = 0;
  const totalSteps = typeof cfg.steps === 'number' ? cfg.steps : 8;
  if (mode === 'sea') val = isLive ? -Math.abs(Number(cfg.mag || 15)) : -8;
  else if (mode === 'tower' || mode === 'elevator' || mode === 'lift')
    val = isLive ? -Math.abs(Number(cfg.mag || 3)) : -2;
  else if (mode === 'thermo' || mode === 'temp')
    val = isLive ? -Math.abs(Number(cfg.mag || 6)) : -4;
  else if (mode === 'bank') val = isLive ? -Math.abs(Number(cfg.mag || 25)) : -15;
  else if (mode === 'line_sym') val = 4;
  return { uid, val, hop: totalSteps, tweenFrom: undefined };
}

export function createInitialMentalState(
  cfg: ConceptAnimConfig,
  initialStep?: number,
  hideControls?: boolean,
): MentalMulState {
  const mode = cfg.mode || 'dh_balance';
  let maxIdx = 1;
  if (mode === 'split_double' || mode === 'split_half') {
    maxIdx = 2;
  } else if (mode !== 'simple_double' && mode !== 'simple_half' && mode !== 'ten_mult') {
    const steps = Array.isArray(cfg.steps) && cfg.steps.length ? cfg.steps : [['35', '16'], ['70', '8']];
    maxIdx = Math.max(0, Math.min(3, steps.length - 1));
  }
  const initIdx =
    initialStep !== undefined && Number.isInteger(initialStep)
      ? Math.max(0, Math.min(maxIdx, initialStep))
      : hideControls
        ? 0
        : maxIdx;
  return { stepIdx: initIdx, prevIdx: initIdx, maxIdx };
}

export function getNegBounds(cfg: ConceptAnimConfig): NegBounds {
  const mode = cfg.mode || 'line_sym';
  const isLive = Boolean(cfg.live);
  if (mode === 'sea') return isLive ? { min: -50, max: -1, step: 1 } : { min: -20, max: 12, step: 2 };
  if (mode === 'tower' || mode === 'elevator' || mode === 'lift')
    return isLive ? { min: -50, max: -1, step: 1 } : { min: -3, max: 3, step: 1 };
  if (mode === 'thermo' || mode === 'temp')
    return isLive ? { min: -50, max: -1, step: 1 } : { min: -10, max: 10, step: 1 };
  if (mode === 'bank') return isLive ? { min: -50, max: -1, step: 1 } : { min: -30, max: 30, step: 5 };
  if (mode === 'line_sym') return { min: 0, max: 6, step: 1 };
  const totalSteps = typeof cfg.steps === 'number' ? cfg.steps : 8;
  return { min: 0, max: totalSteps, step: 1 };
}

export function getNegModeLabels(mode: string, val: number) {
  if (mode === 'sea') {
    return {
      up: 'صعود ↑',
      down: 'غوص ↓',
      unit: ' m',
      polWord: val < 0 ? 'تحت البحر' : val > 0 ? 'فوق البحر' : 'سطح البحر',
    };
  }
  if (mode === 'tower' || mode === 'elevator' || mode === 'lift') {
    return {
      up: 'أعلى ↑',
      down: 'أسفل ↓',
      unit: '',
      polWord: val < 0 ? 'تحت الأرض' : val > 0 ? 'فوق الأرض' : 'الأرضي',
    };
  }
  if (mode === 'bank') {
    return {
      up: 'إيداع +',
      down: 'سحب −',
      unit: ' JD',
      polWord: val < 0 ? 'سحب' : val > 0 ? 'إيداع' : 'متوازن',
    };
  }
  return {
    up: 'أدفأ +',
    down: 'أبرد −',
    unit: '°C',
    polWord: val < 0 ? 'تحت الصفر' : val > 0 ? 'فوق الصفر' : 'تجمّد',
  };
}
