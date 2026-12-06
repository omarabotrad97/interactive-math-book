import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useTutorStore } from '../../stores/useTutorStore';
import { BottomTabs } from './BottomTabs';
import { HudHeader } from './HudHeader';

export interface AppLayoutProps {
  children: ReactNode;
  className?: string;
  hideFooter?: boolean;
}

/**
 * Unified RTL Mobile-First Application Layout wrapping catalog & map pages with
 * sticky HUD header, responsive thumb-zone bottom tabs / desktop side rail,
 * safe-area spacing, and non-overlapping SmartTeacher side space on desktop.
 */
export function AppLayout({ children, className, hideFooter = false }: AppLayoutProps) {
  const tutorOpen = useTutorStore((s) => s.isOpen);

  return (
    <div
      className={cn(
        'min-h-[100dvh] bg-[var(--canvas-desk)] text-[var(--ink-dark)]',
        'lg:ps-[232px] lg:transition-[padding-inline-end] lg:duration-[var(--dur-normal)] lg:ease-[var(--ease-out)]',
        tutorOpen && 'lg:pe-[420px]',
        className,
      )}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-[2000] focus:rounded-[var(--radius-sm)] focus:bg-[var(--brand-primary)] focus:px-4 focus:py-2 focus:text-white focus:font-bold"
      >
        انتقل إلى المحتوى الرئيسي
      </a>

      <HudHeader />

      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl px-3 pt-3 pb-[calc(5.25rem+var(--safe-bottom))] sm:px-5 sm:pt-4 lg:pb-10"
      >
        {children}

        {!hideFooter ? (
          <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-muted)] pt-4 text-[var(--text-xs)] text-[var(--muted)]">
            <span>صُمّم للتعلّم بالمحاولة والاكتشاف · يُحفظ التقدم تلقائيًا</span>
            <span>تقرير مهارات · شهادة تفوق · معلم ذكي</span>
          </footer>
        ) : null}
      </main>

      <BottomTabs />
    </div>
  );
}
