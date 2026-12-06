import { useEffect } from 'react';
import { useAudioFeedback } from '../../hooks/useAudioFeedback';
import type { MilestoneBadgeDef } from '../../data/curriculumCatalog';
import { Button, DialogModal, Icon } from '../ui';

export interface BadgeUnlockModalProps {
  open: boolean;
  badge: MilestoneBadgeDef | null;
  isPreview: boolean;
  onClose: () => void;
}

/**
 * Milestone Mastery Badge detail & celebration modal.
 */
export function BadgeUnlockModal({
  open,
  badge,
  isPreview,
  onClose,
}: BadgeUnlockModalProps) {
  const { playTone } = useAudioFeedback();

  useEffect(() => {
    if (open && badge && !isPreview) {
      playTone(true, 'badge');
    }
  }, [open, badge, isPreview, playTone]);

  if (!badge) return null;

  return (
    <DialogModal
      open={open}
      onClose={onClose}
      title={badge.title}
      maxWidthClass="max-w-md"
      footer={
        <Button variant="primary" size="md" fullWidth onClick={onClose}>
          متابعة الرحلة
        </Button>
      }
    >
      <div className="flex flex-col items-center gap-3 py-2 text-center">
        <div
          className={[
            'flex h-20 w-20 items-center justify-center rounded-full border-2 shadow-[var(--shadow-sm)]',
            isPreview
              ? 'border-[var(--border-neutral)] bg-[var(--surface-muted)] text-[var(--muted)]'
              : 'border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] text-[var(--gold)]',
          ].join(' ')}
        >
          <Icon name={badge.icon} size={38} />
        </div>

        <span
          className={[
            'inline-flex rounded-[var(--radius-pill)] border px-3 py-1 text-[var(--text-xs)] font-bold',
            isPreview
              ? 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--muted)]'
              : 'border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] text-[var(--gold-ink)]',
          ].join(' ')}
        >
          {isPreview ? `وسام قادم · ${badge.tag}` : 'وسام إتقان جديد!'}
        </span>

        <p className="text-[var(--text-md)] leading-relaxed text-[var(--ink-dark)]">
          {badge.desc}
        </p>

        <div className="w-full rounded-[var(--radius-card)] border border-[var(--border-muted)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-[var(--text-xs)] font-semibold text-[var(--muted)]">
          {badge.detail} {isPreview ? '(واصل تقدمك لفتحه)' : '· تم الإنجاز بنجاح'}
        </div>
      </div>
    </DialogModal>
  );
}
