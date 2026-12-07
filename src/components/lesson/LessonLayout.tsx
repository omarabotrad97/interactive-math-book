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
  fillHeight = false,
  mainClassName,
}: LessonLayoutProps & { fillHeight?: boolean; mainClassName?: string }) {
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
          fillHeight
            ? 'flex flex-col px-2.5 py-1.5 sm:px-5 sm:py-2.5'
            : 'px-3 py-2 sm:px-5 sm:py-4',
          mainClassName,
        )}
      >
        <div
          className={cn(
            'mx-auto flex w-full flex-col',
            fillHeight
              ? 'flex-1 min-h-0 [@media(min-height:441px)]:h-full max-w-4xl lg:max-w-5xl justify-start'
              : 'min-h-full max-w-3xl justify-center',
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
