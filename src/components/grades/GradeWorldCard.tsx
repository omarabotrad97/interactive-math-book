import { cn } from '@/lib/utils';
import type { GradeWorldModel, GradeWorldThemeKey } from '../../data/gradeWorldsData';
import { GradeActionButton } from './GradeActionButton';
import { GradeProgressBar } from './GradeProgressBar';
import { GradeRewardBadge } from './GradeRewardBadge';
import { GradeWorldArtwork } from './GradeWorldArtwork';

export interface GradeWorldCardProps {
  grade: GradeWorldModel;
  priority?: boolean;
  onEnter: (grade: GradeWorldModel) => void;
  className?: string;
}

const CARD_THEME: Record<GradeWorldThemeKey, { border: string; title: string }> = {
  emerald: {
    border: 'border-[var(--jw-grade-emerald-border)]',
    title: 'text-[var(--jw-grade-emerald-title)]',
  },
  petra: {
    border: 'border-[var(--jw-grade-petra-border)]',
    title: 'text-[var(--jw-grade-petra-title)]',
  },
  jerash: {
    border: 'border-[rgba(152,96,13,0.22)]',
    title: 'text-[#875309]',
  },
  amman: {
    border: 'border-[rgba(15,93,132,0.22)]',
    title: 'text-[#0c4a69]',
  },
  karak: {
    border: 'border-[rgba(65,83,107,0.22)]',
    title: 'text-[#314054]',
  },
  rum: {
    border: 'border-[rgba(158,71,15,0.22)]',
    title: 'text-[#843a0a]',
  },
};

/**
 * World Portal Card representing each real Grade (`Grade 1`..`Grade 5`+) with a hero 2D
 * Jordanian artwork scene, clear grade & world title, student progress bar, real stars,
 * and full-card tap navigation.
 */
export function GradeWorldCard({
  grade,
  priority = false,
  onEnter,
  className,
}: GradeWorldCardProps) {
  const theme = CARD_THEME[grade.themeKey] ?? CARD_THEME.emerald;
  const isInteractive = grade.status !== 'unavailable';

  const handleCardClick = () => {
    if (!isInteractive) return;
    onEnter(grade);
  };

  return (
    <article
      data-grade-card={grade.gradeId}
      onClick={handleCardClick}
      className={cn(
        'group jw-grade-world-card flex flex-col overflow-hidden rounded-[24px] border-2 p-3 sm:p-3.5',
        theme.border,
        isInteractive ? 'cursor-pointer' : 'opacity-80',
        className,
      )}
    >
      <GradeWorldArtwork
        artworkKey={grade.artworkKey}
        themeKey={grade.themeKey}
        alt={grade.artworkAlt}
        priority={priority}
      />

      <div className="flex flex-1 flex-col justify-between gap-3.5 px-1 pt-3.5 pb-1">
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-2">
            <h2
              className={cn(
                'font-[family-name:var(--font-heading)] text-[length:var(--text-xl)] sm:text-[length:var(--text-xl)] md:text-[length:var(--text-lg)] lg:text-[length:var(--text-2xl)] font-extrabold leading-tight',
                theme.title,
              )}
            >
              {grade.gradeTitle}
            </h2>

            <GradeRewardBadge
              earnedStars={grade.earnedStars}
              maxStars={grade.maxStars}
              status={grade.status}
            />
          </div>

          <p className="text-sm font-bold text-[var(--ink-slate)] leading-snug">
            {grade.worldName}
          </p>
        </div>

        <GradeProgressBar
          value={grade.progress}
          counterLabel={grade.counterLabel}
          themeKey={grade.themeKey}
          label={`تقدم ${grade.gradeTitle}`}
        />

        <GradeActionButton
          gradeId={grade.gradeId}
          label={grade.actionLabel}
          status={grade.status}
          themeKey={grade.themeKey}
          onClick={(e) => {
            e.stopPropagation();
            if (isInteractive) onEnter(grade);
          }}
        />
      </div>
    </article>
  );
}
