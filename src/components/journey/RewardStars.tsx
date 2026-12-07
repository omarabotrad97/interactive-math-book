import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BidiNumber } from '../ui';

export interface RewardStarsProps {
  stars: number;
  maxStars?: number;
  variant?: 'map' | 'sheet';
  className?: string;
}

/**
 * Shared 3-star reward pod used under map medallions (`variant="map"`)
 * and inside `LessonDetailsSheet` (`variant="sheet"`). Zero fake stars.
 */
export function RewardStars({
  stars,
  maxStars = 3,
  variant = 'map',
  className,
}: RewardStarsProps) {
  const slots = Array.from({ length: maxStars }, (_, idx) => idx + 1);

  if (variant === 'sheet') {
    return (
      <div className={cn('flex items-center gap-1', className)}>
        {slots.map((slot) => {
          const earned = slot <= stars;
          return (
            <Star
              key={slot}
              aria-hidden="true"
              className={
                earned
                  ? 'h-5 w-5 fill-[var(--jw-star-fill)] text-[var(--jw-star-stroke)]'
                  : 'h-5 w-5 fill-[var(--jw-star-empty)] text-[var(--jw-star-empty-stroke)]'
              }
            />
          );
        })}
        <span className="ms-1.5 text-xs font-bold text-[var(--ink-slate)]">
          <BidiNumber value={`${stars}/${maxStars}`} /> نجوم
        </span>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        'mt-1.5 flex items-center gap-0.5 rounded-full bg-[var(--jw-ivory)] px-2 py-0.5 shadow-sm ring-1 ring-[var(--jw-pill-border)]',
        className,
      )}
    >
      {slots.map((slot) => {
        const earned = slot <= stars;
        return (
          <Star
            key={slot}
            className={
              earned
                ? 'h-3.5 w-3.5 fill-[var(--jw-star-fill)] text-[var(--jw-star-stroke)]'
                : 'h-3.5 w-3.5 fill-[var(--jw-star-empty)] text-[var(--jw-star-empty-stroke)]'
            }
          />
        );
      })}
    </div>
  );
}
