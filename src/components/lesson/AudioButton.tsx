import { Play, Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { IconButton, SecondaryButton } from '../ui/Buttons';

export interface AudioButtonProps {
  id?: string;
  mode?: 'speak' | 'mute';
  muted?: boolean;
  speaking?: boolean;
  label?: string;
  compact?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
}

/**
 * Accessible Arabic speech (`Play` icon) and mute toggle (`Volume2`/`VolumeX`) control
 * with >= 44x44px touch ergonomics and live speaking pulse.
 */
export function AudioButton({
  id,
  mode = 'speak',
  muted = false,
  speaking = false,
  label,
  compact = false,
  onClick,
  disabled = false,
  className,
  'aria-label': ariaLabel,
}: AudioButtonProps) {
  if (mode === 'mute') {
    const resolvedAria = ariaLabel || (muted ? 'تشغيل الصوت' : 'كتم الصوت');
    return (
      <IconButton
        id={id}
        aria-label={resolvedAria}
        aria-pressed={muted}
        title={resolvedAria}
        disabled={disabled}
        selected={muted}
        onClick={onClick}
        className={cn(
          muted && 'bg-[var(--surface-muted)] text-[var(--muted)]',
          className,
        )}
      >
        {muted ? (
          <VolumeX className="h-[18px] w-[18px]" aria-hidden="true" />
        ) : (
          <Volume2 className="h-[18px] w-[18px] text-[var(--brand-primary)]" aria-hidden="true" />
        )}
      </IconButton>
    );
  }

  const resolvedLabel = label || 'استمع';
  const resolvedAria = ariaLabel || 'استمع إلى التعليمات';

  if (compact) {
    return (
      <IconButton
        id={id}
        aria-label={resolvedAria}
        title={resolvedAria}
        disabled={disabled}
        selected={speaking}
        onClick={onClick}
        className={cn(
          'border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] text-[var(--brand-primary-dark)]',
          speaking && 'ring-2 ring-[var(--brand-primary)]',
          className,
        )}
      >
        <Play
          className={cn('h-[17px] w-[17px] fill-current', speaking && 'animate-pulse')}
          aria-hidden="true"
        />
      </IconButton>
    );
  }

  return (
    <SecondaryButton
      id={id}
      size="sm"
      disabled={disabled}
      selected={speaking}
      aria-label={resolvedAria}
      title={resolvedAria}
      onClick={onClick}
      startIcon={
        <Play
          className={cn('h-4 w-4 fill-current text-[var(--brand-primary)]', speaking && 'animate-pulse')}
          aria-hidden="true"
        />
      }
      className={cn(
        'border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] text-[var(--brand-primary-dark)] hover:bg-[var(--brand-primary-tint-deep)]',
        className,
      )}
    >
      {resolvedLabel}
    </SecondaryButton>
  );
}
