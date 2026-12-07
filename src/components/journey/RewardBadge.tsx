import { Icon, BidiNumber } from '../ui';

export interface RewardBadgeProps {
  stars: number;
  maxStars?: number;
  trophies?: number;
  variant?: 'node' | 'region' | 'hero';
  className?: string;
}

/**
 * Unified reward badge rendering earned stars (0..3) and trophies for a lesson node,
 * regional header, or full journey hero summary without raw emoji glyphs.
 */
export function RewardBadge({
  stars,
  maxStars = 3,
  trophies = 0,
  variant = 'node',
  className = '',
}: RewardBadgeProps) {
  if (variant === 'node') {
    const slots = Array.from({ length: maxStars }, (_, i) => i + 1);
    return (
      <span
        aria-label={`النجوم ${stars} من ${maxStars}${trophies > 0 ? ' مع كأس الإتقان' : ''}`}
        className={[
          'inline-flex items-center gap-0.5 rounded-[var(--radius-pill)] border px-2 py-0.5 shadow-[var(--shadow-xs)]',
          trophies > 0
            ? 'border-[var(--jw-perfect-border)] bg-[var(--jw-perfect-bg)] text-[var(--jw-perfect-ink)]'
            : 'border-[var(--brand-gold-border)] bg-[var(--surface-card)] text-[var(--ink-dark)]',
          className,
        ].join(' ')}
      >
        {slots.map((slot) => (
          <Icon
            key={slot}
            name={slot <= stars ? 'star' : 'starOutline'}
            size={12}
            className={
              slot <= stars
                ? 'text-[var(--brand-gold)]'
                : 'text-[var(--border-soft)]'
            }
          />
        ))}
        {trophies > 0 ? (
          <Icon
            name="trophy"
            size={12}
            className="ms-0.5 text-[var(--jw-perfect-ink)]"
          />
        ) : null}
      </span>
    );
  }

  return (
    <div
      className={[
        'inline-flex flex-wrap items-center gap-1.5 rounded-[var(--radius-pill)] border px-2.5 py-1 text-[var(--text-xs)] font-extrabold',
        variant === 'hero'
          ? 'border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] text-[var(--gold-ink)]'
          : 'border-[var(--border-neutral)] bg-[var(--surface-card)]/95 text-[var(--ink-dark)]',
        className,
      ].join(' ')}
    >
      <span className="inline-flex items-center gap-1">
        <Icon name="star" size={14} className="text-[var(--brand-gold)]" />
        <BidiNumber value={`${stars}/${maxStars}`} />
      </span>
      {trophies > 0 || variant === 'hero' ? (
        <>
          <span aria-hidden="true" className="text-[var(--border-soft)]">
            ·
          </span>
          <span className="inline-flex items-center gap-1">
            <Icon name="trophy" size={14} className="text-[var(--jw-perfect-ink)]" />
            <BidiNumber value={trophies} />
          </span>
        </>
      ) : null}
    </div>
  );
}
