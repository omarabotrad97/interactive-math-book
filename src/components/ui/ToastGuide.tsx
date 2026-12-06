import { AnimatePresence, motion } from 'motion/react';
import { useAudioFeedback } from '../../hooks/useAudioFeedback';
import { useToastStore } from '../../stores/useToastStore';
import { Icon } from './Icon';

/**
 * Floating educational guide toast replacing imperative `#guide` DOM mutations.
 */
export function ToastGuide() {
  const visible = useToastStore((s) => s.visible);
  const message = useToastStore((s) => s.message);
  const tone = useToastStore((s) => s.tone);
  const hideGuide = useToastStore((s) => s.hideGuide);
  const { speakText } = useAudioFeedback();

  const borderTone =
    tone === 'success'
      ? 'border-[var(--success-border)] bg-[var(--success-wash)]'
      : tone === 'warning'
        ? 'border-[var(--warn-border)] bg-[var(--warn-wash)]'
        : 'border-[var(--brand-primary-border)] bg-[var(--surface-card)]';

  return (
    <AnimatePresence>
      {visible && message ? (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ y: 20, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 16, opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className={[
            'fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom,0px)+76px)] z-[1100] mx-auto flex max-w-xl items-center gap-3 rounded-[var(--radius-panel)] border px-3.5 py-2.5 shadow-[var(--shadow-md)] sm:bottom-6',
            borderTone,
          ].join(' ')}
        >
          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary-tint)]"
          >
            <Icon name="owl" size={28} />
          </span>

          <p className="min-w-0 flex-1 text-[var(--text-sm)] font-semibold leading-snug text-[var(--ink-dark)]">
            {message}
          </p>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => speakText(message)}
              aria-label="اقرأ الإشعار بصوت"
              className="inline-flex min-h-[var(--touch-min)] min-w-[var(--touch-min)] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-card)] text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-primary-tint)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
            >
              <Icon name="speaker" size={18} />
            </button>
            <button
              type="button"
              onClick={hideGuide}
              aria-label="إغلاق الإشعار"
              className="inline-flex min-h-[var(--touch-min)] min-w-[var(--touch-min)] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-card)] text-[var(--muted)] transition-colors hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
            >
              <Icon name="close" size={16} />
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
