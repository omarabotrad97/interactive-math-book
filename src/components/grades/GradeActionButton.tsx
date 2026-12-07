import type { MouseEvent } from 'react';
import { Lock, PlayCircle, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { GradePortalStatus, GradeWorldThemeKey } from '../../data/gradeWorldsData';

export interface GradeActionButtonProps {
  gradeId: string;
  label: string;
  status: GradePortalStatus;
  themeKey: GradeWorldThemeKey;
  onClick: (e: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
}

const BTN_STYLES: Record<GradeWorldThemeKey, string> = {
  emerald:
    'bg-[var(--jw-grade-emerald-btn)] text-white shadow-[0_4px_0_0_var(--jw-grade-emerald-btn-shadow)] active:shadow-[0_1px_0_0_var(--jw-grade-emerald-btn-shadow)]',
  petra:
    'bg-[var(--jw-grade-petra-btn)] text-white shadow-[0_4px_0_0_var(--jw-grade-petra-btn-shadow)] active:shadow-[0_1px_0_0_var(--jw-grade-petra-btn-shadow)]',
  jerash:
    'bg-[#98600d] text-white shadow-[0_4px_0_0_#613a04] active:shadow-[0_1px_0_0_#613a04]',
  amman:
    'bg-[#0f5d84] text-white shadow-[0_4px_0_0_#093b54] active:shadow-[0_1px_0_0_#093b54]',
  karak:
    'bg-[#41536b] text-white shadow-[0_4px_0_0_#283444] active:shadow-[0_1px_0_0_#283444]',
  rum:
    'bg-[#9e470f] text-white shadow-[0_4px_0_0_#672b05] active:shadow-[0_1px_0_0_#672b05]',
};

/**
 * Prominent game-style CTA button inside `GradeWorldCard` preserving test hooks
 * (`id="duo-grade-btn-*"` and `data-open-grade`) cleanly.
 */
export function GradeActionButton({
  gradeId,
  label,
  status,
  themeKey,
  onClick,
  className,
}: GradeActionButtonProps) {
  const isDisabled = status === 'unavailable';
  const IconComp = isDisabled ? Lock : status === 'completed' ? RotateCcw : PlayCircle;

  return (
    <button
      id={`duo-grade-btn-${gradeId}`}
      type="button"
      disabled={isDisabled}
      data-open-grade={gradeId}
      onClick={onClick}
      className={cn(
        'jw-grade-action-btn flex w-full min-h-[48px] sm:min-h-[52px] items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm sm:text-base font-extrabold cursor-pointer',
        'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
        isDisabled
          ? 'bg-[#b5c2bc] text-[#283630] shadow-none cursor-not-allowed'
          : BTN_STYLES[themeKey] ?? BTN_STYLES.emerald,
        className,
      )}
    >
      <IconComp className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
