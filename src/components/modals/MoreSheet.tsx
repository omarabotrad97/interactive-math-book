import { Search } from 'lucide-react';
import { useBookStore } from '../../stores/useBookStore';
import { useModalStore } from '../../stores/useModalStore';
import { useToastStore } from '../../stores/useToastStore';
import { Button, DialogModal, Icon, InteractiveCard } from '../ui';

export interface MoreSheetProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Mobile-first action sheet providing quick access to Curriculum Search/Index/Topics,
 * Audio toggle, Display Preferences, Teacher Test Mode toggle, and Reset Progress.
 */
export function MoreSheet({ open, onClose }: MoreSheetProps) {
  const muted = useBookStore((s) => s.book.muted);
  const testModeEnabled = useBookStore((s) => s.testModeEnabled);
  const toggleMuted = useBookStore((s) => s.toggleMuted);
  const toggleTestMode = useBookStore((s) => s.toggleTestMode);
  const openCatalogSearch = useModalStore((s) => s.openCatalogSearch);
  const openPrefs = useModalStore((s) => s.openPrefs);
  const openReset = useModalStore((s) => s.openReset);
  const showGuide = useToastStore((s) => s.showGuide);

  return (
    <DialogModal
      open={open}
      onClose={onClose}
      title="المزيد"
      variant="sheet"
      maxWidthClass="max-w-md"
      footer={
        <Button variant="primary" size="md" fullWidth onClick={onClose}>
          إغلاق
        </Button>
      }
    >
      <div className="space-y-2.5">
        <InteractiveCard
          data-open-catalog-search="true"
          onClick={() => {
            onClose();
            openCatalogSearch();
          }}
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--brand-primary-tint)] text-[var(--brand-primary)]">
              <Search className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <strong className="block text-[var(--text-md)] font-bold text-[var(--ink-dark)]">
                البحث والفهرس والمواضيع
              </strong>
              <small className="text-[var(--text-xs)] text-[var(--muted)]">
                ابحث عن أي درس أو استعرض فهرس المنهج الكامل
              </small>
            </div>
          </div>
        </InteractiveCard>

        <InteractiveCard
          onClick={() => {
            toggleMuted();
            showGuide(muted ? 'تم تشغيل الصوت.' : 'تم كتم الصوت.', 2800, 'info');
          }}
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--brand-primary-tint)] text-[var(--brand-primary)]">
              <Icon name={muted ? 'volumeMute' : 'volume'} size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <strong className="block text-[var(--text-md)] font-bold text-[var(--ink-dark)]">
                الصوت
              </strong>
              <small className="text-[var(--text-xs)] text-[var(--muted)]">
                {muted ? 'متوقف (اضغط للتشغيل)' : 'مفعّل'}
              </small>
            </div>
          </div>
        </InteractiveCard>

        <InteractiveCard
          onClick={() => {
            onClose();
            openPrefs();
          }}
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--surface-muted)] text-[var(--ink-dark)] font-bold">
              Aa
            </span>
            <div className="min-w-0 flex-1">
              <strong className="block text-[var(--text-md)] font-bold text-[var(--ink-dark)]">
                إعدادات العرض
              </strong>
              <small className="text-[var(--text-xs)] text-[var(--muted)]">
                حجم الخط، التباين، تقليل الحركة
              </small>
            </div>
          </div>
        </InteractiveCard>

        <InteractiveCard
          selected={testModeEnabled}
          onClick={() => {
            toggleTestMode();
            showGuide(
              testModeEnabled
                ? 'تم إيقاف وضع الاختبار: تُفتح الدروس تدريجيًا.'
                : 'تم تفعيل وضع الاختبار للمعلّم: جميع الدروس متاحة دون تقييد.',
              3800,
              'info',
            );
          }}
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--action-info-wash)] text-[var(--action-info)]">
              <Icon name="flask" size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <strong className="block text-[var(--text-md)] font-bold text-[var(--ink-dark)]">
                وضع الاختبار (للمعلّم)
              </strong>
              <small className="text-[var(--text-xs)] text-[var(--muted)]">
                {testModeEnabled
                  ? 'مفعّل · جميع الدروس متاحة دون تقييد'
                  : 'متوقف · فتح الدروس تدريجيًا'}
              </small>
            </div>
          </div>
        </InteractiveCard>

        <InteractiveCard
          tone="danger"
          onClick={() => {
            onClose();
            openReset();
          }}
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--surface-card)] text-[var(--red)] border border-[var(--border-muted)]">
              <Icon name="refresh" size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <strong className="block text-[var(--text-md)] font-bold text-[var(--red)]">
                إعادة بدء الكتاب
              </strong>
              <small className="text-[var(--text-xs)] text-[var(--muted)]">
                يمسح تقدمك المحفوظ
              </small>
            </div>
          </div>
        </InteractiveCard>
      </div>
    </DialogModal>
  );
}
