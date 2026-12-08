import type { ReactNode } from 'react';
import { ArrowRight, Sparkles, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BidiNumber } from '../ui/BidiNumber';
import { SecondaryButton } from '../ui/Buttons';
import { ProgressBar } from '../ui/ProgressBar';
import { AudioButton } from './AudioButton';

export interface LessonHeaderProps {
  currentStep: number;
  totalSteps: number;
  progressPct?: number;
  progressLabel?: string;
  points?: number;
  onExit: () => void;
  exitLabel?: string;
  exitBtnId?: string;
  progressTrackId?: string;
  progressFillId?: string;
  slideBadgeId?: string;
  slideBadgeText?: string;
  speakBtnId?: string;
  muteBtnId?: string;
  muted?: boolean;
  speaking?: boolean;
  onSpeak?: () => void;
  onToggleMute?: () => void;
  onOpenSmartTeacher?: () => void;
  smartTeacherOpen?: boolean;
  extraEnd?: ReactNode;
  className?: string;
}

/**
 * Top zone of `LessonLayout` containing Exit/Back button, animated `ProgressBar`,
 * current step counter, optional points pill, audio playback/mute, and compact SmartTeacher trigger.
 */
export function LessonHeader({
  currentStep,
  totalSteps,
  progressPct,
  progressLabel = 'تقدّم النشاط',
  points,
  onExit,
  exitLabel = 'الدروس',
  exitBtnId,
  progressTrackId,
  progressFillId,
  slideBadgeId,
  slideBadgeText,
  speakBtnId,
  muteBtnId,
  muted = false,
  speaking = false,
  onSpeak,
  onToggleMute,
  onOpenSmartTeacher,
  smartTeacherOpen = false,
  extraEnd,
  className,
}: LessonHeaderProps) {
  const safeTotal = Math.max(1, totalSteps);
  const safeCurrent = Math.max(1, Math.min(safeTotal, currentStep));
  const computedPct =
    typeof progressPct === 'number'
      ? progressPct
      : Math.round((safeCurrent / safeTotal) * 100);

  return (
    <header
      aria-label="شريط الدرس العلوي والتقدّم"
      className={cn(
        'shrink-0 border-b border-[var(--border-muted)] bg-[var(--surface-card)]/95 backdrop-blur-sm',
        'pt-[max(6px,var(--safe-top))] pb-1.5 px-2 sm:px-5 sm:pt-2 sm:pb-2',
        className,
      )}
    >
      <div className="mx-auto flex max-w-4xl lg:max-w-5xl items-center justify-between gap-1 sm:gap-3 min-w-0">
        {/* Exit / Back */}
        <div className="flex shrink-0 items-center gap-1">
          <SecondaryButton
            id={exitBtnId}
            size="sm"
            aria-label={`العودة إلى ${exitLabel}`}
            title={`العودة إلى ${exitLabel}`}
            onClick={onExit}
            startIcon={<ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />}
            className="min-w-[44px] gap-0 px-2.5 sm:gap-1.5 sm:px-3.5"
          >
            <span className="hidden sm:inline text-[length:var(--text-xs)] font-bold">
              {exitLabel}
            </span>
          </SecondaryButton>
        </div>

        {/* Progress Track + Activity Counter */}
        <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2.5">
          <div className="min-w-[28px] flex-1">
            <ProgressBar
              value={computedPct}
              label={progressLabel}
              size="md"
              trackId={progressTrackId}
              fillId={progressFillId}
            />
          </div>

          <span
            id={slideBadgeId}
            title="رقم النشاط الحالي"
            className="inline-flex shrink-0 items-center rounded-[var(--radius-pill)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-2 py-0.5 text-[11px] sm:px-2.5 sm:py-1 sm:text-[var(--text-xs)] font-extrabold text-[var(--ink-dark)]"
          >
            {slideBadgeText ? (
              slideBadgeText
            ) : (
              <BidiNumber value={`${safeCurrent} / ${safeTotal}`} />
            )}
          </span>
        </div>

        {/* Points + Audio + Smart Teacher */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          {typeof points === 'number' ? (
            <span
              title="النقاط"
              className="hidden sm:inline-flex min-h-[var(--touch-min)] items-center gap-1 rounded-[var(--radius-pill)] border border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] px-2.5 py-1 text-[var(--text-xs)] font-extrabold text-[var(--gold-ink)]"
            >
              <span className="sr-only">النقاط:</span>
              <Star className="h-3.5 w-3.5 fill-current text-[var(--brand-gold)]" aria-hidden="true" />
              <BidiNumber value={points} format />
            </span>
          ) : null}

          {onSpeak ? (
            <AudioButton
              id={speakBtnId}
              mode="speak"
              compact={Boolean(onOpenSmartTeacher)}
              speaking={speaking}
              onClick={onSpeak}
            />
          ) : null}

          {onToggleMute ? (
            <AudioButton
              id={muteBtnId}
              mode="mute"
              muted={muted}
              onClick={onToggleMute}
            />
          ) : null}

          {onOpenSmartTeacher ? (
            <SecondaryButton
              size="sm"
              selected={smartTeacherOpen}
              aria-label="المعلم الذكي"
              title="المعلم الذكي"
              onClick={onOpenSmartTeacher}
              startIcon={
                <Sparkles
                  className="h-4 w-4 text-[var(--brand-primary)]"
                  aria-hidden="true"
                />
              }
              className="min-w-[44px] px-2.5 sm:px-3"
            >
              <span className="hidden md:inline text-[var(--text-xs)]">المعلم</span>
            </SecondaryButton>
          ) : null}

          {extraEnd}
        </div>
      </div>
    </header>
  );
}
