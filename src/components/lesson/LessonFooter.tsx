import type { ReactNode } from 'react';
import { ArrowLeft, Check, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PrimaryButton, SecondaryButton } from '../ui/Buttons';
import { FeedbackPanel, type FeedbackTone } from './FeedbackPanel';
import { HintButton } from './HintButton';

export interface LessonFooterProps {
  feedbackTone?: FeedbackTone;
  feedbackMessage?: string;
  feedbackTitle?: string;
  feedbackId?: string;
  feedbackTextId?: string;
  feedbackIconId?: string;
  primaryLabel?: string;
  primaryMode?: 'check' | 'continue' | 'retry';
  showPrimary?: boolean;
  primaryDisabled?: boolean;
  primaryLoading?: boolean;
  primaryBtnId?: string;
  onPrimaryClick?: () => void;
  showRetry?: boolean;
  retryLabel?: string;
  retryBtnId?: string;
  onRetryClick?: () => void;
  showHint?: boolean;
  hintActive?: boolean;
  hintDisabled?: boolean;
  hintLabel?: string;
  onHintClick?: () => void;
  extraActions?: ReactNode;
  className?: string;
}

/**
 * Sticky thumb-zone bottom zone of `LessonLayout`:
 * - Displays `FeedbackPanel` cleanly without covering or scrolling out the CTA
 * - Anchors `PrimaryButton` (`تحقّق` / `متابعة`) visibly at bottom
 * - Places `HintButton` calmly as a secondary/last helper control
 */
export function LessonFooter({
  feedbackTone = 'idle',
  feedbackMessage = '',
  feedbackTitle,
  feedbackId,
  feedbackTextId,
  feedbackIconId,
  primaryLabel = 'تحقّق',
  primaryMode = 'check',
  showPrimary = true,
  primaryDisabled = false,
  primaryLoading = false,
  primaryBtnId,
  onPrimaryClick,
  showRetry = false,
  retryLabel = 'أُعيد المحاولة',
  retryBtnId,
  onRetryClick,
  showHint = true,
  hintActive = false,
  hintDisabled = false,
  hintLabel = 'تلميح',
  onHintClick,
  extraActions,
  className,
}: LessonFooterProps) {
  const hasVisibleFeedback = feedbackTone !== 'idle' || Boolean(feedbackMessage);

  const primaryIcon =
    primaryMode === 'continue' ? (
      <ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" />
    ) : primaryMode === 'retry' ? (
      <RotateCcw className="h-[18px] w-[18px]" aria-hidden="true" />
    ) : (
      <Check className="h-[18px] w-[18px]" aria-hidden="true" />
    );

  return (
    <footer
      aria-label="التغذية الراجعة وإجراء النشاط الرئيسي"
      className={cn(
        'shrink-0 border-t-2 border-[var(--border-muted)] bg-[var(--surface-card)]',
        'px-2.5 py-2 pb-[max(8px,var(--safe-bottom))] sm:px-5 sm:py-2.5',
        hasVisibleFeedback &&
          feedbackTone === 'correct' &&
          'border-t-[var(--answer-correct-border)] bg-[color-mix(in_srgb,var(--answer-correct-bg)_45%,var(--surface-card))]',
        hasVisibleFeedback &&
          feedbackTone === 'hint' &&
          'border-t-[var(--warn-border)] bg-[color-mix(in_srgb,var(--warn-wash)_40%,var(--surface-card))]',
        hasVisibleFeedback &&
          (feedbackTone === 'wrong' || feedbackTone === 'error') &&
          'border-t-[var(--answer-wrong-border)] bg-[color-mix(in_srgb,var(--answer-wrong-bg)_40%,var(--surface-card))]',
        className,
      )}
    >
      <div className="mx-auto flex w-full max-w-4xl lg:max-w-5xl flex-col gap-2">
        <FeedbackPanel
          id={feedbackId}
          textId={feedbackTextId}
          iconId={feedbackIconId}
          tone={feedbackTone}
          title={feedbackTitle}
          message={feedbackMessage}
        />

        <div className="flex flex-row items-center justify-between gap-2 sm:gap-3">
          {showPrimary ? (
            <PrimaryButton
              id={primaryBtnId}
              data-mode={primaryMode}
              size="md"
              disabled={primaryDisabled}
              loading={primaryLoading}
              onClick={onPrimaryClick}
              endIcon={primaryIcon}
              className="flex-1 min-w-0 min-h-[48px] sm:flex-none sm:min-w-[250px] sm:min-h-[52px]"
            >
              {primaryLabel}
            </PrimaryButton>
          ) : (
            <div className="flex-1" />
          )}

          {/* Secondary / Last helper cluster */}
          <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">
            {extraActions}

            {showRetry && onRetryClick ? (
              <SecondaryButton
                id={retryBtnId}
                size="sm"
                onClick={onRetryClick}
                startIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
              >
                {retryLabel}
              </SecondaryButton>
            ) : null}

            {showHint && onHintClick ? (
              <HintButton
                active={hintActive}
                disabled={hintDisabled}
                label={hintLabel}
                onClick={onHintClick}
              />
            ) : null}
          </div>
        </div>
      </div>
    </footer>
  );
}
