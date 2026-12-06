/**
 * Core Arabic mathematics formatting, verbalization (words), AST parsing,
 * place-value decomposition, and speech normalization utilities.
 *
 * Parity port of legacy `js/core/utils.js` and cycle speech extraction from
 * `js/core/audio-feedback.js`.
 */

export type CycleKey = 'billions' | 'millions' | 'thousands' | 'ones';

export type AstTokenType =
  | 'hundreds'
  | 'tens'
  | 'ones'
  | 'compound_ones'
  | 'compound_tens'
  | 'sep'
  | 'cycle_sep'
  | 'cycle_suffix';

export interface NumberAstToken {
  text: string;
  type: AstTokenType;
  place: number | null;
  digit: number | null;
  cycleKey: CycleKey | null;
  cycleLabel?: string;
}

export interface NumberAstCycle {
  key: CycleKey;
  label: string;
  val: number;
  startPlace: number;
  tokens: NumberAstToken[];
}

export interface NumberAst {
  n: number;
  cycles: NumberAstCycle[];
  allTokens: NumberAstToken[];
}

export interface NumberCycleSpeechPart {
  cls: CycleKey;
  label: string;
  text: string;
  spokenText: string;
  freq: number;
  places: [number, number, number];
}

export interface PeriodPart {
  periodKey: 'millions' | 'thousands' | 'ones';
  periodName: string;
  value: number;
  text: string;
  distractors: [string, string];
}

export interface ExpansionTerm {
  p: number;
  value: number;
}

export interface MarkedCharPart {
  char: string;
  isDigit: boolean;
  place: number | null;
  isTarget: boolean;
}

export const PLACES: readonly string[] = [
  'الآحاد',
  'العشرات',
  'المئات',
  'آحاد الألوف',
  'عشرات الألوف',
  'مئات الألوف',
  'آحاد الملايين',
  'عشرات الملايين',
  'مئات الملايين',
];

const UNITS = [
  '',
  'واحد',
  'اثنان',
  'ثلاثة',
  'أربعة',
  'خمسة',
  'ستة',
  'سبعة',
  'ثمانية',
  'تسعة',
] as const;

const TEENS = [
  'عشرة',
  'أحد عشر',
  'اثنا عشر',
  'ثلاثة عشر',
  'أربعة عشر',
  'خمسة عشر',
  'ستة عشر',
  'سبعة عشر',
  'ثمانية عشر',
  'تسعة عشر',
] as const;

const TENS = [
  '',
  '',
  'عشرون',
  'ثلاثون',
  'أربعون',
  'خمسون',
  'ستون',
  'سبعون',
  'ثمانون',
  'تسعون',
] as const;

const HUNDREDS = [
  '',
  'مئة',
  'مئتان',
  'ثلاثمئة',
  'أربعمئة',
  'خمسمئة',
  'ستمئة',
  'سبعمئة',
  'ثمانمئة',
  'تسعمئة',
] as const;

const TEENS_ONES = [
  '',
  'أحد',
  'اثنا',
  'ثلاثة',
  'أربعة',
  'خمسة',
  'ستة',
  'سبعة',
  'ثمانية',
  'تسعة',
] as const;

const TTS_DIGIT_WORDS = [
  'صفر',
  'واحد',
  'اثنان',
  'ثلاثة',
  'أربعة',
  'خمسة',
  'ستة',
  'سبعة',
  'ثمانية',
  'تسعة',
] as const;

const TTS_FEM_COUNT_3_10 = [
  '',
  '',
  '',
  'ثلاث',
  'أربع',
  'خمس',
  'ست',
  'سبع',
  'ثماني',
  'تسع',
  'عشر',
] as const;

const TTS_PLAIN_NUM_WORDS =
  /^(?:صفر|واحد|واحدة|اثنان|اثنتان|ثلاث|ثلاثة|أربع|أربعة|خمس|خمسة|ست|ستة|سبع|سبعة|ثمان|ثمانية|تسع|تسعة|عشر|عشرة)$/;

interface CycleNames {
  single: string;
  dual: string;
  plural: string;
}

