import { useEffect, useId, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Icon } from './Icon';

export interface DialogModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  variant?: 'dialog' | 'sheet';
  maxWidthClass?: string;
  dismissible?: boolean;
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * Accessible modal dialog and mobile bottom-sheet with backdrop blur, Escape dismissal,
 * focus restoration, and >= 44px sticky header close button.
 */
export function DialogModal({
  open,
  onClose,
  title,
  subtitle,
  variant = 'dialog',
  maxWidthClass = 'max-w-lg',
  dismissible = true,
  footer,
  children,
}: DialogModalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      panelRef.current?.focus({ preventScroll: true });
    }, 20);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && dismissible) {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus({ preventScroll: true });
      }
    };
  }, [open, onClose, dismissible]);

  const isSheet = variant === 'sheet';

  return (
    <AnimatePresence>
      {open ? (
        <div
          className={[
            'fixed inset-0 z-[1200] flex justify-center overflow-y-auto bg-[rgba(16,40,32,0.48)] backdrop-blur-[3px]',
            isSheet ? 'items-end p-0 sm:items-center sm:p-4' : 'items-center p-3 sm:p-5',
          ].join(' ')}
          onMouseDown={(e) => {
            if (dismissible && e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={isSheet ? { y: 36, opacity: 0 } : { scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={isSheet ? { y: 24, opacity: 0 } : { scale: 0.97, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={[
              'relative flex w-full flex-col overflow-hidden bg-[var(--surface-card)] text-[var(--ink-dark)] border border-[var(--border-neutral)] outline-none',
              isSheet
                ? `max-h-[88dvh] rounded-t-[var(--radius-2xl)] sm:rounded-[var(--radius-xl)] shadow-[var(--shadow-sheet)] ${maxWidthClass}`
                : `max-h-[90dvh] rounded-[var(--radius-xl)] shadow-[var(--shadow-md)] ${maxWidthClass}`,
            ].join(' ')}
          >
            <header className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-[var(--border-muted)] bg-[var(--surface-card)] px-4 py-3.5 sm:px-5">
              <div className="min-w-0">
                <h2
                  id={titleId}
                  className="font-[family-name:var(--font-heading)] text-[var(--text-xl)] font-bold text-[var(--ink-dark)] leading-snug"
                >
                  {title}
                </h2>
                {subtitle ? (
                  <p className="mt-0.5 text-[var(--text-sm)] text-[var(--muted)]">{subtitle}</p>
                ) : null}
              </div>
              {dismissible ? (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="إغلاق النافذة"
                  className="inline-flex min-h-[var(--touch-min)] min-w-[var(--touch-min)] shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--ink)] transition-colors hover:bg-[var(--surface-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
                >
                  <Icon name="close" size={18} />
                </button>
              ) : null}
            </header>

            <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5">{children}</div>

            {footer ? (
              <footer className="border-t border-[var(--border-muted)] bg-[var(--surface-muted)] px-4 py-3 sm:px-5">
                {footer}
              </footer>
            ) : null}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
