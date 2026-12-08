export interface Point2D {
  x: number;
  y: number;
}

export interface DigitArrowHint {
  x: number;
  y: number;
  angle: number;
}

export interface DigitStrokeGroup {
  d: string;
  start: Point2D;
  waypoints: readonly Point2D[];
  missingMessage?: string;
}

export interface DigitMissingRule {
  groupIndex: number;
  minCoverage: number;
  requiresCompleted: readonly { groupIndex: number; minCoverage: number }[];
  message: string;
}

export interface DigitCorridorConfig {
  guided?: { hitRadius: number; corridorRadius: number };
  faded?: { hitRadius: number; corridorRadius: number };
  singleOnTrackMin?: number;
  multiOnTrackMin?: number;
  singleCoverageMin?: number;
  allGroupsMin?: number;
  singleLengthRatio?: number;
  multiLengthRatio?: number;
}

export interface DigitDefinition {
  digit: string;
  word: string;
  wordPlain: string;
  d: string;
  start: Point2D;
  arrows: readonly DigitArrowHint[];
  waypoints: readonly Point2D[];
  strokeGroups?: readonly DigitStrokeGroup[];
  missingRules?: readonly DigitMissingRule[];
  minLength: number;
  shortLength?: number;
  demoDuration: number;
  independentBounds: { minSpanY: number; minSpanX: number };
  corridor?: DigitCorridorConfig;
}

export type DigitTracerTier = 'guided' | 'faded' | 'independent';

export interface DigitEvalResult {
  ok: boolean;
  reason?: 'too_short' | 'too_small' | 'off_track' | 'missing_stroke' | 'wrong_start' | 'incomplete';
  message: string;
  honestPractice?: boolean;
  usedHelp?: boolean;
}

export const DIGIT_VIEWBOX_SIZE = 240;

export const ARABIC_NUMBER_WORDS: Record<number, { ar: string; plain: string }> = {
  0: { ar: 'صِفْرٌ', plain: 'صفر' },
  1: { ar: 'واحِدٌ', plain: 'واحد' },
  2: { ar: 'اثْنانِ', plain: 'اثنان' },
  3: { ar: 'ثَلاثَةٌ', plain: 'ثلاثة' },
  4: { ar: 'أَرْبَعَةٌ', plain: 'أربعة' },
  5: { ar: 'خَمْسَةٌ', plain: 'خمسة' },
  6: { ar: 'سِتَّةٌ', plain: 'ستة' },
  7: { ar: 'سَبْعَةٌ', plain: 'سبعة' },
  8: { ar: 'ثَمانِيَةٌ', plain: 'ثمانية' },
  9: { ar: 'تِسْعَةٌ', plain: 'تسعة' },
  10: { ar: 'عَشَرَةٌ', plain: 'عشرة' },
};

/**
 * Textbook-faithful canonical stroke paths for digits 0-9 inside a 240x240 handwriting box
 * (top solid line y=46, dashed midline y=120, solid baseline y=194).
 */
