import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, RotateCcw, Table2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BidiNumber } from '../../ui/BidiNumber';
import { PrimaryButton, SecondaryButton } from '../../ui/Buttons';

interface TableColumn {
  label: string;
  tone: 'green' | 'red' | 'gold' | 'neutral' | 'sum';
}

interface VGridPreset {
  id: 'marbles' | 'flowers' | 'outfits' | 'coffee';
  title: string;
  ruleChip: string;
  kind: 'vgrid';
  columns: readonly TableColumn[];
  rows: ReadonlyArray<{
    vals: readonly string[];
    textCols?: readonly number[];
    isGoal?: boolean;
  }>;
  notes: readonly string[];
}

interface PairsPreset {
  id: 'rope';
  title: string;
  ruleChip: string;
  kind: 'pairs';
  pairs: ReadonlyArray<{ num: number; hold: string; jump: string }>;
  notes: readonly string[];
}

type LabPreset = VGridPreset | PairsPreset;

const LAB_PRESETS: readonly LabPreset[] = [
  {
    id: 'marbles',
    title: 'كرات مهند (ص 24)',
    ruleChip: 'المجموع المطلوب: 24 كرة · كل 1 خضراء يقابلها 3 حمراء (+4 كل صف)',
    kind: 'vgrid',
    columns: [
      { label: 'أخضر', tone: 'green' },
      { label: 'أحمر (× 3)', tone: 'red' },
      { label: 'المجموع', tone: 'sum' },
    ],
    rows: [
      { vals: ['1', '3', '4'] },
      { vals: ['2', '6', '8'] },
      { vals: ['3', '9', '12'] },
      { vals: ['4', '12', '16'] },
      { vals: ['5', '15', '20'] },
      { vals: ['6', '18', '24'], isGoal: true },
    ],
    notes: [
      'الصف 1: 1 + 3 = 4 كرات (لم نصل بعد إلى 24).',
      'الصف 2: 2 + 6 = 8 كرات.',
      'الصف 3: 3 + 9 = 12 كرة.',
      'الصف 4: 4 + 12 = 16 كرة.',
      'الصف 5: 5 + 15 = 20 كرة.',
      'وصلنا للهدف (الصف 6): 6 خضراء و18 حمراء · التحقق: 6 × 3 = 18 و 6 + 18 = 24.',
    ],
  },
  {
    id: 'flowers',
    title: 'زهور لمياء (ص 25)',
    ruleChip: 'المجموع المطلوب: 36 زهرة · مقابل كل 1 صفراء 8 حمراء (+9 كل صف)',
    kind: 'vgrid',
    columns: [
      { label: 'صفراء', tone: 'gold' },
      { label: 'حمراء (× 8)', tone: 'red' },
      { label: 'المجموع', tone: 'sum' },
    ],
    rows: [
      { vals: ['1', '8', '9'] },
      { vals: ['2', '16', '18'] },
      { vals: ['3', '24', '27'] },
      { vals: ['4', '32', '36'], isGoal: true },
    ],
    notes: [
      'الصف 1: 1 + 8 = 9 زهرات.',
      'الصف 2: 2 + 16 = 18 زهرة.',
      'الصف 3: 3 + 24 = 27 زهرة.',
      'وصلنا للهدف (الصف 4): 4 صفراء و32 حمراء · التحقق: 4 × 8 = 32 و 4 + 32 = 36.',
    ],
  },
  {
    id: 'outfits',
    title: 'ملابس مازن (ص 25)',
    ruleChip: '3 قمصان (أزرق، رمادي، أبيض) مع 4 ربطات عنق لكل قميص',
    kind: 'vgrid',
    columns: [
      { label: 'القميص', tone: 'neutral' },
      { label: 'عدد الربطات', tone: 'green' },
      { label: 'التراكمي', tone: 'sum' },
    ],
    rows: [
      { vals: ['أزرق', '4', '4'], textCols: [0] },
      { vals: ['رمادي', '4', '8'], textCols: [0] },
      { vals: ['أبيض', '4', '12'], textCols: [0], isGoal: true },
    ],
    notes: [
      'القميص الأزرق مع 4 ربطات مختلفة = 4 طرق.',
      'نضيف القميص الرمادي (4 طرق جديدة): 4 + 4 = 8 طرق.',
      'نضيف القميص الأبيض: 8 + 4 = 12 طريقة · التحقق: 3 × 4 = 12.',
    ],
  },
  {
    id: 'coffee',
    title: 'آلة القهوة (ص 25)',
    ruleChip: 'ثمن الكوب 50 قرشًا · كلما نقصت عشرة نزيد خمستين',
    kind: 'vgrid',
    columns: [
      { label: 'فئة 10 قروش', tone: 'green' },
      { label: 'فئة 5 قروش', tone: 'red' },
      { label: 'القيمة', tone: 'sum' },
    ],
    rows: [
      { vals: ['5 (50 ق)', '0', '50'], textCols: [0] },
      { vals: ['4 (40 ق)', '2 (10 ق)', '50'], textCols: [0, 1] },
      { vals: ['3 (30 ق)', '4 (20 ق)', '50'], textCols: [0, 1] },
      { vals: ['2 (20 ق)', '6 (30 ق)', '50'], textCols: [0, 1] },
      { vals: ['1 (10 ق)', '8 (40 ق)', '50'], textCols: [0, 1] },
      { vals: ['0', '10 (50 ق)', '50'], textCols: [1], isGoal: true },
    ],
    notes: [
      'فئة واحدة: 5 عشرات + 0 خمسات = 50 قرشًا.',
      'الفئتان معًا (1): 40 + 10 = 50 قرشًا (4 عشرات وقطعتان من فئة 5).',
      'الفئتان معًا (2): 30 + 20 = 50 قرشًا (3 عشرات و4 خمسات).',
      'الفئتان معًا (3): 20 + 30 = 50 قرشًا (عشرتان و6 خمسات).',
      'الفئتان معًا (4): 10 + 40 = 50 قرشًا (عشرة واحدة و8 خمسات).',
      'فئة واحدة: 0 عشرات + 10 خمسات = 50 قرشًا (إجمالاً 6 طرق).',
    ],
  },
  {
    id: 'rope',
    title: 'القفز بالحبل (ص 25)',
    ruleChip: 'ريما ولانا وسحر وديمة: 2 تمسكان و2 تقفزان بلا تكرار · المجموع 3 + 2 + 1 = 6',
    kind: 'pairs',
    pairs: [
      { num: 1, hold: 'ريما ولانا', jump: 'سحر وديمة' },
      { num: 2, hold: 'ريما وسحر', jump: 'لانا وديمة' },
      { num: 3, hold: 'ريما وديمة', jump: 'لانا وسحر' },
      { num: 4, hold: 'لانا وسحر', jump: 'ريما وديمة' },
      { num: 5, hold: 'لانا وديمة', jump: 'ريما وسحر' },
      { num: 6, hold: 'سحر وديمة', jump: 'ريما ولانا' },
    ],
    notes: [
      'البديل 1 (مع ريما): تمسك (ريما ولانا) وتقفز (سحر وديمة).',
      'البديل 2 (مع ريما): تمسك (ريما وسحر) وتقفز (لانا وديمة).',
      'البديل 3 (مع ريما): تمسك (ريما وديمة) وتقفز (لانا وسحر).',
      'البديل 4 (مع لانا بلا تكرار): تمسك (لانا وسحر) وتقفز (ريما وديمة).',
      'البديل 5 (مع لانا بلا تكرار): تمسك (لانا وديمة) وتقفز (ريما وسحر).',
      'البديل 6 (اكتمل الحصر): تمسك (سحر وديمة) وتقفز (ريما ولانا) — المجموع 6 طرق.',
    ],
  },
];

