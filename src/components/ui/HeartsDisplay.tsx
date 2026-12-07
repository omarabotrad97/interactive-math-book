import { Icon } from './Icon';
import { ar } from '../../utils/arabicMath';

export interface HeartsDisplayProps {
  hearts: number;
  maxHearts?: number;
  size?: number;
  className?: string;
}

/**
 * Displays remaining practice hearts cleanly with WCAG status semantics.
 */
export function HeartsDisplay({
  hearts,
  maxHearts = 3,
  size = 18,
  className = '',
}: HeartsDisplayProps) {
  const safeCount = Math.max(0, Math.min(maxHearts, hearts));

  return (
    <span
      role="img"
      className={`inline-flex items-center gap-1 ${className}`.trim()}
      aria-label={`${ar(safeCount)} من ${ar(maxHearts)} قلوب`}
      title={`${ar(safeCount)} من ${ar(maxHearts)} قلوب`}
    >
      {Array.from({ length: maxHearts }, (_, idx) => {
        const isOn = idx < safeCount;
        return (
          <Icon
            key={idx}
            name={isOn ? 'heartOn' : 'heartOff'}
            size={size}
            className={
              isOn
                ? 'text-[var(--red)] transition-transform duration-150'
                : 'text-[var(--border-soft)] opacity-60'
            }
          />
        );
      })}
    </span>
  );
}
