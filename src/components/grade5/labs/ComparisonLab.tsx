import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Play, RotateCcw, Scale, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTimerBag } from '../../../hooks';
import { BidiNumber } from '../../ui/BidiNumber';
import { PrimaryButton, SecondaryButton } from '../../ui/Buttons';

const CMP_PLACE_DEFS = [
  { key: 'hm', label: 'مئات الملايين' },
  { key: 'tm', label: 'عشرات الملايين' },
  { key: 'm', label: 'آحاد الملايين' },
  { key: 'hk', label: 'مئات الألوف' },
  { key: 'tk', label: 'عشرات الألوف' },
  { key: 'k', label: 'آحاد الألوف' },
  { key: 'h', label: 'المئات' },
  { key: 't', label: 'العشرات' },
  { key: 'o', label: 'الآحاد' },
] as const;

const PRESET_PAIRS = [
  { label: 'مثال الكتاب 1', a: 3456210, b: 3759120 },
  { label: 'منازل مختلفة', a: 985420, b: 1002500 },
  { label: 'عددان متساويان', a: 4520100, b: 4520100 },
] as const;

export interface ComparisonLabProps {
  initialA?: number;
  initialB?: number;
  onClose: () => void;
}

/**
 * 100% Native React Grade 5 Lesson 2 Comparison Lab (`#cmp-lab-dialog`):
 * Interactive place-value column-by-column scanner from left to right using `useTimerBag`
 * with `<BidiNumber>` isolation and zero legacy JS loaded.
 */
