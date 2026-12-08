import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Calculator, Play, RotateCcw, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTimerBag } from '../../../hooks';
import { BidiNumber } from '../../ui/BidiNumber';
import { PrimaryButton, SecondaryButton } from '../../ui/Buttons';
import { computeVerticalOp } from './verticalAddSub';

export interface OperationsLabProps {
  initialOp?: 'add' | 'sub';
  initialA?: number;
  initialB?: number;
  onClose: () => void;
}

/**
 * 100% Native React Grade 5 Lesson 3 Vertical Addition & Subtraction Lab (`#ops-lab-dialog`):
 * Column-by-column right-to-left step animation with carry & cascading borrow visualization.
 */
export function OperationsLab({
  initialOp = 'add',
  initialA = 3421664,
  initialB = 1897632,
  onClose,
}: OperationsLabProps) {
  const bag = useTimerBag();
  const [op, setOp] = useState<'add' | 'sub'>(initialOp);
  const [inputA, setInputA] = useState(String(initialA));
  const [inputB, setInputB] = useState(String(initialB));
  const [numA, setNumA] = useState(initialA);
  const [numB, setNumB] = useState(initialB);
  const [stepCol, setStepCol] = useState(-1); // -1 idle, 0..cols-1 active
  const [playing, setPlaying] = useState(false);

  const meta = useMemo(() => computeVerticalOp(op, numA, numB), [op, numA, numB]);
  const isDone = stepCol >= meta.columns.length - 1;

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        bag.clearAll();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bag, onClose]);

  const applyInputs = useCallback(
    (nextOp: 'add' | 'sub', aRaw: string, bRaw: string) => {
      bag.clearAll();
      setPlaying(false);
      const a = Number(aRaw.replace(/[^\d]/g, '').slice(0, 8)) || 0;
      const b = Number(bRaw.replace(/[^\d]/g, '').slice(0, 8)) || 0;
      setOp(nextOp);
      setNumA(a);
      setNumB(b);
      setInputA(String(a));
      setInputB(String(b));
      setStepCol(-1);
    },
    [bag],
  );

  const runPlay = useCallback(() => {
    if (isDone || playing) return;
    bag.clearAll();
    setPlaying(true);
    let cursor = stepCol;
    const tick = () => {
      cursor += 1;
      setStepCol(cursor);
      if (cursor >= meta.columns.length - 1) {
        setPlaying(false);
        return;
      }
      bag.setTimeout(tick, 650);
    };
    bag.setTimeout(tick, 200);
  }, [bag, isDone, meta.columns.length, playing, stepCol]);

  // Columns displayed left-to-right (highest place on left, ones on right)
  const displayCols = useMemo(() => [...meta.columns].reverse(), [meta.columns]);

  const explanation = useMemo(() => {
    const f = (n: number) => n.toLocaleString('en-US');
    if (stepCol < 0) {
      const sign = op === 'add' ? '+' : '-';
      return `التقدير لأعلى منزلة: ${f(meta.roundedTop)} ${sign} ${f(meta.roundedBottom)} = ${f(meta.estimate)}. اضغط «المنزلة التالية» للبدء من الآحاد.`;
    }
    if (isDone) {
      return `الناتج الدقيق: ${f(meta.exact)} — قريب من التقدير (${f(meta.estimate)}) فالإجابة معقولة.`;
    }
    const c = meta.columns[stepCol];
    if (op === 'add') {
      const carryTxt = c.carryIn > 0 ? `${c.carryIn} + ` : '';
      return `منزلة ${c.label}: ${carryTxt}${c.digitA} + ${c.digitB} -> نكتب ${c.resultDigit}${c.carryOut > 0 ? ` ونحمل ${c.carryOut}` : ''}.`;
    }
    return c.borrowedFromLeft
      ? `منزلة ${c.label}: نستلف 1 من المنزلة المجاورة فيصبح ${c.adjustedDigitA} - ${c.digitB} = ${c.resultDigit}.`
      : `منزلة ${c.label}: ${c.adjustedDigitA} - ${c.digitB} = ${c.resultDigit}.`;
  }, [isDone, meta, op, stepCol]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]">
      <dialog
        id="ops-lab-dialog"
        open
        aria-label="مختبر الجمع والطرح العمودي"
        className="relative m-0 flex max-h-[calc(100dvh-32px)] w-[min(94vw,760px)] flex-col overflow-hidden rounded-[var(--radius-xl)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-0 text-[var(--ink-dark)] shadow-[var(--shadow-md)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-muted)] bg-[var(--canvas-desk)] px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--action-primary-border)] bg-[var(--answer-selected-bg)] text-[var(--action-primary)]">
              <Calculator className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 id="ops-lab-title" className="truncate font-[family-name:var(--heading)] text-[length:var(--text-lg)] font-extrabold">
                مختبر الجمع والطرح العمودي
              </h1>
              <p className="text-[length:var(--text-xs)] font-bold text-[var(--ink-muted)]">
                تتبّع الحمل والاستلاف عمودًا تلو الآخر من الآحاد يسارًا
              </p>
            </div>
          </div>

          <button
            id="ops-lab-close"
            type="button"
            aria-label="إغلاق مختبر الجمع والطرح"
            onClick={() => {
              bag.clearAll();
              onClose();
            }}
            className="inline-flex h-[var(--touch-min)] w-[var(--touch-min)] shrink-0 items-center justify-center rounded-[var(--radius-sm)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)] hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Mode toggle + inputs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-muted)] bg-[var(--surface-muted)] px-4 py-2">
          <div className="flex items-center gap-1.5">
            {(['add', 'sub'] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={op === m}
                onClick={() => applyInputs(m, inputA, inputB)}
                className={cn(
                  'min-h-[var(--touch-min)] rounded-[var(--radius-pill)] border-2 px-3 py-1 text-[length:var(--text-xs)] font-extrabold',
                  op === m
                    ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-white'
                    : 'border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)]',
                )}
              >
                {m === 'add' ? 'جمع (+)' : 'طرح (-)'}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              inputMode="numeric"
              dir="ltr"
              aria-label="العدد الأول"
              value={inputA}
              onChange={(e) => setInputA(e.target.value)}
              onBlur={() => applyInputs(op, inputA, inputB)}
              className="min-h-[var(--touch-min)] w-32 rounded-[var(--radius-sm)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] px-2 text-center font-[family-name:var(--font-num)] text-[length:var(--text-sm)] font-extrabold"
            />
            <span className="font-black text-[var(--action-primary)]">{op === 'add' ? '+' : '-'}</span>
            <input
              type="text"
              inputMode="numeric"
              dir="ltr"
              aria-label="العدد الثاني"
              value={inputB}
              onChange={(e) => setInputB(e.target.value)}
              onBlur={() => applyInputs(op, inputA, inputB)}
              className="min-h-[var(--touch-min)] w-32 rounded-[var(--radius-sm)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] px-2 text-center font-[family-name:var(--font-num)] text-[length:var(--text-sm)] font-extrabold"
            />
          </div>
        </div>

        {/* Vertical Table */}
        <div className="flex-1 overflow-y-auto px-4 py-3">
          <div className="overflow-x-auto rounded-[var(--radius-md)] border-2 border-[var(--border-muted)]">
            <table dir="ltr" className="w-full border-collapse text-center">
              <thead>
                <tr className="bg-[var(--surface-muted)]">
                  {displayCols.map((c) => (
                    <th
                      key={c.colIndex}
                      className={cn(
                        'border-b border-[var(--border-muted)] px-1.5 py-1.5 text-[11px] font-extrabold',
                        stepCol === c.colIndex && 'bg-[var(--brand-gold-wash)] text-[var(--gold-ink)]',
                      )}
                    >
                      {c.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* Carry / Borrow row */}
                <tr className="bg-[var(--canvas-desk)] text-[length:var(--text-xs)] font-black text-[var(--action-gold)]">
                  {displayCols.map((c) => {
                    const revealed = stepCol >= c.colIndex;
                    return (
                      <td key={`cb-${c.colIndex}`} className="py-1">
                        {revealed && c.carryIn > 0 ? `+${c.carryIn}` : revealed && c.borrowedFromLeft ? `${c.adjustedDigitA}` : ''}
                      </td>
                    );
                  })}
                </tr>
                {/* Top operand */}
                <tr>
                  {displayCols.map((c) => (
                    <td
                      key={`a-${c.colIndex}`}
                      className={cn(
                        'py-2 text-[length:var(--text-xl)] font-black',
                        stepCol === c.colIndex && 'bg-[var(--answer-selected-bg)]',
                      )}
                    >
                      <BidiNumber value={c.digitA} />
                    </td>
                  ))}
                </tr>
                {/* Bottom operand */}
                <tr className="border-b-2 border-[var(--ink-dark)]">
                  {displayCols.map((c) => (
                    <td
                      key={`b-${c.colIndex}`}
                      className={cn(
                        'py-2 text-[length:var(--text-xl)] font-black',
                        stepCol === c.colIndex && 'bg-[var(--answer-selected-bg)]',
                      )}
                    >
                      <BidiNumber value={c.digitB} />
                    </td>
                  ))}
                </tr>
                {/* Result row */}
                <tr className="bg-[var(--answer-correct-bg)]/45">
                  {displayCols.map((c) => {
                    const revealed = stepCol >= c.colIndex;
                    return (
                      <td
                        key={`r-${c.colIndex}`}
                        className={cn(
                          'py-2.5 text-[length:var(--text-xl)] font-black',
                          revealed ? 'text-[var(--answer-correct-ink)]' : 'text-[var(--ink-muted)] opacity-45',
                        )}
                      >
                        <BidiNumber value={revealed ? c.resultDigit : '؟'} />
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>

          <div
            role="status"
            aria-live="polite"
            className="mt-3 rounded-[var(--radius-md)] border-2 border-[var(--action-info-border)] bg-[var(--action-info-wash)] px-3.5 py-2.5 text-[length:var(--text-sm)] font-extrabold text-[var(--action-info)]"
          >
            {explanation}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-muted)] bg-[var(--canvas-desk)] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <PrimaryButton
              id="ops-lab-play-btn"
              size="sm"
              disabled={isDone || playing}
              startIcon={<Play className="h-4 w-4" aria-hidden="true" />}
              onClick={runPlay}
            >
              تشغيل الخطوات
            </PrimaryButton>
            <SecondaryButton
              size="sm"
              disabled={isDone || playing}
              startIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setStepCol((c) => Math.min(meta.columns.length - 1, c + 1))}
            >
              المنزلة التالية
            </SecondaryButton>
          </div>
          <SecondaryButton
            size="sm"
            startIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
            onClick={() => applyInputs(op, inputA, inputB)}
          >
            إعادة
          </SecondaryButton>
        </div>
      </dialog>
    </div>
  );
}
