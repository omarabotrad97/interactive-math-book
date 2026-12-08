import { CheckCircle2, CircleAlert, Info, Lightbulb } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

export type FeedbackTone = 'idle' | 'info' | 'hint' | 'correct' | 'wrong' | 'error';

export interface FeedbackPanelProps {
  id?: string;
  textId?: string;
  iconId?: string;
  tone?: FeedbackTone;
  message?: string;
  title?: string;
  className?: string;
}

const TONE_MAP: Record<Exclude<FeedbackTone, 'idle'>, string> = {
  info: 'border-[var(--action-info-border)] bg-[var(--action-info-wash)] text-[var(--action-info)]',
  hint: 'border-[var(--warn-border)] bg-[var(--warn-wash)] text-[var(--warn-ink)]',
  correct: 'border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)] text-[var(--answer-correct-ink)]',
  wrong: 'border-[var(--answer-wrong-border)] bg-[var(--answer-wrong-bg)] text-[var(--answer-wrong-ink)]',
  error: 'border-[var(--answer-wrong-border)] bg-[var(--answer-wrong-bg)] text-[var(--answer-wrong-ink)]',
};

/**
 * Full-bordered calm educational feedback banner (zero single-sided strip)
 * pairing status icon with concise encouraging guidance.
 */
export function FeedbackPanel({
  id,
  textId,
  iconId,
  tone = 'idle',
  message = '',
  title,
  className,
}: FeedbackPanelProps) {
  if (tone === 'idle' && !message) {
    return (
      <div
        id={id}
        data-tone="idle"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        <span id={iconId} aria-hidden="true" />
        <p id={textId} />
      </div>
    );
  }

  const effectiveTone: Exclude<FeedbackTone, 'idle'> =
    tone === 'idle' ? 'info' : tone;

  const IconComp =
    effectiveTone === 'correct'
      ? CheckCircle2
      : effectiveTone === 'wrong' || effectiveTone === 'error'
        ? CircleAlert
        : effectiveTone === 'hint'
          ? Lightbulb
          : Info;

  return (
    <motion.div
      id={id}
      data-tone={tone}
      role="status"
      aria-live="polite"
      aria-atomic="true"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'flex items-start gap-2.5 rounded-[var(--radius-md)] border-2 px-3.5 py-2.5 text-[length:var(--text-sm)] font-bold leading-snug',
        TONE_MAP[effectiveTone],
        className,
      )}
    >
      <span id={iconId} className="mt-0.5 inline-flex shrink-0" aria-hidden="true">
        <IconComp className="h-5 w-5" strokeWidth={2.2} />
      </span>
      <div className="min-w-0 flex-1">
        {title ? <strong className="block font-extrabold">{title}</strong> : null}
        <p id={textId} className="text-[var(--text-sm)] leading-relaxed">
          {message}
        </p>
      </div>
    </motion.div>
  );
}
