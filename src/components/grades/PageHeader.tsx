import { Settings } from 'lucide-react';
import { useModalStore } from '../../stores/useModalStore';
import { BookBrandMark } from '../shell/BookBrandMark';

/**
 * Sleek minimalist top bar for the Grade World Selection portal:
 * displays site logo & Arabic title on start and an accessible >= 44px settings button on end.
 */
export function PageHeader() {
  const openMore = useModalStore((s) => s.openMore);

  return (
    <header className="w-full border-b border-[rgba(11,96,73,0.1)] bg-[rgba(255,252,245,0.88)] backdrop-blur-sm">
      <div className="mx-auto flex h-14 sm:h-16 max-w-5xl items-center justify-between gap-3 px-3 sm:px-5">
        <div className="flex items-center gap-2.5 min-w-0 lg:invisible">
          <BookBrandMark size={38} />
          <span className="truncate font-[family-name:var(--font-heading)] text-[length:var(--text-lg)] sm:text-[length:var(--text-xl)] font-extrabold text-[var(--jw-emerald-dark)]">
            رحلة الرياضيات
          </span>
        </div>

        <button
          type="button"
          onClick={() => openMore()}
          aria-label="الإعدادات والمزيد"
          className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[rgba(11,96,73,0.16)] bg-[var(--jw-ivory)] text-[var(--jw-emerald-dark)] shadow-xs transition-colors hover:bg-[var(--jw-emerald-tint)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]"
        >
          <Settings className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
