import type { JourneyWorldSection } from '../../data/jordanJourneyData';
import { BidiNumber, Icon } from '../ui';
import { RegionLandmarksSvg } from './RegionLandmarksSvg';
import { RewardBadge } from './RewardBadge';

export interface RegionHeaderProps {
  world: JourneyWorldSection;
}

/**
 * Storybook Jordanian landmark header banner introducing each regional world
 * along the journey path with landmarks, region number, and live stars/trophies.
 */
export function RegionHeader({ world }: RegionHeaderProps) {
  const isComplete = world.completedCount > 0 && world.completedCount === world.totalCount;

  return (
    <header
      className="relative overflow-hidden rounded-[var(--radius-lg)] border-2"
      style={{
        backgroundColor: 'var(--jw-sky)',
        borderColor: 'var(--jw-border)',
      }}
    >
      <div className="relative z-10 flex flex-wrap items-start justify-between gap-2.5 px-3.5 pt-3.5 pb-2 sm:px-5 sm:pt-4">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1 rounded-[var(--radius-pill)] px-2.5 py-0.5 text-[var(--text-xs)] font-extrabold"
              style={{
                backgroundColor: 'var(--jw-badge-bg)',
                color: 'var(--jw-badge-ink)',
              }}
            >
              <span>المنطقة</span>
              <BidiNumber value={world.order} />
            </span>

            <span className="inline-flex items-center gap-1 rounded-[var(--radius-pill)] border border-[var(--border-neutral)] bg-[var(--surface-card)]/90 px-2.5 py-0.5 text-[var(--text-xs)] font-bold text-[var(--ink-dark)]">
              <Icon name="compass" size={13} className="text-[var(--brand-primary)]" />
              <span>{world.visualTheme.landmarkBadge}</span>
            </span>

            {world.hasCurrent ? (
              <span className="inline-flex items-center gap-1 rounded-[var(--radius-pill)] border border-[var(--brand-primary-border)] bg-[var(--surface-card)] px-2.5 py-0.5 text-[var(--text-xs)] font-extrabold text-[var(--brand-primary-dark)]">
                <Icon name="target" size={13} />
                <span>محطتك الحالية هنا</span>
              </span>
            ) : null}
          </div>

          <h2 className="font-[family-name:var(--font-heading)] text-[var(--text-xl)] sm:text-[var(--text-2xl)] font-extrabold leading-tight text-[var(--ink-dark)]">
            {world.worldName}
          </h2>
          <p className="text-[var(--text-xs)] sm:text-[var(--text-sm)] font-semibold text-[var(--ink-slate)]">
            {world.regionSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <RewardBadge
            stars={world.worldStars}
            maxStars={world.maxStars}
            trophies={world.worldTrophies}
            variant="region"
          />
          <span className="inline-flex items-center gap-1 rounded-[var(--radius-pill)] border border-[var(--border-neutral)] bg-[var(--surface-card)]/95 px-2.5 py-1 text-[var(--text-xs)] font-extrabold text-[var(--ink-dark)]">
            {isComplete ? <Icon name="check" size={13} className="text-[var(--success-ink)]" /> : null}
            <BidiNumber value={`${world.completedCount}/${world.totalCount}`} />
          </span>
        </div>
      </div>

      {/* Scenic Cartoon Jordanian Landmark Backdrop */}
      <div className="w-full overflow-hidden">
        <RegionLandmarksSvg
          worldId={world.worldId}
          className="block h-[88px] w-full sm:h-[112px]"
        />
      </div>

      {/* Region Landmarks Summary Pills */}
      <div
        className="flex flex-wrap items-center gap-1.5 border-t px-3 py-2 sm:px-4"
        style={{
          backgroundColor: 'var(--jw-ground)',
          borderColor: 'var(--jw-border)',
        }}
      >
        {world.visualTheme.landmarks.map((lm) => (
          <span
            key={lm}
            className="inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--border-muted)] bg-[var(--surface-card)]/90 px-2 py-0.5 text-[var(--text-2xs)] font-bold text-[var(--ink-slate)]"
          >
            {lm}
          </span>
        ))}
      </div>
    </header>
  );
}
