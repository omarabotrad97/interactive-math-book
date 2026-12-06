import { motion } from 'motion/react';

export interface ProgressBarProps {
  value: number;
  label?: string;
  accent?: string;
  showValueText?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Honest accessibility-compliant progress bar (`value` clamped to `[0, 100]`,
 * exact fill width matching completed steps without artificial inflation).
 */
export function ProgressBar({
  value,
  label = 'نسبة التقدّم',
  accent = 'var(--brand-primary)',
  showValueText = false,
  size = 'md',
  className = '',
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  const heightCls = size === 'sm' ? 'h-2' : 'h-2.5';

  return (
    <div className={`w-full ${className}`.trim()}>
      {showValueText ? (
        <div className="mb-1.5 flex items-center justify-between text-[var(--text-xs)] font-bold text-[var(--muted)]">
          <span>{label}</span>
          <bdi dir="ltr" className="tabular-nums text-[var(--ink-dark)]">
            {clamped}%
          </bdi>
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        className={`w-full overflow-hidden rounded-[var(--radius-pill)] bg-[var(--surface-subtle)] border border-[var(--border-muted)] ${heightCls}`}
      >
        <motion.div
          className="h-full rounded-[var(--radius-pill)]"
          style={{ backgroundColor: accent }}
          initial={false}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </div>
  );
}
