import { useEffect, useState } from 'react';
import { GitBranch, Layers, RotateCcw, Timer, X, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTimerBag } from '../../../hooks';
import { BidiNumber } from '../../ui/BidiNumber';
import { PrimaryButton, SecondaryButton } from '../../ui/Buttons';

type MentalMode = 'chain' | 'tree' | 'challenge';

const CHAIN_PRESETS = [
  { id: 'explore', title: 'أستكشف', a: 8, b: 36 },
  { id: 'ex2_1', title: 'مثال 2', a: 35, b: 16 },
  { id: 'ex2_2', title: 'مثال 2', a: 15, b: 32 },
  { id: 'q13', title: 'أتدرب 13', a: 25, b: 24 },
  { id: 'q15', title: 'أتدرب 15', a: 28, b: 45 },
] as const;

const TREE_PRESETS = [
  { id: 'd57', label: 'ضعف 57', op: 'double' as const, n: 57 },
  { id: 'h94', label: 'نصف 94', op: 'half' as const, n: 94 },
  { id: 'd75', label: 'ضعف 75', op: 'double' as const, n: 75 },
  { id: 'h480', label: 'نصف 480', op: 'half' as const, n: 480 },
  { id: 'h168', label: 'نصف 168', op: 'half' as const, n: 168 },
] as const;

const CHALLENGE_POOL = [
  { q: 'ضعف العدد 45', ans: 90, opts: [80, 90, 95, 100], strategy: '40 × 2 + 5 × 2 = 80 + 10 = 90' },
  { q: 'ضعف العدد 75', ans: 150, opts: [140, 150, 160, 175], strategy: '70 × 2 + 5 × 2 = 140 + 10 = 150' },
  { q: 'نصف العدد 94', ans: 47, opts: [42, 47, 48, 52], strategy: '90 ÷ 2 + 4 ÷ 2 = 45 + 2 = 47' },
  { q: 'نصف العدد 168', ans: 84, opts: [74, 84, 86, 94], strategy: '100 ÷ 2 + 60 ÷ 2 + 8 ÷ 2 = 50 + 30 + 4 = 84' },
  { q: '35 × 16', ans: 560, opts: [480, 540, 560, 640], strategy: 'ضاعف 35 ونصّف 16 -> 70 × 8 = 560' },
  { q: '28 × 5', ans: 140, opts: [120, 140, 150, 180], strategy: 'نصّف 28 وضاعف 5 -> 14 × 10 = 140' },
  { q: '25 × 24', ans: 600, opts: [500, 600, 650, 700], strategy: '25 × 24 = 50 × 12 = 100 × 6 = 600' },
  { q: '12 × 15', ans: 180, opts: [150, 160, 180, 210], strategy: 'نصّف 12 وضاعف 15 -> 6 × 30 = 180' },
] as const;

function decomposePlaceValue(n: number) {
  const s = String(Math.abs(Math.trunc(n)));
  const out: Array<{ label: string; val: number }> = [];
  for (let i = 0; i < s.length; i += 1) {
    const d = Number(s[i]);
    if (d === 0) continue;
    const pow = Math.pow(10, s.length - 1 - i);
    out.push({
      label: pow === 100 ? 'المئات' : pow === 10 ? 'العشرات' : 'الآحاد',
      val: d * pow,
    });
  }
  return out;
}

export interface MentalMulLabProps {
  onClose: () => void;
}

/**
 * 100% Native React Unit 2 Lesson 1 Mental Multiplication Lab (`#mental-mul-lab-dialog`):
 * - Mode 1: Doubling & Halving Chain (×2 / ÷2)
 * - Mode 2: Place-Value Split Tree (ضعف / نصف)
 * - Mode 3: Speed / Calm Mental Challenge Arena
 */
