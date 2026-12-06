import type { CurriculumMetadataItem } from '../../data/curriculumCatalog';
import { AlertBanner, Button, Card, DialogModal, Icon } from '../ui';

export interface CurriculumInfoModalProps {
  open: boolean;
  item: CurriculumMetadataItem | null;
  locked?: boolean;
  upcoming?: boolean;
  unlockMessage?: string;
  onClose: () => void;
}

/**
 * Preview & prerequisite modal shown when clicking an upcoming or locked unit/lesson card.
 */
export function CurriculumInfoModal({
  open,
  item,
  locked = false,
  upcoming = true,
  unlockMessage,
  onClose,
}: CurriculumInfoModalProps) {
  if (!item) return null;

  return (
    <DialogModal
      open={open}
      onClose={onClose}
      title={item.title}
      subtitle={item.kicker}
      variant="sheet"
      maxWidthClass="max-w-lg"
      footer={
        <Button variant="primary" size="md" fullWidth onClick={onClose}>
          حسنًا، فهمت
        </Button>
      }
    >
      <div className="space-y-3.5">
        <Card tone="subtle" padding="sm">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--surface-card)] border border-[var(--border-muted)] text-[var(--brand-primary)]">
              <Icon name={locked || upcoming ? 'lock' : 'book'} size={18} />
            </span>
            <p className="text-[var(--text-sm)] leading-relaxed text-[var(--ink-dark)]">
              {item.desc || item.sub}
            </p>
          </div>
        </Card>

        <div className="grid grid-cols-3 gap-2 text-center">
          <Card tone="default" padding="sm">
            <small className="block text-[var(--text-2xs)] text-[var(--muted)]">النوع</small>
            <strong className="mt-0.5 block text-[var(--text-xs)] font-bold text-[var(--ink-dark)]">
              {item.kind}
            </strong>
          </Card>
          <Card tone="default" padding="sm">
            <small className="block text-[var(--text-2xs)] text-[var(--muted)]">المحتوى</small>
            <strong className="mt-0.5 block text-[var(--text-xs)] font-bold text-[var(--ink-dark)]">
              {item.duration}
            </strong>
          </Card>
          <Card tone="default" padding="sm">
            <small className="block text-[var(--text-2xs)] text-[var(--muted)]">النقاط</small>
            <strong className="mt-0.5 block text-[var(--text-xs)] font-bold text-[var(--ink-dark)]">
              {item.points}
            </strong>
          </Card>
        </div>

        <AlertBanner tone={upcoming ? 'info' : 'warning'} icon="lock">
          {unlockMessage ||
            item.unlockReq ||
            'هذا المحتوى قيد الإعداد أو يتطلب إكمال الدرس السابق أولًا.'}
        </AlertBanner>
      </div>
    </DialogModal>
  );
}
