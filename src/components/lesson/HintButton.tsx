import { Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SecondaryButton, type SecondaryButtonProps } from '../ui/Buttons';

export interface HintButtonProps extends Omit<SecondaryButtonProps, 'startIcon'> {
  label?: string;
  active?: boolean;
}

/**
 * Calm secondary/last-resort pedagogical hint button (`تلميح`),
 * preserving visual hierarchy below the Primary CTA while maintaining >= 44x44px touch target.
 */
export function HintButton({
  label = 'تلميح',
  active = false,
  className,
  ...rest
}: HintButtonProps) {
  return (
    <SecondaryButton
      size="sm"
      selected={active}
      startIcon={
        <Lightbulb
          className={cn(
            'h-4 w-4',
            active ? 'text-[var(--brand-gold)]' : 'text-[var(--warn-ink)]',
          )}
          aria-hidden="true"
        />
      }
      className={cn(
        'border-[var(--border-neutral)] text-[var(--ink-slate)]',
        active && 'bg-[var(--warn-wash)] border-[var(--warn-border)] text-[var(--warn-ink)]',
        className,
      )}
      {...rest}
    >
      {label}
    </SecondaryButton>
  );
}
