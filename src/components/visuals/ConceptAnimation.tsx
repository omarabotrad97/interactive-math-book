import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import '../../../styles/concept-anim.css';
import { usePrefsStore } from '../../stores/usePrefsStore';
import { MathInlineText } from '../tutor/RichMathText';
import { BidiNumber, Icon } from '../ui';
import {
  createInitialMentalState,
  createInitialNegState,
  easeOutCubic,
  formatSignedBadge,
  getNegBounds,
  getNegModeLabels,
  renderConceptSvgScene,
  type ConceptAnimConfig,
  type MentalMulState,
  type NegInteractiveState,
} from './conceptAnimDrawers';

export interface ConceptAnimationProps {
  cfg: ConceptAnimConfig;
  compact?: boolean;
  hideControls?: boolean;
  hideHeader?: boolean;
  initialStep?: number;
  externalStep?: number;
  onValueChange?: (absVal: number, signedVal: number) => void;
  onStepChange?: (stepIdx: number) => void;
  className?: string;
}

/**
 * Declarative React Concept Animation widget for math models across Grades 1 & 5
 * (`place_periods`, `compare_sweep`, `carry_borrow`, `neg_context`, `pattern_table`, `mental_mul`).
 * Supports pointer drag, keyboard buttons (>=44px), `prefers-reduced-motion`, and `html.calm`.
 */
