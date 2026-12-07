import { Compass, Map as MapIcon, PlayCircle, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { GradeUnitCardModel } from '../../data/gradeUnitsData';
import type { GradeWorldThemeKey } from '../../data/gradeWorldsData';
import { GradeWorldArtwork } from '../grades/GradeWorldArtwork';
import { UnitProgressBar } from './UnitProgressBar';

export interface FeaturedUnitCardProps {
  unit: GradeUnitCardModel;
  onOpenMap: (unit: GradeUnitCardModel) => void;
  onResumeLesson?: (unit: GradeUnitCardModel) => void;
  className?: string;
}

const FEATURED_THEME: Record<
  GradeWorldThemeKey,
  {
    border: string;
    badge: string;
    title: string;
    primaryBtn: string;
    secondaryBtn: string;
  }
> = {
  emerald: {
    border: 'border-[var(--jw-grade-emerald-border)]',
    badge: 'bg-[var(--jw-emerald-tint)] text-[var(--jw-grade-emerald-title)] border-[rgba(11,96,73,0.2)]',
    title: 'text-[var(--jw-grade-emerald-title)]',
    primaryBtn:
      'bg-[var(--jw-grade-emerald-btn)] text-white shadow-[0_4px_0_0_var(--jw-grade-emerald-btn-shadow)] active:shadow-[0_1px_0_0_var(--jw-grade-emerald-btn-shadow)]',
    secondaryBtn:
      'border-[rgba(11,96,73,0.24)] bg-[var(--jw-ivory)] text-[var(--jw-grade-emerald-title)] hover:bg-[var(--jw-emerald-tint)]',
  },
  petra: {
    border: 'border-[var(--jw-grade-petra-border)]',
    badge: 'bg-[#fdf1e6] text-[var(--jw-grade-petra-title)] border-[rgba(154,69,12,0.2)]',
    title: 'text-[var(--jw-grade-petra-title)]',
    primaryBtn:
      'bg-[var(--jw-grade-petra-btn)] text-white shadow-[0_4px_0_0_var(--jw-grade-petra-btn-shadow)] active:shadow-[0_1px_0_0_var(--jw-grade-petra-btn-shadow)]',
    secondaryBtn:
      'border-[rgba(154,69,12,0.24)] bg-[var(--jw-ivory)] text-[var(--jw-grade-petra-title)] hover:bg-[#fdf1e6]',
  },
  jerash: {
    border: 'border-[rgba(152,96,13,0.22)]',
    badge: 'bg-[#fcf4df] text-[#875309] border-[rgba(152,96,13,0.2)]',
    title: 'text-[#875309]',
    primaryBtn:
      'bg-[#98600d] text-white shadow-[0_4px_0_0_#613a04] active:shadow-[0_1px_0_0_#613a04]',
    secondaryBtn: 'border-[rgba(152,96,13,0.24)] bg-[var(--jw-ivory)] text-[#875309]',
  },
  amman: {
    border: 'border-[rgba(15,93,132,0.22)]',
    badge: 'bg-[#e8f4fb] text-[#0c4a69] border-[rgba(15,93,132,0.2)]',
    title: 'text-[#0c4a69]',
    primaryBtn:
      'bg-[#0f5d84] text-white shadow-[0_4px_0_0_#093b54] active:shadow-[0_1px_0_0_#093b54]',
    secondaryBtn: 'border-[rgba(15,93,132,0.24)] bg-[var(--jw-ivory)] text-[#0c4a69]',
  },
  karak: {
    border: 'border-[rgba(65,83,107,0.22)]',
    badge: 'bg-[#edf0f5] text-[#314054] border-[rgba(65,83,107,0.2)]',
    title: 'text-[#314054]',
    primaryBtn:
      'bg-[#41536b] text-white shadow-[0_4px_0_0_#283444] active:shadow-[0_1px_0_0_#283444]',
    secondaryBtn: 'border-[rgba(65,83,107,0.24)] bg-[var(--jw-ivory)] text-[#314054]',
  },
  rum: {
    border: 'border-[rgba(158,71,15,0.22)]',
    badge: 'bg-[#fdf1e6] text-[#843a0a] border-[rgba(158,71,15,0.2)]',
    title: 'text-[#843a0a]',
    primaryBtn:
      'bg-[#9e470f] text-white shadow-[0_4px_0_0_#672b05] active:shadow-[0_1px_0_0_#672b05]',
    secondaryBtn: 'border-[rgba(158,71,15,0.24)] bg-[var(--jw-ivory)] text-[#843a0a]',
  },
};

/**
 * Prominent Spotlight Card for the active/current unit of the chosen grade.
 * Combines Jordanian adventure artwork, unit title, progress bar, and unified
 * start/resume action without a separate top-of-page resume banner.
 */
export function FeaturedUnitCard({
  unit,
  onOpenMap,
  onResumeLesson,
  className,
}: FeaturedUnitCardProps) {
  const theme = FEATURED_THEME[unit.themeKey] ?? FEATURED_THEME.emerald;
  const hasDirectResume = Boolean(
    unit.status === 'in_progress' && unit.resumeRoutePath && onResumeLesson,
  );
  const PrimaryIcon = unit.status === 'completed' ? RotateCcw : PlayCircle;

  const handlePrimaryAction = () => {
    if (hasDirectResume && onResumeLesson) {
      onResumeLesson(unit);
      return;
    }
    onOpenMap(unit);
  };

  return (
    <article
      data-featured-unit={unit.unitId}
      className={cn(
        'group jw-grade-world-card overflow-hidden rounded-[24px] border-2 p-3 sm:p-4',
        theme.border,
        className,
      )}
    >
      <div className="flex flex-col gap-3.5 md:grid md:grid-cols-12 md:items-center md:gap-5">
        {/* Jordanian Adventure Artwork: tapping opens the Unit Adventure Map */}
        <button
          type="button"
          onClick={() => onOpenMap(unit)}
          aria-label={`افتح مسار ${unit.fullTitle}`}
          className="block w-full overflow-hidden rounded-[18px] text-start cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] md:col-span-6"
        >
          <GradeWorldArtwork
            artworkKey={unit.artworkKey}
            themeKey={unit.themeKey}
            alt={unit.artworkAlt}
            priority
          />
        </button>

        {/* Focused Unit Identity, Single Progress Bar & Unified Action */}
        <div className="flex min-w-0 flex-col gap-3 px-0.5 md:col-span-6">
          <div className="space-y-1.5">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold',
                theme.badge,
              )}
            >
              <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{unit.unitNumberLabel}</span>
            </span>

            <h2
              className={cn(
                'font-[family-name:var(--font-heading)] text-[length:var(--text-xl)] sm:text-[length:var(--text-2xl)] font-extrabold leading-snug',
                theme.title,
              )}
            >
              {unit.title}
            </h2>

            {hasDirectResume && unit.resumeLessonTitle ? (
              <p
                data-resume-cue="true"
                className="truncate text-xs sm:text-sm font-bold text-[var(--ink-slate)]"
              >
                آخر نشاط: {unit.resumeLessonTitle}
              </p>
            ) : null}
          </div>

          <UnitProgressBar
            value={unit.pct}
            themeKey={unit.themeKey}
            label={`نسبة إنجاز ${unit.fullTitle}`}
          />

          <div className="flex flex-col gap-2 pt-0.5 sm:flex-row">
            <button
              type="button"
              data-featured-unit-cta="true"
              data-cta-mode={hasDirectResume ? 'resume' : 'map'}
              onClick={handlePrimaryAction}
              className={cn(
                'jw-grade-action-btn flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm sm:text-base font-extrabold cursor-pointer',
                'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
                theme.primaryBtn,
              )}
            >
              <PrimaryIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{unit.actionLabel}</span>
            </button>

            {hasDirectResume ? (
              <button
                type="button"
                data-open-unit-map={unit.unitId}
                onClick={() => onOpenMap(unit)}
                className={cn(
                  'inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 rounded-2xl border-2 px-4 py-2.5 text-sm font-extrabold transition-colors cursor-pointer',
                  'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
                  theme.secondaryBtn,
                )}
              >
                <MapIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>مسار الدروس</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
