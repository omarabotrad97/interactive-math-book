import { useState, type ReactNode } from 'react';
import { Check, ChevronDown, ChevronUp, Grid3x3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BidiNumber } from '../../ui/BidiNumber';
import {
  formatExamNumber,
  formatSignedNumber,
  normalizeDigits,
  parseExamInt,
  type DigitRelation8Question,
  type LivestockTableQuestion,
  type McqQuestion,
  type NumInputQuestion,
  type NumberLineFillQuestion,
  type OrderCitiesQuestion,
  type SymbolCompareQuestion,
  type Unit1ExamQuestion,
} from './unit1ExamData';

/**
 * Formats Arabic text containing numbers, signed numbers, or math expressions so
 * every numeric run is isolated inside `<bdi dir="ltr">` without breaking RTL flow.
 */
export function ExamBidiText({ text }: { text: string }): ReactNode {
  if (!text) return null;
  const re = /([+\-\u2212]?\d[\d,]*(?:\s*(?:<|>|=|\+|\-|\u2212|×|÷)\s*[+\-\u2212]?\d[\d,]*)*|<|>)/g;
  const parts = text.split(re);
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <BidiNumber key={idx} value={part} className="inline-block font-extrabold" />
    ) : (
      <span key={idx}>{part}</span>
    ),
  );
}

function HighlightedBigNumber({
  numStr,
  highlights,
}: {
  numStr: string;
  highlights: Record<number, 'thousands' | 'ones'>;
}) {
  const len = numStr.length;
  return (
    <div
      dir="ltr"
      aria-label={`العدد ${numStr}`}
      className="flex flex-wrap items-center justify-center gap-1 rounded-[var(--radius-md)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] px-4 py-3 font-[family-name:var(--font-num)] text-[length:var(--text-2xl)] font-black sm:text-[length:var(--text-3xl)]"
    >
      {Array.from(numStr).map((digit, i) => {
        const posFromRight = len - 1 - i;
        const hl = highlights[i];
        return (
          <span key={i} className="inline-flex items-baseline">
            <span
              className={cn(
                'inline-flex min-w-[1.25em] items-center justify-center rounded-[var(--radius-sm)] px-1 py-0.5',
                hl === 'thousands'
                  ? 'border-2 border-[var(--action-primary)] bg-[var(--answer-selected-bg)] text-[var(--action-primary)]'
                  : hl === 'ones'
                    ? 'border-2 border-[var(--action-gold-border)] bg-[var(--brand-gold-wash)] text-[var(--gold-ink)]'
                    : 'text-[var(--ink-dark)]',
              )}
            >
              {digit}
            </span>
            {posFromRight > 0 && posFromRight % 3 === 0 ? (
              <span aria-hidden="true" className="px-0.5 text-[var(--ink-muted)]">
                ,
              </span>
            ) : null}
          </span>
        );
      })}
    </div>
  );
}

const PV_PLACES = [
  { label: 'ملايين', tone: 'millions' as const },
  { label: 'م.ألوف', tone: 'thousands' as const },
  { label: 'ع.ألوف', tone: 'thousands' as const },
  { label: 'ألوف', tone: 'thousands' as const },
  { label: 'مئات', tone: 'ones' as const },
  { label: 'عشرات', tone: 'ones' as const },
  { label: 'آحاد', tone: 'ones' as const },
] as const;

