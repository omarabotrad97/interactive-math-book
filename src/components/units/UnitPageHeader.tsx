import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { GradeWorldThemeKey } from '../../data/gradeWorldsData';

export interface UnitPageHeaderProps {
  gradeTitle: string;
  themeKey: GradeWorldThemeKey;
  onBack: () => void;
}

const TITLE_ACCENT: Record<GradeWorldThemeKey, string> = {
  emerald: 'text-[var(--jw-grade-emerald-title)]',
  petra: 'text-[var(--jw-grade-petra-title)]',
  jerash: 'text-[#875309]',
  amman: 'text-[#0c4a69]',
  karak: 'text-[#314054]',
  rum: 'text-[#843a0a]',
};

/**
 * Compact minimalist top header for `GradeUnitsPage`:
 * renders strictly a >= 44px Back-to-Grades button and the active Grade title
 * without duplicating bottom navigation actions or repeating summary counters.
 */
export function UnitPageHeader({
  gradeTitle,
  themeKey,
  onBack,
}: UnitPageHeaderProps) {
  return (
    <header className="sticky top-0 z-20 w-full border-b border-[rgba(11,96,73,0.12)] bg-[rgba(255,252,245,0.92)] backdrop-blur-sm">
      <div className="mx-auto flex h-14 sm:h-16 w-full max-w-4xl items-center justify-between gap-2 px-3 sm:px-5">
        <button
          type="button"
          onClick={onBack}
          data-back-to-grades="true"
          aria-label="العودة لاختيار الصف"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-[rgba(11,96,73,0.18)] bg-[var(--jw-ivory)] px-3.5 text-xs sm:text-sm font-extrabold text-[var(--jw-emerald-dark)] shadow-xs transition-colors hover:bg-[var(--jw-emerald-tint)] active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]"
        >
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>الصفوف</span>
        </button>

        <span
          data-selected-grade-title="true"
          className={cn(
            'min-w-0 truncate font-[family-name:var(--font-heading)] text-base sm:text-lg font-extrabold',
            TITLE_ACCENT[themeKey] ?? TITLE_ACCENT.emerald,
          )}
        >
          {gradeTitle}
        </span>

        {/* Visual balance spacer matching back button width on larger screens */}
        <span aria-hidden="true" className="hidden sm:block w-[84px] shrink-0" />
      </div>
    </header>
  );
}
