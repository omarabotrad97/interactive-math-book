import { useNavigate } from 'react-router-dom';
import { getLessonMapContext } from '../../data/lessonMapsData';
import { useBookStore } from '../../stores/useBookStore';
import { useAudioFeedback } from '../../hooks/useAudioFeedback';
import type { Grade5LessonKey } from '../../types/book';
import { ar } from '../../utils/arabicMath';
import { AlertBanner, BidiNumber, Button, Card, DialogModal, Icon } from '../ui';

export interface StationInfoSheetProps {
  open: boolean;
  lessonKey: Grade5LessonKey;
  nodeId: number;
  onClose: () => void;
}

/**
 * Station information modal displaying mastery stars, learning goal, estimated duration,
 * prerequisite lock explanation, and Start/Review launch button.
 */
export function StationInfoSheet({
  open,
  lessonKey,
  nodeId,
  onClose,
}: StationInfoSheetProps) {
  const navigate = useNavigate();
  const book = useBookStore((s) => s.book);
  const testModeEnabled = useBookStore((s) => s.testModeEnabled);
  const { playTone, haptic } = useAudioFeedback();

  const ctx = getLessonMapContext(lessonKey, book, testModeEnabled);
  const node = ctx.nodes[nodeId] ?? ctx.nodes[0];
  if (!node) return null;

  const completed = ctx.isCompleted(node.id);
  const unlocked = ctx.isUnlocked(node.id);
  const stars = ctx.getStars(node.id);
  const prevNode = node.id > 0 ? ctx.nodes[node.id - 1] : null;
  const cleanTitle = node.title.replace(/^\d+\.\s*/, '');

  const starsHint =
    stars >= 3
      ? 'إنجاز متقن! حصدت النجوم الثلاث الكاملة دون أخطاء.'
      : stars === 2
        ? 'أداء جميل بنجمتين! راجع المحطة لتحصد النجمة الثالثة.'
        : 'تم الإكمال بنجمة واحدة. أعد المراجعة لرفع تقييمك إلى 3 نجوم!';

  const handleLaunch = () => {
    if (!unlocked) {
      playTone(false, 240);
      haptic(false);
      return;
    }
    onClose();
    navigate(`/lesson/${lessonKey}/station/${node.id}`);
  };

  return (
    <DialogModal
      open={open}
      onClose={onClose}
      title={cleanTitle}
      subtitle={`المحطة ${ar(node.id + 1)} من ${ar(ctx.nodes.length)} · ${node.tag}`}
      variant="sheet"
      maxWidthClass="max-w-lg"
      footer={
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            size="md"
            className="flex-1"
            disabled={!unlocked}
            onClick={handleLaunch}
          >
            {completed ? 'راجع المحطة الآن' : 'ابدأ المحطة الآن'}
          </Button>
          <Button variant="secondary" size="md" onClick={onClose}>
            إغلاق
          </Button>
        </div>
      }
    >
      <div className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <span
            className={[
              'inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border px-3 py-1 text-[var(--text-xs)] font-bold',
              completed
                ? 'border-[var(--success-border)] bg-[var(--success-wash)] text-[var(--success-ink)]'
                : unlocked
                  ? 'border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] text-[var(--brand-primary-dark)]'
                  : 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--muted)]',
            ].join(' ')}
          >
            <Icon name={completed ? 'check' : unlocked ? node.icon : 'lock'} size={14} />
            <span>{completed ? 'مكتملة' : unlocked ? 'متاحة' : 'مقفلة'}</span>
          </span>

          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-muted)] bg-[var(--brand-primary-tint)] text-[var(--brand-primary)]">
            <Icon name={node.icon} size={20} />
          </div>
        </div>

        {completed && stars > 0 ? (
          <Card tone="highlighted" padding="sm">
            <div className="flex items-center justify-between gap-2">
              <strong className="text-[var(--text-sm)] font-bold text-[var(--ink-dark)]">
                نجوم الإتقان:
              </strong>
              <div
                className="flex items-center gap-1"
                aria-label={`${ar(stars)} من 3 نجوم`}
              >
                {[1, 2, 3].map((idx) => (
                  <Icon
                    key={idx}
                    name={idx <= stars ? 'star' : 'starOutline'}
                    size={20}
                    className={
                      idx <= stars ? 'text-[var(--brand-gold)]' : 'text-[var(--border-soft)]'
                    }
                  />
                ))}
              </div>
            </div>
            <p className="mt-1 text-[var(--text-xs)] text-[var(--ink-slate)]">{starsHint}</p>
          </Card>
        ) : null}

        <Card tone="subtle" padding="sm">
          <strong className="block text-[var(--text-xs)] font-bold text-[var(--muted)]">
            ما ستتعلّمه وتكتشفه:
          </strong>
          <p className="mt-1 text-[var(--text-sm)] leading-relaxed text-[var(--ink-dark)]">
            {node.sub}
          </p>
        </Card>

        <div className="grid grid-cols-3 gap-2 text-center">
          <Card tone="default" padding="sm">
            <small className="block text-[var(--text-2xs)] text-[var(--muted)]">المكافأة</small>
            <strong className="mt-0.5 block text-[var(--text-xs)] font-bold text-[var(--ink-dark)]">
              <BidiNumber value={node.points} /> نقطة
            </strong>
          </Card>
          <Card tone="default" padding="sm">
            <small className="block text-[var(--text-2xs)] text-[var(--muted)]">المدة المقدرة</small>
            <strong className="mt-0.5 block text-[var(--text-xs)] font-bold text-[var(--ink-dark)]">
              {node.duration}
            </strong>
          </Card>
          <Card tone="default" padding="sm">
            <small className="block text-[var(--text-2xs)] text-[var(--muted)]">النوع</small>
            <strong className="mt-0.5 block text-[var(--text-xs)] font-bold text-[var(--ink-dark)]">
              {node.isGate ? 'بوابة التقييم' : node.kind === 'lesson' || node.kind === 'story' ? 'شرح تفاعلي' : 'تدريب وتطبيق'}
            </strong>
          </Card>
        </div>

        {!unlocked ? (
          <AlertBanner tone="warning" icon="lock" title="شرط فتح المحطة:">
            أكمل «{prevNode ? prevNode.title.replace(/^\d+\.\s*/, '') : 'المحطة السابقة'}» أولًا
            لإتاحة هذا التحدي بالترتيب.
          </AlertBanner>
        ) : null}
      </div>
    </DialogModal>
  );
}