export function ComparisonLab({
  initialA = 3456210,
  initialB = 3759120,
  onClose,
}: ComparisonLabProps) {
  const bag = useTimerBag();
  const [inputA, setInputA] = useState(String(initialA));
  const [inputB, setInputB] = useState(String(initialB));
  const [numA, setNumA] = useState(initialA);
  const [numB, setNumB] = useState(initialB);
  const [currentCol, setCurrentCol] = useState(-1);
  const [isScanning, setIsScanning] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [errorText, setErrorText] = useState('');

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

  const columns = useMemo(() => {
    const strA = String(numA);
    const strB = String(numB);
    const maxLen = Math.max(strA.length, strB.length);
    const padA = strA.padStart(maxLen, ' ');
    const padB = strB.padStart(maxLen, ' ');
    const defs = CMP_PLACE_DEFS.slice(CMP_PLACE_DEFS.length - maxLen);
    let decisive: number | null = null;
    const cols = defs.map((d, idx) => {
      const da = padA[idx] === ' ' ? null : Number(padA[idx]);
      const db = padB[idx] === ' ' ? null : Number(padB[idx]);
      const isDiff = da !== db;
      if (isDiff && decisive === null) decisive = idx;
      return { ...d, idx, da, db, isDiff };
    });
    return { cols, decisive };
  }, [numA, numB]);

  const applyNumbers = useCallback(
    (aRaw: string, bRaw: string) => {
      bag.clearAll();
      setIsScanning(false);
      const a = Number(aRaw.replace(/[^\d]/g, ''));
      const b = Number(bRaw.replace(/[^\d]/g, ''));
      if (
        !Number.isSafeInteger(a) ||
        !Number.isSafeInteger(b) ||
        a < 0 ||
        b < 0 ||
        a > 999999999 ||
        b > 999999999
      ) {
        setErrorText('أدخل عددين صحيحين من 0 إلى 999,999,999 (ضمن تسع منازل).');
        return;
      }
      setErrorText('');
      setNumA(a);
      setNumB(b);
      setInputA(String(a));
      setInputB(String(b));
      setCurrentCol(-1);
      setIsComplete(false);
    },
    [bag],
  );

  const stepForward = useCallback(() => {
    if (isComplete) return;
    const nextCol = currentCol + 1;
    if (nextCol >= columns.cols.length) {
      setIsComplete(true);
      setIsScanning(false);
      return;
    }
    setCurrentCol(nextCol);
    if (columns.decisive === nextCol || nextCol === columns.cols.length - 1) {
      setIsComplete(true);
      setIsScanning(false);
    }
  }, [columns.cols.length, columns.decisive, currentCol, isComplete]);

  const runAutoScan = useCallback(() => {
    if (isComplete || isScanning) return;
    bag.clearAll();
    setIsScanning(true);
    let cursor = currentCol;
    const tick = () => {
      cursor += 1;
      if (cursor >= columns.cols.length) {
        setIsComplete(true);
        setIsScanning(false);
        return;
      }
      setCurrentCol(cursor);
      if (columns.decisive === cursor || cursor === columns.cols.length - 1) {
        setIsComplete(true);
        setIsScanning(false);
        return;
      }
      bag.setTimeout(tick, 650);
    };
    bag.setTimeout(tick, 220);
  }, [bag, columns.cols.length, columns.decisive, currentCol, isComplete, isScanning]);

  const symbol = isComplete ? (numA > numB ? '>' : numA < numB ? '<' : '=') : '؟';
  const activeColObj = currentCol >= 0 ? columns.cols[currentCol] : null;
  const bannerMessage = errorText
    ? errorText
    : !activeColObj
      ? 'اضغط «خطوة تالية» أو «فحص تلقائي» لمقارنة المنازل من اليسار إلى اليمين.'
      : activeColObj.isDiff
        ? `المنزلة الحاسمة هي «${activeColObj.label}»: الرقم ${activeColObj.da ?? 0} مقابل ${activeColObj.db ?? 0}، إذن ${numA.toLocaleString('en-US')} ${symbol} ${numB.toLocaleString('en-US')}.`
        : isComplete
          ? 'جميع المنازل متساوية تمامًا، إذن العددان متساويان (=).'
          : `في منزلة «${activeColObj.label}» الرقمان متساويان (${activeColObj.da})، ننتقل إلى المنزلة التالية يمينًا.`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]">
      <dialog
        id="cmp-lab-dialog"
        open
        aria-label="مختبر مقارنة الأعداد التفاعلي"
        className="relative m-0 flex max-h-[calc(100dvh-32px)] w-[min(94vw,780px)] flex-col overflow-hidden rounded-[var(--radius-xl)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-0 text-[var(--ink-dark)] shadow-[var(--shadow-md)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-muted)] bg-[var(--canvas-desk)] px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--action-primary-border)] bg-[var(--answer-selected-bg)] text-[var(--action-primary)]">
              <Scale className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="truncate font-[family-name:var(--heading)] text-[length:var(--text-lg)] font-extrabold">
                مختبر مقارنة الأعداد
              </h1>
              <p className="text-[length:var(--text-xs)] font-bold text-[var(--ink-muted)]">
                قارن عددين منزلةً تلو الأخرى من اليسار إلى اليمين
              </p>
            </div>
          </div>

          <button
            id="cmp-lab-close-btn"
            type="button"
            aria-label="إغلاق مختبر المقارنة"
            onClick={() => {
              bag.clearAll();
              onClose();
            }}
            className="inline-flex h-[var(--touch-min)] w-[var(--touch-min)] shrink-0 items-center justify-center rounded-[var(--radius-sm)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)] hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Presets & Inputs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-muted)] bg-[var(--surface-muted)] px-4 py-2">
          {PRESET_PAIRS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => applyNumbers(String(p.a), String(p.b))}
              className="min-h-[var(--touch-min)] rounded-[var(--radius-pill)] border border-[var(--border-neutral)] bg-[var(--surface-card)] px-3 py-1 text-[length:var(--text-xs)] font-extrabold text-[var(--ink-dark)] hover:border-[var(--action-primary)]"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto px-4 py-3">
          {/* Two inputs + symbol */}
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
            <label className="flex flex-col gap-1 text-[length:var(--text-xs)] font-bold">
              <span>العدد الأول</span>
              <input
                id="cmp-input-a"
                type="text"
                inputMode="numeric"
                dir="ltr"
                value={inputA}
                onChange={(e) => setInputA(e.target.value)}
                onBlur={() => applyNumbers(inputA, inputB)}
                className="min-h-[var(--touch-min)] w-36 rounded-[var(--radius-sm)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] px-3 text-center font-[family-name:var(--font-num)] text-[length:var(--text-base)] font-extrabold"
              />
            </label>

            <span
              id="cmp-lab-symbol-display"
              className="mt-4 inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-[var(--action-primary)] bg-[var(--answer-selected-bg)] text-[length:var(--text-2xl)] font-black text-[var(--action-primary)]"
            >
              <bdi dir="ltr">{symbol}</bdi>
            </span>

            <label className="flex flex-col gap-1 text-[length:var(--text-xs)] font-bold">
              <span>العدد الثاني</span>
              <input
                id="cmp-input-b"
                type="text"
                inputMode="numeric"
                dir="ltr"
                value={inputB}
                onChange={(e) => setInputB(e.target.value)}
                onBlur={() => applyNumbers(inputA, inputB)}
                className="min-h-[var(--touch-min)] w-36 rounded-[var(--radius-sm)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] px-3 text-center font-[family-name:var(--font-num)] text-[length:var(--text-base)] font-extrabold"
              />
            </label>
          </div>

          {/* Place-Value Comparison Grid (LTR column order = highest place on left) */}
          <div className="overflow-x-auto rounded-[var(--radius-md)] border-2 border-[var(--border-muted)]">
            <table dir="ltr" className="w-full border-collapse text-center">
              <thead>
                <tr className="bg-[var(--surface-muted)]">
                  {columns.cols.map((col) => (
                    <th
                      key={col.key}
                      className={cn(
                        'border-b-2 border-[var(--border-muted)] px-2 py-2 text-[11px] font-extrabold',
                        currentCol === col.idx && 'bg-[var(--brand-gold-wash)] text-[var(--gold-ink)]',
                      )}
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-[var(--border-muted)]">
                  {columns.cols.map((col) => {
                    const active = currentCol === col.idx;
                    const decisive = isComplete && columns.decisive === col.idx;
                    return (
                      <td
                        key={`a-${col.key}`}
                        className={cn(
                          'px-2 py-2.5 text-[length:var(--text-xl)] font-black',
                          decisive
                            ? 'bg-[var(--answer-correct-bg)] text-[var(--answer-correct-ink)]'
                            : active
                              ? 'bg-[var(--answer-selected-bg)] text-[var(--answer-selected-ink)]'
                              : '',
                        )}
                      >
                        <BidiNumber value={col.da ?? '—'} />
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  {columns.cols.map((col) => {
                    const active = currentCol === col.idx;
                    const decisive = isComplete && columns.decisive === col.idx;
                    return (
                      <td
                        key={`b-${col.key}`}
                        className={cn(
                          'px-2 py-2.5 text-[length:var(--text-xl)] font-black',
                          decisive
                            ? 'bg-[var(--answer-correct-bg)] text-[var(--answer-correct-ink)]'
                            : active
                              ? 'bg-[var(--answer-selected-bg)] text-[var(--answer-selected-ink)]'
                              : '',
                        )}
                      >
                        <BidiNumber value={col.db ?? '—'} />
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
            {bannerMessage}
          </div>
        </div>

        {/* Footer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-muted)] bg-[var(--canvas-desk)] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <PrimaryButton
              id="cmp-lab-play-btn"
              size="sm"
              disabled={isComplete || isScanning}
              startIcon={<Play className="h-4 w-4" aria-hidden="true" />}
              onClick={runAutoScan}
            >
              فحص تلقائي
            </PrimaryButton>
            <SecondaryButton
              id="cmp-lab-step-btn"
              size="sm"
              disabled={isComplete || isScanning}
              endIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
              onClick={stepForward}
            >
              خطوة تالية
            </SecondaryButton>
          </div>
          <SecondaryButton
            size="sm"
            startIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
            onClick={() => applyNumbers(inputA, inputB)}
          >
            إعادة
          </SecondaryButton>
        </div>
      </dialog>
    </div>
  );
}