export function MentalMulLab({ onClose }: MentalMulLabProps) {
  const bag = useTimerBag();
  const [mode, setMode] = useState<MentalMode>('chain');

  // Mode 1: Chain
  const [chain, setChain] = useState<Array<{ a: number; b: number }>>([{ a: 35, b: 16 }]);
  const currentPair = chain[chain.length - 1];

  // Mode 2: Split Tree
  const [treeOp, setTreeOp] = useState<'double' | 'half'>('double');
  const [treeNum, setTreeNum] = useState(57);
  const [treeStage, setTreeStage] = useState(1); // 1 split, 2 apply, 3 sum

  // Mode 3: Challenge
  const [chalIdx, setChalIdx] = useState(0);
  const [chalScore, setChalScore] = useState(0);
  const [chalPicked, setChalPicked] = useState<number | null>(null);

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

  const parts = decomposePlaceValue(treeNum);
  const transformedParts = parts.map((p) => (treeOp === 'double' ? p.val * 2 : p.val / 2));
  const treeTotal = transformedParts.reduce((acc, x) => acc + x, 0);

  const canHalfA = currentPair.a % 2 === 0;
  const canHalfB = currentPair.b % 2 === 0;
  const activeChallenge = CHALLENGE_POOL[chalIdx % CHALLENGE_POOL.length];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]">
      <dialog
        id="mental-mul-lab-dialog"
        open
        aria-label="مختبر الضرب الذهني التفاعلي"
        className="relative m-0 flex max-h-[calc(100dvh-32px)] w-[min(94vw,760px)] flex-col overflow-hidden rounded-[var(--radius-xl)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-0 text-[var(--ink-dark)] shadow-[var(--shadow-md)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-muted)] bg-[var(--canvas-desk)] px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--action-primary-border)] bg-[var(--answer-selected-bg)] text-[var(--action-primary)]">
              <Zap className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 id="mm-lab-title" className="truncate font-[family-name:var(--heading)] text-[length:var(--text-lg)] font-extrabold">
                مختبر الضرب الذهني
              </h1>
              <p className="text-[length:var(--text-xs)] font-bold text-[var(--ink-muted)]">
                التنصيف والمضاعفة، شجرة التجزئة، وتحدّي الحساب الذهني
              </p>
            </div>
          </div>

          <button
            id="mm-lab-close"
            type="button"
            aria-label="إغلاق مختبر الضرب الذهني"
            onClick={() => {
              bag.clearAll();
              onClose();
            }}
            className="inline-flex h-[var(--touch-min)] w-[var(--touch-min)] shrink-0 items-center justify-center rounded-[var(--radius-sm)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)] hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-muted)] bg-[var(--surface-muted)] px-4 py-2">
          {[
            { id: 'chain' as const, label: 'سلسلة التنصيف والمضاعفة', icon: Layers },
            { id: 'tree' as const, label: 'شجرة التجزئة (ضعف/نصف)', icon: GitBranch },
            { id: 'challenge' as const, label: 'تحدي السرعة', icon: Timer },
          ].map((m) => {
            const IconComp = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={active}
                onClick={() => setMode(m.id)}
                className={cn(
                  'inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-[var(--radius-pill)] border-2 px-3 py-1.5 text-[length:var(--text-xs)] font-extrabold',
                  active
                    ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-white'
                    : 'border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)]',
                )}
              >
                <IconComp className="h-4 w-4" aria-hidden="true" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-3">
          {mode === 'chain' ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {CHAIN_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setChain([{ a: p.a, b: p.b }])}
                    className="min-h-[var(--touch-min)] rounded-[var(--radius-pill)] border border-[var(--border-neutral)] bg-[var(--surface-card)] px-3 py-1 text-[length:var(--text-xs)] font-extrabold hover:border-[var(--action-primary)]"
                  >
                    {p.title}: <BidiNumber value={`${p.a} × ${p.b}`} />
                  </button>
                ))}
              </div>

              <div className="flex flex-col items-center gap-2 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-4">
                {chain.map((row, idx) => (
                  <div
                    key={idx}
                    dir="ltr"
                    className={cn(
                      'flex items-center gap-3 rounded-[var(--radius-md)] border-2 px-4 py-2 text-[length:var(--text-xl)] font-black',
                      idx === chain.length - 1
                        ? 'border-[var(--answer-selected-border)] bg-[var(--answer-selected-bg)] text-[var(--answer-selected-ink)]'
                        : 'border-[var(--border-muted)] bg-[var(--surface-card)] text-[var(--ink-muted)]',
                    )}
                  >
                    <BidiNumber value={`${row.a} × ${row.b}`} />
                    <span className="text-[length:var(--text-sm)] font-extrabold text-[var(--action-primary)]">
                      = <BidiNumber value={row.a * row.b} format />
                    </span>
                  </div>
                ))}

                <div className="mt-2 flex flex-wrap justify-center gap-2">
                  <PrimaryButton
                    size="sm"
                    disabled={!canHalfB}
                    onClick={() =>
                      setChain((prev) => [
                        ...prev,
                        { a: currentPair.a * 2, b: currentPair.b / 2 },
                      ])
                    }
                  >
                    ضاعف <BidiNumber value={currentPair.a} /> ونصّف <BidiNumber value={currentPair.b} />
                  </PrimaryButton>
                  <SecondaryButton
                    size="sm"
                    disabled={!canHalfA}
                    onClick={() =>
                      setChain((prev) => [
                        ...prev,
                        { a: currentPair.a / 2, b: currentPair.b * 2 },
                      ])
                    }
                  >
                    نصّف <BidiNumber value={currentPair.a} /> وضاعف <BidiNumber value={currentPair.b} />
                  </SecondaryButton>
                </div>
              </div>
            </div>
          ) : mode === 'tree' ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {TREE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setTreeOp(p.op);
                      setTreeNum(p.n);
                      setTreeStage(1);
                    }}
                    className="min-h-[var(--touch-min)] rounded-[var(--radius-pill)] border border-[var(--border-neutral)] bg-[var(--surface-card)] px-3 py-1 text-[length:var(--text-xs)] font-extrabold hover:border-[var(--action-primary)]"
                  >
                    {p.op === 'double' ? 'ضعف ' : 'نصف '}
                    <BidiNumber value={p.n} />
                  </button>
                ))}
              </div>

              <div className="flex flex-col items-center gap-3 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-4">
                <div className="rounded-[var(--radius-pill)] border-2 border-[var(--action-primary)] bg-[var(--surface-card)] px-5 py-2 text-[length:var(--text-xl)] font-black">
                  {treeOp === 'double' ? 'ضعف ' : 'نصف '}
                  <BidiNumber value={treeNum} />
                </div>

                {/* Stage 1: Place value split */}
                <div className="flex flex-wrap justify-center gap-2">
                  {parts.map((pt, i) => (
                    <div
                      key={i}
                      className="flex flex-col items-center rounded-[var(--radius-md)] border-2 border-[var(--action-info-border)] bg-[var(--action-info-wash)] px-4 py-2"
                    >
                      <span className="text-[11px] font-bold text-[var(--action-info)]">{pt.label}</span>
                      <span className="text-[length:var(--text-lg)] font-black">
                        <BidiNumber value={pt.val} />
                      </span>
                      {treeStage >= 2 ? (
                        <span className="mt-1 rounded-full bg-[var(--action-primary)] px-2 py-0.5 text-[length:var(--text-xs)] font-black text-white">
                          <BidiNumber value={transformedParts[i]} />
                        </span>
                      ) : null}
                    </div>
                  ))}
                </div>

                {treeStage >= 3 ? (
                  <div className="rounded-[var(--radius-md)] border-2 border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)] px-4 py-2 text-[length:var(--text-lg)] font-black text-[var(--answer-correct-ink)]">
                    المجموع: <BidiNumber value={`${transformedParts.join(' + ')} = ${treeTotal}`} />
                  </div>
                ) : null}

                <div className="flex items-center gap-2">
                  <PrimaryButton
                    size="sm"
                    disabled={treeStage >= 3}
                    onClick={() => setTreeStage((s) => Math.min(3, s + 1))}
                  >
                    {treeStage === 1 ? 'طبّق العملية على كل فرع' : 'اجمع النواتج'}
                  </PrimaryButton>
                  <SecondaryButton
                    size="sm"
                    startIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
                    onClick={() => setTreeStage(1)}
                  >
                    إعادة
                  </SecondaryButton>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-4">
              <div className="flex w-full items-center justify-between text-[length:var(--text-xs)] font-extrabold text-[var(--ink-muted)]">
                <span>
                  السؤال <BidiNumber value={`${(chalIdx % CHALLENGE_POOL.length) + 1} / ${CHALLENGE_POOL.length}`} />
                </span>
                <span>
                  النقاط: <BidiNumber value={chalScore} />
                </span>
              </div>

              <h2 className="text-[length:var(--text-2xl)] font-black text-[var(--ink-dark)]">
                {activeChallenge.q}
              </h2>

              <div className="grid w-full max-w-md grid-cols-2 gap-2">
                {activeChallenge.opts.map((opt) => {
                  const picked = chalPicked === opt;
                  const isCorrect = opt === activeChallenge.ans;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={chalPicked !== null}
                      onClick={() => {
                        setChalPicked(opt);
                        if (isCorrect) setChalScore((s) => s + 10);
                      }}
                      className={cn(
                        'min-h-[var(--control-md)] rounded-[var(--radius-md)] border-2 text-[length:var(--text-lg)] font-black',
                        chalPicked !== null && isCorrect
                          ? 'border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)] text-[var(--answer-correct-ink)]'
                          : picked && !isCorrect
                            ? 'border-[var(--answer-wrong-border)] bg-[var(--answer-wrong-bg)] text-[var(--answer-wrong-ink)]'
                            : 'border-[var(--answer-border)] bg-[var(--surface-card)] hover:border-[var(--action-primary)]',
                      )}
                    >
                      <BidiNumber value={opt} />
                    </button>
                  );
                })}
              </div>

              {chalPicked !== null ? (
                <div className="flex w-full max-w-md flex-col items-center gap-2">
                  <p className="rounded-[var(--radius-sm)] border border-[var(--action-info-border)] bg-[var(--action-info-wash)] px-3 py-1.5 text-[length:var(--text-xs)] font-bold text-[var(--action-info)]">
                    الاستراتيجية: {activeChallenge.strategy}
                  </p>
                  <PrimaryButton
                    size="sm"
                    onClick={() => {
                      setChalPicked(null);
                      setChalIdx((i) => i + 1);
                    }}
                  >
                    السؤال التالي
                  </PrimaryButton>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </dialog>
    </div>
  );
}