/** Formats a number using standard US grouping commas (`149,598,428`) matching BOOK conventions. */
export function fmt(n: number | bigint | string): string {
  const num = typeof n === 'string' ? Number(n) : n;
  return new Intl.NumberFormat('en-US').format(num);
}

/** Formats a year integer without thousands separators (`2025`). */
export function fmtYear(n: number | string): string {
  return new Intl.NumberFormat('en-US', { useGrouping: false }).format(Number(n));
}

/** Formats numbers cleanly in Latin digits per `BOOK` UI rules. */
export function ar(n: number | bigint | string): string {
  const num = typeof n === 'string' ? Number(n) : n;
  return new Intl.NumberFormat('en-US').format(num);
}

/** Converts an integer `0 <= n < 100` to formal Arabic words. */
export function below100(n: number): string {
  if (n < 10) return UNITS[n] ?? '';
  if (n < 20) return TEENS[n - 10] ?? '';
  return [UNITS[n % 10], TENS[Math.floor(n / 10)]].filter(Boolean).join(' و');
}

/** Converts an integer `0 <= n < 1000` to formal Arabic words. */
export function below1000(n: number): string {
  return [HUNDREDS[Math.floor(n / 100)], below100(n % 100)].filter(Boolean).join(' و');
}

/** Formats a three-digit group with singular/dual/plural scale nouns (`ألف`, `مليون`, `مليار`). */
export function groupWords(
  n: number,
  single: string,
  dual: string,
  plural: string,
): string {
  if (!n) return '';
  const h = Math.floor(n / 100);
  const r = n % 100;
  if (!r) return (h === 2 ? 'مئتا' : HUNDREDS[h]) + ' ' + single;
  const last =
    !h && r === 1
      ? single
      : !h && r === 2
        ? dual
        : below100(r) + ' ' + (r >= 3 && r <= 10 ? plural : single + 'ًا');
  return [HUNDREDS[h], last].filter(Boolean).join(' و');
}

/** Converts a non-negative integer up to 999,999,999,999 into Arabic verbal form. */
export function words(n: number): string {
  if (n === 0) return 'صفر';
  const b = Math.floor(n / 1e9);
  const m = Math.floor(n / 1e6) % 1e3;
  const k = Math.floor(n / 1e3) % 1e3;
  const o = n % 1000;
  return [
    groupWords(b, 'مليار', 'ملياران', 'مليارات'),
    groupWords(m, 'مليون', 'مليونان', 'ملايين'),
    groupWords(k, 'ألف', 'ألفان', 'آلاف'),
    below1000(o),
  ]
    .filter(Boolean)
    .join(' و');
}

export function intStrToArabicSpeechWords(digitStr: string): string {
  const raw = String(digitStr || '').trim();
  if (!raw) return '';
  if (raw.length > 1 && raw.startsWith('0')) {
    return raw
      .split('')
      .map((c) => TTS_DIGIT_WORDS[Number(c)] ?? c)
      .join(' ');
  }
  const n = Number(raw);
  if (!Number.isSafeInteger(n) || n < 0 || n > 999999999999) {
    return raw
      .split('')
      .map((c) => TTS_DIGIT_WORDS[Number(c)] ?? c)
      .join(' ');
  }
  return words(n);
}

/** Converts a numeric token (possibly negative, grouped, or decimal) into natural Arabic speech text. */
export function numericTokenToArabicSpeech(token: string): string {
  let s = String(token || '').trim();
  let prefix = '';
  if (s.startsWith('-') || s.startsWith('\u2212')) {
    prefix = 'سالب ';
    s = s.slice(1).trim();
  }
  s = s.replace(/,/g, '');
  if (s.includes('.')) {
    const parts = s.split('.');
    const intPart = intStrToArabicSpeechWords(parts[0] || '0');
    const fracDigits = parts[1] || '';
    if (!fracDigits) return prefix + intPart;
    const fracWord =
      fracDigits.startsWith('0') || fracDigits.length > 3
        ? fracDigits
            .split('')
            .map((c) => TTS_DIGIT_WORDS[Number(c)] ?? c)
            .join(' ')
        : intStrToArabicSpeechWords(fracDigits);
    return prefix + intPart + ' فاصلة ' + fracWord;
  }
  return prefix + intStrToArabicSpeechWords(s);
}

