import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface LessonLayoutProps {
  id?: string;
  ready?: boolean;
  ariaLabel: string;
  header: ReactNode;
  children: ReactNode;
  footer: ReactNode;
  overlay?: ReactNode;
  className?: string;
  stageClassName?: string;
}

/**
 * Unified 3-Zone Mobile-First Lesson Architecture (`header` -> flexible centered `stage` -> anchored `footer`).
 * Uses `100dvh` with safe areas, keeps Primary CTA pinned inside view across all screen sizes,
 * and falls back smoothly to internal middle scrolling only on compact/landscape screens.
 */
export function LessonLayout({
  id,
  ready = true,
  ariaLabel,
  header,
  children,
  footer,
  overlay,
  className,
  stageClassName,
}: LessonLayoutProps) {
  return (
    <div
      id={id}
      data-g1-ready={ready ? 'true' : 'false'}
      aria-label={ariaLabel}
      className={cn(
        'relative flex h-[100dvh] min-h-[100dvh] w-full flex-col overflow-hidden bg-[var(--canvas-desk)] text-[var(--ink-dark)]',
        className,
      )}
    >
      {header}

      <main
        className={cn(
          'flex-1 min-h-0 overflow-y-auto overflow-x-clip overscroll-contain',
          'px-3 py-2 sm:px-5 sm:py-4',
        )}
      >
        <div
          className={cn(
            'mx-auto flex min-h-full w-full max-w-3xl flex-col justify-center',
            stageClassName,
          )}
        >
          {children}
        </div>
      </main>

      {footer}
      {overlay}
    </div>
  );
}