export const DIGIT_DEFINITIONS: Record<string, DigitDefinition> = {
  '0': {
    digit: '0',
    word: 'صِفْرٌ',
    wordPlain: 'صفر',
    d: 'M 144 58 C 136 50, 128 48, 120 48 C 90 48, 72 78, 72 120 C 72 162, 90 192, 120 192 C 150 192, 168 162, 168 120 C 168 92, 159 70, 146 60',
    start: { x: 144, y: 58 },
    arrows: [
      { x: 82, y: 160, angle: 56 },
      { x: 160, y: 80, angle: -112 },
    ],
    waypoints: [
      { x: 144, y: 58 },
      { x: 118, y: 48 },
      { x: 82, y: 74 },
      { x: 72, y: 120 },
      { x: 84, y: 168 },
      { x: 120, y: 192 },
      { x: 154, y: 168 },
      { x: 168, y: 120 },
      { x: 156, y: 80 },
    ],
    minLength: 265,
    shortLength: 60,
    demoDuration: 1850,
    independentBounds: { minSpanY: 58, minSpanX: 34 },
  },
  '1': {
    digit: '1',
    word: 'واحِدٌ',
    wordPlain: 'واحد',
    d: 'M 120 48 L 120 192',
    start: { x: 120, y: 48 },
    arrows: [
      { x: 120, y: 120, angle: 90 },
      { x: 120, y: 184, angle: 90 },
    ],
    waypoints: [
      { x: 120, y: 52 },
      { x: 120, y: 86 },
      { x: 120, y: 120 },
      { x: 120, y: 154 },
      { x: 120, y: 188 },
    ],
    minLength: 75,
    demoDuration: 1200,
    independentBounds: { minSpanY: 58, minSpanX: 0 },
  },
  '2': {
    digit: '2',
    word: 'اثْنانِ',
    wordPlain: 'اثنان',
    d: 'M 72 86 C 72 52, 102 44, 124 46 C 154 48, 170 66, 168 92 C 166 118, 134 142, 72 192 L 172 192',
    start: { x: 72, y: 86 },
    arrows: [
      { x: 126, y: 46, angle: 6 },
      { x: 128, y: 146, angle: 138 },
      { x: 162, y: 192, angle: 0 },
    ],
    waypoints: [
      { x: 74, y: 84 },
      { x: 102, y: 50 },
      { x: 148, y: 56 },
      { x: 166, y: 92 },
      { x: 136, y: 136 },
      { x: 96, y: 172 },
      { x: 76, y: 192 },
      { x: 124, y: 192 },
      { x: 168, y: 192 },
    ],
    minLength: 150,
    demoDuration: 1900,
    independentBounds: { minSpanY: 58, minSpanX: 28 },
  },
  '3': {
    digit: '3',
    word: 'ثَلاثَةٌ',
    wordPlain: 'ثلاثة',
    d: 'M 76 78 C 78 52, 104 44, 128 46 C 156 48, 168 66, 164 88 C 160 108, 138 118, 112 119 C 144 120, 170 134, 168 160 C 166 184, 142 194, 114 194 C 90 194, 74 182, 72 162',
    start: { x: 76, y: 78 },
    arrows: [
      { x: 130, y: 46, angle: 8 },
      { x: 140, y: 112, angle: 162 },
      { x: 166, y: 160, angle: 95 },
      { x: 74, y: 168, angle: -102 },
    ],
    waypoints: [
      { x: 78, y: 76 },
      { x: 112, y: 48 },
      { x: 158, y: 66 },
      { x: 156, y: 102 },
      { x: 114, y: 119 },
      { x: 158, y: 134 },
      { x: 166, y: 164 },
      { x: 130, y: 192 },
      { x: 88, y: 186 },
      { x: 74, y: 164 },
    ],
    minLength: 175,
    demoDuration: 1900,
    independentBounds: { minSpanY: 58, minSpanX: 28 },
  },
  '4': {
    digit: '4',
    word: 'أَرْبَعَةٌ',
    wordPlain: 'أربعة',
    d: 'M 84 48 L 84 134 L 180 134 M 148 76 L 148 192',
    start: { x: 84, y: 48 },
    strokeGroups: [
      {
        d: 'M 84 48 L 84 134 L 180 134',
        start: { x: 84, y: 48 },
        waypoints: [
          { x: 84, y: 52 },
          { x: 84, y: 92 },
          { x: 84, y: 134 },
          { x: 132, y: 134 },
          { x: 176, y: 134 },
        ],
      },
      {
        d: 'M 148 76 L 148 192',
        start: { x: 148, y: 76 },
        waypoints: [
          { x: 148, y: 80 },
          { x: 148, y: 134 },
          { x: 148, y: 188 },
        ],
        missingMessage: 'أكمل الخط العمودي الثاني للعدد 4 حتى يكتمل شكله.',
      },
    ],
    missingRules: [
      {
        groupIndex: 1,
        minCoverage: 0.65,
        requiresCompleted: [{ groupIndex: 0, minCoverage: 0.65 }],
        message: 'أكمل الخط العمودي الثاني للعدد 4 حتى يكتمل شكله.',
      },
    ],
    arrows: [
      { x: 166, y: 134, angle: 0 },
      { x: 148, y: 180, angle: 90 },
    ],
    waypoints: [
      { x: 84, y: 52 },
      { x: 84, y: 92 },
      { x: 84, y: 134 },
      { x: 132, y: 134 },
      { x: 176, y: 134 },
      { x: 148, y: 80 },
      { x: 148, y: 134 },
      { x: 148, y: 188 },
    ],
    minLength: 150,
    demoDuration: 2200,
    independentBounds: { minSpanY: 58, minSpanX: 28 },
  },
  '5': {
    digit: '5',
    word: 'خَمْسَةٌ',
    wordPlain: 'خمسة',
    d: 'M 92 48 L 166 48 M 90 50 L 76 114 C 110 92, 168 100, 168 148 C 168 182, 138 194, 102 194 C 82 194, 68 182, 66 164',
    start: { x: 92, y: 48 },
    strokeGroups: [
      {
        d: 'M 92 48 L 166 48',
        start: { x: 92, y: 48 },
        waypoints: [
          { x: 94, y: 48 },
          { x: 130, y: 48 },
          { x: 164, y: 48 },
        ],
        missingMessage: 'لا تنسَ الشرطة العلوية أعلى العدد 5 من اليسار إلى اليمين.',
      },
      {
        d: 'M 90 50 L 76 114 C 110 92, 168 100, 168 148 C 168 182, 138 194, 102 194 C 82 194, 68 182, 66 164',
        start: { x: 90, y: 50 },
        waypoints: [
          { x: 89, y: 56 },
          { x: 78, y: 110 },
          { x: 126, y: 102 },
          { x: 166, y: 136 },
          { x: 152, y: 178 },
          { x: 106, y: 193 },
          { x: 68, y: 168 },
        ],
      },
    ],
    missingRules: [
      {
        groupIndex: 0,
        minCoverage: 0.65,
        requiresCompleted: [{ groupIndex: 1, minCoverage: 0.65 }],
        message: 'لا تنسَ الشرطة العلوية أعلى العدد 5 من اليسار إلى اليمين.',
      },
    ],
    arrows: [
      { x: 156, y: 48, angle: 0 },
      { x: 165, y: 138, angle: 78 },
      { x: 70, y: 170, angle: -116 },
    ],
    waypoints: [
      { x: 94, y: 48 },
      { x: 130, y: 48 },
      { x: 164, y: 48 },
      { x: 89, y: 56 },
      { x: 78, y: 110 },
      { x: 126, y: 102 },
      { x: 166, y: 136 },
      { x: 152, y: 178 },
      { x: 106, y: 193 },
      { x: 68, y: 168 },
    ],
    minLength: 185,
    demoDuration: 2200,
    independentBounds: { minSpanY: 58, minSpanX: 28 },
  },
  '6': {
    digit: '6',
    word: 'سِتَّةٌ',
    wordPlain: 'ستة',
    d: 'M 152 68 C 142 50, 128 48, 118 48 C 86 48, 72 86, 72 134 C 72 174, 92 194, 120 194 C 148 194, 166 172, 166 146 C 166 122, 146 110, 120 110 C 96 110, 80 122, 74 138',
    start: { x: 152, y: 68 },
    arrows: [{ x: 74, y: 118, angle: 92 }],
    waypoints: [
      { x: 150, y: 68 },
      { x: 120, y: 48 },
      { x: 78, y: 92 },
      { x: 73, y: 140 },
      { x: 118, y: 193 },
      { x: 164, y: 150 },
      { x: 122, y: 112 },
      { x: 78, y: 136 },
    ],
    minLength: 270,
    demoDuration: 2000,
    independentBounds: { minSpanY: 64, minSpanX: 34 },
  },
  '7': {
    digit: '7',
    word: 'سَبْعَةٌ',
    wordPlain: 'سبعة',
    d: 'M 72 48 L 168 48 L 96 194',
    start: { x: 72, y: 48 },
    arrows: [
      { x: 152, y: 48, angle: 0 },
      { x: 108, y: 170, angle: 116 },
    ],
    waypoints: [
      { x: 74, y: 48 },
      { x: 120, y: 48 },
      { x: 164, y: 48 },
      { x: 146, y: 84 },
      { x: 128, y: 120 },
      { x: 112, y: 154 },
      { x: 97, y: 190 },
    ],
    minLength: 215,
    demoDuration: 1850,
    independentBounds: { minSpanY: 64, minSpanX: 34 },
  },
  '8': {
    digit: '8',
    word: 'ثَمانِيَةٌ',
    wordPlain: 'ثمانية',
    d: 'M 154 70 C 148 52, 134 48, 118 48 C 94 48, 80 64, 80 82 C 80 100, 102 108, 120 118 C 142 130, 164 138, 164 160 C 164 182, 144 194, 120 194 C 96 194, 76 180, 76 158 C 76 138, 98 128, 120 118 C 140 108, 160 96, 156 74',
    start: { x: 154, y: 70 },
    arrows: [
      { x: 96, y: 102, angle: 32 },
      { x: 116, y: 194, angle: 180 },
      { x: 158, y: 92, angle: -74 },
    ],
    waypoints: [
      { x: 150, y: 66 },
      { x: 118, y: 48 },
      { x: 82, y: 80 },
      { x: 120, y: 118 },
      { x: 162, y: 158 },
      { x: 120, y: 193 },
      { x: 78, y: 158 },
      { x: 120, y: 118 },
      { x: 154, y: 80 },
    ],
    minLength: 320,
    demoDuration: 2350,
    independentBounds: { minSpanY: 70, minSpanX: 34 },
  },
  '9': {
    digit: '9',
    word: 'تِسْعَةٌ',
    wordPlain: 'تسعة',
    d: 'M 164 92 C 164 62, 144 48, 118 48 C 90 48, 74 68, 74 92 C 74 116, 92 132, 118 132 C 142 132, 160 116, 164 92 L 164 192',
    start: { x: 164, y: 92 },
    arrows: [
      { x: 102, y: 48, angle: 180 },
      { x: 164, y: 168, angle: 90 },
    ],
    waypoints: [
      { x: 162, y: 88 },
      { x: 120, y: 48 },
      { x: 76, y: 92 },
      { x: 120, y: 130 },
      { x: 164, y: 96 },
      { x: 164, y: 146 },
      { x: 164, y: 190 },
    ],
    minLength: 230,
    demoDuration: 2000,
    independentBounds: { minSpanY: 64, minSpanX: 34 },
  },
};

