import { useNavigate } from 'react-router-dom';
import { useBookStore } from '../../stores/useBookStore';
import { useToastStore } from '../../stores/useToastStore';
import { AlertBanner, Button, DialogModal } from '../ui';

export interface ResetDialogProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Semantic destructive confirmation dialog before clearing saved student progress.
 */
export function ResetDialog({ open, onClose }: ResetDialogProps) {
  const navigate = useNavigate();
  const resetAllProgress = useBookStore((s) => s.resetAllProgress);
  const showGuide = useToastStore((s) => s.showGuide);

  const handleConfirm = () => {
    resetAllProgress();
    onClose();
    navigate('/grades');
    showGuide('بدأت رحلة جديدة من البداية.', 4000, 'info');
  };

  return (
    <DialogModal
      open={open}
      onClose={onClose}
      title="نبدأ رحلة جديدة؟"
      maxWidthClass="max-w-md"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button variant="secondary" size="md" onClick={onClose}>
            أكمل رحلتي
          </Button>
          <Button variant="destructive" size="md" onClick={handleConfirm}>
            نعم، من البداية
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        <p className="text-[var(--text-md)] leading-relaxed text-[var(--ink)]">
          سيؤدي هذا الإجراء إلى مسح تقدمك المحفوظ وإعادة المهام والنقاط والقلوب إلى بدايتها.
        </p>
        <AlertBanner tone="warning">
          سيتم البدء من جديد في الصفوف والدروس والاختبارات المحفوظة على هذا الجهاز.
        </AlertBanner>
      </div>
    </DialogModal>
  );
}