export interface TableStrategyLabProps {
  initialPreset?: string;
  onClose: () => void;
}

/**
 * 100% Native React Grade 5 Lesson 5 Table Strategy Lab (`#table-lab-dialog`):
 * Covers all 5 Student Book pp. 24-25 presets with progressive row/pair reveal
 * and zero legacy JS loaded.
 */
export function TableStrategyLab({ initialPreset, onClose }: TableStrategyLabProps) {
  const validInitial = LAB_PRESETS.find((p) => p.id === initialPreset)?.id ?? 'marbles';
  const [presetId, setPresetId] = useState<LabPreset['id']>(validInitial);
  const [revealedCount, setRevealedCount] = useState(1);

  const preset = LAB_PRESETS.find((p) => p.id === presetId) ?? LAB_PRESETS[0];
  const maxSteps = preset.kind === 'pairs' ? preset.pairs.length : preset.rows.length;
  const safeRevealed = Math.max(1, Math.min(maxSteps, revealedCount));

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSelectPreset = (nextId: LabPreset['id']) => {
    setPresetId(nextId);
    setRevealedCount(1);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]">
      <dialog
        id="table-lab-dialog"
        open
        aria-label="مختبر استراتيجية إنشاء جدول"
        className="relative m-0 flex max-h-[calc(100dvh-32px)] w-[min(94vw,760px)] flex-col overflow-hidden rounded-[var(--radius-xl)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-0 text-[var(--ink-dark)] shadow-[var(--shadow-md)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-muted)] bg-[var(--canvas-desk)] px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--action-primary-border)] bg-[var(--answer-selected-bg)] text-[var(--action-primary)]">
              <Table2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="truncate font-[family-name:var(--heading)] text-[length:var(--text-lg)] font-extrabold">
                مختبر خطة أنشئ جدولاً
              </h1>
              <p className="text-[length:var(--text-xs)] font-bold text-[var(--ink-muted)]">
                اكشف الجدول صفاً تلو الآخر للوصول إلى الحل والتحقق منه
              </p>
            </div>
          </div>

          <button
            id="table-lab-close"
            type="button"
            aria-label="إغلاق مختبر الجدول"
            onClick={onClose}
            className="inline-flex h-[var(--touch-min)] w-[var(--touch-min)] shrink-0 items-center justify-center rounded-[var(--radius-sm)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)] hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Preset Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-muted)] bg-[var(--surface-muted)] px-4 py-2">
          {LAB_PRESETS.map((p) => {
            const active = p.id === preset.id;
            return (
              <button
                key={p.id}
                type="button"
                data-preset={p.id}
                aria-pressed={active}
                onClick={() => handleSelectPreset(p.id)}
                className={cn(
                  'table-lab-preset-btn min-h-[var(--touch-min)] rounded-[var(--radius-pill)] border-2 px-3 py-1.5 text-[length:var(--text-xs)] font-extrabold transition-colors focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]',
                  active
                    ? 'is-active border-[var(--action-primary)] bg-[var(--action-primary)] text-white'
                    : 'border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)] hover:border-[var(--action-primary)]',
                )}
              >
                {p.title}
              </button>
            );
          })}
        </div>

        {/* Scrollable Stage */}
        <div id="table-lab-stage" className="flex-1 overflow-y-auto px-4 py-3">
          <div className="mb-3 rounded-[var(--radius-sm)] border border-[var(--action-info-border)] bg-[var(--action-info-wash)] px-3 py-2 text-[length:var(--text-sm)] font-bold text-[var(--action-info)]">
            {preset.ruleChip}
          </div>

          {preset.kind === 'pairs' ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {preset.pairs.map((pair, idx) => {
                const shown = idx < safeRevealed;
                const active = idx === safeRevealed - 1;
                return (
                  <div
                    key={pair.num}
                    className={cn(
                      'rounded-[var(--radius-md)] border-2 p-3 transition-colors',
                      active
                        ? 'border-[var(--answer-selected-border)] bg-[var(--answer-selected-bg)]'
                        : shown
                          ? 'border-[var(--border-muted)] bg-[var(--surface-card)]'
                          : 'border-dashed border-[var(--border-neutral)] bg-[var(--surface-muted)] opacity-60',
                    )}
                  >
                    <div className="mb-1 text-[length:var(--text-xs)] font-black text-[var(--action-primary)]">
                      الطريقة <BidiNumber value={pair.num} />
                    </div>
                    <div className="text-[length:var(--text-sm)] font-bold">
                      تمسك: {shown ? pair.hold : '؟'}
                    </div>
                    <div className="text-[length:var(--text-sm)] font-bold text-[var(--ink-muted)]">
                      تقفز: {shown ? pair.jump : '؟'}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-[var(--radius-md)] border-2 border-[var(--border-muted)]">
              <table className="w-full border-collapse text-center">
                <thead>
                  <tr className="bg-[var(--surface-muted)]">
                    {preset.columns.map((col, idx) => (
                      <th
                        key={idx}
                        className="border-b-2 border-[var(--border-muted)] px-3 py-2 text-[length:var(--text-sm)] font-extrabold text-[var(--ink-dark)]"
                      >
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preset.rows.map((row, rIdx) => {
                    const shown = rIdx < safeRevealed;
                    const isActive = rIdx === safeRevealed - 1;
                    const isGoal = shown && Boolean(row.isGoal);
                    return (
                      <tr
                        key={rIdx}
                        className={cn(
                          'border-b border-[var(--border-muted)] last:border-b-0',
                          isGoal
                            ? 'bg-[var(--answer-correct-bg)] font-black text-[var(--answer-correct-ink)]'
                            : isActive
                              ? 'bg-[var(--answer-selected-bg)] font-extrabold'
                              : shown
                                ? 'bg-[var(--surface-card)]'
                                : 'bg-[var(--surface-muted)] opacity-55',
                        )}
                      >
                        {row.vals.map((v, cIdx) => {
                          const isTxt = Boolean(row.textCols?.includes(cIdx));
                          return (
                            <td key={cIdx} className="px-3 py-2 text-[length:var(--text-base)] font-bold">
                              {shown ? isTxt ? v : <BidiNumber value={v} /> : '؟'}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Step Narrative Summary */}
          <div
            id="table-lab-summary"
            role="status"
            aria-live="polite"
            className="mt-3 rounded-[var(--radius-md)] border-2 border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)] px-3.5 py-2.5 text-[length:var(--text-sm)] font-extrabold text-[var(--answer-correct-ink)]"
          >
            {preset.notes[Math.min(preset.notes.length - 1, safeRevealed - 1)]}
          </div>
        </div>

        {/* Footer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-muted)] bg-[var(--canvas-desk)] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <SecondaryButton
              id="table-lab-prev"
              size="sm"
              disabled={safeRevealed <= 1}
              startIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setRevealedCount((c) => Math.max(1, c - 1))}
            >
              السابق
            </SecondaryButton>
            <PrimaryButton
              id="table-lab-next"
              size="sm"
              disabled={safeRevealed >= maxSteps}
              endIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setRevealedCount((c) => Math.min(maxSteps, c + 1))}
            >
              الصف التالي
            </PrimaryButton>
          </div>

          <div className="flex items-center gap-2">
            <SecondaryButton
              size="sm"
              disabled={safeRevealed >= maxSteps}
              startIcon={<Eye className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setRevealedCount(maxSteps)}
            >
              إظهار الكل
            </SecondaryButton>
            <SecondaryButton
              size="sm"
              disabled={safeRevealed <= 1}
              startIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setRevealedCount(1)}
            >
              إعادة
            </SecondaryButton>
          </div>
        </div>
      </dialog>
    </div>
  );
}
