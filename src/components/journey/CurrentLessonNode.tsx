import type { JourneyLessonItem } from '../../data/jordanJourneyData';
import { BidiNumber, Icon } from '../ui';

export interface LessonNodeVariantProps {
  lesson: JourneyLessonItem;
  onSelect: (lesson: JourneyLessonItem) => void;
}

/**
 * Highlighted active frontier lesson medallion along the Jordanian Adventure Path.
 * Shows live progress ring, calm spotlight halo (respecting reduced motion), and clear CTA badge.
 */
export function CurrentLessonNode({ lesson, onSelect }: LessonNodeVariantProps) {
  const ctaLabel = lesson.doneSlides > 0 ? 'تابع' : 'ابدأ';

  return (
    <button
      type="button"
      data-lesson-node={lesson.lessonId}
      data-lesson-status="current"
      onClick={() => onSelect(lesson)}
      aria-current="step"
      className="group relative flex max-w-[230px] flex-col items-center gap-2 rounded-[var(--radius-card)] p-1.5 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
    >
      <span className="sr-only">
        {`المحطة الحالية${lesson.pct > 0 ? `، مكتمل ${lesson.pct}%` : ''}`}
      </span>
      {/* Floating Action Prompt Pill */}
      <span
        aria-hidden="true"
        className="inline-flex min-h-[30px] items-center gap-1.5 rounded-[var(--radius-pill)] border-2 border-[var(--brand-primary-border)] bg-[var(--surface-card)] px-3 py-0.5 text-[var(--text-xs)] font-extrabold text-[var(--brand-primary-dark)] shadow-[var(--shadow-sm)]"
      >
        <Icon name="compass" size={14} className="text-[var(--brand-primary)]" />
        <span>{ctaLabel} المحطة الحالية</span>
      </span>

      {/* Circular Medallion + Calm Progress Ring */}
      <span className="relative inline-flex h-[82px] w-[82px] items-center justify-center">
        <span
          aria-hidden="true"
          className="jw-current-halo pointer-events-none absolute -inset-2 rounded-full border-2 border-dashed"
          style={{ borderColor: 'var(--jw-node-bg)' }}
        />

        <svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
        >
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke="var(--surface-card)"
            strokeWidth="6"
          />
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke="var(--brand-gold)"
            strokeWidth="6"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={100}
            strokeDashoffset={Math.max(0, 100 - lesson.pct)}
          />
        </svg>

        <span
          className="relative inline-flex h-[68px] w-[68px] flex-col items-center justify-center rounded-full border-2 text-white transition-transform duration-[var(--dur-fast)] group-hover:scale-105 group-active:translate-y-[2px]"
          style={{
            backgroundColor: 'var(--jw-node-bg)',
            borderColor: 'var(--surface-card)',
            boxShadow: '0 4px 0 0 var(--jw-node-shadow)',
          }}
        >
          <span className="font-[family-name:var(--font-num)] text-[var(--text-2xl)] font-black leading-none">
            <BidiNumber value={lesson.order} />
          </span>
          <span className="mt-0.5 text-[var(--text-2xs)] font-bold opacity-95">
            {lesson.pct > 0 ? <BidiNumber value={`${lesson.pct}%`} /> : 'الآن'}
          </span>
        </span>
      </span>

      {/* Caption Card */}
      <span className="w-full rounded-[var(--radius-md)] border-2 border-[var(--jw-border)] bg-[var(--surface-card)] px-3 py-2 shadow-[var(--shadow-sm)] transition-colors group-hover:bg-[var(--surface-muted)]">
        <span className="block text-[var(--text-xs)] sm:text-[var(--text-sm)] font-extrabold leading-snug text-[var(--ink-dark)]">
          {lesson.lessonTitle}
        </span>
        <span className="mt-0.5 inline-flex items-center gap-1 text-[var(--text-2xs)] font-bold text-[var(--brand-primary-dark)]">
          <Icon name="play" size={11} />
          <span>
            {lesson.doneSlides > 0
              ? `أنجزت ${lesson.doneSlides} من ${lesson.totalSlides}`
              : lesson.durationLabel}
          </span>
        </span>
      </span>
    </button>
  );
}
