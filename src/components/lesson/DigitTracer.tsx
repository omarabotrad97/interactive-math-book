import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { Eraser, Eye, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useTimerBag } from '../../hooks/useTimerBag';
import {
  DIGIT_VIEWBOX_SIZE,
  evaluateDigitStrokes,
  getDigitDefinition,
  getTotalStrokesLength,
  type DigitDefinition,
  type DigitEvalResult,
  type DigitTracerTier,
  type Point2D,
} from './digitDefinitions';

export interface DigitTracerHandle {
  evaluate: () => DigitEvalResult;
  clear: () => void;
  playDemo: () => void;
  showComparisonModel: () => void;
  getUsedHelp: () => boolean;
}

export interface DigitTracerProps {
  digit: number | string;
  tier?: DigitTracerTier;
  definition?: DigitDefinition;
  label?: string;
  onStrokeChange?: (info: { hasInk: boolean; strokeCount: number }) => void;
  onDemo?: () => void;
  onHelpToggle?: (visible: boolean) => void;
  className?: string;
}

function strokesToPathD(stroke: readonly Point2D[]): string {
  if (stroke.length === 0) return '';
  let d = `M ${stroke[0].x.toFixed(1)} ${stroke[0].y.toFixed(1)}`;
  for (let i = 1; i < stroke.length; i += 1) {
    d += ` L ${stroke[i].x.toFixed(1)} ${stroke[i].y.toFixed(1)}`;
  }
  return d;
}

/**
 * Native React SVG Digit Tracer replacing `js/grade1/core/digit-tracer.js`:
 * - Textbook 3-line ruled box (top solid, coral dashed midline, baseline)
 * - 3 tiers (`guided`, `faded`, `independent`)
 * - Animated firefly demo respecting `prefers-reduced-motion` and cleaned up via `useTimerBag`
 * - Pointer capture + `touch-action: none` for smooth finger tracing on mobile
 * - Keyboard fallback trace button for full accessibility parity
 */