/** Normalizes mixed Arabic text containing digits, equations, fractions, and symbols for Web Speech TTS. */
export function normalizeArabicSpeech(rawText: string): string {
  let txt = String(rawText || '')
    .replace(/[\u0660-\u0669]/g, (c) => String(c.charCodeAt(0) - 1632))
    .replace(/[\u06F0-\u06F9]/g, (c) => String(c.charCodeAt(0) - 1776))
    .replace(/(\d)\u066C(\d)/g, '$1,$2')
    .replace(/(\d)\u066B(\d)/g, '$1.$2');

  txt = txt
    .replace(/(\d)\s*\(([^()]+)\)/g, (_, d: string, inner: string) => {
      const plain = inner.replace(/[\u064B-\u065F\u0670]/g, '').trim();
      if (TTS_PLAIN_NUM_WORDS.test(plain)) return inner.trim();
      return intStrToArabicSpeechWords(d) + '، ' + inner.trim();
    })
    .replace(
      /(\d)\s+(مرات|محاولات|ملاعق|خطوات|شاشات|فراشات|حمامات|بطات|أصداف)/g,
      (_, d: string, noun: string) => {
        const v = Number(d);
        if (v === 1 && noun === 'مرات') return 'مرة واحدة';
        if (v === 2 && noun === 'مرات') return 'مرتين';
        if (v >= 3 && v <= 10) return `${TTS_FEM_COUNT_3_10[v]} ${noun}`;
        return `${intStrToArabicSpeechWords(d)} ${noun}`;
      },
    )
    .replace(/(\d)\s*×\s*(\d)/g, '$1 ضرب $2')
    .replace(/(\d)\s*÷\s*(\d)/g, '$1 قسمة $2')
    .replace(/(\d)\s*\+\s*(\d)/g, '$1 زائد $2')
    .replace(/(\d)(?:\s+\u2212\s+|\s*−\s*|\s+-\s+)(\d)/g, '$1 ناقص $2')
    .replace(/(\d)\s*=\s*(\d)/g, '$1 يساوي $2')
    .replace(/(\d)\s*≠\s*(\d)/g, '$1 لا يساوي $2')
    .replace(/(\d)\s*<\s*(\d)/g, '$1 أصغر من $2')
    .replace(/(\d)\s*>\s*(\d)/g, '$1 أكبر من $2')
    .replace(
      /(-?\d+(?:,\d{3})*(?:\.\d+)?)\s*[%٪]/g,
      (_, num: string) => numericTokenToArabicSpeech(num) + ' بالمئة',
    )
    .replace(
      /(\d+)\s*\/\s*(\d+)/g,
      (_, a: string, b: string) =>
        intStrToArabicSpeechWords(a) + ' من ' + intStrToArabicSpeechWords(b),
    )
    .replace(/\b\d{1,3}(?:,\d{3})+\b/g, (num) =>
      intStrToArabicSpeechWords(num.replace(/,/g, '')),
    )
    .replace(/(\d+)\.(\d+)/g, (num) => numericTokenToArabicSpeech(num))
    .replace(/(^|[\s:(])[-−](\d+)/g, '$1سالب $2')
    .replace(/\d+/g, (d) => intStrToArabicSpeechWords(d))
    .replace(/[()]/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return txt;
}

function buildCycleTokens(
  groupVal: number,
  cycleKey: CycleKey,
  cycleLabel: string,
  cycleStartPlace: number,
  _isHighestCycle: boolean,
  cycleNames: CycleNames | null,
): NumberAstToken[] {
  if (groupVal === 0) return [];
  const h = Math.floor(groupVal / 100);
  const r = groupVal % 100;
  const t = Math.floor(r / 10);
  const u = r % 10;

  const pH = cycleStartPlace + 2;
  const pT = cycleStartPlace + 1;
  const pU = cycleStartPlace + 0;

  const tokens: NumberAstToken[] = [];
  const add = (
    text: string,
    type: AstTokenType,
    place: number | null,
    digitVal: number | null,
  ) => {
    tokens.push({ text, type, place, digit: digitVal, cycleKey, cycleLabel });
  };
  const addSep = (sep = ' و') => {
    tokens.push({ text: sep, type: 'sep', place: null, digit: null, cycleKey, cycleLabel });
  };

  if (r === 0) {
    const hText = h === 2 && cycleNames ? 'مئتا' : HUNDREDS[h];
    add(hText, 'hundreds', pH, h);
    if (cycleNames) {
      add(' ' + cycleNames.single, 'cycle_suffix', null, null);
    }
    return tokens;
  }

  if (h > 0) {
    add(HUNDREDS[h], 'hundreds', pH, h);
    addSep(' و');
  }

  if (!cycleNames) {
    if (r < 10) {
      add(UNITS[r], 'ones', pU, r);
    } else if (r === 10) {
      add('عشرة', 'tens', pT, 1);
    } else if (r < 20) {
      const teenU = TEENS_ONES[r - 10];
      add(teenU, 'compound_ones', pU, r - 10);
      add(' ', 'sep', null, null);
      add('عشر', 'compound_tens', pT, 1);
    } else {
      if (u === 0) {
        add(TENS[t], 'tens', pT, t);
      } else {
        add(UNITS[u], 'ones', pU, u);
        addSep(' و');
        add(TENS[t], 'tens', pT, t);
      }
    }
    return tokens;
  }

  if (r === 1) {
    if (h > 0) {
      add(UNITS[1], 'ones', pU, 1);
      add(' ' + cycleNames.single + 'ًا', 'cycle_suffix', null, null);
    } else {
      add(cycleNames.single, 'ones', pU, 1);
    }
  } else if (r === 2) {
    if (h > 0) {
      add(UNITS[2], 'ones', pU, 2);
      add(' ' + cycleNames.single + 'ًا', 'cycle_suffix', null, null);
    } else {
      add(cycleNames.dual, 'ones', pU, 2);
    }
  } else if (r <= 10) {
    if (r === 10) {
      add('عشرة', 'tens', pT, 1);
    } else {
      add(UNITS[r], 'ones', pU, r);
    }
    add(
      ' ' + (r >= 3 ? cycleNames.plural : cycleNames.single + 'ًا'),
      'cycle_suffix',
      null,
      null,
    );
  } else if (r < 20) {
    const teenU = TEENS_ONES[r - 10];
    add(teenU, 'compound_ones', pU, r - 10);
    add(' ', 'sep', null, null);
    add('عشر', 'compound_tens', pT, 1);
    add(' ' + cycleNames.single + 'ًا', 'cycle_suffix', null, null);
  } else {
    if (u === 0) {
      add(TENS[t], 'tens', pT, t);
    } else {
      add(UNITS[u], 'ones', pU, u);
      addSep(' و');
      add(TENS[t], 'tens', pT, t);
    }
    add(' ' + cycleNames.single + 'ًا', 'cycle_suffix', null, null);
  }

  return tokens;
}

/** Builds a token-level AST pairing Arabic number words with their base-10 place indices. */
export function parseNumberToAST(n: number): NumberAst {
  if (n === 0) {
    const zeroToken: NumberAstToken = {
      text: 'صفر',
      type: 'ones',
      place: 0,
      digit: 0,
      cycleKey: 'ones',
      cycleLabel: 'دورة الآحاد',
    };
    return {
      n,
      cycles: [
        {
          key: 'ones',
          label: 'دورة الآحاد',
          val: 0,
          startPlace: 0,
          tokens: [zeroToken],
        },
      ],
      allTokens: [zeroToken],
    };
  }

  const b = Math.floor(n / 1e9);
  const m = Math.floor(n / 1e6) % 1e3;
  const k = Math.floor(n / 1e3) % 1e3;
  const o = n % 1000;

  const cycleDefs: Array<{
    val: number;
    key: CycleKey;
    label: string;
    start: number;
    names: CycleNames | null;
  }> = [
    {
      val: b,
      key: 'billions',
      label: 'دورة المليارات',
      start: 9,
      names: { single: 'مليار', dual: 'ملياران', plural: 'مليارات' },
    },
    {
      val: m,
      key: 'millions',
      label: 'دورة الملايين',
      start: 6,
      names: { single: 'مليون', dual: 'مليونان', plural: 'ملايين' },
    },
    {
      val: k,
      key: 'thousands',
      label: 'دورة الألوف',
      start: 3,
      names: { single: 'ألف', dual: 'ألفان', plural: 'آلاف' },
    },
    { val: o, key: 'ones', label: 'دورة الآحاد', start: 0, names: null },
  ];

  const activeCycles = cycleDefs.filter((c) => c.val > 0);
  const allTokens: NumberAstToken[] = [];
  const cyclesResult: NumberAstCycle[] = [];

  activeCycles.forEach((c, idx) => {
    const isFirst = idx === 0;
    const tokens = buildCycleTokens(c.val, c.key, c.label, c.start, isFirst, c.names);
    if (idx > 0) {
      allTokens.push({ text: ' و', type: 'cycle_sep', place: null, digit: null, cycleKey: null });
    }
    allTokens.push(...tokens);
    cyclesResult.push({
      key: c.key,
      label: c.label,
      val: c.val,
      startPlace: c.start,
      tokens,
    });
  });

  return { n, cycles: cyclesResult, allTokens };
}

export function getCycleKeyForPlace(place: number): CycleKey {
  if (place >= 9) return 'billions';
  if (place >= 6) return 'millions';
  if (place >= 3) return 'thousands';
  return 'ones';
}

/** Splits an integer into synchronized TTS period segments with tone pitch metadata. */
export function getNumberCycles(n: number): NumberCycleSpeechPart[] {
  if (n === 0) {
    return [
      {
        cls: 'ones',
        label: 'دورة الآحاد',
        text: 'صفر',
        spokenText: 'صفر',
        freq: 440,
        places: [0, 1, 2],
      },
    ];
  }

  const b = Math.floor(n / 1e9);
  const m = Math.floor(n / 1e6) % 1e3;
  const k = Math.floor(n / 1e3) % 1e3;
  const o = n % 1000;

  const rawCycles: Array<Omit<NumberCycleSpeechPart, 'spokenText'>> = [];
  if (b > 0) {
    rawCycles.push({
      cls: 'billions',
      label: 'دورة المليارات',
      text: groupWords(b, 'مليار', 'ملياران', 'مليارات'),
      freq: 780,
      places: [9, 10, 11],
    });
  }
  if (m > 0) {
    rawCycles.push({
      cls: 'millions',
      label: 'دورة الملايين',
      text: groupWords(m, 'مليون', 'مليونان', 'ملايين'),
      freq: 660,
      places: [6, 7, 8],
    });
  }
  if (k > 0) {
    rawCycles.push({
      cls: 'thousands',
      label: 'دورة الألوف',
      text: groupWords(k, 'ألف', 'ألفان', 'آلاف'),
      freq: 540,
      places: [3, 4, 5],
    });
  }
  if (o > 0) {
    rawCycles.push({
      cls: 'ones',
      label: 'دورة الآحاد',
      text: below1000(o),
      freq: 440,
      places: [0, 1, 2],
    });
  }

  return rawCycles.map((c, idx) => ({
    ...c,
    spokenText: idx > 0 ? 'و' + c.text : c.text,
  }));
}

/** Extracts the digit at base-10 place `p` (`0` = ones). */
export function digit(n: number, p: number): number {
  return Math.floor(n / 10 ** p) % 10;
}

/** Returns non-zero expanded-form terms sorted from highest place to lowest (up to `10^8`). */
export function expansion(n: number): ExpansionTerm[] {
  const result: ExpansionTerm[] = [];
  for (let p = 8; p >= 0; p--) {
    const d = digit(n, p);
    if (d) result.push({ p, value: d * 10 ** p });
  }
  return result;
}

/** Parses Latin or Eastern-Arabic numerals with optional separators into a safe integer up to 12 digits. */
export function parseNum(raw: string): number | null {
  const s = String(raw)
    .trim()
    .replace(/[\u0660-\u0669]/g, (c) => String(c.charCodeAt(0) - 1632))
    .replace(/[\u06F0-\u06F9]/g, (c) => String(c.charCodeAt(0) - 1776));
  if (!/^(?:[0-9]+|[0-9]{1,3}(?:[,٬ ][0-9]{3})+)$/.test(s)) return null;
  const n = Number(s.replace(/[,٬ ]/g, ''));
  return Number.isSafeInteger(n) && n >= 0 && n <= 999999999999 ? n : null;
}

/** Returns structured characters for rendering a formatted number with per-digit place highlight data. */
export function markedParts(
  n: number,
  highlightPlace?: number | null,
): MarkedCharPart[] {
  let idx = -1;
  const len = String(n).length;
  return fmt(n)
    .split('')
    .map((char) => {
      if (/\d/.test(char)) {
        idx++;
        const place = len - 1 - idx;
        const isTarget =
          highlightPlace !== undefined && highlightPlace !== null && place === highlightPlace;
        return { char, isDigit: true, place, isTarget };
      }
      return { char, isDigit: false, place: null, isTarget: false };
    });
}

/** Generates a plausible distractor 3-digit value by swapping or shifting digits. */
export function distort3Digits(num: number): number {
  if (num < 10) return num === 9 ? 8 : num + 1;
  if (num < 100) {
    const t = Math.floor(num / 10);
    const u = num % 10;
    if (t !== u) return u * 10 + t;
    return num > 50 ? num - 10 : num + 10;
  }
  const h = Math.floor(num / 100);
  const rem = num % 100;
  const t = Math.floor(rem / 10);
  const u = rem % 10;
  if (t !== u) return h * 100 + u * 10 + t;
  return h * 100 + (t > 5 ? (t - 1) * 10 : (t + 1) * 10) + u;
}

/** Splits an integer up to 999,999,999 into period builder cards with distractors for verbal exercises. */
export function getPeriodParts(n: number): PeriodPart[] {
  const m = Math.floor(n / 1e6);
  const k = Math.floor(n / 1e3) % 1000;
  const o = n % 1000;
  const parts: PeriodPart[] = [];

  if (m > 0) {
    const mWord = groupWords(m, 'مليون', 'مليونان', 'ملايين');
    const d1 = groupWords(distort3Digits(m), 'مليون', 'مليونان', 'ملايين');
    const d2 = groupWords(m, 'ألف', 'ألفان', 'آلاف');
    parts.push({
      periodKey: 'millions',
      periodName: 'دورة الملايين',
      value: m,
      text: mWord,
      distractors: [d1 !== mWord ? d1 : mWord + ' وثلاثة', d2],
    });
  }

  if (k > 0) {
    const prefix = parts.length > 0 ? 'و' : '';
    const kWord = prefix + groupWords(k, 'ألف', 'ألفان', 'آلاف');
    const d1 = prefix + groupWords(distort3Digits(k), 'ألف', 'ألفان', 'آلاف');
    const d2 = prefix + below1000(k);
    parts.push({
      periodKey: 'thousands',
      periodName: 'دورة الألوف',
      value: k,
      text: kWord,
      distractors: [d1 !== kWord ? d1 : kWord + ' ومئة', d2],
    });
  }

  if (o > 0) {
    const prefix = parts.length > 0 ? 'و' : '';
    const oWord = prefix + below1000(o);
    const d1 = prefix + below1000(distort3Digits(o));
    const d2 = prefix + groupWords(o, 'ألف', 'ألفان', 'آلاف');
    parts.push({
      periodKey: 'ones',
      periodName: 'دورة الآحاد',
      value: o,
      text: oWord,
      distractors: [d1 !== oWord ? d1 : oWord + ' وخمسة', d2],
    });
  }

  return parts;
}
