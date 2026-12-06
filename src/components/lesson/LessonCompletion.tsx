import { ArrowLeft, RotateCcw, Sparkles, Star, Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { BidiNumber } from '../ui/BidiNumber';
import { PrimaryButton, SecondaryButton } from '../ui/Buttons';

export interface LessonCompletionProps {
  title?: string;
  subtitle?: string;
  stars?: 1 | 2 | 3;
  xpEarned?: number;
  accuracyPct?: number;
  completedCount?: number;
  totalCount?: number;
  primaryLabel?: string;
  secondaryLabel?: string;
  onContinue: () => void;
  onReplay?: () => void;
  className?: string;
}

/**
 * Celebratory Duolingo-inspired end-of-lesson summary card with stars (1-3),
 * XP reward, accuracy indicator, and clear Primary/Secondary exit actions.
 */
export function LessonCompletion({
  title = 'أحسنت! أتممت النشاط بنجاح',
  subtitle = 'أداء رائع وتركيز مميز في كل خطوة.',
  stars = 3,
  xpEarned = 20,
  accuracyPct = 100,
  completedCount,
  totalCount,
  primaryLabel = 'المتابعة',
  secondaryLabel = 'أعد التدريب',
  onContinue,
  onReplay,
  className,
}: LessonCompletionProps) {
  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.96, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      aria-label="ملخص إتمام الدرس"
      className={cn(
        'mx-auto w-full max-w-lg rounded-[var(--radius-2xl)] border-2 border-[var(--brand-gold-border)] bg-[var(--surface-card)] p-5 sm:p-7 text-center shadow-[var(--shadow-sm)]',
        className,
      )}
    >
      <div className="mx-auto mb-3 inline-flex h-16 w-16 items-center justify-center rounded-[var(--radius-xl)] border-2 border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] text-[var(--brand-gold)]">
        <Trophy className="h-9 w-9" strokeWidth={2} aria-hidden="true" />
      </div>

      {/* 3 Star Meter */}
      <div
        className="mb-3 flex items-center justify-center gap-2"
        aria-label={`${stars} من 3 نجوم`}
      >
        {[1, 2, 3].map((n) => {
          const earned = n <= stars;
          return (
            <Star
              key={n}
              className={cn(
                'h-7 w-7 transition-transform',
                earned
                  ? 'fill-[var(--brand-gold)] text-[var(--brand-gold)] scale-105'
                  : 'text-[var(--border-neutral)]',
              )}
              aria-hidden="true"
            />
          );
        })}
      </div>

      <h2 className="font-[family-name:var(--font-heading)] text-[var(--text-2xl)] font-extrabold text-[var(--ink-dark)] leading-snug">
        {title}
      </h2>
      <p className="mt-1.5 text-[var(--text-sm)] text-[var(--muted)] leading-relaxed">
        {subtitle}
      </p>

      {/* Live Metrics */}
      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        <div className="rounded-[var(--radius-card)] border border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] px-3 py-2.5">
          <span className="inline-flex items-center gap-1 text-[var(--text-lg)] font-extrabold text-[var(--gold-ink)]">
            <Sparkles className="h-4 w-4 text-[var(--brand-gold)]" aria-hidden="true" />
            <BidiNumber value={`+${xpEarned}`} />
          </span>
          <small className="mt-0.5 block text-[var(--text-xs)] font-bold text-[var(--muted)]">
            نقاط مكتسبة
          </small>
        </div>

        <div className="rounded-[var(--radius-card)] border border-[var(--success-border)] bg-[var(--success-wash)] px-3 py-2.5">
          <span className="text-[var(--text-lg)] font-extrabold text-[var(--success-ink)]">
            <BidiNumber value={`${Math.round(accuracyPct)}%`} />
          </span>
          <small className="mt-0.5 block text-[var(--text-xs)] font-bold text-[var(--muted)]">
            دقة الإجابة
          </small>
        </div>

        {typeof completedCount === 'number' && typeof totalCount === 'number' ? (
          <div className="col-span-2 sm:col-span-1 rounded-[var(--radius-card)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-3 py-2.5">
            <span className="text-[var(--text-lg)] font-extrabold text-[var(--ink-dark)]">
              <BidiNumber value={`${completedCount}/${totalCount}`} />
            </span>
            <small className="mt-0.5 block text-[var(--text-xs)] font-bold text-[var(--muted)]">
              الشرائح المكتملة
            </small>
          </div>
        ) : null}
      </div>

      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row-reverse">
        <PrimaryButton
          size="lg"
          fullWidth
          onClick={onContinue}
          endIcon={<ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" />}
        >
          {primaryLabel}
        </PrimaryButton>
        {onReplay ? (
          <SecondaryButton
            size="lg"
            fullWidth
            onClick={onReplay}
            startIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
          >
            {secondaryLabel}
          </SecondaryButton>
        ) : null}
      </div>
    </motion.section>
  );
}
