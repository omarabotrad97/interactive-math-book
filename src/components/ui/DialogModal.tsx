import type { ReactNode } from 'react';
import { Dialog } from 'radix-ui';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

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
 * Accessible Radix Dialog modal / bottom-sheet with RTL DirectionProvider support,
 * focus trapping, Escape dismissal, and >= 44px sticky header close button.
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
  const isSheet = variant === 'sheet';

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && dismissible) {
          onClose();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay
          className={cn(
            'fixed inset-0 z-[1200] bg-[rgba(16,40,32,0.48)] backdrop-blur-[3px]',
            'transition-opacity duration-[var(--dur-fast)]',
          )}
        />
        <div
          className={cn(
            'fixed inset-0 z-[1210] flex justify-center overflow-y-auto pointer-events-none',
            isSheet ? 'items-end p-0 sm:items-center sm:p-4' : 'items-center p-3 sm:p-5',
          )}
        >
          <Dialog.Content
            onEscapeKeyDown={(e) => {
              if (!dismissible) e.preventDefault();
            }}
            onPointerDownOutside={(e) => {
              if (!dismissible) e.preventDefault();
            }}
            onInteractOutside={(e) => {
              if (!dismissible) e.preventDefault();
            }}
            className={cn(
              'pointer-events-auto relative flex w-full flex-col overflow-hidden bg-[var(--surface-card)] text-[var(--ink-dark)] border-2 border-[var(--border-neutral)] outline-none',
              isSheet
                ? `max-h-[88dvh] rounded-t-[var(--radius-2xl)] sm:rounded-[var(--radius-xl)] shadow-[var(--shadow-sheet)] ${maxWidthClass}`
                : `max-h-[90dvh] rounded-[var(--radius-xl)] shadow-[var(--shadow-md)] ${maxWidthClass}`,
            )}
          >
            <header className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-[var(--border-muted)] bg-[var(--surface-card)] px-4 py-3.5 sm:px-5">
              <div className="min-w-0">
                <Dialog.Title className="font-[family-name:var(--font-heading)] text-[var(--text-xl)] font-bold text-[var(--ink-dark)] leading-snug">
                  {title}
                </Dialog.Title>
                {subtitle ? (
                  <Dialog.Description className="mt-0.5 text-[var(--text-sm)] text-[var(--muted)]">
                    {subtitle}
                  </Dialog.Description>
                ) : (
                  <Dialog.Description className="sr-only">{title}</Dialog.Description>
                )}
              </div>

              {dismissible ? (
                <Dialog.Close asChild>
                  <button
                    type="button"
                    aria-label="إغلاق النافذة"
                    className="inline-flex min-h-[var(--touch-min)] min-w-[var(--touch-min)] shrink-0 items-center justify-center rounded-[var(--radius-sm)] border-2 border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--ink)] transition-colors hover:bg-[var(--surface-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
                  >
                    <X className="h-[18px] w-[18px]" aria-hidden="true" />
                  </button>
                </Dialog.Close>
              ) : null}
            </header>

            <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5">{children}</div>

            {footer ? (
              <footer className="sticky bottom-0 z-10 border-t border-[var(--border-muted)] bg-[var(--surface-muted)] px-4 py-3 sm:px-5">
                {footer}
              </footer>
            ) : null}
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