export function getDigitDefinition(digit: number | string): DigitDefinition {
  const key = String(digit).trim();
  return DIGIT_DEFINITIONS[key] ?? DIGIT_DEFINITIONS['1'];
}

function dist(a: Point2D, b: Point2D): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function pointToSegmentDist(p: Point2D, a: Point2D, b: Point2D): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 0.0001) return dist(p, a);
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq));
  return dist(p, { x: a.x + t * dx, y: a.y + t * dy });
}

function minDistToPolyline(p: Point2D, pts: readonly Point2D[]): number {
  if (pts.length === 0) return Infinity;
  if (pts.length === 1) return dist(p, pts[0]);
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const d = pointToSegmentDist(p, pts[i], pts[i + 1]);
    if (d < best) best = d;
  }
  return best;
}

export function getTotalStrokesLength(strokes: readonly (readonly Point2D[])[]): number {
  let sum = 0;
  for (const st of strokes) {
    for (let i = 1; i < st.length; i += 1) {
      sum += dist(st[i - 1], st[i]);
    }
  }
  return sum;
}

/**
 * Pure stroke evaluator preserving the exact Grade 1 textbook tolerances
 * and Arabic pedagogical feedback messages from `js/grade1/core/digit-tracer.js`.
 */
export function evaluateDigitStrokes(params: {
  spec: DigitDefinition;
  strokes: readonly (readonly Point2D[])[];
  tier: DigitTracerTier;
  helpOverlayVisible: boolean;
  usedHelp: boolean;
  displayLabel?: string;
}): DigitEvalResult {
  const { spec, strokes, tier, helpOverlayVisible, usedHelp } = params;
  const displayLabel = params.displayLabel ?? spec.digit;
  const allPts: Point2D[] = [];
  for (const st of strokes) {
    for (const p of st) allPts.push(p);
  }

  const totalLen = getTotalStrokesLength(strokes);
  const minLen = spec.minLength;
  const shortThreshold = spec.shortLength ?? Math.min(55, minLen * 0.45);

  if (allPts.length < 4 || totalLen < shortThreshold) {
    return {
      ok: false,
      reason: 'too_short',
      message: 'مرّر قلمك على طول مسار العدد من النقطة الزرقاء إلى النهاية.',
    };
  }

  if (tier === 'independent' && !helpOverlayVisible) {
    let minY = Infinity;
    let maxY = -Infinity;
    let minX = Infinity;
    let maxX = -Infinity;
    for (const p of allPts) {
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
    }
    if (
      maxY - minY < spec.independentBounds.minSpanY ||
      maxX - minX < spec.independentBounds.minSpanX
    ) {
      return {
        ok: false,
        reason: 'too_small',
        message: 'اكتب العدد بحجم واضح بين السطر العلوي والسطر السفلي.',
      };
    }
    return {
      ok: true,
      honestPractice: true,
      usedHelp,
      message: 'رائع! أكملت التدريب على كتابة العدد. قارن خطّك بالنموذج الأزرق.',
    };
  }

  const corridorCfg = spec.corridor ?? {};
  const tierCorridor = tier === 'guided' ? corridorCfg.guided : corridorCfg.faded;
  const hitRadius = tierCorridor?.hitRadius ?? (tier === 'guided' ? 36 : 42);
  const corridorRadius = tierCorridor?.corridorRadius ?? (tier === 'guided' ? 46 : 54);

  if (spec.strokeGroups && spec.strokeGroups.length > 1) {
    let onTrackMulti = 0;
    for (const pt of allPts) {
      let bestD = Infinity;
      for (const g of spec.strokeGroups) {
        bestD = Math.min(bestD, minDistToPolyline(pt, g.waypoints));
      }
      if (bestD <= corridorRadius) onTrackMulti += 1;
    }
    const multiOnTrackMin = corridorCfg.multiOnTrackMin ?? 0.48;
    if (onTrackMulti / allPts.length < multiOnTrackMin) {
      return {
        ok: false,
        reason: 'off_track',
        message: 'حاول البقاء قريبًا من المسار المنقّط، أو اضغط «شاهد الحركة».',
      };
    }

    const groupCovs = spec.strokeGroups.map((g) => {
      const hit = g.waypoints.filter((wp) => allPts.some((pt) => dist(pt, wp) <= hitRadius)).length;
      return hit / g.waypoints.length;
    });

    if (spec.missingRules) {
      for (const rule of spec.missingRules) {
        const covMissing = (groupCovs[rule.groupIndex] ?? 0) < rule.minCoverage;
        const prereqsMet = rule.requiresCompleted.every(
          (req) => (groupCovs[req.groupIndex] ?? 0) >= req.minCoverage,
        );
        if (covMissing && prereqsMet && rule.message) {
          return {
            ok: false,
            reason: 'missing_stroke',
            message: rule.message,
          };
        }
      }
    }

    const allGroupsMin = corridorCfg.allGroupsMin ?? 0.6;
    const multiLengthRatio = corridorCfg.multiLengthRatio ?? 0.58;
    if (groupCovs.some((c) => c < allGroupsMin) || totalLen < minLen * multiLengthRatio) {
      return {
        ok: false,
        reason: 'incomplete',
        message: 'أكمل مسار العدد حتى النهاية بدءًا من النقاط الزرقاء، ثم اضغط «تحقّق».',
      };
    }

    return {
      ok: true,
      honestPractice: false,
      usedHelp,
      message: `أحسنت! كتبت العدد ${displayLabel} باتجاه صحيح وواضح.`,
    };
  }

  // Single-stroke sequential waypoint check
  const waypoints = spec.waypoints;
  let wpIdx = 0;
  let onTrackCount = 0;
  for (const pt of allPts) {
    if (minDistToPolyline(pt, waypoints) <= corridorRadius) {
      onTrackCount += 1;
    }
    while (wpIdx < waypoints.length && dist(pt, waypoints[wpIdx]) <= hitRadius) {
      wpIdx += 1;
    }
  }

  const coverage = waypoints.length ? wpIdx / waypoints.length : 1;
  const hitStart = waypoints.length
    ? allPts.some((pt) => dist(pt, waypoints[0]) <= hitRadius + 8)
    : true;
  const hitEnd = waypoints.length
    ? allPts.some((pt) => dist(pt, waypoints[waypoints.length - 1]) <= hitRadius + 8)
    : true;

  if (onTrackCount / allPts.length < (corridorCfg.singleOnTrackMin ?? 0.52)) {
    return {
      ok: false,
      reason: 'off_track',
      message: 'حاول البقاء قريبًا من المسار المنقّط، أو اضغط «شاهد الحركة».',
    };
  }
  if (!hitStart) {
    return {
      ok: false,
      reason: 'wrong_start',
      message: 'ابدأ من النقطة الزرقاء واتبع اتجاه السهم.',
    };
  }
  if (
    coverage < (corridorCfg.singleCoverageMin ?? 0.65) ||
    !hitEnd ||
    totalLen < minLen * (corridorCfg.singleLengthRatio ?? 0.6)
  ) {
    return {
      ok: false,
      reason: 'incomplete',
      message: 'أكمل مسار العدد حتى النهاية، ثم اضغط «تحقّق».',
    };
  }

  return {
    ok: true,
    honestPractice: false,
    usedHelp,
    message: `أحسنت! كتبت العدد ${displayLabel} باتجاه صحيح وواضح.`,
  };
}
