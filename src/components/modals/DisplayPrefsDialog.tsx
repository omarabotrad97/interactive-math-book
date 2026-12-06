import { ZOOM_LEVELS } from '../../stores/persistence';
import { usePrefsStore } from '../../stores/usePrefsStore';
import { BidiNumber, Button, DialogModal } from '../ui';

export interface DisplayPrefsDialogProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Accessible Display Preferences modal managing font zoom (`rihla-prefs-v1`),
 * high contrast (`html.hc`), and calm reduced-motion mode (`html.calm`).
 */
export function DisplayPrefsDialog({ open, onClose }: DisplayPrefsDialogProps) {
  const zi = usePrefsStore((s) => s.zi);
  const zoomPct = usePrefsStore((s) => s.zoomPct);
  const hc = usePrefsStore((s) => s.hc);
  const calm = usePrefsStore((s) => s.calm);
  const zoomIn = usePrefsStore((s) => s.zoomIn);
  const zoomOut = usePrefsStore((s) => s.zoomOut);
  const toggleHighContrast = usePrefsStore((s) => s.toggleHighContrast);
  const toggleCalmMode = usePrefsStore((s) => s.toggleCalmMode);
  const resetDisplayPrefs = usePrefsStore((s) => s.resetDisplayPrefs);

  return (
    <DialogModal
      open={open}
      onClose={onClose}
      title="إعدادات العرض"
      subtitle="تخصيص حجم الخط والتباين والحركة لراحة عينيك"
      maxWidthClass="max-w-md"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={resetDisplayPrefs}>
            إعادة الضبط
          </Button>
          <Button variant="primary" size="sm" onClick={onClose}>
            تم
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--border-muted)] bg-[var(--surface-muted)] p-3.5">
          <div>
            <strong className="block text-[var(--text-md)] font-bold text-[var(--ink-dark)]">
              حجم الخط
            </strong>
            <small className="text-[var(--text-xs)] text-[var(--muted)]">
              التكبير والتصغير العام للواجهة
            </small>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              aria-label="تصغير الخط"
              disabled={zi <= 0}
              onClick={zoomOut}
            >
              أ−
            </Button>
            <BidiNumber
              value={`${zoomPct}%`}
              className="min-w-[52px] text-center text-[var(--text-sm)] font-bold text-[var(--ink-dark)]"
            />
            <Button
              variant="secondary"
              size="sm"
              aria-label="تكبير الخط"
              disabled={zi >= ZOOM_LEVELS.length - 1}
              onClick={zoomIn}
            >
              أ+
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--border-muted)] bg-[var(--surface-muted)] p-3.5">
          <div>
            <strong className="block text-[var(--text-md)] font-bold text-[var(--ink-dark)]">
              تباين عالٍ
            </strong>
            <small className="text-[var(--text-xs)] text-[var(--muted)]">
              وضوح إضافي للنصوص والحدود
            </small>
          </div>
          <Button
            variant={hc ? 'primary' : 'secondary'}
            size="sm"
            selected={hc}
            aria-pressed={hc}
            onClick={toggleHighContrast}
          >
            {hc ? 'مفعّل' : 'متوقف'}
          </Button>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--border-muted)] bg-[var(--surface-muted)] p-3.5">
          <div>
            <strong className="block text-[var(--text-md)] font-bold text-[var(--ink-dark)]">
              تقليل الحركة
            </strong>
            <small className="text-[var(--text-xs)] text-[var(--muted)]">
              إيقاف المؤثرات الانتقالية والحركية
            </small>
          </div>
          <Button
            variant={calm ? 'primary' : 'secondary'}
            size="sm"
            selected={calm}
            aria-pressed={calm}
            onClick={toggleCalmMode}
          >
            {calm ? 'مفعّل' : 'متوقف'}
          </Button>
        </div>
      </div>
    </DialogModal>
  );
}
