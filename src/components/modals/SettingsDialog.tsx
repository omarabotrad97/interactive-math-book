import { Contrast, RotateCcw, Sparkles, Type, Volume2, VolumeX } from 'lucide-react';
import { ZOOM_LEVELS } from '../../stores/persistence';
import { useBookStore } from '../../stores/useBookStore';
import { usePrefsStore } from '../../stores/usePrefsStore';
import { BidiNumber, DialogModal, PrimaryButton, SecondaryButton } from '../ui';

export interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Accessible Radix-powered Settings Dialog managing font zoom (`rihla-prefs-v1`),
 * high contrast (`html.hc`), reduced calm motion (`html.calm`), and lesson audio mute.
 */
export function SettingsDialog({ open, onClose }: SettingsDialogProps) {
  const zi = usePrefsStore((s) => s.zi);
  const zoomPct = usePrefsStore((s) => s.zoomPct);
  const hc = usePrefsStore((s) => s.hc);
  const calm = usePrefsStore((s) => s.calm);
  const zoomIn = usePrefsStore((s) => s.zoomIn);
  const zoomOut = usePrefsStore((s) => s.zoomOut);
  const toggleHighContrast = usePrefsStore((s) => s.toggleHighContrast);
  const toggleCalmMode = usePrefsStore((s) => s.toggleCalmMode);
  const resetDisplayPrefs = usePrefsStore((s) => s.resetDisplayPrefs);

  const muted = useBookStore((s) => s.book.muted);
  const toggleMuted = useBookStore((s) => s.toggleMuted);

  return (
    <DialogModal
      open={open}
      onClose={onClose}
      title="إعدادات العرض والصوت"
      subtitle="تخصيص حجم الخط والتباين والحركة والصوت لراحة عينيك"
      maxWidthClass="max-w-md"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SecondaryButton
            size="sm"
            startIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
            onClick={resetDisplayPrefs}
          >
            إعادة الضبط
          </SecondaryButton>
          <PrimaryButton size="sm" onClick={onClose}>
            تم
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-3">
        {/* Font Size */}
        <div className="flex items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--border-muted)] bg-[var(--surface-muted)] p-3.5">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--brand-primary)]">
              <Type className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <strong className="block text-[var(--text-md)] font-bold text-[var(--ink-dark)]">
                حجم الخط
              </strong>
              <small className="text-[var(--text-xs)] text-[var(--muted)]">
                التكبير والتصغير العام للواجهة
              </small>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <SecondaryButton
              size="sm"
              aria-label="تصغير الخط"
              disabled={zi <= 0}
              onClick={zoomOut}
            >
              أ−
            </SecondaryButton>
            <BidiNumber
              value={`${zoomPct}%`}
              className="min-w-[50px] text-center text-[var(--text-sm)] font-extrabold text-[var(--ink-dark)]"
            />
            <SecondaryButton
              size="sm"
              aria-label="تكبير الخط"
              disabled={zi >= ZOOM_LEVELS.length - 1}
              onClick={zoomIn}
            >
              أ+
            </SecondaryButton>
          </div>
        </div>

        {/* High Contrast */}
        <div className="flex items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--border-muted)] bg-[var(--surface-muted)] p-3.5">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--action-info)]">
              <Contrast className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <strong className="block text-[var(--text-md)] font-bold text-[var(--ink-dark)]">
                تباين عالٍ
              </strong>
              <small className="text-[var(--text-xs)] text-[var(--muted)]">
                وضوح إضافي للنصوص والحدود
              </small>
            </div>
          </div>
          <SecondaryButton
            size="sm"
            selected={hc}
            aria-pressed={hc}
            onClick={toggleHighContrast}
          >
            {hc ? 'مفعّل' : 'متوقف'}
          </SecondaryButton>
        </div>

        {/* Reduced Motion */}
        <div className="flex items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--border-muted)] bg-[var(--surface-muted)] p-3.5">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--brand-gold)]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <strong className="block text-[var(--text-md)] font-bold text-[var(--ink-dark)]">
                تقليل الحركة
              </strong>
              <small className="text-[var(--text-xs)] text-[var(--muted)]">
                إيقاف المؤثرات الانتقالية والحركية
              </small>
            </div>
          </div>
          <SecondaryButton
            size="sm"
            selected={calm}
            aria-pressed={calm}
            onClick={toggleCalmMode}
          >
            {calm ? 'مفعّل' : 'متوقف'}
          </SecondaryButton>
        </div>

        {/* Audio Toggle */}
        <div className="flex items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--border-muted)] bg-[var(--surface-muted)] p-3.5">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--brand-primary)]">
              {muted ? (
                <VolumeX className="h-4 w-4 text-[var(--muted)]" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              )}
            </span>
            <div>
              <strong className="block text-[var(--text-md)] font-bold text-[var(--ink-dark)]">
                الأصوات والقراءة
              </strong>
              <small className="text-[var(--text-xs)] text-[var(--muted)]">
                تشغيل نطق التعليمات ونغمات التحفيز
              </small>
            </div>
          </div>
          <SecondaryButton
            size="sm"
            selected={!muted}
            aria-pressed={!muted}
            onClick={toggleMuted}
          >
            {muted ? 'مكتوم' : 'مفعّل'}
          </SecondaryButton>
        </div>
      </div>
    </DialogModal>
  );
}