export function ConceptAnimation({
  cfg,
  compact = false,
  hideControls = false,
  hideHeader = false,
  initialStep,
  externalStep,
  onValueChange,
  onStepChange,
  className = '',
}: ConceptAnimationProps) {
  const reactId = useId().replace(/:/g, '');
  const uid = `ca_rx_${reactId}`;
  const calmPref = usePrefsStore((s) => s.calm);
  const osReducedMotion = useReducedMotion();
  const isCalm = calmPref || Boolean(osReducedMotion);

  const kind = cfg.kind || 'neg_context';
  const isNegInteractive = kind === 'neg_context';
  const isMentalInteractive = kind === 'mental_mul';
  const mode = cfg.mode || (isMentalInteractive ? 'dh_balance' : 'line_sym');
  const isLive = Boolean(cfg.live);

  const [negState, setNegState] = useState<NegInteractiveState | null>(() =>
    isNegInteractive ? createInitialNegState(cfg, uid) : null,
  );
  const [mmState, setMmState] = useState<MentalMulState | null>(() =>
    isMentalInteractive ? createInitialMentalState(cfg, initialStep, hideControls) : null,
  );
  const [isDragging, setIsDragging] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number>(0);
  const cfgRef = useRef(cfg);
  cfgRef.current = cfg;

  const negRef = useRef(negState);
  negRef.current = negState;
  const mmRef = useRef(mmState);
  mmRef.current = mmState;

  const stopRaf = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  const runAnimation = useCallback(
    (durationMs = 680, immediate = false) => {
      stopRaf();
      const svg = svgRef.current;
      if (!svg) return;

      if (isCalm || immediate) {
        renderConceptSvgScene(svg, cfgRef.current, 1, negRef.current, mmRef.current);
        if (negRef.current) negRef.current.tweenFrom = undefined;
        if (mmRef.current) mmRef.current.prevIdx = mmRef.current.stepIdx;
        return;
      }

      const startTs = performance.now();
      const tick = (now: number) => {
        const el = svgRef.current;
        if (!el) return;
        const raw = (now - startTs) / Math.max(120, durationMs);
        const eased = easeOutCubic(raw);
        renderConceptSvgScene(el, cfgRef.current, eased, negRef.current, mmRef.current);
        if (raw < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = 0;
          if (negRef.current) negRef.current.tweenFrom = undefined;
          if (mmRef.current) mmRef.current.prevIdx = mmRef.current.stepIdx;
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    },
    [isCalm, stopRaf],
  );

  useEffect(() => {
    return () => stopRaf();
  }, [stopRaf]);

  // Reset internal scene states cleanly whenever kind/mode/live changes
  useEffect(() => {
    if (isNegInteractive) {
      if (isLive && cfg.mag !== undefined) {
        const targetNeg = -Math.abs(Number(cfg.mag) || 1);
        setNegState((prev) => {
          if (prev && prev.uid === uid && prev.val === targetNeg) return prev;
          return {
            uid,
            val: targetNeg,
            hop: prev?.hop ?? (typeof cfg.steps === 'number' ? cfg.steps : 8),
            tweenFrom: prev?.val,
          };
        });
      } else {
        setNegState(createInitialNegState(cfg, uid));
      }
      setMmState(null);
    } else if (isMentalInteractive) {
      setMmState(createInitialMentalState(cfg, externalStep ?? initialStep, hideControls));
      setNegState(null);
    } else {
      setNegState(null);
      setMmState(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, mode, cfg.live, cfg.mag, cfg.num, cfg.left, cfg.right, hideControls]);

  // Sync externally driven step transitions (e.g. from Mental Mul slide stepper)
  useEffect(() => {
    if (isMentalInteractive && typeof externalStep === 'number') {
      setMmState((prev) => {
        const base = prev ?? createInitialMentalState(cfg, externalStep, hideControls);
        const clamped = Math.max(0, Math.min(base.maxIdx, externalStep));
        if (clamped === base.stepIdx) return base;
        return { stepIdx: clamped, prevIdx: base.stepIdx, maxIdx: base.maxIdx };
      });
    }
  }, [cfg, externalStep, hideControls, isMentalInteractive]);

  // Render & animate whenever scene state or config updates
  useEffect(() => {
    runAnimation(hideControls ? 420 : 620, false);
  }, [negState, mmState, cfg, hideControls, runAnimation]);

  const handleReplay = useCallback(() => {
    if (isNegInteractive) {
      setNegState((prev) => {
        if (!prev) return prev;
        if ((cfgRef.current.mode || 'line_sym') === 'shift') {
          const totalSteps = typeof cfgRef.current.steps === 'number' ? cfgRef.current.steps : 8;
          return { ...prev, tweenFrom: 0, hop: totalSteps };
        }
        return { ...prev, tweenFrom: 0 };
      });
    } else if (isMentalInteractive) {
      setMmState((prev) => {
        const base = prev ?? createInitialMentalState(cfgRef.current, initialStep, hideControls);
        const target =
          initialStep !== undefined && Number.isInteger(initialStep)
            ? Math.max(0, Math.min(base.maxIdx, initialStep))
            : hideControls
              ? 0
              : base.maxIdx;
        return { ...base, prevIdx: 0, stepIdx: target };
      });
    }
    runAnimation(hideControls ? 420 : 720, false);
  }, [hideControls, initialStep, isMentalInteractive, isNegInteractive, runAnimation]);

  const setNegValueSmooth = useCallback(
    (nextRaw: number) => {
      const bounds = getNegBounds(cfgRef.current);
      const clamped = Math.max(bounds.min, Math.min(bounds.max, Math.round(nextRaw)));
      setNegState((prev) => {
        if (!prev || prev.val === clamped) return prev;
        return { ...prev, tweenFrom: prev.val, val: clamped };
      });
      onValueChange?.(Math.abs(clamped), clamped);
    },
    [onValueChange],
  );

  const setMentalStep = useCallback(
    (nextIdx: number) => {
      setMmState((prev) => {
        if (!prev) return prev;
        const clamped = Math.max(0, Math.min(prev.maxIdx, nextIdx));
        if (clamped === prev.stepIdx) return prev;
        return { ...prev, prevIdx: prev.stepIdx, stepIdx: clamped };
      });
      onStepChange?.(nextIdx);
    },
    [onStepChange],
  );

  const applyPointerToNeg = useCallback(
    (clientX: number, clientY: number) => {
      const svg = svgRef.current;
      const curState = negRef.current;
      if (!svg || !curState) return;
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const svgX = ((clientX - rect.left) / rect.width) * 320;
      const svgY = ((clientY - rect.top) / rect.height) * 124;
      const curCfg = cfgRef.current;
      const curMode = curCfg.mode || 'line_sym';
      const curLive = Boolean(curCfg.live);
      const bounds = getNegBounds(curCfg);

      if (curMode === 'shift') {
        const start = Number(curCfg.start !== undefined ? curCfg.start : 3);
        const total = Math.max(1, typeof curCfg.steps === 'number' ? curCfg.steps : 8);
        const minN = Math.min(-8, start - total - 1);
        const maxN = Math.max(6, start + 1);
        const numAtX = minN + ((svgX - 24) / (296 - 24)) * (maxN - minN);
        const nextHop = Math.max(0, Math.min(total, Math.round(start - numAtX)));
        if (nextHop !== curState.hop) {
          setNegState((prev) => (prev ? { ...prev, tweenFrom: prev.hop, hop: nextHop } : prev));
        }
        return;
      }

      let nextVal = curState.val;
      if (curMode === 'sea') {
        const yZero = 44;
        nextVal =
          svgY <= yZero
            ? Math.round(((yZero - svgY) / 28) * (curLive ? 10 : 12))
            : -Math.round(((svgY - yZero) / 64) * (curLive ? 50 : 20));
      } else if (curMode === 'tower' || curMode === 'elevator' || curMode === 'lift') {
        const yGround = 62;
        nextVal =
          svgY <= yGround
            ? Math.round(((yGround - svgY) / 44) * (curLive ? 10 : 3))
            : -Math.round(((svgY - yGround) / 46) * (curLive ? 50 : 3));
      } else if (curMode === 'thermo' || curMode === 'temp') {
        const minT = curLive ? -50 : -10;
        const maxT = 10;
        nextVal = Math.round(minT + ((svgX - 48) / 240) * (maxT - minT));
      } else if (curMode === 'bank') {
        const minB = curLive ? -50 : -30;
        const maxB = curLive ? 10 : 30;
        nextVal = Math.round(minB + ((svgX - 28) / 264) * (maxB - minB));
      } else {
        const n = Math.round((svgX - 160) / 21);
        nextVal = Math.max(0, Math.min(6, Math.abs(n)));
      }

      const clamped = Math.max(bounds.min, Math.min(bounds.max, nextVal));
      if (clamped !== curState.val) {
        setNegValueSmooth(clamped);
      }
    },
    [setNegValueSmooth],
  );

  const bounds = useMemo(() => getNegBounds(cfg), [cfg]);

  return (
    <div
      className={[
        'ca-card',
        compact ? 'ca-talk-stage' : '',
        isNegInteractive || (isMentalInteractive && !hideControls) ? 'is-interactive' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label={cfg.caption || 'توضيح متحرك للفكرة'}
    >
      {!hideHeader ? (
        <div className="ca-head">
          <div className="ca-caption">
            <MathInlineText text={cfg.caption || 'شاهد الحركة لفهم القاعدة'} />
          </div>
          {!hideControls ? (
            <button
              type="button"
              onClick={handleReplay}
              className="ca-replay-btn"
              aria-label="إعادة عرض الحركة التوضيحية"
            >
              <Icon name="refresh" size={16} />
              <span>إعادة</span>
            </button>
          ) : null}
        </div>
      ) : null}

      <div
        ref={stageRef}
        className={`ca-stage ${isDragging ? 'is-dragging' : ''}`.trim()}
        onPointerDown={(e) => {
          if (!isNegInteractive || (e.button && e.button !== 0)) return;
          setIsDragging(true);
          try {
            stageRef.current?.setPointerCapture(e.pointerId);
          } catch {}
          applyPointerToNeg(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (!isDragging || !isNegInteractive) return;
          applyPointerToNeg(e.clientX, e.clientY);
        }}
        onPointerUp={() => setIsDragging(false)}
        onPointerCancel={() => setIsDragging(false)}
        onClick={() => {
          if (isMentalInteractive && !hideControls && mmState) {
            const next = mmState.stepIdx >= mmState.maxIdx ? 0 : mmState.stepIdx + 1;
            setMentalStep(next);
          }
        }}
      >
        <svg
          ref={svgRef}
          className="ca-svg"
          viewBox={isNegInteractive || isMentalInteractive ? '0 0 320 124' : '0 0 320 96'}
          direction="ltr"
          role="img"
          aria-hidden="true"
        />
      </div>

      {/* Mental Multiplication Interactive Stepper Controls */}
      {isMentalInteractive && !hideControls && mmState ? (
        <div className="ca-ctrl-bar">
          <button
            type="button"
            className="ca-ctrl-btn"
            disabled={mmState.stepIdx <= 0}
            onClick={() => setMentalStep(mmState.stepIdx - 1)}
          >
            السابق
          </button>

          <div className="ca-ctrl-readout is-pos" aria-live="polite">
            {mode === 'split_double' || mode === 'split_half' ? (
              <>
                <span>
                  {['العدد الكلي', 'التجزئة', mode === 'split_half' ? 'التنصيف والجمع' : 'المضاعفة والجمع'][
                    mmState.stepIdx
                  ] || ''}
                </span>
                <BidiNumber value={`${mmState.stepIdx + 1} / 3`} />
              </>
            ) : (
              (() => {
                const steps =
                  Array.isArray(cfg.steps) && cfg.steps.length ? cfg.steps : [['35', '16'], ['70', '8']];
                const curPair = steps[mmState.stepIdx] || steps[0];
                return (
                  <>
                    <span>المساحة:</span>
                    <BidiNumber value={`${curPair[0]} × ${curPair[1]}`} />
                  </>
                );
              })()
            )}
          </div>

          <button
            type="button"
            className="ca-ctrl-btn is-primary"
            onClick={() => setMentalStep(mmState.stepIdx >= mmState.maxIdx ? 0 : mmState.stepIdx + 1)}
          >
            {mmState.stepIdx >= mmState.maxIdx ? (
              <span>من البداية</span>
            ) : mode === 'dh_balance' ? (
              <>
                <span>طبّق</span>
                <BidiNumber value="÷2 · ×2" />
              </>
            ) : (
              <span>الخطوة التالية</span>
            )}
          </button>
        </div>
      ) : null}

      {/* Negative Numbers Interactive Simulators */}
      {isNegInteractive && negState ? (
        hideHeader && isLive ? (
          <div className="ca-drag-hint">
            {mode === 'sea' || mode === 'tower' || mode === 'lift' || mode === 'elevator'
              ? 'اسحب أو اضغط داخل المشهد عموديًا لتغيير المقدار مباشرة'
              : 'اسحب أو اضغط داخل المشهد أفقيًا لتغيير المقدار مباشرة'}
          </div>
        ) : mode === 'shift' ? (
          (() => {
            const total = Math.max(1, typeof cfg.steps === 'number' ? cfg.steps : 8);
            const start = Number(cfg.start !== undefined ? cfg.start : 3);
            const crossed = start - negState.hop < 0;
            const cls = crossed ? 'is-neg' : negState.hop === 0 ? 'is-pos' : 'is-zero';
            return (
              <div className="ca-ctrl-bar">
                <button
                  type="button"
                  className="ca-ctrl-btn is-neg"
                  onClick={() => {
                    const prev = negState.hop;
                    const next = prev >= total ? 1 : prev + 1;
                    setNegState((s) => (s ? { ...s, tweenFrom: prev >= total ? 0 : prev, hop: next } : s));
                  }}
                >
                  <span>قفزة</span>
                  <BidiNumber value="−1" />
                </button>
                <div className={`ca-ctrl-readout ${cls}`} aria-live="polite">
                  <span>الخطوات:</span>
                  <BidiNumber value={`${negState.hop} / ${total}`} />
                </div>
                <button
                  type="button"
                  className="ca-ctrl-btn is-primary"
                  onClick={() => {
                    setNegState((s) =>
                      s
                        ? {
                            ...s,
                            tweenFrom: s.hop >= total ? total : s.hop,
                            hop: s.hop >= total ? 0 : total,
                          }
                        : s,
                    );
                  }}
                >
                  {negState.hop >= total ? 'من البداية' : 'شغّل الكل'}
                </button>
              </div>
            );
          })()
        ) : mode === 'line_sym' ? (
          <div className="ca-ctrl-bar">
            <button
              type="button"
              className="ca-ctrl-btn is-pos"
              disabled={negState.val >= 6}
              onClick={() => setNegValueSmooth(negState.val + 1)}
            >
              أبعد عن 0
            </button>
            <div
              className={`ca-ctrl-readout ${negState.val === 0 ? 'is-zero' : 'is-pos'}`}
              aria-live="polite"
            >
              {negState.val === 0 ? (
                <>
                  <span>الصفر محايد:</span>
                  <BidiNumber value={0} />
                </>
              ) : (
                <>
                  <span>التناظر:</span>
                  <BidiNumber value={`−${negState.val}`} />
                  <span>مقابل</span>
                  <BidiNumber value={`+${negState.val}`} />
                </>
              )}
            </div>
            <button
              type="button"
              className="ca-ctrl-btn is-neg"
              disabled={negState.val <= 0}
              onClick={() => setNegValueSmooth(negState.val - 1)}
            >
              أقرب للصفر
            </button>
          </div>
        ) : (
          (() => {
            const labels = getNegModeLabels(mode, negState.val);
            const pol = negState.val < 0 ? 'is-neg' : negState.val > 0 ? 'is-pos' : 'is-zero';
            return (
              <div className="ca-ctrl-bar">
                <button
                  type="button"
                  className="ca-ctrl-btn is-pos"
                  disabled={negState.val >= bounds.max}
                  onClick={() => setNegValueSmooth(negState.val + bounds.step)}
                >
                  {labels.up}
                </button>
                <div className={`ca-ctrl-readout ${pol}`} aria-live="polite">
                  <span>{labels.polWord}:</span>
                  <BidiNumber value={formatSignedBadge(negState.val, labels.unit)} />
                </div>
                <button
                  type="button"
                  className="ca-ctrl-btn is-neg"
                  disabled={negState.val <= bounds.min}
                  onClick={() => setNegValueSmooth(negState.val - bounds.step)}
                >
                  {labels.down}
                </button>
              </div>
            );
          })()
        )
      ) : null}
    </div>
  );
}
