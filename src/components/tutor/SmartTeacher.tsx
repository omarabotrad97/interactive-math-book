import { MessageCircle, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { useTutorStore } from '../../stores/useTutorStore';
import { Icon } from '../ui/Icon';
import { AiTutorDrawer } from './AiTutorDrawer';

export interface SmartTeacherBubbleProps {
  message: string;
  title?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

/**
 * Compact, child-friendly owl speech bubble presenting short calm instructions
 * beside or above lesson stages without obscuring interactive content.
 */
export function SmartTeacherBubble({
  message,
  title = 'المعلم الذكي',
  actionLabel = 'اسأل المعلم',
  onAction,
  className,
}: SmartTeacherBubbleProps) {
  const openTutor = useTutorStore((s) => s.openTutor);

  return (
    <motion.aside
      aria-label="إرشاد المعلم الذكي"
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'flex items-center gap-2.5 rounded-[var(--radius-card)] border-2 border-[var(--brand-primary-border)] bg-[var(--surface-card)] px-3 py-2 shadow-[var(--shadow-xs)]',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)]"
      >
        <Icon name="owl" size={26} />
      </span>

      <div className="min-w-0 flex-1">
        <span className="sr-only">{title}: </span>
        <p className="text-[var(--text-sm)] font-bold leading-snug text-[var(--ink-dark)]">
          {message}
        </p>
      </div>

      <button
        type="button"
        onClick={() => (onAction ? onAction() : openTutor('hint'))}
        aria-label={actionLabel}
        className="inline-flex min-h-[var(--touch-min)] shrink-0 items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] px-3 text-[var(--text-xs)] font-extrabold text-[var(--brand-primary-dark)] hover:bg-[var(--brand-primary-tint-deep)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
      >
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">{actionLabel}</span>
        <MessageCircle className="h-3.5 w-3.5 sm:hidden" aria-hidden="true" />
      </button>
    </motion.aside>
  );
}

/**
 * Primary SmartTeacher wrapper component rendering the non-blocking drawer (`AiTutorDrawer`)
 * or inline compact speech-bubble mode (`mode="bubble"`).
 */
export function SmartTeacher(
  props:
    | { mode?: 'drawer' }
    | ({ mode: 'bubble' } & SmartTeacherBubbleProps),
) {
  if (props.mode === 'bubble') {
    const { mode: _ignored, ...rest } = props;
    return <SmartTeacherBubble {...rest} />;
  }
  return <AiTutorDrawer />;
}
