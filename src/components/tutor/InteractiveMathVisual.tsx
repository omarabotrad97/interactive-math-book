import { useState } from 'react';
import {
  buildComparisonDiagram,
  buildNumberLineDiagram,
  buildPatternTableDiagram,
  buildPlaceValueDiagram,
  buildVerticalOpsDiagram,
  normalizeArabicDigits,
  type ComparisonDiagramData,
  type NumberLineDiagramData,
  type PatternTableDiagramData,
  type PlaceValueDiagramData,
  type VerticalOpsDiagramData,
  type VisualDiagramKind,
  type VisualDiagramSpec,
} from '../../../lib/tutor-engine';
import type { TutorSlideContext } from '../../services/tutorClient';
import { BidiNumber, Icon } from '../ui';
import { MathInlineText } from './RichMathText';

const TAB_ITEMS: Array<{ kind: VisualDiagramKind; label: string }> = [
  { kind: 'place_value', label: 'لوحة المنازل' },
  { kind: 'comparison', label: 'مقارنة عددين' },
  { kind: 'vertical_ops', label: 'الجمع/الطرح العمودي' },
  { kind: 'number_line', label: 'خط الأعداد السالبة' },
  { kind: 'pattern_table', label: 'جدول النمط' },
];

function extractDefaultNums(ctx?: TutorSlideContext): number[] {
  const norm = normalizeArabicDigits(ctx?.numbersInvolved || '');
  const matches = norm.match(/[+-]?\d[\d,]*/g) || [];
  return matches.map((m) => Number(m.replace(/,/g, ''))).filter(Number.isFinite);
}

export interface InteractiveMathVisualProps {
  spec: VisualDiagramSpec;
  ctx?: TutorSlideContext;
}

/**
 * Interactive 5-mode visual mathematics whiteboard powered by `lib/tutor-engine.ts` calculators:
 * Place Value grid, Comparison magnitude bars & scanner, Vertical Ops carry/borrow columns,
 * Interactive Negative Number Line, and Growth Pattern Table.
 */
