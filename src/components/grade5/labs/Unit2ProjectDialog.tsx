import { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, Grid3X3, RotateCcw, Sparkles, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BidiNumber } from '../../ui/BidiNumber';
import { PrimaryButton, SecondaryButton } from '../../ui/Buttons';

type ProjectTab = 'overview' | 'lines' | 'lattice';

const LINE_EXAMPLES = [
  { id: 'book', label: 'مثال الكتاب: 23 × 13', a: 23, b: 13 },
  { id: 'ex2', label: 'تجربة: 12 × 21', a: 12, b: 21 },
  { id: 'ex3', label: 'تجربة: 31 × 12', a: 31, b: 12 },
] as const;

const LATTICE_EXAMPLES = [
  { id: 'book', label: 'مثال الكتاب: 349 × 63', a: 349, b: 63 },
  { id: 'ex2', label: 'تجربة: 214 × 32', a: 214, b: 32 },
] as const;

function LineMultiplicationSvg({ a, b, step }: { a: number; b: number; step: number }) {
  const a1 = Math.floor(a / 10);
  const a0 = a % 10;
  const b1 = Math.floor(b / 10);
  const b0 = b % 10;

  const topYs = Array.from({ length: a1 }, (_, i) => 34 + i * 14);
  const botYs = Array.from({ length: a0 }, (_, i) => 132 + i * 14);
  const leftXs = Array.from({ length: b1 }, (_, i) => 64 + i * 14);
  const rightXs = Array.from({ length: b0 }, (_, i) => 208 + i * 14);

  const mid = (arr: number[]) => (arr[0] + arr[arr.length - 1]) / 2;

  return (
    <svg
      viewBox="0 0 320 218"
      role="img"
      aria-label={`تمثيل الضرب بالخطوط للعملية ${a} ضرب ${b}`}
      className="mx-auto h-auto w-full max-w-[340px]"
    >
      {step >= 3 ? (
        <ellipse
          cx={mid(leftXs)}
          cy={mid(topYs)}
          rx={16 + b1 * 6}
          ry={16 + a1 * 6}
          fill="#eef6e6"
          stroke="#3b6b18"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
      ) : null}
      {step >= 2 ? (
        <>
          <ellipse
            cx={mid(rightXs)}
            cy={mid(topYs)}
            rx={14 + b0 * 6}
            ry={14 + a1 * 6}
            fill="#e6f1f6"
            stroke="#0f5d84"
            strokeWidth="1.8"
            strokeDasharray="4 3"
          />
          <ellipse
            cx={mid(leftXs)}
            cy={mid(botYs)}
            rx={14 + b1 * 6}
            ry={14 + a0 * 6}
            fill="#e6f1f6"
            stroke="#0f5d84"
            strokeWidth="1.8"
            strokeDasharray="4 3"
          />
        </>
      ) : null}
      {step >= 1 ? (
        <ellipse
          cx={mid(rightXs)}
          cy={mid(botYs)}
          rx={16 + b0 * 6}
          ry={16 + a0 * 6}
          fill="#fcf5e3"
          stroke="#c88d21"
          strokeWidth="2"
        />
      ) : null}

      {[...topYs, ...botYs].map((y, idx) => (
        <line
          key={`h-${idx}`}
          x1="36"
          y1={y}
          x2="276"
          y2={y}
          stroke="#b4232c"
          strokeWidth="2"
          strokeLinecap="round"
        />
      ))}
      {[...leftXs, ...rightXs].map((x, idx) => (
        <line
          key={`v-${idx}`}
          x1={x}
          y1="18"
          x2={x}
          y2="186"
          stroke="#0f5d84"
          strokeWidth="2"
          strokeLinecap="round"
        />
      ))}

      <text x="20" y={mid(topYs) + 5} textAnchor="middle" fill="#b4232c" fontSize="14" fontWeight="800">
        {a1}
      </text>
      <text x="20" y={mid(botYs) + 5} textAnchor="middle" fill="#b4232c" fontSize="14" fontWeight="800">
        {a0}
      </text>
      <text x={mid(leftXs)} y="205" textAnchor="middle" fill="#0f5d84" fontSize="14" fontWeight="800">
        {b1}
      </text>
      <text x={mid(rightXs)} y="205" textAnchor="middle" fill="#0f5d84" fontSize="14" fontWeight="800">
        {b0}
      </text>

      {topYs.flatMap((y, yi) =>
        leftXs.map((x, xi) => (
          <circle
            key={`tl-${yi}-${xi}`}
            cx={x}
            cy={y}
            r={step >= 3 ? 4.5 : 3}
            fill={step >= 3 ? '#3b6b18' : '#1c362d'}
          />
        )),
      )}
      {topYs.flatMap((y, yi) =>
        rightXs.map((x, xi) => (
          <circle
            key={`tr-${yi}-${xi}`}
            cx={x}
            cy={y}
            r={step >= 2 ? 4.5 : 3}
            fill={step >= 2 ? '#0f5d84' : '#1c362d'}
          />
        )),
      )}
      {botYs.flatMap((y, yi) =>
        leftXs.map((x, xi) => (
          <circle
            key={`bl-${yi}-${xi}`}
            cx={x}
            cy={y}
            r={step >= 2 ? 4.5 : 3}
            fill={step >= 2 ? '#0f5d84' : '#1c362d'}
          />
        )),
      )}
      {botYs.flatMap((y, yi) =>
        rightXs.map((x, xi) => (
          <circle
            key={`br-${yi}-${xi}`}
            cx={x}
            cy={y}
            r={step >= 1 ? 4.5 : 3}
            fill={step >= 1 ? '#c88d21' : '#1c362d'}
          />
        )),
      )}
    </svg>
  );
}