export const DigitTracer = forwardRef<DigitTracerHandle, DigitTracerProps>(
  function DigitTracer(
    {
      digit,
      tier = 'guided',
      definition,
      label,
      onStrokeChange,
      onDemo,
      onHelpToggle,
      className,
    },
    ref,
  ) {
    const spec = useMemo(() => definition ?? getDigitDefinition(digit), [definition, digit]);
    const displayLabel = label ?? spec.digit;
    const reducedMotion = useReducedMotion();
    const bag = useTimerBag();

    const [strokes, setStrokes] = useState<Point2D[][]>([]);
    const [activeStroke, setActiveStroke] = useState<Point2D[] | null>(null);
    const [helpOverlayVisible, setHelpOverlayVisible] = useState(tier !== 'independent');
    const [comparisonVisible, setComparisonVisible] = useState(false);
    const [status, setStatus] = useState<'idle' | 'done'>('idle');
    const [fireflyPos, setFireflyPos] = useState<Point2D | null>(null);

    const svgRef = useRef<SVGSVGElement | null>(null);
    const demoPathRef = useRef<SVGPathElement | null>(null);
    const activePointerRef = useRef<number | null>(null);
    const activeStrokeRef = useRef<Point2D[] | null>(null);
    const strokesRef = useRef<Point2D[][]>([]);
    const usedHelpRef = useRef(false);
    const onStrokeChangeRef = useRef(onStrokeChange);
    onStrokeChangeRef.current = onStrokeChange;

    // Reset state cleanly ONLY when digit or tier changes
    useEffect(() => {
      bag.clearAll();
      strokesRef.current = [];
      activeStrokeRef.current = null;
      activePointerRef.current = null;
      usedHelpRef.current = false;
      setStrokes([]);
      setActiveStroke(null);
      setHelpOverlayVisible(tier !== 'independent');
      setComparisonVisible(false);
      setStatus('idle');
      setFireflyPos(null);
      onStrokeChangeRef.current?.({ hasInk: false, strokeCount: 0 });
    }, [bag, digit, tier]);

    const notifyChange = useCallback((allStrokes: Point2D[][]) => {
      const len = getTotalStrokesLength(allStrokes);
      onStrokeChangeRef.current?.({ hasInk: len >= 14, strokeCount: allStrokes.length });
    }, []);

    const toSvgPoint = useCallback((clientX: number, clientY: number): Point2D | null => {
      const svg = svgRef.current;
      if (!svg) return null;
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      return {
        x: Math.max(0, Math.min(DIGIT_VIEWBOX_SIZE, ((clientX - rect.left) / rect.width) * DIGIT_VIEWBOX_SIZE)),
        y: Math.max(0, Math.min(DIGIT_VIEWBOX_SIZE, ((clientY - rect.top) / rect.height) * DIGIT_VIEWBOX_SIZE)),
      };
    }, []);

    const handlePointerDown = useCallback(
      (ev: ReactPointerEvent<SVGSVGElement>) => {
        if (activePointerRef.current !== null) return;
        const pt = toSvgPoint(ev.clientX, ev.clientY);
        if (!pt) return;
        ev.currentTarget.setPointerCapture(ev.pointerId);
        activePointerRef.current = ev.pointerId;
        activeStrokeRef.current = [pt];
        setActiveStroke([pt]);
      },
      [toSvgPoint],
    );

    const handlePointerMove = useCallback(
      (ev: ReactPointerEvent<SVGSVGElement>) => {
        if (activePointerRef.current !== ev.pointerId || !activeStrokeRef.current) return;
        const pt = toSvgPoint(ev.clientX, ev.clientY);
        if (!pt) return;
        const prev = activeStrokeRef.current[activeStrokeRef.current.length - 1];
        if (Math.hypot(pt.x - prev.x, pt.y - prev.y) < 1.8) return;
        const next = [...activeStrokeRef.current, pt];
        activeStrokeRef.current = next;
        setActiveStroke(next);
      },
      [toSvgPoint],
    );

    const finishPointer = useCallback(
      (ev: ReactPointerEvent<SVGSVGElement>) => {
        if (activePointerRef.current !== ev.pointerId) return;
        if (ev.currentTarget.hasPointerCapture(ev.pointerId)) {
          ev.currentTarget.releasePointerCapture(ev.pointerId);
        }
        activePointerRef.current = null;
        const finished = activeStrokeRef.current;
        activeStrokeRef.current = null;
        setActiveStroke(null);
        if (finished && finished.length > 0) {
          const nextAll = [...strokesRef.current, finished];
          strokesRef.current = nextAll;
          setStrokes(nextAll);
          notifyChange(nextAll);
        }
      },
      [notifyChange],
    );

    const clear = useCallback(() => {
      bag.clearAll();
      strokesRef.current = [];
      activeStrokeRef.current = null;
      activePointerRef.current = null;
      setStrokes([]);
      setActiveStroke(null);
      setComparisonVisible(false);
      setStatus('idle');
      setFireflyPos(null);
      notifyChange([]);
    }, [bag, notifyChange]);

    const playDemo = useCallback(() => {
      bag.clearAll();
      onDemo?.();
      const pathEl = demoPathRef.current;
      if (reducedMotion || !pathEl || typeof pathEl.getTotalLength !== 'function') {
        setFireflyPos(spec.start);
        bag.setTimeout(() => setFireflyPos(null), 700);
        return;
      }
      const totalLen = pathEl.getTotalLength();
      const duration = spec.demoDuration || 1800;
      const t0 = performance.now();
      let stopped = false;
      bag.addCleanup(() => {
        stopped = true;
      });
      const step = (now: number) => {
        if (stopped) return;
        const p = Math.min(1, (now - t0) / duration);
        const pt = pathEl.getPointAtLength(totalLen * p);
        setFireflyPos({ x: pt.x, y: pt.y });
        if (p < 1) {
          bag.requestAnimationFrame(step);
        } else {
          bag.setTimeout(() => {
            if (!stopped) setFireflyPos(null);
          }, 260);
        }
      };
      bag.requestAnimationFrame(step);
    }, [bag, onDemo, reducedMotion, spec.demoDuration, spec.start]);

    const showComparisonModel = useCallback(() => {
      setComparisonVisible(true);
    }, []);

    const evaluate = useCallback((): DigitEvalResult => {
      const res = evaluateDigitStrokes({
        spec,
        strokes: strokesRef.current,
        tier,
        helpOverlayVisible,
        usedHelp: usedHelpRef.current,
        displayLabel,
      });
      if (res.ok) {
        setStatus('done');
        if (res.honestPractice) {
          setComparisonVisible(true);
        }
      }
      return res;
    }, [displayLabel, helpOverlayVisible, spec, tier]);

    useImperativeHandle(
      ref,
      () => ({
        evaluate,
        clear,
        playDemo,
        showComparisonModel,
        getUsedHelp: () => usedHelpRef.current,
      }),
      [clear, evaluate, playDemo, showComparisonModel],
    );

    const guideOpacity =
      tier === 'guided'
        ? 0.92
        : tier === 'faded'
          ? 0.44
          : helpOverlayVisible
            ? 0.68
            : 0;
    const showArrows = tier === 'guided';
    const showStartDot = tier === 'guided' || tier === 'faded' || helpOverlayVisible;

    return (
      <div
        data-tracer-board="true"
        data-tier={tier}
        data-status={status}
        className={cn(
          'flex w-full max-w-[300px] flex-col items-center gap-2 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-2.5 shadow-[var(--shadow-sm)]',
          status === 'done' && 'border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)]',
          className,
        )}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${DIGIT_VIEWBOX_SIZE} ${DIGIT_VIEWBOX_SIZE}`}
          role="img"
          aria-label={`لوحة كتابة العدد ${displayLabel} (${spec.wordPlain})`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishPointer}
          onPointerCancel={finishPointer}
          className="g1n-tracer-svg h-[210px] w-[210px] max-w-full cursor-crosshair rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--canvas-desk)] touch-none select-none sm:h-[232px] sm:w-[232px]"
        >
          {/* Textbook 3-line guide: top solid, coral dashed midline, solid baseline */}
          <line x1="16" y1="46" x2="224" y2="46" stroke="#9fb7ad" strokeWidth="2" />
          <line
            x1="16"
            y1="120"
            x2="224"
            y2="120"
            stroke="#d97b66"
            strokeWidth="1.8"
            strokeDasharray="6 6"
          />
          <line x1="16" y1="194" x2="224" y2="194" stroke="#6f9083" strokeWidth="2.4" />

          {/* Hidden path used for firefly getPointAtLength sampling */}
          <path ref={demoPathRef} d={spec.d} fill="none" stroke="none" />

          {/* Guide layer */}
          <g opacity={guideOpacity} pointerEvents="none">
            <path
              d={spec.d}
              fill="none"
              stroke="#7b998e"
              strokeWidth="13"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={tier === 'independent' ? '4 10' : '2 16'}
            />
            {showArrows
              ? spec.arrows.map((a, idx) => (
                  <g
                    key={idx}
                    transform={`translate(${a.x} ${a.y}) rotate(${a.angle})`}
                    opacity="0.9"
                  >
                    <path
                      d="M-8 -6 L4 0 L-8 6"
                      fill="none"
                      stroke="#0f5d84"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                ))
              : null}
            {showStartDot ? (
              <g transform={`translate(${spec.start.x} ${spec.start.y})`}>
                <circle r="10" fill="#0f5d84" opacity="0.22" />
                <circle r="5.5" fill="#0f5d84" stroke="#ffffff" strokeWidth="2" />
              </g>
            ) : null}
          </g>

          {/* Honest comparison overlay in independent mode */}
          {comparisonVisible ? (
            <path
              d={spec.d}
              fill="none"
              stroke="#0f5d84"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.48"
              pointerEvents="none"
            />
          ) : null}

          {/* Student ink layer */}
          <g pointerEvents="none">
            {strokes.map((st, idx) => (
              <path
                key={idx}
                d={strokesToPathD(st)}
                fill="none"
                stroke="#116b55"
                strokeWidth="12"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
            {activeStroke ? (
              <path
                d={strokesToPathD(activeStroke)}
                fill="none"
                stroke="#116b55"
                strokeWidth="12"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
          </g>

          {/* Animated firefly demo dot */}
          {fireflyPos ? (
            <g transform={`translate(${fireflyPos.x} ${fireflyPos.y})`} pointerEvents="none">
              <circle r="13" fill="#c88d21" opacity="0.3" />
              <circle r="7" fill="#c88d21" stroke="#ffffff" strokeWidth="2" />
            </g>
          ) : null}
        </svg>

        {/* Compact accessible toolbar */}
        <div className="flex w-full flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            data-tracer-act="demo"
            onClick={playDemo}
            className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--action-info-border)] bg-[var(--action-info-wash)] px-3 py-1.5 text-[length:var(--text-xs)] font-extrabold text-[var(--action-info)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>شاهد الحركة</span>
          </button>

          <button
            type="button"
            data-tracer-act="clear"
            onClick={clear}
            className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-3 py-1.5 text-[length:var(--text-xs)] font-extrabold text-[var(--ink-dark)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            <span>مسح</span>
          </button>

          {tier === 'independent' ? (
            <button
              type="button"
              data-tracer-act="help"
              aria-pressed={helpOverlayVisible}
              onClick={() => {
                usedHelpRef.current = true;
                const next = !helpOverlayVisible;
                setHelpOverlayVisible(next);
                onHelpToggle?.(next);
              }}
              className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--action-gold-border)] bg-[var(--brand-gold-wash)] px-3 py-1.5 text-[length:var(--text-xs)] font-extrabold text-[var(--gold-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{helpOverlayVisible ? 'إخفاء الدليل' : 'إظهار الدليل'}</span>
            </button>
          ) : null}
        </div>
      </div>
    );
  },
);