export function InteractiveMathVisual({ spec, ctx }: InteractiveMathVisualProps) {
  const defaultNums = extractDefaultNums(ctx);

  const [currentKind, setCurrentKind] = useState<VisualDiagramKind>(spec.kind || 'place_value');

  const [pvInput, setPvInput] = useState<string>(() =>
    String(spec.placeValue?.targetNumber || defaultNums.find((n) => n >= 10) || 2540310),
  );
  const [pvData, setPvData] = useState<PlaceValueDiagramData>(
    () => spec.placeValue || buildPlaceValueDiagram(defaultNums.find((n) => n >= 10) || 2540310),
  );

  const [cmpInA, setCmpInA] = useState<string>(() =>
    String(spec.comparison?.numA || defaultNums.filter((n) => n >= 10)[0] || 3759120),
  );
  const [cmpInB, setCmpInB] = useState<string>(() =>
    String(spec.comparison?.numB || defaultNums.filter((n) => n >= 10)[1] || 3456210),
  );
  const [cmpData, setCmpData] = useState<ComparisonDiagramData>(
    () => spec.comparison || buildComparisonDiagram(3759120, 3456210),
  );
  const [cmpScanIdx, setCmpScanIdx] = useState<number>(() =>
    Math.max(0, (spec.comparison || buildComparisonDiagram(3759120, 3456210)).decisiveIndexFromLeft),
  );

  const [opsInA, setOpsInA] = useState<string>(() => String(spec.verticalOps?.numA || 3421664));
  const [opsInB, setOpsInB] = useState<string>(() => String(spec.verticalOps?.numB || 1897632));
  const [opsData, setOpsData] = useState<VerticalOpsDiagramData>(
    () => spec.verticalOps || buildVerticalOpsDiagram(3421664, 1897632, 'add'),
  );
  const [opsActiveCol, setOpsActiveCol] = useState<number>(0);

  const [nlData, setNlData] = useState<NumberLineDiagramData>(() => {
    const base = spec.numberLine || buildNumberLineDiagram(-4);
    return {
      ...base,
      value: Math.max(-10, Math.min(10, base.value)),
    };
  });

  const [tblData, setTblData] = useState<PatternTableDiagramData>(
    () => spec.patternTable || buildPatternTableDiagram(1, 4, 6),
  );
  const [tblActiveIdx, setTblActiveIdx] = useState<number>(
    () => Math.max(0, (spec.patternTable?.columns.length || 6) - 1),
  );

  return (
    <div
      className="mt-2 rounded-[var(--radius-md)] border border-[var(--border-neutral)] bg-[var(--surface-card)] p-3 shadow-[var(--shadow-xs)]"
      role="region"
      aria-label="لوحة الرسم التوضيحي التفاعلي للرياضيات"
    >
      {/* Diagram Mode Tabs */}
      <div className="mb-2.5 flex flex-wrap gap-1.5" role="tablist" aria-label="اختر نوع الرسم">
        {TAB_ITEMS.map((tab) => {
          const active = currentKind === tab.kind;
          return (
            <button
              key={tab.kind}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCurrentKind(tab.kind)}
              className={[
                'inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-sm)] border px-2.5 py-1 text-[var(--text-xs)] font-bold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]',
                active
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                  : 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--ink-dark)] hover:bg-[var(--surface-subtle)]',
              ].join(' ')}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 1. Place Value Visualizer */}
      {currentKind === 'place_value' ? (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="ai-pv-input" className="text-[var(--text-xs)] font-bold text-[var(--muted)]">
              جرّب عدداً:
            </label>
            <input
              id="ai-pv-input"
              type="text"
              dir="ltr"
              maxLength={9}
              inputMode="numeric"
              value={pvInput}
              onChange={(e) => setPvInput(e.target.value)}
              className="min-h-[var(--touch-min)] w-32 rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-2.5 text-center text-[var(--text-sm)] font-extrabold text-[var(--ink-dark)] tabular-nums focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]"
            />
            <button
              type="button"
              onClick={() => {
                const parsed = Number(normalizeArabicDigits(pvInput).replace(/\D/g, '')) || 2540310;
                const safe = Math.max(10, Math.min(999999999, parsed));
                setPvInput(String(safe));
                setPvData(buildPlaceValueDiagram(safe));
              }}
              className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-sm)] border border-[var(--action-primary-border)] bg-[var(--action-primary)] px-3 text-[var(--text-xs)] font-bold text-white hover:bg-[var(--action-primary-hover)] cursor-pointer"
            >
              تحليل
            </button>
          </div>

          <div
            className="grid gap-1 overflow-x-auto pb-1"
            style={{
              gridTemplateColumns: `repeat(${pvData.cells.length}, minmax(38px, 1fr))`,
            }}
            dir="ltr"
          >
            {pvData.cells.map((cell, idx) => {
              const active = idx === pvData.focusIndexFromLeft;
              const toneClass =
                cell.periodKey === 'millions'
                  ? 'border-[var(--c-millions-border)] bg-[var(--c-millions-wash)] text-[var(--c-millions)]'
                  : cell.periodKey === 'thousands'
                    ? 'border-[var(--c-thousands-border)] bg-[var(--c-thousands-wash)] text-[var(--c-thousands)]'
                    : 'border-[var(--c-ones-border)] bg-[var(--c-ones-wash)] text-[var(--c-ones)]';

              return (
                <button
                  key={`${cell.indexFromLeft}-${cell.digit}`}
                  type="button"
                  onClick={() => setPvData(buildPlaceValueDiagram(pvData.targetNumber, cell.digit))}
                  aria-label={`الرقم ${cell.digit} في منزلة ${cell.placeName} وقيمته ${cell.placeValue}`}
                  className={[
                    'flex min-h-[60px] flex-col items-center justify-center rounded-[var(--radius-sm)] border p-1 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]',
                    active
                      ? 'border-[var(--brand-gold)] bg-[var(--brand-gold-wash)] text-[var(--gold-ink)] ring-2 ring-[var(--brand-gold)]'
                      : toneClass,
                  ].join(' ')}
                >
                  <span className="text-[var(--text-lg)] font-extrabold tabular-nums">{cell.digit}</span>
                  <span className="text-[10px] font-bold leading-tight text-center">
                    {cell.placeName.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>

          {(() => {
            const focused = pvData.cells[pvData.focusIndexFromLeft] || pvData.cells[0];
            return (
              <div className="rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-muted)] p-2.5 text-[var(--text-xs)] leading-relaxed text-[var(--ink-dark)]">
                <p>
                  <strong>تحليل المنزلة المحددة:</strong> الرقم{' '}
                  <BidiNumber value={focused.digit} /> يقع في <strong>{focused.placeName}</strong> ({focused.periodName})
                  {' · '}القيمة المنزلية: <BidiNumber value={focused.placeValue} format className="font-extrabold text-[var(--brand-primary-dark)]" />
                </p>
                <p className="mt-1 font-bold text-[var(--ink-slate)]" dir="ltr">
                  {pvData.formattedNumber} = {pvData.expandedTerms.join(' + ') || '0'}
                </p>
              </div>
            );
          })()}
        </div>
      ) : null}

      {/* 2. Comparison Visualizer */}
      {currentKind === 'comparison' ? (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              dir="ltr"
              maxLength={9}
              inputMode="numeric"
              value={cmpInA}
              onChange={(e) => setCmpInA(e.target.value)}
              aria-label="العدد الأول للمقارنة"
              className="min-h-[var(--touch-min)] w-28 rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-2 text-center text-[var(--text-xs)] font-extrabold tabular-nums"
            />
            <span
              dir="ltr"
              className="inline-flex min-h-[var(--touch-min)] min-w-[var(--touch-min)] items-center justify-center rounded-full border border-[var(--action-info-border)] bg-[var(--action-info-wash)] text-[var(--text-md)] font-extrabold text-[var(--action-info)]"
            >
              {cmpData.symbol}
            </span>
            <input
              type="text"
              dir="ltr"
              maxLength={9}
              inputMode="numeric"
              value={cmpInB}
              onChange={(e) => setCmpInB(e.target.value)}
              aria-label="العدد الثاني للمقارنة"
              className="min-h-[var(--touch-min)] w-28 rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-2 text-center text-[var(--text-xs)] font-extrabold tabular-nums"
            />
            <button
              type="button"
              onClick={() => {
                const a = Number(normalizeArabicDigits(cmpInA).replace(/\D/g, '')) || 0;
                const b = Number(normalizeArabicDigits(cmpInB).replace(/\D/g, '')) || 0;
                const next = buildComparisonDiagram(a, b);
                setCmpData(next);
                setCmpScanIdx(next.decisiveIndexFromLeft);
              }}
              className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-sm)] bg-[var(--action-primary)] px-3 text-[var(--text-xs)] font-bold text-white hover:bg-[var(--action-primary-hover)] cursor-pointer"
            >
              قارن
            </button>
            <button
              type="button"
              onClick={() => setCmpScanIdx((i) => (i + 1) % Math.max(1, cmpData.columns.length))}
              className="inline-flex min-h-[var(--touch-min)] items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-2.5 text-[var(--text-xs)] font-bold text-[var(--ink-dark)] hover:bg-[var(--surface-subtle)] cursor-pointer"
            >
              <span>المنزلة التالية</span>
              <Icon name="arrowLeft" size={14} />
            </button>
          </div>

          {(() => {
            const maxVal = Math.max(cmpData.numA, cmpData.numB, 1);
            const wA = Math.max(24, Math.round((cmpData.numA / maxVal) * 210));
            const wB = Math.max(24, Math.round((cmpData.numB / maxVal) * 210));
            return (
              <svg viewBox="0 0 340 64" className="w-full" role="img" aria-label="مخطط مقارنة حجم العددين">
                <text x="330" y="22" textAnchor="end" fontSize="10" fontWeight="700" fill="#102820">
                  العدد (أ): {cmpData.lenA} منازل
                </text>
                <rect x="12" y="11" width={wA} height="14" rx="4" fill="#116b55" />
                <text x="330" y="50" textAnchor="end" fontSize="10" fontWeight="700" fill="#0f5d84">
                  العدد (ب): {cmpData.lenB} منازل
                </text>
                <rect x="12" y="39" width={wB} height="14" rx="4" fill="#0f5d84" />
              </svg>
            );
          })()}

          <div
            className="grid gap-1 overflow-x-auto pb-1"
            style={{
              gridTemplateColumns: `repeat(${cmpData.columns.length}, minmax(34px, 1fr))`,
            }}
            dir="ltr"
          >
            {cmpData.columns.map((col, idx) => {
              const isDecisive = idx === cmpData.decisiveIndexFromLeft && cmpData.symbol !== '=';
              const isScanned = idx === cmpScanIdx;
              const sym = col.digitA > col.digitB ? '>' : col.digitA < col.digitB ? '<' : '=';
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCmpScanIdx(idx)}
                  className={[
                    'flex min-h-[70px] flex-col items-center justify-center rounded-[var(--radius-sm)] border p-1 text-center transition-colors cursor-pointer',
                    isDecisive
                      ? 'border-[var(--brand-gold)] bg-[var(--brand-gold-wash)] text-[var(--gold-ink)]'
                      : isScanned
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary-tint)] text-[var(--brand-primary-dark)]'
                        : 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--ink-dark)]',
                  ].join(' ')}
                >
                  <span className="text-[9px] font-bold text-[var(--muted)]">
                    {col.placeName.split(' ')[0]}
                  </span>
                  <span className="text-[var(--text-sm)] font-extrabold tabular-nums">{col.digitA}</span>
                  <span className="text-[11px] font-bold text-[var(--brand-primary)]">{sym}</span>
                  <span className="text-[var(--text-sm)] font-extrabold tabular-nums">{col.digitB}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-muted)] p-2.5 text-[var(--text-xs)] leading-relaxed text-[var(--ink-dark)]">
            <MathInlineText
              text={`${cmpData.summaryAr}${
                cmpData.columns[cmpScanIdx]
                  ? ` [المنزلة المفحوصة: ${cmpData.columns[cmpScanIdx].placeName} ← ${cmpData.columns[cmpScanIdx].digitA} مقابل ${cmpData.columns[cmpScanIdx].digitB}]`
                  : ''
              }`}
            />
          </div>
        </div>
      ) : null}

      {/* 3. Vertical Ops Visualizer */}
      {currentKind === 'vertical_ops' ? (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              type="text"
              dir="ltr"
              maxLength={8}
              inputMode="numeric"
              value={opsInA}
              onChange={(e) => setOpsInA(e.target.value)}
              aria-label="العدد الأول في العملية العمودية"
              className="min-h-[var(--touch-min)] w-24 rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-2 text-center text-[var(--text-xs)] font-extrabold tabular-nums"
            />
            <button
              type="button"
              onClick={() => {
                const nextOp = opsData.op === 'add' ? 'sub' : 'add';
                setOpsData(buildVerticalOpsDiagram(opsData.numA, opsData.numB, nextOp));
                setOpsActiveCol(0);
              }}
              className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-sm)] border border-[var(--action-info-border)] bg-[var(--action-info-wash)] px-2.5 text-[var(--text-xs)] font-extrabold text-[var(--action-info)] cursor-pointer"
            >
              {opsData.op === 'add' ? '+ جمع' : '− طرح'}
            </button>
            <input
              type="text"
              dir="ltr"
              maxLength={8}
              inputMode="numeric"
              value={opsInB}
              onChange={(e) => setOpsInB(e.target.value)}
              aria-label="العدد الثاني في العملية العمودية"
              className="min-h-[var(--touch-min)] w-24 rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-2 text-center text-[var(--text-xs)] font-extrabold tabular-nums"
            />
            <button
              type="button"
              onClick={() => {
                const a = Number(normalizeArabicDigits(opsInA).replace(/\D/g, '')) || 0;
                const b = Number(normalizeArabicDigits(opsInB).replace(/\D/g, '')) || 0;
                setOpsData(buildVerticalOpsDiagram(a, b, opsData.op));
                setOpsActiveCol(0);
              }}
              className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-sm)] bg-[var(--action-primary)] px-3 text-[var(--text-xs)] font-bold text-white hover:bg-[var(--action-primary-hover)] cursor-pointer"
            >
              احسب
            </button>
            <button
              type="button"
              onClick={() => setOpsActiveCol((c) => (c + 1) % Math.max(1, opsData.columns.length))}
              className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-2.5 text-[var(--text-xs)] font-bold text-[var(--ink-dark)] hover:bg-[var(--surface-subtle)] cursor-pointer"
            >
              العمود التالي
            </button>
          </div>

          <div
            className="grid gap-1 overflow-x-auto pb-1"
            style={{
              gridTemplateColumns: `repeat(${opsData.columns.length}, minmax(36px, 1fr))`,
            }}
            dir="ltr"
          >
            {opsData.columns
              .slice()
              .reverse()
              .map((col) => {
                const isCurrent = col.indexFromRight === opsActiveCol;
                const hasRegroup = col.carryIn > 0 || col.borrowed || col.effectiveTop !== col.rawTop;
                const badgeText =
                  opsData.op === 'add'
                    ? col.carryIn > 0
                      ? `+${col.carryIn}`
                      : ''
                    : col.effectiveTop !== col.rawTop
                      ? String(col.effectiveTop)
                      : '';
                return (
                  <button
                    key={col.indexFromRight}
                    type="button"
                    onClick={() => setOpsActiveCol(col.indexFromRight)}
                    className={[
                      'flex flex-col items-center rounded-[var(--radius-sm)] border p-1.5 text-center transition-colors cursor-pointer tabular-nums',
                      isCurrent
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary-tint)] ring-1 ring-[var(--brand-primary)]'
                        : hasRegroup
                          ? 'border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)]'
                          : 'border-[var(--border-muted)] bg-[var(--surface-muted)]',
                    ].join(' ')}
                  >
                    <span className="text-[9px] font-bold text-[var(--muted)]">
                      {col.placeName.split(' ')[0]}
                    </span>
                    <span className="text-[10px] font-extrabold text-[var(--gold-ink)]">
                      {badgeText || '·'}
                    </span>
                    <span
                      className={[
                        'text-[var(--text-sm)] font-bold text-[var(--ink-dark)]',
                        opsData.op === 'sub' && col.effectiveTop !== col.rawTop ? 'line-through opacity-55' : '',
                      ].join(' ')}
                    >
                      {col.rawTop}
                    </span>
                    <span className="border-b border-[var(--border-neutral)] px-1 pb-0.5 text-[var(--text-sm)] font-bold text-[var(--ink-slate)]">
                      {col.indexFromRight === opsData.columns.length - 1
                        ? opsData.op === 'add'
                          ? `+ ${col.rawBottom}`
                          : `− ${col.rawBottom}`
                        : col.rawBottom}
                    </span>
                    <span className="pt-0.5 text-[var(--text-md)] font-extrabold text-[var(--brand-primary-dark)]">
                      {col.resultDigit}
                    </span>
                  </button>
                );
              })}
          </div>

          <div className="rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-muted)] p-2.5 text-[var(--text-xs)] leading-relaxed text-[var(--ink-dark)]">
            <MathInlineText
              text={`${
                (opsData.columns.find((c) => c.indexFromRight === opsActiveCol) || opsData.columns[0])
                  ?.noteAr || ''
              } — ${opsData.summaryAr}`}
            />
          </div>
        </div>
      ) : null}

      {/* 4. Interactive Negative Number Line */}
      {currentKind === 'number_line' ? (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[var(--text-xs)] font-bold text-[var(--ink-dark)]">
              القيمة المختارة:{' '}
              <BidiNumber
                value={nlData.value > 0 ? `+${nlData.value}` : nlData.value}
                className="font-extrabold text-[var(--brand-primary-dark)]"
              />{' '}
              <span className="text-[var(--muted)]">({nlData.contextLabelAr})</span>
            </span>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setNlData(buildNumberLineDiagram(-nlData.value))}
                className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-sm)] bg-[var(--action-primary)] px-2.5 text-[var(--text-xs)] font-bold text-white cursor-pointer"
              >
                اعكس الإشارة
              </button>
              <button
                type="button"
                onClick={() => setNlData(buildNumberLineDiagram(0))}
                className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-2.5 text-[var(--text-xs)] font-bold text-[var(--ink-dark)] cursor-pointer"
              >
                الصفر (0)
              </button>
            </div>
          </div>

          <input
            type="range"
            min={-10}
            max={10}
            step={1}
            value={Math.max(-10, Math.min(10, nlData.value))}
            onChange={(e) => setNlData(buildNumberLineDiagram(Number(e.target.value)))}
            aria-label="تغيير العدد على خط الأعداد السالبة والموجبة"
            className="w-full accent-[var(--brand-primary)] cursor-pointer"
          />

          {(() => {
            const xZero = 175;
            const unitPx = 14.5;
            const clampedVal = Math.max(-10, Math.min(10, nlData.value));
            const clampedOpp = -clampedVal;
            const xVal = xZero + clampedVal * unitPx;
            const xOpp = xZero + clampedOpp * unitPx;
            const ticks: number[] = [];
            for (let t = -10; t <= 10; t += 2) ticks.push(t);

            return (
              <svg
                viewBox="0 0 350 92"
                className="w-full"
                role="img"
                aria-label="خط الأعداد التفاعلي من سالب 10 إلى موجب 10"
              >
                <line x1="16" y1="48" x2="334" y2="48" stroke="#4e665c" strokeWidth="2.2" />
                {ticks.map((t) => {
                  const tx = xZero + t * unitPx;
                  const isZ = t === 0;
                  return (
                    <g key={t}>
                      <line
                        x1={tx}
                        y1="44"
                        x2={tx}
                        y2={isZ ? 60 : 54}
                        stroke={isZ ? '#116b55' : '#94a3b8'}
                        strokeWidth={isZ ? 2.5 : 1.4}
                      />
                      <text
                        x={tx}
                        y="74"
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="700"
                        fill={t < 0 ? '#b4232c' : t > 0 ? '#116b55' : '#102820'}
                      >
                        {t > 0 ? `+${t}` : t}
                      </text>
                    </g>
                  );
                })}
                {clampedVal !== 0 ? (
                  <>
                    <path
                      d={`M ${Math.min(xVal, xZero)} 46 Q ${(xVal + xZero) / 2} 16 ${Math.max(xVal, xZero)} 46`}
                      fill="none"
                      stroke="#c88d21"
                      strokeWidth="2"
                      strokeDasharray="3 2"
                    />
                    <circle cx={xOpp} cy="48" r="5.5" fill="#ffffff" stroke="#64748b" strokeWidth="2" />
                  </>
                ) : null}
                <circle
                  cx={xVal}
                  cy="48"
                  r="7.5"
                  fill={clampedVal < 0 ? '#b4232c' : clampedVal > 0 ? '#116b55' : '#c88d21'}
                  stroke="#ffffff"
                  strokeWidth="2"
                />
                <text x={xVal} y="22" textAnchor="middle" fontSize="11" fontWeight="800" fill="#102820">
                  {clampedVal > 0 ? `+${clampedVal}` : clampedVal}
                </text>
              </svg>
            );
          })()}

          <div className="rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-muted)] p-2.5 text-[var(--text-xs)] leading-relaxed text-[var(--ink-dark)]">
            <MathInlineText text={nlData.summaryAr} />
          </div>
        </div>
      ) : null}

      {/* 5. Pattern Table Visualizer */}
      {currentKind === 'pattern_table' ? (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {[3, 4, 5, 7].map((ruleVal) => (
              <button
                key={ruleVal}
                type="button"
                onClick={() => {
                  const next = buildPatternTableDiagram(1, ruleVal, tblData.columns.length);
                  setTblData(next);
                  setTblActiveIdx(next.columns.length - 1);
                }}
                className={[
                  'inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-sm)] border px-2.5 text-[var(--text-xs)] font-bold cursor-pointer',
                  tblData.stepDeltaB === ruleVal
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                    : 'border-[var(--border-neutral)] bg-[var(--surface-muted)] text-[var(--ink-dark)]',
                ].join(' ')}
              >
                قاعدة <BidiNumber value={`+${ruleVal}`} className="ms-1" />
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                const nextCount = tblData.columns.length >= 8 ? 4 : tblData.columns.length + 1;
                const next = buildPatternTableDiagram(1, tblData.stepDeltaB, nextCount);
                setTblData(next);
                setTblActiveIdx(next.columns.length - 1);
              }}
              className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-2.5 text-[var(--text-xs)] font-bold text-[var(--ink-dark)] cursor-pointer"
            >
              + خطوة جديدة
            </button>
          </div>

          {(() => {
            const cols = tblData.columns;
            const maxB = Math.max(...cols.map((c) => c.rowB), 1);
            const slotW = Math.floor((340 - 36) / cols.length);
            return (
              <svg viewBox="0 0 340 92" className="w-full" role="img" aria-label="رسم بياني لنمو جدول النمط">
                <line x1="12" y1="72" x2="328" y2="72" stroke="#d4dfd8" strokeWidth="1.5" />
                {cols.map((c, idx) => {
                  const x = 18 + idx * slotW + 4;
                  const bw = Math.max(16, slotW - 8);
                  const bh = Math.max(10, Math.round((c.rowB / maxB) * 56));
                  const y = 72 - bh;
                  const isSel = idx === tblActiveIdx;
                  return (
                    <g
                      key={c.step}
                      onClick={() => setTblActiveIdx(idx)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={x}
                        y={y}
                        width={bw}
                        height={bh}
                        rx="4"
                        fill={isSel ? '#c88d21' : '#116b55'}
                      />
                      <text
                        x={x + bw / 2}
                        y={y - 4}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="800"
                        fill="#102820"
                      >
                        {c.rowB}
                      </text>
                      <text
                        x={x + bw / 2}
                        y="86"
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="700"
                        fill="#4e665c"
                      >
                        {c.rowA}
                      </text>
                    </g>
                  );
                })}
              </svg>
            );
          })()}

          <div
            className="grid gap-1 overflow-x-auto pb-1"
            style={{
              gridTemplateColumns: `repeat(${tblData.columns.length}, minmax(44px, 1fr))`,
            }}
          >
            {tblData.columns.map((c, idx) => {
              const isAct = idx === tblActiveIdx;
              return (
                <button
                  key={c.step}
                  type="button"
                  onClick={() => setTblActiveIdx(idx)}
                  className={[
                    'flex min-h-[58px] flex-col items-center justify-center rounded-[var(--radius-sm)] border p-1 text-center cursor-pointer tabular-nums',
                    isAct
                      ? 'border-[var(--brand-gold)] bg-[var(--brand-gold-wash)] text-[var(--gold-ink)]'
                      : 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--ink-dark)]',
                  ].join(' ')}
                >
                  <span className="text-[10px] font-bold text-[var(--muted)]">#{c.rowA}</span>
                  <span className="text-[10px] text-[var(--brand-primary)]">×{tblData.stepDeltaB}</span>
                  <span className="text-[var(--text-sm)] font-extrabold">{c.rowB}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-muted)] p-2.5 text-[var(--text-xs)] leading-relaxed text-[var(--ink-dark)]">
            {(() => {
              const act = tblData.columns[tblActiveIdx] || tblData.columns[tblData.columns.length - 1];
              return (
                <MathInlineText
                  text={`${tblData.summaryAr} (العمود المحدد: الخطوة ${act.rowA} × ${tblData.stepDeltaB} = ${act.rowB})`}
                />
              );
            })()}
          </div>
        </div>
      ) : null}
    </div>
  );
}
