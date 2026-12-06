import { motion } from 'motion/react';
import { Progress } from 'radix-ui';
import { cn } from '@/lib/utils';

export interface ProgressBarProps {
  value: number;
  label?: string;
  accent?: string;
  showValueText?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  trackId?: string;
  fillId?: string;
}

/**
 * Accessible Radix Progress + Motion animated progress bar (`[0, 100]` clamped)
 * with child-friendly inner sheen and tabular percentage numerals.
 */
export function ProgressBar({
  value,
  label = 'نسبة التقدّم',
  accent = 'var(--brand-primary)',
  showValueText = false,
  size = 'md',
  className,
  trackId,
  fillId,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  const heightCls = size === 'sm' ? 'h-2.5' : size === 'lg' ? 'h-4' : 'h-3';

  return (
    <div className={cn('w-full', className)}>
      {showValueText ? (
        <div className="mb-1.5 flex items-center justify-between text-[var(--text-xs)] font-bold text-[var(--muted)]">
          <span>{label}</span>
          <bdi dir="ltr" className="tabular-nums text-[var(--ink-dark)]">
            {clamped}%
          </bdi>
        </div>
      ) : null}

      <Progress.Root
        id={trackId}
        value={clamped}
        max={100}
        aria-label={label}
        className={cn(
          'relative w-full overflow-hidden rounded-[var(--radius-pill)] border border-[var(--border-muted)] bg-[var(--surface-subtle)]',
          heightCls,
        )}
      >
        <Progress.Indicator asChild>
          <motion.div
            id={fillId}
            className="relative h-full overflow-hidden rounded-[var(--radius-pill)]"
            style={{ backgroundColor: accent }}
            initial={false}
            animate={{ width: `${clamped}%` }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-1.5 top-[2px] h-[3px] rounded-full bg-white/30"
            />
          </motion.div>
        </Progress.Indicator>
      </Progress.Root>
    </div>
  );
}
