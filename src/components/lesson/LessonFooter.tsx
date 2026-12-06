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
  primaryLabel: string;
  primaryMode?: 'check' | 'continue' | 'retry';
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
  primaryLabel,
  primaryMode = 'check',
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
        'px-3 pt-2.5 pb-[max(10px,var(--safe-bottom))] sm:px-5 sm:pt-3 sm:pb-3.5',
        hasVisibleFeedback &&
          feedbackTone === 'correct' &&
          'border-t-[var(--answer-correct-border)] bg-[color-mix(in_srgb,var(--answer-correct-bg)_45%,var(--surface-card))]',
        hasVisibleFeedback &&
          feedbackTone === 'hint' &&
          'border-t-[var(--warn-border)] bg-[color-mix(in_srgb,var(--warn-wash)_40%,var(--surface-card))]',
        hasVisibleFeedback &&
          feedbackTone === 'wrong' &&
          'border-t-[var(--answer-wrong-border)] bg-[color-mix(in_srgb,var(--answer-wrong-bg)_40%,var(--surface-card))]',
        className,
      )}
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-2.5">
        <FeedbackPanel
          id={feedbackId}
          textId={feedbackTextId}
          iconId={feedbackIconId}
          tone={feedbackTone}
          title={feedbackTitle}
          message={feedbackMessage}
        />

        <div className="flex flex-col gap-2 min-[480px]:flex-row min-[480px]:items-center min-[480px]:justify-between">
          <PrimaryButton
            id={primaryBtnId}
            size="md"
            disabled={primaryDisabled}
            loading={primaryLoading}
            onClick={onPrimaryClick}
            endIcon={primaryIcon}
            className="w-full min-[480px]:w-auto min-[480px]:min-w-[180px]"
          >
            {primaryLabel}
          </PrimaryButton>

          {/* Secondary / Last helper cluster */}
          <div className="flex flex-wrap items-center justify-end gap-2">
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