export interface Unit2ProjectDialogProps {
  initialTab?: ProjectTab;
  onClose: () => void;
  onStartLesson?: () => void;
}

/**
 * 100% Native React Unit 2 Opener & Project Dialog (`#u2-project-dialog`, pp. 28-29):
 * - Overview tab (غلاف الوحدة 2)
 * - Line multiplication interactive SVG (الضرب بالخطوط: 23 × 13 = 299)
 * - Lattice multiplication interactive grid (الطريقة الشبكية: 349 × 63 = 21,987)
 */
export function Unit2ProjectDialog({
  initialTab = 'overview',
  onClose,
  onStartLesson,
}: Unit2ProjectDialogProps) {
  const [tab, setTab] = useState<ProjectTab>(initialTab);
  const [lineExId, setLineExId] = useState<(typeof LINE_EXAMPLES)[number]['id']>('book');
  const [lineStep, setLineStep] = useState(0);
  const [latticeExId, setLatticeExId] = useState<(typeof LATTICE_EXAMPLES)[number]['id']>('book');
  const [latticeStep, setLatticeStep] = useState(0);

  const lineEx = LINE_EXAMPLES.find((e) => e.id === lineExId) ?? LINE_EXAMPLES[0];
  const latticeEx = LATTICE_EXAMPLES.find((e) => e.id === latticeExId) ?? LATTICE_EXAMPLES[0];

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

  const a1 = Math.floor(lineEx.a / 10);
  const a0 = lineEx.a % 10;
  const b1 = Math.floor(lineEx.b / 10);
  const b0 = lineEx.b % 10;
  const lineNotes = [
    `رسمنا خطوط العدد ${lineEx.a} أفقيًا وخطوط العدد ${lineEx.b} عموديًا. اضغط «الخطوة التالية» لعدّ نقاط التقاطع.`,
    `الآحاد (أسفل اليمين): ${a0} × ${b0} = ${a0 * b0}.`,
    `العشرات (القطران الوسطيان): (${a1} × ${b0}) + (${a0} × ${b1}) = ${a1 * b0 + a0 * b1}.`,
    `المئات (أعلى اليسار): ${a1} × ${b1} = ${a1 * b1}. إذن الناتج الكلي: ${lineEx.a} × ${lineEx.b} = ${(lineEx.a * lineEx.b).toLocaleString('en-US')}.`,
  ];

  const latCols = String(latticeEx.a).split('').map(Number);
  const latRows = String(latticeEx.b).split('').map(Number);
  const latticeNotes = [
    `كتبنا أرقام ${latticeEx.a} أعلى الشبكة وأرقام ${latticeEx.b} على جانبها. اضغط «الخطوة التالية» لملء الصف الأول.`,
    `ملأنا الصف الأول بضرب كل رقم علوي في ${latRows[0]} (العشرات في المثلث العلوي والآحاد في السفلي).`,
    `ملأنا الصف الثاني بضرب كل رقم علوي في ${latRows[1]}.`,
    `بجمع الأقطار من اليمين إلى اليسار مع الحمل نحصل على الناتج: ${latticeEx.a} × ${latticeEx.b} = ${(latticeEx.a * latticeEx.b).toLocaleString('en-US')}.`,
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]">
      <dialog
        id="u2-project-dialog"
        open
        aria-label="مشروع الوحدة الثانية: طرق متنوعة للضرب"
        className="relative m-0 flex max-h-[calc(100dvh-32px)] w-[min(94vw,780px)] flex-col overflow-hidden rounded-[var(--radius-xl)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-0 text-[var(--ink-dark)] shadow-[var(--shadow-md)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-muted)] bg-[var(--canvas-desk)] px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--action-primary-border)] bg-[var(--answer-selected-bg)] text-[var(--action-primary)]">
              <Grid3X3 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="truncate font-[family-name:var(--heading)] text-[length:var(--text-lg)] font-extrabold">
                الوحدة 2: الضرب والقسمة — مشروع طرق الضرب
              </h1>
              <p className="text-[length:var(--text-xs)] font-bold text-[var(--ink-muted)]">
                كتاب الطالب · ص 28–29 (الضرب بالخطوط والطريقة الشبكية)
              </p>
            </div>
          </div>

          <button
            id="u2-proj-close"
            type="button"
            aria-label="إغلاق مشروع الوحدة الثانية"
            onClick={onClose}
            className="inline-flex h-[var(--touch-min)] w-[var(--touch-min)] shrink-0 items-center justify-center rounded-[var(--radius-sm)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)] hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-muted)] bg-[var(--surface-muted)] px-4 py-2">
          {[
            { id: 'overview' as const, label: 'غلاف الوحدة (ص 28)', icon: BookOpen },
            { id: 'lines' as const, label: 'الضرب بالخطوط (ص 29)', icon: Sparkles },
            { id: 'lattice' as const, label: 'الطريقة الشبكية (ص 29)', icon: Grid3X3 },
          ].map((t) => {
            const IconComp = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTab(t.id)}
                className={cn(
                  'inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-[var(--radius-pill)] border-2 px-3 py-1.5 text-[length:var(--text-xs)] font-extrabold transition-colors focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]',
                  active
                    ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-white'
                    : 'border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)] hover:border-[var(--action-primary)]',
                )}
              >
                <IconComp className="h-4 w-4" aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-3">
          {tab === 'overview' ? (
            <div className="space-y-3">
              <div className="rounded-[var(--radius-md)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-4">
                <h2 className="mb-1.5 text-[length:var(--text-base)] font-extrabold text-[var(--action-primary)]">
                  أهمية الوحدة
                </h2>
                <p className="text-[length:var(--text-sm)] font-bold leading-relaxed text-[var(--ink-dark)]">
                  نستخدم الضرب والقسمة يوميًا في حساب التكاليف، وتوزيع الكميات بالتساوي، وتقدير النواتج الذهنية بسرعة ودقة.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-[var(--radius-md)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-3.5">
                  <h3 className="mb-1.5 text-[length:var(--text-sm)] font-extrabold text-[var(--action-info)]">
                    تعلّمت سابقًا
                  </h3>
                  <ul className="list-disc space-y-1 ps-5 text-[length:var(--text-sm)] font-bold">
                    <li>حقائق الضرب والقسمة الأساسية.</li>
                    <li>ضرب عدد من منزلتين في عدد من منزلة واحدة.</li>
                    <li>القسمة مع باقٍ وبدون باقٍ ضمن الأعداد الصغيرة.</li>
                  </ul>
                </div>
                <div className="rounded-[var(--radius-md)] border-2 border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)] p-3.5">
                  <h3 className="mb-1.5 text-[length:var(--text-sm)] font-extrabold text-[var(--answer-correct-ink)]">
                    سأتعلم في هذه الوحدة
                  </h3>
                  <ul className="list-disc space-y-1 ps-5 text-[length:var(--text-sm)] font-bold text-[var(--answer-correct-ink)]">
                    <li>الضرب الذهني بالتنصيف والمضاعفة.</li>
                    <li>تقدير نواتج الضرب والضرب في عدد من منزلتين.</li>
                    <li>القسمة على عدد من منزلتين وحل مسائل حياتية.</li>
                  </ul>
                </div>
              </div>
            </div>
          ) : tab === 'lines' ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {LINE_EXAMPLES.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    aria-pressed={lineEx.id === ex.id}
                    onClick={() => {
                      setLineExId(ex.id);
                      setLineStep(0);
                    }}
                    className={cn(
                      'min-h-[var(--touch-min)] rounded-[var(--radius-pill)] border px-3 py-1 text-[length:var(--text-xs)] font-extrabold',
                      lineEx.id === ex.id
                        ? 'border-[var(--action-primary)] bg-[var(--answer-selected-bg)] text-[var(--answer-selected-ink)]'
                        : 'border-[var(--border-neutral)] bg-[var(--surface-card)]',
                    )}
                  >
                    {ex.label}
                  </button>
                ))}
              </div>
              <div className="rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-3">
                <LineMultiplicationSvg a={lineEx.a} b={lineEx.b} step={lineStep} />
              </div>
              <div
                role="status"
                aria-live="polite"
                className="rounded-[var(--radius-md)] border-2 border-[var(--action-info-border)] bg-[var(--action-info-wash)] px-3.5 py-2.5 text-[length:var(--text-sm)] font-extrabold text-[var(--action-info)]"
              >
                {lineNotes[lineStep]}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {LATTICE_EXAMPLES.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    aria-pressed={latticeEx.id === ex.id}
                    onClick={() => {
                      setLatticeExId(ex.id);
                      setLatticeStep(0);
                    }}
                    className={cn(
                      'min-h-[var(--touch-min)] rounded-[var(--radius-pill)] border px-3 py-1 text-[length:var(--text-xs)] font-extrabold',
                      latticeEx.id === ex.id
                        ? 'border-[var(--action-primary)] bg-[var(--answer-selected-bg)] text-[var(--answer-selected-ink)]'
                        : 'border-[var(--border-neutral)] bg-[var(--surface-card)]',
                    )}
                  >
                    {ex.label}
                  </button>
                ))}
              </div>

              {/* Lattice Table */}
              <div className="flex flex-col items-center rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-4">
                <div dir="ltr" className="inline-grid grid-cols-[repeat(3,64px)_40px] gap-1 text-center">
                  {latCols.map((d, ci) => (
                    <div key={`ch-${ci}`} className="py-1 text-[length:var(--text-lg)] font-black text-[var(--action-primary)]">
                      <BidiNumber value={d} />
                    </div>
                  ))}
                  <div />
                  {latRows.map((rd, ri) => {
                    const rowRevealed = latticeStep >= ri + 1;
                    return (
                      <div key={`row-${ri}`} className="contents">
                        {latCols.map((cd, ci) => {
                          const prod = cd * rd;
                          const tens = Math.floor(prod / 10);
                          const ones = prod % 10;
                          return (
                            <div
                              key={`cell-${ri}-${ci}`}
                              className={cn(
                                'relative flex h-16 w-16 flex-col justify-between rounded-[var(--radius-xs)] border-2 p-1.5 font-[family-name:var(--font-num)] text-[length:var(--text-sm)] font-black',
                                rowRevealed
                                  ? 'border-[var(--action-primary)] bg-[var(--surface-card)]'
                                  : 'border-dashed border-[var(--border-neutral)] bg-[var(--surface-muted)] opacity-55',
                              )}
                            >
                              <span className="self-start text-[var(--action-info)]">
                                {rowRevealed ? tens : '؟'}
                              </span>
                              <span className="self-end text-[var(--ink-dark)]">
                                {rowRevealed ? ones : '؟'}
                              </span>
                            </div>
                          );
                        })}
                        <div className="flex items-center justify-center text-[length:var(--text-lg)] font-black text-[var(--action-info)]">
                          <BidiNumber value={rd} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                {latticeStep >= 3 ? (
                  <div className="mt-3 rounded-[var(--radius-pill)] border-2 border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)] px-4 py-1 text-[length:var(--text-lg)] font-black text-[var(--answer-correct-ink)]">
                    <BidiNumber value={`${latticeEx.a} × ${latticeEx.b} = ${(latticeEx.a * latticeEx.b).toLocaleString('en-US')}`} />
                  </div>
                ) : null}
              </div>

              <div
                role="status"
                aria-live="polite"
                className="rounded-[var(--radius-md)] border-2 border-[var(--action-info-border)] bg-[var(--action-info-wash)] px-3.5 py-2.5 text-[length:var(--text-sm)] font-extrabold text-[var(--action-info)]"
              >
                {latticeNotes[latticeStep]}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-muted)] bg-[var(--canvas-desk)] px-4 py-2.5">
          {tab === 'overview' ? (
            <>
              <PrimaryButton
                size="sm"
                endIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
                onClick={() => setTab('lines')}
              >
                جرّب الضرب بالخطوط
              </PrimaryButton>
              {onStartLesson ? (
                <SecondaryButton size="sm" onClick={onStartLesson}>
                  انتقل إلى الدرس 1
                </SecondaryButton>
              ) : null}
            </>
          ) : tab === 'lines' ? (
            <>
              <PrimaryButton
                size="sm"
                disabled={lineStep >= 3}
                endIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
                onClick={() => setLineStep((s) => Math.min(3, s + 1))}
              >
                الخطوة التالية
              </PrimaryButton>
              <SecondaryButton
                size="sm"
                startIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
                onClick={() => setLineStep(0)}
              >
                إعادة
              </SecondaryButton>
            </>
          ) : (
            <>
              <PrimaryButton
                size="sm"
                disabled={latticeStep >= 3}
                endIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
                onClick={() => setLatticeStep((s) => Math.min(3, s + 1))}
              >
                الخطوة التالية
              </PrimaryButton>
              <SecondaryButton
                size="sm"
                startIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
                onClick={() => setLatticeStep(0)}
              >
                إعادة
              </SecondaryButton>
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}