function PlaceValueHelper({ rawVal }: { rawVal: string }) {
  const cleanDigits = normalizeDigits(rawVal).replace(/\D/g, '').slice(0, 9);
  const padded = cleanDigits.padStart(7, ' ');
  const slice = padded.slice(Math.max(0, padded.length - 7));

  return (
    <div
      aria-label="لوحة المنازل المساعدة"
      className="mt-2 rounded-[var(--radius-md)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-2.5"
    >
      <div dir="ltr" className="mb-1.5 grid grid-cols-7 gap-1 text-center text-[11px] font-extrabold">
        <span className="col-span-1 rounded bg-[var(--answer-selected-bg)] py-0.5 text-[var(--action-primary)]">
          الملايين
        </span>
        <span className="col-span-3 rounded bg-[var(--action-info-wash)] py-0.5 text-[var(--action-info)]">
          الألوف
        </span>
        <span className="col-span-3 rounded bg-[var(--brand-gold-wash)] py-0.5 text-[var(--gold-ink)]">
          الآحاد
        </span>
      </div>
      <div dir="ltr" className="grid grid-cols-7 gap-1 text-center">
        {PV_PLACES.map((p, idx) => {
          const ch = slice[idx] === ' ' ? '·' : slice[idx];
          return (
            <div
              key={p.label}
              className={cn(
                'flex flex-col items-center rounded-[var(--radius-sm)] border bg-[var(--surface-card)] py-1.5',
                p.tone === 'millions'
                  ? 'border-[var(--action-primary-border)]'
                  : p.tone === 'thousands'
                    ? 'border-[var(--action-info-border)]'
                    : 'border-[var(--action-gold-border)]',
              )}
            >
              <span className="text-[10px] font-bold text-[var(--ink-muted)]">{p.label}</span>
              <strong className="mt-0.5 font-[family-name:var(--font-num)] text-[length:var(--text-base)] font-black text-[var(--ink-dark)]">
                <BidiNumber value={ch} />
              </strong>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function McqWidget({
  q,
  answer,
  onChange,
}: {
  q: McqQuestion;
  answer: unknown;
  onChange: (val: { key: string }) => void;
}) {
  const selectedKey =
    answer && typeof answer === 'object' && 'key' in answer
      ? String((answer as { key?: unknown }).key ?? '')
      : '';

  return (
    <div className="space-y-3">
      {q.highlightNumber ? (
        <HighlightedBigNumber
          numStr={q.highlightNumber.num}
          highlights={{ [q.highlightNumber.targetIndex]: 'thousands' }}
        />
      ) : null}

      {q.compareBadges && q.compareBadges.length > 0 ? (
        <div className="grid grid-cols-2 gap-2.5">
          {q.compareBadges.map((b) => (
            <div
              key={b.label}
              className="flex flex-col items-center rounded-[var(--radius-md)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] px-3 py-2.5 text-center"
            >
              <small className="text-[length:var(--text-xs)] font-extrabold text-[var(--ink-muted)]">
                {b.label}
              </small>
              <strong className="mt-0.5 text-[length:var(--text-lg)] font-black text-[var(--ink-dark)]">
                <BidiNumber value={b.val} />
              </strong>
            </div>
          ))}
        </div>
      ) : null}

      {q.displayExpr ? (
        <div className="flex justify-center rounded-[var(--radius-md)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] px-4 py-3 text-center text-[length:var(--text-xl)] font-black text-[var(--ink-dark)]">
          <BidiNumber value={q.displayExpr} />
        </div>
      ) : null}

      <div
        role="radiogroup"
        aria-label={q.prompt}
        className={cn(
          'grid gap-2.5',
          q.optionLayout === 'grid2' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1',
        )}
      >
        {q.options.map((opt) => {
          const isSel = selectedKey === opt.key;
          const isPureMath = /^[0-9,+\-\s<>=]+$/.test(opt.label);
          return (
            <button
              key={opt.key}
              type="button"
              role="radio"
              aria-checked={isSel}
              data-opt-key={opt.key}
              onClick={() => onChange({ key: opt.key })}
              className={cn(
                'u1e-mcq-opt flex min-h-[52px] w-full items-center justify-between gap-3 rounded-[var(--radius-md)] border-2 px-3.5 py-2.5 text-start font-extrabold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
                isSel
                  ? 'is-selected border-[var(--answer-selected-border)] bg-[var(--answer-selected-bg)] text-[var(--answer-selected-ink)]'
                  : 'border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)] hover:border-[var(--action-primary-border)] hover:bg-[var(--surface-muted)]',
              )}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span
                  className={cn(
                    'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-[length:var(--text-sm)] font-black uppercase',
                    isSel
                      ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-white'
                      : 'border-[var(--border-neutral)] bg-[var(--canvas-desk)] text-[var(--ink-muted)]',
                  )}
                >
                  <BidiNumber value={opt.key} />
                </span>
                <span className="text-[length:var(--text-base)] font-extrabold">
                  {isPureMath || opt.isEquation ? (
                    <BidiNumber value={opt.label} />
                  ) : (
                    <ExamBidiText text={opt.label} />
                  )}
                </span>
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full',
                  isSel ? 'bg-[var(--action-primary)] text-white' : 'text-transparent',
                )}
              >
                <Check className="h-4 w-4" />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SymbolCompareWidget({
  q,
  answer,
  onChange,
}: {
  q: SymbolCompareQuestion;
  answer: unknown;
  onChange: (val: { symbol: '<' | '=' | '>' }) => void;
}) {
  const chosen =
    answer && typeof answer === 'object' && 'symbol' in answer
      ? String((answer as { symbol?: unknown }).symbol ?? '')
      : '';

  const defs: Array<{ sym: '<' | '=' | '>'; name: string }> = [
    { sym: '<', name: 'أصغر من' },
    { sym: '=', name: 'يساوي' },
    { sym: '>', name: 'أكبر من' },
  ];

  return (
    <div className="space-y-3">
      <div className="rounded-[var(--radius-md)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] px-3 py-4 text-center">
        <div
          dir="ltr"
          className="flex flex-wrap items-center justify-center gap-3 font-[family-name:var(--font-num)] text-[length:var(--text-xl)] font-black text-[var(--ink-dark)] sm:text-[length:var(--text-2xl)]"
        >
          <span>{formatExamNumber(q.leftNum)}</span>
          <span
            id="u1e-cmp-slot"
            aria-live="polite"
            className={cn(
              'inline-flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] border-2 text-[length:var(--text-2xl)] font-black',
              chosen
                ? 'border-[var(--action-primary)] bg-[var(--answer-selected-bg)] text-[var(--action-primary)]'
                : 'border-dashed border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-muted)]',
            )}
          >
            {chosen || '؟'}
          </span>
          <span>{formatExamNumber(q.rightNum)}</span>
        </div>
        <p className="mt-2.5 text-[length:var(--text-xs)] font-bold text-[var(--ink-muted)]">
          تذكّر: تُقرأ المقارنة الرياضية من اليسار إلى اليمين،{' '}
          <BidiNumber value={formatExamNumber(q.leftNum)} /> مقابل{' '}
          <BidiNumber value={formatExamNumber(q.rightNum)} />.
        </p>
      </div>

      <div
        role="radiogroup"
        aria-label="اختر رمز المقارنة"
        className="grid grid-cols-3 gap-2.5"
      >
        {defs.map((d) => {
          const active = chosen === d.sym;
          return (
            <button
              key={d.sym}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={`${d.name} ${d.sym}`}
              onClick={() => onChange({ symbol: d.sym })}
              className={cn(
                'flex min-h-[60px] flex-col items-center justify-center rounded-[var(--radius-md)] border-2 px-2 py-2 font-extrabold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
                active
                  ? 'border-[var(--answer-selected-border)] bg-[var(--answer-selected-bg)] text-[var(--answer-selected-ink)]'
                  : 'border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)] hover:bg-[var(--surface-muted)]',
              )}
            >
              <strong dir="ltr" className="font-[family-name:var(--font-num)] text-[length:var(--text-xl)] font-black">
                {d.sym}
              </strong>
              <small className="text-[length:var(--text-xs)] font-bold">{d.name}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function NumberLineFillWidget({
  q,
  answer,
  onChange,
}: {
  q: NumberLineFillQuestion;
  answer: unknown;
  onChange: (val: { raw: string }) => void;
}) {
  const curRaw =
    answer && typeof answer === 'object' && 'raw' in answer
      ? String((answer as { raw?: unknown }).raw ?? '')
      : '';
  const cleanedDisplay = normalizeDigits(curRaw).trim();
  const parsedCur = parseExamInt(cleanedDisplay, true);

  const ticks: number[] = [];
  for (let v = q.min; v <= q.max; v += 1) ticks.push(v);

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-[var(--radius-md)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-3">
        <svg
          viewBox="0 0 600 94"
          role="img"
          aria-label="خط الأعداد من مربع فارغ حتى +5"
          className="mx-auto h-auto w-full min-w-[300px]"
        >
          <line x1="20" y1="36" x2="580" y2="36" stroke="#3c524a" strokeWidth="3" strokeLinecap="round" />
          <polygon points="12,36 24,30 24,42" fill="#3c524a" />
          <polygon points="588,36 576,30 576,42" fill="#3c524a" />

          {ticks.map((v, idx) => {
            const cx = 45 + idx * 51;
            const isMissing = v === q.missingVal;
            const isZero = v === 0;
            const lbl = isMissing ? cleanedDisplay || '؟' : formatSignedNumber(v);
            return (
              <g key={v}>
                <line
                  x1={cx}
                  y1={isZero ? 24 : 28}
                  x2={cx}
                  y2={isZero ? 48 : 44}
                  stroke={isMissing ? '#b45309' : isZero ? '#c88d21' : v < 0 ? '#0f5d84' : '#116b55'}
                  strokeWidth={isZero || isMissing ? 3.2 : 2.2}
                />
                {isMissing ? (
                  <g>
                    <rect
                      x={cx - 21}
                      y={54}
                      width="42"
                      height="30"
                      rx="8"
                      fill="#fff8eb"
                      stroke="#b45309"
                      strokeWidth="2.4"
                      strokeDasharray={cleanedDisplay ? undefined : '4 3'}
                    />
                    <text
                      x={cx}
                      y={74}
                      textAnchor="middle"
                      direction="ltr"
                      unicodeBidi="bidi-override"
                      fontSize="14"
                      fontWeight="900"
                      fontFamily="var(--font-num)"
                      fill="#92400e"
                    >
                      {lbl}
                    </text>
                  </g>
                ) : (
                  <text
                    x={cx}
                    y={72}
                    textAnchor="middle"
                    direction="ltr"
                    unicodeBidi="bidi-override"
                    fontSize={isZero ? '14' : '12.5'}
                    fontWeight={isZero ? '900' : '800'}
                    fontFamily="var(--font-num)"
                    fill={isZero ? '#8b5b0a' : v < 0 ? '#0f5d84' : '#116b55'}
                  >
                    {lbl}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="space-y-2.5">
        <label htmlFor="u1e-nl-input" className="block text-[length:var(--text-sm)] font-extrabold text-[var(--ink-dark)]">
          أدخل العدد المفقود أو اختره:
        </label>
        <input
          id="u1e-nl-input"
          type="text"
          dir="ltr"
          inputMode="text"
          autoComplete="off"
          placeholder="-0"
          value={curRaw}
          onChange={(e) => onChange({ raw: e.target.value })}
          className="min-h-[48px] w-full rounded-[var(--radius-md)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] px-3.5 py-2 text-center font-[family-name:var(--font-num)] text-[length:var(--text-lg)] font-black text-[var(--ink-dark)] focus:border-[var(--action-primary)] focus:outline-none"
        />

        <div role="group" aria-label="اختيارات سريعة للعدد المفقود" className="flex flex-wrap justify-center gap-2">
          {q.quickPicks.map((val) => {
            const str = formatSignedNumber(val);
            const active = parsedCur !== null && parsedCur === val;
            return (
              <button
                key={val}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ raw: str })}
                className={cn(
                  'min-h-[44px] min-w-[64px] rounded-[var(--radius-pill)] border-2 px-4 py-1.5 text-[length:var(--text-base)] font-black transition-colors',
                  active
                    ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-white'
                    : 'border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)] hover:bg-[var(--surface-muted)]',
                )}
              >
                <BidiNumber value={str} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function NumInputWidget({
  q,
  answer,
  isPractice,
  onChange,
  onEnterPress,
}: {
  q: NumInputQuestion;
  answer: unknown;
  isPractice: boolean;
  onChange: (val: { raw: string }) => void;
  onEnterPress?: () => void;
}) {
  const [showPlaceHelper, setShowPlaceHelper] = useState(false);
  const curRaw =
    answer && typeof answer === 'object' && 'raw' in answer
      ? String((answer as { raw?: unknown }).raw ?? '')
      : '';
  const parsedCur = parseExamInt(curRaw, false);

  return (
    <div className="space-y-3">
      {q.verbalQuote ? (
        <blockquote className="rounded-[var(--radius-md)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] px-4 py-3 text-center text-[length:var(--text-lg)] font-extrabold text-[var(--ink-dark)]">
          «{q.verbalQuote}»
        </blockquote>
      ) : null}

      {q.displayExpr ? (
        <div className="flex justify-center rounded-[var(--radius-md)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] px-4 py-3 text-center text-[length:var(--text-xl)] font-black text-[var(--ink-dark)]">
          <BidiNumber value={q.displayExpr} />
        </div>
      ) : null}

      <div className="space-y-2">
        <label htmlFor="u1e-main-num-input" className="block text-[length:var(--text-sm)] font-extrabold text-[var(--ink-dark)]">
          إجابتك بالأرقام:
        </label>
        <input
          id="u1e-main-num-input"
          type="text"
          dir="ltr"
          inputMode="numeric"
          autoComplete="off"
          placeholder={q.placeholder}
          value={curRaw}
          onChange={(e) => onChange({ raw: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && isPractice && onEnterPress) {
              e.preventDefault();
              onEnterPress();
            }
          }}
          className="min-h-[48px] w-full rounded-[var(--radius-md)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] px-3.5 py-2 text-center font-[family-name:var(--font-num)] text-[length:var(--text-xl)] font-black text-[var(--ink-dark)] focus:border-[var(--action-primary)] focus:outline-none"
        />
        <div aria-live="polite" className="text-[length:var(--text-xs)] font-bold text-[var(--ink-muted)]">
          {parsedCur !== null ? (
            <>
              المعاينة المنسّقة: <BidiNumber value={formatExamNumber(parsedCur)} className="font-black text-[var(--action-primary)]" />
            </>
          ) : (
            'يمكنك الكتابة بالأرقام العربية أو الإنجليزية مع فواصل أو بدونها.'
          )}
        </div>

        {q.placeHelper && isPractice ? (
          <div className="pt-1">
            <button
              type="button"
              aria-expanded={showPlaceHelper}
              onClick={() => setShowPlaceHelper((prev) => !prev)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-pill)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] px-3.5 py-1.5 text-[length:var(--text-xs)] font-extrabold text-[var(--ink-dark)] hover:bg-[var(--surface-muted)]"
            >
              <Grid3x3 className="h-4 w-4 text-[var(--action-primary)]" aria-hidden="true" />
              <span>{showPlaceHelper ? 'إخفاء لوحة المنازل المساعدة' : 'أظهر لوحة المنازل المساعدة'}</span>
            </button>
            {showPlaceHelper ? <PlaceValueHelper rawVal={curRaw} /> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function DigitRelation8Widget({
  q,
  answer,
  onChange,
}: {
  q: DigitRelation8Question;
  answer: unknown;
  onChange: (val: { highVal: number | null; lowVal: number | null; op: 'mul' | 'div'; factor: number | null }) => void;
}) {
  const saved = (answer && typeof answer === 'object' ? answer : {}) as {
    highVal?: number | null;
    lowVal?: number | null;
    op?: 'mul' | 'div';
    factor?: number | null;
  };
  const current = {
    highVal: saved.highVal ?? null,
    lowVal: saved.lowVal ?? null,
    op: saved.op === 'div' ? ('div' as const) : ('mul' as const),
    factor: saved.factor ?? null,
  };

  const eqText =
    current.op === 'mul'
      ? `${current.highVal ? formatExamNumber(current.highVal) : '؟'} = ${current.lowVal ? formatExamNumber(current.lowVal) : '؟'} × ${current.factor ? formatExamNumber(current.factor) : '[ ؟ ]'}`
      : `${current.lowVal ? formatExamNumber(current.lowVal) : '؟'} = ${current.highVal ? formatExamNumber(current.highVal) : '؟'} ÷ ${current.factor ? formatExamNumber(current.factor) : '[ ؟ ]'}`;

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <HighlightedBigNumber
          numStr={q.numberStr}
          highlights={{ [q.highIndex]: 'thousands', [q.lowIndex]: 'ones' }}
        />
        <div className="flex flex-wrap justify-center gap-3 text-[length:var(--text-xs)] font-extrabold">
          <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--action-primary-border)] bg-[var(--answer-selected-bg)] px-2.5 py-1 text-[var(--action-primary)]">
            الرقم 8 الأول (دورة الألوف)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--action-gold-border)] bg-[var(--brand-gold-wash)] px-2.5 py-1 text-[var(--gold-ink)]">
            الرقم 8 الثاني (دورة الآحاد)
          </span>
        </div>
      </div>

      {/* Step 1 */}
      <div className="space-y-2.5 rounded-[var(--radius-md)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-3">
        <h2 className="text-[length:var(--text-sm)] font-black text-[var(--ink-dark)]">
          الخطوة 1: حدّد القيمة المنزلية لكل رقم <BidiNumber value="8" />
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <span className="mb-1.5 block text-[length:var(--text-xs)] font-extrabold text-[var(--action-primary)]">
              قيمة 8 الأول (يسار):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {q.highChoices.map((v) => {
                const active = Number(current.highVal) === v;
                return (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChange({ ...current, highVal: v })}
                    className={cn(
                      'min-h-[44px] rounded-[var(--radius-pill)] border-2 px-3 py-1.5 text-[length:var(--text-sm)] font-black',
                      active
                        ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-white'
                        : 'border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)]',
                    )}
                  >
                    <BidiNumber value={formatExamNumber(v)} />
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-[length:var(--text-xs)] font-extrabold text-[var(--gold-ink)]">
              قيمة 8 الثاني (يمين):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {q.lowChoices.map((v) => {
                const active = Number(current.lowVal) === v;
                return (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChange({ ...current, lowVal: v })}
                    className={cn(
                      'min-h-[44px] rounded-[var(--radius-pill)] border-2 px-3 py-1.5 text-[length:var(--text-sm)] font-black',
                      active
                        ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-white'
                        : 'border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)]',
                    )}
                  >
                    <BidiNumber value={formatExamNumber(v)} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Step 2 */}
      <div className="space-y-2.5 rounded-[var(--radius-md)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-3">
        <h2 className="text-[length:var(--text-sm)] font-black text-[var(--ink-dark)]">
          الخطوة 2: اكتب العلاقة على صورة ضرب أو قسمة (تُقبل كلتا الصورتين)
        </h2>

        <div role="group" aria-label="اختيار صورة الضرب أو القسمة" className="grid grid-cols-2 gap-2">
          {[
            { op: 'mul' as const, label: 'صورة ضرب (×)' },
            { op: 'div' as const, label: 'صورة قسمة (÷)' },
          ].map((item) => {
            const active = current.op === item.op;
            return (
              <button
                key={item.op}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...current, op: item.op })}
                className={cn(
                  'min-h-[44px] rounded-[var(--radius-md)] border-2 px-3 py-1.5 text-[length:var(--text-xs)] font-extrabold',
                  active
                    ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-white'
                    : 'border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)]',
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div
          aria-live="polite"
          className="rounded-[var(--radius-md)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] px-3 py-2.5 text-center text-[length:var(--text-base)] font-black text-[var(--ink-dark)]"
        >
          <BidiNumber value={eqText} />
        </div>

        <p className="text-[length:var(--text-xs)] font-extrabold text-[var(--ink-muted)]">
          اختر العدد المناسب لإكمال العلاقة:
        </p>
        <div className="flex flex-wrap gap-2">
          {q.factorChoices.map((fv) => {
            const active = Number(current.factor) === fv;
            return (
              <button
                key={fv}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...current, factor: fv })}
                className={cn(
                  'min-h-[44px] rounded-[var(--radius-pill)] border-2 px-3.5 py-1.5 text-[length:var(--text-sm)] font-black',
                  active
                    ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-white'
                    : 'border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)]',
                )}
              >
                <BidiNumber value={formatExamNumber(fv)} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const RANK_LABELS = ['الأولى (الأكبر)', 'الثانية', 'الثالثة (الأصغر)'] as const;

function OrderCitiesWidget({
  q,
  answer,
  onChange,
}: {
  q: OrderCitiesQuestion;
  answer: unknown;
  onChange: (val: { order: string[]; touched: boolean }) => void;
}) {
  const [pendingSwapIdx, setPendingSwapIdx] = useState<number | null>(null);
  const saved = (answer && typeof answer === 'object' ? answer : {}) as {
    order?: unknown;
    touched?: unknown;
  };
  const order = Array.isArray(saved.order) ? saved.order.map(String) : q.initialOrder.slice();
  const rowById = Object.fromEntries(q.tableRows.map((r) => [r.id, r]));

  const commitSwap = (i: number, j: number) => {
    const next = order.slice();
    const tmp = next[i];
    next[i] = next[j];
    next[j] = tmp;
    setPendingSwapIdx(null);
    onChange({ order: next, touched: true });
  };

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-[var(--radius-md)] border-2 border-[var(--border-muted)]">
        <table className="w-full border-collapse text-start text-[length:var(--text-sm)]">
          <thead>
            <tr className="bg-[var(--canvas-desk)] font-extrabold text-[var(--ink-muted)]">
              <th scope="col" className="border-b border-[var(--border-muted)] px-3 py-2">
                المحافظة
              </th>
              <th scope="col" className="border-b border-[var(--border-muted)] px-3 py-2">
                عدد السكان
              </th>
            </tr>
          </thead>
          <tbody>
            {q.tableRows.map((r) => (
              <tr key={r.id} className="border-b border-[var(--border-muted)] bg-[var(--surface-card)] last:border-b-0">
                <td className="px-3 py-2 font-extrabold text-[var(--ink-dark)]">{r.city}</td>
                <td className="px-3 py-2 font-black text-[var(--action-primary)]">
                  <BidiNumber value={formatExamNumber(r.pop)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-[length:var(--text-xs)] font-extrabold text-[var(--ink-muted)]">
        رتّب المحافظات من الأكبر سكاناً (الأعلى) إلى الأصغر (الأسفل) باستخدام أزرار التحريك أو بالنقر على بطاقتين لتبديلهما:
      </p>

      <ol aria-label="ترتيب المحافظات تنازلياً" className="space-y-2">
        {order.map((cid, idx) => {
          const item = rowById[cid];
          if (!item) return null;
          const isSwapTarget = pendingSwapIdx === idx;
          return (
            <li
              key={cid}
              className={cn(
                'flex items-center gap-2 rounded-[var(--radius-md)] border-2 p-2',
                isSwapTarget
                  ? 'border-[var(--action-primary)] bg-[var(--answer-selected-bg)]'
                  : 'border-[var(--border-neutral)] bg-[var(--surface-card)]',
              )}
            >
              <button
                type="button"
                aria-pressed={isSwapTarget}
                onClick={() => {
                  if (pendingSwapIdx === null) setPendingSwapIdx(idx);
                  else if (pendingSwapIdx === idx) setPendingSwapIdx(null);
                  else commitSwap(pendingSwapIdx, idx);
                }}
                className="flex min-h-[46px] flex-1 items-center justify-between gap-2 rounded-[var(--radius-sm)] px-2 text-start focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]"
              >
                <span className="rounded-[var(--radius-pill)] bg-[var(--canvas-desk)] px-2.5 py-0.5 text-[length:var(--text-xs)] font-extrabold text-[var(--ink-muted)]">
                  {RANK_LABELS[idx] ?? String(idx + 1)}
                </span>
                <span className="flex flex-col items-end">
                  <strong className="text-[length:var(--text-base)] font-black text-[var(--ink-dark)]">
                    {item.city}
                  </strong>
                  <small className="text-[length:var(--text-xs)] font-bold text-[var(--ink-muted)]">
                    <BidiNumber value={formatExamNumber(item.pop)} />
                  </small>
                </span>
              </button>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  aria-label={`نقل ${item.city} لأعلى`}
                  onClick={() => commitSwap(idx - 1, idx)}
                  className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[var(--radius-sm)] border-2 border-[var(--border-neutral)] bg-[var(--canvas-desk)] text-[var(--ink-dark)] disabled:opacity-40"
                >
                  <ChevronUp className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={idx === order.length - 1}
                  aria-label={`نقل ${item.city} لأسفل`}
                  onClick={() => commitSwap(idx + 1, idx)}
                  className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[var(--radius-sm)] border-2 border-[var(--border-neutral)] bg-[var(--canvas-desk)] text-[var(--ink-dark)] disabled:opacity-40"
                >
                  <ChevronDown className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function LivestockTableWidget({
  q,
  answer,
  onChange,
}: {
  q: LivestockTableQuestion;
  answer: unknown;
  onChange: (val: { aprilSum: string; novemberSum: string; symbol: string }) => void;
}) {
  const saved = (answer && typeof answer === 'object' ? answer : {}) as {
    aprilSum?: unknown;
    novemberSum?: unknown;
    symbol?: unknown;
  };
  const current = {
    aprilSum: String(saved.aprilSum ?? ''),
    novemberSum: String(saved.novemberSum ?? ''),
    symbol: String(saved.symbol ?? ''),
  };

  const parsedApril = parseExamInt(current.aprilSum, false);
  const parsedNov = parseExamInt(current.novemberSum, false);

  const symDefs: Array<{ sym: '<' | '=' | '>'; label: string }> = [
    { sym: '<', label: 'نيسان أصغر' },
    { sym: '=', label: 'متساويان' },
    { sym: '>', label: 'نيسان أكبر' },
  ];

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-[var(--radius-md)] border-2 border-[var(--border-muted)]">
        <table className="w-full border-collapse text-start text-[length:var(--text-xs)] sm:text-[length:var(--text-sm)]">
          <thead>
            <tr className="bg-[var(--canvas-desk)] font-extrabold text-[var(--ink-muted)]">
              <th scope="col" className="border-b border-[var(--border-muted)] px-2.5 py-2">
                الشهر (2017)
              </th>
              {q.columns.map((c) => (
                <th key={c} scope="col" className="border-b border-[var(--border-muted)] px-2.5 py-2">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {q.rows.map((r) => (
              <tr key={r.key} className="border-b border-[var(--border-muted)] bg-[var(--surface-card)] last:border-b-0">
                <th scope="row" className="px-2.5 py-2 font-extrabold text-[var(--ink-dark)]">
                  {r.label}
                </th>
                {r.values.map((v, i) => (
                  <td key={i} className="px-2.5 py-2 font-black text-[var(--ink-dark)]">
                    <BidiNumber value={formatExamNumber(v)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor="u1e-sum-april" className="block text-[length:var(--text-xs)] font-extrabold text-[var(--ink-dark)]">
            مجموع نيسان:
          </label>
          <input
            id="u1e-sum-april"
            type="text"
            dir="ltr"
            inputMode="numeric"
            autoComplete="off"
            placeholder="0,000,000"
            value={current.aprilSum}
            onChange={(e) => onChange({ ...current, aprilSum: e.target.value })}
            className="min-h-[46px] w-full rounded-[var(--radius-md)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] px-3 py-1.5 text-center font-[family-name:var(--font-num)] text-[length:var(--text-base)] font-black"
          />
          <small className="block text-[11px] font-bold text-[var(--ink-muted)]">
            {parsedApril !== null ? <BidiNumber value={formatExamNumber(parsedApril)} /> : 'اجمع الأعمدة الثلاثة'}
          </small>
        </div>

        <div className="space-y-1">
          <label htmlFor="u1e-sum-november" className="block text-[length:var(--text-xs)] font-extrabold text-[var(--ink-dark)]">
            مجموع تشرين الثاني:
          </label>
          <input
            id="u1e-sum-november"
            type="text"
            dir="ltr"
            inputMode="numeric"
            autoComplete="off"
            placeholder="0,000,000"
            value={current.novemberSum}
            onChange={(e) => onChange({ ...current, novemberSum: e.target.value })}
            className="min-h-[46px] w-full rounded-[var(--radius-md)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] px-3 py-1.5 text-center font-[family-name:var(--font-num)] text-[length:var(--text-base)] font-black"
          />
          <small className="block text-[11px] font-bold text-[var(--ink-muted)]">
            {parsedNov !== null ? <BidiNumber value={formatExamNumber(parsedNov)} /> : 'اجمع الأعمدة الثلاثة'}
          </small>
        </div>
      </div>

      <div className="space-y-2.5 rounded-[var(--radius-md)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-3">
        <h2 className="text-[length:var(--text-sm)] font-black text-[var(--ink-dark)]">
          الخطوة 2: قارن بين مجموع الشهرين
        </h2>

        <div dir="ltr" className="flex flex-wrap items-center justify-center gap-2.5">
          <span className="flex flex-col items-center rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-card)] px-3 py-1">
            <small className="text-[11px] font-bold text-[var(--ink-muted)]">نيسان</small>
            <strong className="font-[family-name:var(--font-num)] text-[length:var(--text-sm)] font-black">
              {parsedApril !== null ? formatExamNumber(parsedApril) : '؟'}
            </strong>
          </span>
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border-2 border-[var(--action-primary)] bg-[var(--answer-selected-bg)] font-[family-name:var(--font-num)] text-[length:var(--text-lg)] font-black text-[var(--action-primary)]">
            {current.symbol || '؟'}
          </span>
          <span className="flex flex-col items-center rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-card)] px-3 py-1">
            <small className="text-[11px] font-bold text-[var(--ink-muted)]">تشرين الثاني</small>
            <strong className="font-[family-name:var(--font-num)] text-[length:var(--text-sm)] font-black">
              {parsedNov !== null ? formatExamNumber(parsedNov) : '؟'}
            </strong>
          </span>
        </div>

        <div
          role="radiogroup"
          aria-label="المقارنة بين مجموع نيسان ومجموع تشرين الثاني"
          className="grid grid-cols-3 gap-2"
        >
          {symDefs.map((d) => {
            const active = current.symbol === d.sym;
            return (
              <button
                key={d.sym}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onChange({ ...current, symbol: d.sym })}
                className={cn(
                  'flex min-h-[54px] flex-col items-center justify-center rounded-[var(--radius-md)] border-2 px-2 py-1.5 font-extrabold',
                  active
                    ? 'border-[var(--answer-selected-border)] bg-[var(--answer-selected-bg)] text-[var(--answer-selected-ink)]'
                    : 'border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)]',
                )}
              >
                <strong dir="ltr" className="font-[family-name:var(--font-num)] text-[length:var(--text-lg)] font-black">
                  {d.sym}
                </strong>
                <small className="text-[11px] font-bold">{d.label}</small>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function Unit1ExamQuestionWidget({
  q,
  answer,
  isPractice,
  onChange,
  onEnterPress,
}: {
  q: Unit1ExamQuestion;
  answer: unknown;
  isPractice: boolean;
  onChange: (value: unknown) => void;
  onEnterPress?: () => void;
}) {
  switch (q.type) {
    case 'mcq':
      return <McqWidget q={q} answer={answer} onChange={onChange} />;
    case 'symbol_compare':
      return <SymbolCompareWidget q={q} answer={answer} onChange={onChange} />;
    case 'number_line_fill':
      return <NumberLineFillWidget q={q} answer={answer} onChange={onChange} />;
    case 'num_input':
      return (
        <NumInputWidget
          q={q}
          answer={answer}
          isPractice={isPractice}
          onChange={onChange}
          onEnterPress={onEnterPress}
        />
      );
    case 'digit_relation_8':
      return <DigitRelation8Widget q={q} answer={answer} onChange={onChange} />;
    case 'order_cities':
      return <OrderCitiesWidget q={q} answer={answer} onChange={onChange} />;
    case 'livestock_table':
      return <LivestockTableWidget q={q} answer={answer} onChange={onChange} />;
  }
}
