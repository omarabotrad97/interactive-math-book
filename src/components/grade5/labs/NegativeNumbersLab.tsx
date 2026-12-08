import { useEffect, useState } from 'react';
import { ArrowLeftRight, Minus, Mountain, Plus, Thermometer, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BidiNumber } from '../../ui/BidiNumber';
import { SecondaryButton } from '../../ui/Buttons';

type NegLabMode = 'line' | 'thermo' | 'altitude';

const TICKS = Array.from({ length: 21 }, (_, idx) => idx - 10); // -10 .. +10

export interface NegativeNumbersLabProps {
  initialMode?: NegLabMode;
  initialValue?: number;
  onClose: () => void;
}

/**
 * 100% Native React Grade 5 Lesson 4 Negative Numbers Lab (`#neg-lab-dialog`):
 * - Mode `line`: Full `-10..+10` interactive number line inside `.l4-nline-scroll`
 *   with `[data-lab-tick="-10"]..[data-lab-tick="10"]` fitting completely unclipped.
 * - Mode `thermo`: Interactive SVG thermometer (`button[data-mode="thermo"]` + `<svg>`).
 * - Mode `altitude`: Sea-level elevation & depth SVG (`+10m` peak to `-10m` sea depth).
 */
export function NegativeNumbersLab({
  initialMode = 'line',
  initialValue = -4,
  onClose,
}: NegativeNumbersLabProps) {
  const [mode, setMode] = useState<NegLabMode>(initialMode);
  const [val, setVal] = useState(() => Math.max(-10, Math.min(10, Math.trunc(initialValue))));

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

  const signedStr = val > 0 ? `+${val}` : String(val);
  const oppositeStr = val === 0 ? '0' : val > 0 ? `-${val}` : `+${Math.abs(val)}`;

  // Thermometer mercury Y coordinate (from y=160 at -10 to y=26 at +10)
  const thermoY = 160 - ((val + 10) / 20) * 134;
  // Altitude marker Y coordinate (sea surface at y=94)
  const altY = 94 - val * 6.5;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]">
      <dialog
        id="neg-lab-dialog"
        open
        aria-label="مختبر الأعداد السالبة وخط الأعداد"
        className="relative m-0 flex max-h-[calc(100dvh-32px)] w-[min(96vw,840px)] flex-col overflow-hidden rounded-[var(--radius-xl)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-0 text-[var(--ink-dark)] shadow-[var(--shadow-md)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-muted)] bg-[var(--canvas-desk)] px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--action-info-border)] bg-[var(--action-info-wash)] text-[var(--action-info)]">
              <Thermometer className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="truncate font-[family-name:var(--heading)] text-[length:var(--text-lg)] font-extrabold">
                مختبر الأعداد السالبة
              </h1>
              <p className="text-[length:var(--text-xs)] font-bold text-[var(--ink-muted)]">
                استكشف الأعداد من <BidiNumber value="-10" /> إلى <BidiNumber value="+10" /> على خط الأعداد وميزان الحرارة ومستوى البحر
              </p>
            </div>
          </div>

          <button
            id="neg-lab-close"
            type="button"
            aria-label="إغلاق مختبر الأعداد السالبة"
            onClick={onClose}
            className="inline-flex h-[var(--touch-min)] w-[var(--touch-min)] shrink-0 items-center justify-center rounded-[var(--radius-sm)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)] hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-muted)] bg-[var(--surface-muted)] px-4 py-2">
          {[
            {
              id: 'line' as const,
              label: (
                <>
                  خط الأعداد (<BidiNumber value="-10" /> إلى <BidiNumber value="+10" />)
                </>
              ),
              icon: ArrowLeftRight,
            },
            { id: 'thermo' as const, label: 'ميزان الحرارة', icon: Thermometer },
            { id: 'altitude' as const, label: 'مستوى سطح البحر', icon: Mountain },
          ].map((m) => {
            const IconComp = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                data-mode={m.id}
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

        {/* Interactive Body */}
        <div className="flex-1 overflow-y-auto px-4 py-3">
          {/* Interactive Controls */}
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
            <SecondaryButton
              size="sm"
              disabled={val <= -10}
              aria-label="تحريك خطوة لليسار (-1)"
              startIcon={<Minus className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setVal((v) => Math.max(-10, v - 1))}
            >
              يسار (<BidiNumber value="-1" />)
            </SecondaryButton>

            <span
              className={cn(
                'inline-flex min-h-[44px] min-w-[78px] items-center justify-center rounded-[var(--radius-pill)] border-2 px-4 text-[length:var(--text-2xl)] font-black',
                val < 0
                  ? 'border-[var(--action-info)] bg-[var(--action-info-wash)] text-[var(--action-info)]'
                  : val > 0
                    ? 'border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)] text-[var(--answer-correct-ink)]'
                    : 'border-[var(--action-gold-border)] bg-[var(--brand-gold-wash)] text-[var(--gold-ink)]',
              )}
            >
              <BidiNumber value={signedStr} />
            </span>

            <SecondaryButton
              size="sm"
              disabled={val >= 10}
              aria-label="تحريك خطوة لليمين (+1)"
              startIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setVal((v) => Math.min(10, v + 1))}
            >
              يمين (<BidiNumber value="+1" />)
            </SecondaryButton>

            <SecondaryButton
              size="sm"
              disabled={val === 0}
              onClick={() => setVal((v) => -v)}
            >
              المعكوس (<BidiNumber value={val === 0 ? '0' : val > 0 ? `-${val}` : `+${Math.abs(val)}`} />)
            </SecondaryButton>
          </div>

          {mode === 'line' ? (
            <div className="l4-nline-scroll overflow-x-auto rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-3">
              <svg
                viewBox="0 0 760 118"
                role="img"
                aria-label="خط الأعداد التفاعلي من -10 إلى +10"
                className="mx-auto h-auto w-full min-w-[300px]"
              >
                {/* Axis line */}
                <line x1="20" y1="60" x2="740" y2="60" stroke="#3c524a" strokeWidth="3.5" strokeLinecap="round" />
                <polygon points="14,60 26,53 26,67" fill="#3c524a" />
                <polygon points="746,60 734,53 734,67" fill="#3c524a" />

                {/* Highlight segment from 0 to val */}
                <line
                  x1={380}
                  y1={60}
                  x2={380 + val * 34}
                  y2={60}
                  stroke={val < 0 ? '#0f5d84' : '#116b55'}
                  strokeWidth="6.5"
                  strokeLinecap="round"
                />

                {/* All 21 ticks (-10..+10) evenly spaced inside 40..720 so -10 and +10 never clip */}
                {TICKS.map((t) => {
                  const cx = 380 + t * 34;
                  const isActive = t === val;
                  const isZero = t === 0;
                  return (
                    <g
                      key={t}
                      data-lab-tick={String(t)}
                      onClick={() => setVal(t)}
                      className="cursor-pointer"
                    >
                      <rect x={cx - 14} y={32} width="28" height="66" fill="transparent" />
                      <line
                        x1={cx}
                        y1={isZero ? 44 : 50}
                        x2={cx}
                        y2={isZero ? 76 : 70}
                        stroke={isZero ? '#c88d21' : t < 0 ? '#0f5d84' : '#116b55'}
                        strokeWidth={isZero ? 3.5 : 2.2}
                      />
                      <text
                        x={cx}
                        y={95}
                        textAnchor="middle"
                        direction="ltr"
                        unicodeBidi="bidi-override"
                        fontSize={isActive || isZero ? '14' : '11.5'}
                        fontWeight={isActive || isZero ? '900' : '700'}
                        fontFamily="var(--font-num)"
                        fill={isActive ? '#116b55' : t < 0 ? '#0f5d84' : '#1c362d'}
                      >
                        {t}
                      </text>
                      {isActive ? (
                        <g transform={`translate(${cx} 30)`}>
                          <circle r="13" fill={t < 0 ? '#0f5d84' : t > 0 ? '#116b55' : '#c88d21'} stroke="#ffffff" strokeWidth="2.5" />
                          <text
                            x="0"
                            y="4.5"
                            textAnchor="middle"
                            direction="ltr"
                            unicodeBidi="bidi-override"
                            fontSize="11.5"
                            fontWeight="900"
                            fill="#ffffff"
                            fontFamily="var(--font-num)"
                          >
                            {t}
                          </text>
                        </g>
                      ) : null}
                    </g>
                  );
                })}
              </svg>
            </div>
          ) : mode === 'thermo' ? (
            <div className="flex flex-col items-center rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-4">
              <svg
                viewBox="0 0 220 210"
                role="img"
                aria-label={`ميزان الحرارة يشير إلى ${signedStr} درجة مئوية`}
                className="h-52 w-56"
              >
                {/* Thermometer tube */}
                <rect x="86" y="18" width="28" height="150" rx="14" fill="#eef4f2" stroke="#3c524a" strokeWidth="3" />
                {/* Mercury fill */}
                <rect
                  x="92"
                  y={thermoY}
                  width="16"
                  height={Math.max(8, 174 - thermoY)}
                  rx="8"
                  fill={val < 0 ? '#2b7bc4' : val > 0 ? '#d94848' : '#c88d21'}
                />
                {/* Bulb */}
                <circle
                  cx="100"
                  cy="178"
                  r="20"
                  fill={val < 0 ? '#2b7bc4' : val > 0 ? '#d94848' : '#c88d21'}
                  stroke="#3c524a"
                  strokeWidth="3"
                />
                {/* Scale ticks */}
                {[10, 5, 0, -5, -10].map((mark) => {
                  const y = 160 - ((mark + 10) / 20) * 134;
                  return (
                    <g key={mark}>
                      <line x1="118" y1={y} x2="132" y2={y} stroke={mark === 0 ? '#c88d21' : '#3c524a'} strokeWidth={mark === 0 ? 3 : 2} />
                      <text
                        x="140"
                        y={y + 4}
                        direction="ltr"
                        unicodeBidi="bidi-override"
                        fontSize="13"
                        fontWeight="800"
                        fontFamily="var(--font-num)"
                        fill="#1c362d"
                      >
                        {mark > 0 ? `+${mark}°` : `${mark}°`}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          ) : (
            <div className="flex flex-col items-center rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-4">
              <svg
                viewBox="0 0 320 190"
                role="img"
                aria-label={`مستوى سطح البحر عند ${signedStr} متر`}
                className="h-48 w-full max-w-[340px]"
              >
                {/* Sky */}
                <rect x="0" y="0" width="320" height="94" fill="#e6f4fb" rx="8" />
                {/* Mountain */}
                <polygon points="30,94 110,20 190,94" fill="#82a88d" stroke="#2f5741" strokeWidth="2" />
                {/* Ocean */}
                <rect x="0" y="94" width="320" height="96" fill="#7ab8d9" />
                {/* Sea surface line = 0 */}
                <line x1="0" y1="94" x2="320" y2="94" stroke="#c88d21" strokeWidth="3" strokeDasharray="6 4" />
                <text x="18" y="88" fontSize="12" fontWeight="900" fill="#8b5b0a">
                  سطح البحر (0)
                </text>
                {/* Marker */}
                <g transform={`translate(220 ${altY})`}>
                  <circle r="15" fill={val < 0 ? '#0f5d84' : val > 0 ? '#116b55' : '#c88d21'} stroke="#ffffff" strokeWidth="2.5" />
                  <text
                    x="0"
                    y="4.5"
                    textAnchor="middle"
                    direction="ltr"
                    unicodeBidi="bidi-override"
                    fontSize="12"
                    fontWeight="900"
                    fill="#ffffff"
                    fontFamily="var(--font-num)"
                  >
                    {signedStr}
                  </text>
                </g>
              </svg>
            </div>
          )}

          <div
            role="status"
            aria-live="polite"
            className="mt-3 rounded-[var(--radius-md)] border-2 border-[var(--action-info-border)] bg-[var(--action-info-wash)] px-3.5 py-2.5 text-[length:var(--text-sm)] font-extrabold text-[var(--action-info)]"
          >
            {val === 0 ? (
              <>
                الصفر (<BidiNumber value="0" />) هو نقطة الأصل؛ ليس موجبًا ولا سالبًا.
              </>
            ) : val > 0 ? (
              <>
                العدد <BidiNumber value={signedStr} /> عدد موجب يقع على يمين الصفر بمقدار <BidiNumber value={val} /> وحدات، ومعكوسه هو <BidiNumber value={oppositeStr} />.
              </>
            ) : (
              <>
                العدد <BidiNumber value={signedStr} /> عدد سالب يقع على يسار الصفر بمقدار <BidiNumber value={Math.abs(val)} /> وحدات، ومعكوسه هو <BidiNumber value={oppositeStr} />.
              </>
            )}
          </div>
        </div>
      </dialog>
    </div>
  );
}
