import { type ReactNode } from 'react';
import { useTutorStore } from '../../stores/useTutorStore';
import { BottomTabs } from './BottomTabs';
import { HudHeader } from './HudHeader';

export interface AppShellProps {
  children: ReactNode;
}

/**
 * Primary RTL Mobile-First Application Chrome wrapping migrated React views with
 * sticky HUD and responsive bottom tabs / desktop side rail.
 */
export function AppShell({ children }: AppShellProps) {
  const tutorOpen = useTutorStore((s) => s.isOpen);

  return (
    <div
      className={[
        'min-h-[100dvh] bg-[var(--canvas-desk)] text-[var(--ink-dark)] lg:ps-[230px] transition-[padding] duration-200',
        tutorOpen ? 'lg:pe-[448px]' : '',
      ]
        .filter(Boolean)
        .join(' ')}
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
        className="mx-auto w-full max-w-6xl px-3 pt-3 pb-24 sm:px-5 sm:pt-4 lg:pb-10"
      >
        {children}

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-muted)] pt-4 text-[var(--text-xs)] text-[var(--muted)]">
          <span>صُمّم للتعلّم بالمحاولة والاكتشاف · يُحفظ التقدم تلقائيًا</span>
          <span>تقرير مهارات · شهادة تفوق · معلم ذكي</span>
        </footer>
      </main>

      <BottomTabs />
    </div>
  );
}
