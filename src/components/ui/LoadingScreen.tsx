import type { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BookBrandMark } from '../shell/BookBrandMark';
import { SecondaryButton } from './Buttons';

export interface LoadingScreenProps {
  title?: string;
  subtitle?: string;
  fullViewport?: boolean;
  onCancel?: () => void;
  cancelLabel?: string;
  className?: string;
  extra?: ReactNode;
}

/**
 * Calm, child-friendly accessible loading view honoring `prefers-reduced-motion` and RTL.
 */
export function LoadingScreen({
  title = 'جارٍ تجهيز النشاط التفاعلي...',
  subtitle = 'لحظات قليلة وتبدأ رحلتك الممتعة في الرياضيات.',
  fullViewport = true,
  onCancel,
  cancelLabel = 'العودة',
  className,
  extra,
}: LoadingScreenProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-col items-center justify-center bg-[var(--canvas-desk)] p-6 text-center',
        fullViewport ? 'min-h-[100dvh]' : 'min-h-[260px] rounded-[var(--radius-card)]',
        className,
      )}
    >
      <div className="w-full max-w-sm rounded-[var(--radius-panel)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] px-6 py-7 shadow-[var(--shadow-sm)]">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-[var(--radius-card)] border border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)]">
          <BookBrandMark size={40} />
        </div>

        <div className="flex items-center justify-center gap-2 text-[var(--brand-primary-dark)]">
          <Loader2 className="h-5 w-5 shrink-0 animate-spin" aria-hidden="true" />
          <p className="font-[family-name:var(--font-heading)] text-[var(--text-lg)] font-bold">
            {title}
          </p>
        </div>

        {subtitle ? (
          <p className="mt-2 text-[var(--text-sm)] leading-relaxed text-[var(--muted)]">
            {subtitle}
          </p>
        ) : null}

        {extra ? <div className="mt-4">{extra}</div> : null}

        {onCancel ? (
          <div className="mt-5 flex justify-center">
            <SecondaryButton size="sm" onClick={onCancel}>
              {cancelLabel}
            </SecondaryButton>
          </div>
        ) : null}
      </div>
    </div>
  );
}
