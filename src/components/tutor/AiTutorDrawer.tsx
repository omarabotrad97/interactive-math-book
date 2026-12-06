import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { formatLessonContextSummary, isNearScrollBottom } from '../../../lib/tutor-ui';
import { useBookStore } from '../../stores/useBookStore';
import { useTutorStore } from '../../stores/useTutorStore';
import { AlertBanner, BidiNumber, Icon } from '../ui';
import { InteractiveMathVisual } from './InteractiveMathVisual';
import { RichMathText } from './RichMathText';
import { TutorQuizCard } from './TutorQuizCard';

/**
 * Full-height mobile (`100dvh`) / desktop sticky end-side drawer (`448px`) AI Tutor interface.
 * Renders contextual curriculum bar, structured rich-math messages, interactive visuals,
 * daily rewarded quizzes, live audio controls, TTS playback, and keyboard-safe composer.
 */
export function AiTutorDrawer() {
  const isOpen = useTutorStore((s) => s.isOpen);
  const messages = useTutorStore((s) => s.messages);
  const isBusy = useTutorStore((s) => s.isBusy);
  const headerBadgeText = useTutorStore((s) => s.headerBadgeText);
  const clearConfirmOpen = useTutorStore((s) => s.clearConfirmOpen);
  const undoSnapshot = useTutorStore((s) => s.undoSnapshot);
  const selectedModel = useTutorStore((s) => s.selectedModel);
  const selectedTtsMode = useTutorStore((s) => s.selectedTtsMode);
  const selectedTtsVoice = useTutorStore((s) => s.selectedTtsVoice);
  const staticTutorMode = useTutorStore((s) => s.staticTutorMode);
  const serverConfigured = useTutorStore((s) => s.serverConfigured);
  const healthChecked = useTutorStore((s) => s.healthChecked);
  const speakingMsgId = useTutorStore((s) => s.speakingMsgId);
  const speakingPhase = useTutorStore((s) => s.speakingPhase);
  const liveSession = useTutorStore((s) => s.liveSession);

  const getEffectiveContext = useTutorStore((s) => s.getEffectiveContext);
  const closeTutor = useTutorStore((s) => s.closeTutor);
  const setModel = useTutorStore((s) => s.setModel);
  const setTtsMode = useTutorStore((s) => s.setTtsMode);
  const setTtsVoice = useTutorStore((s) => s.setTtsVoice);
  const sendQuestion = useTutorStore((s) => s.sendQuestion);
  const requestVisualDiagram = useTutorStore((s) => s.requestVisualDiagram);
  const requestQuickQuiz = useTutorStore((s) => s.requestQuickQuiz);
  const toggleVisualExpanded = useTutorStore((s) => s.toggleVisualExpanded);
  const toggleClearConfirm = useTutorStore((s) => s.toggleClearConfirm);
  const confirmClearChat = useTutorStore((s) => s.confirmClearChat);
  const undoClearChat = useTutorStore((s) => s.undoClearChat);
  const toggleSpeakMessage = useTutorStore((s) => s.toggleSpeakMessage);
  const startLiveSession = useTutorStore((s) => s.startLiveSession);
  const stopLiveSession = useTutorStore((s) => s.stopLiveSession);
  const sendLiveTextTurn = useTutorStore((s) => s.sendLiveTextTurn);

  const rewardedCount = useBookStore((s) => Math.min(3, Math.max(0, s.book.aiQuiz?.rewarded || 0)));
  const prefersReduced = useReducedMotion();

  const [optionsOpen, setOptionsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [moreChipsOpen, setMoreChipsOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [dictating, setDictating] = useState(false);
  const [showNewMsgJump, setShowNewMsgJump] = useState(false);
  const [vvHeight, setVvHeight] = useState<string | null>(null);

  const logRef = useRef<HTMLDivElement | null>(null);
  const nearBottomRef = useRef(true);
  const dictationRef = useRef<{ stop: () => void } | null>(null);

  const ctx = getEffectiveContext();
  const formattedCtx = formatLessonContextSummary({
    ...ctx,
    rewardedCount,
  });

  const SpeechRecCtor =
    typeof window !== 'undefined'
      ? (
          window as unknown as {
            SpeechRecognition?: new () => {
              lang: string;
              interimResults: boolean;
              maxAlternatives: number;
              onresult: ((ev: { results?: ArrayLike<ArrayLike<{ transcript?: string }>> }) => void) | null;
              onerror: (() => void) | null;
              onend: (() => void) | null;
              start: () => void;
              stop: () => void;
            };
            webkitSpeechRecognition?: new () => {
              lang: string;
              interimResults: boolean;
              maxAlternatives: number;
              onresult: ((ev: { results?: ArrayLike<ArrayLike<{ transcript?: string }>> }) => void) | null;
              onerror: (() => void) | null;
              onend: (() => void) | null;
              start: () => void;
              stop: () => void;
            };
          }
        ).SpeechRecognition ||
        (
          window as unknown as {
            webkitSpeechRecognition?: new () => {
              lang: string;
              interimResults: boolean;
              maxAlternatives: number;
              onresult: ((ev: { results?: ArrayLike<ArrayLike<{ transcript?: string }>> }) => void) | null;
              onerror: (() => void) | null;
              onend: (() => void) | null;
              start: () => void;
              stop: () => void;
            };
          }
        ).webkitSpeechRecognition
      : undefined;

  // Track mobile virtual keyboard height cleanly via visualViewport
  useEffect(() => {
    if (!isOpen) return;
    const syncViewport = () => {
      if (window.innerWidth >= 1024) {
        setVvHeight(null);
        return;
      }
      const vv = window.visualViewport;
      if (vv) {
        setVvHeight(`${Math.round(vv.height)}px`);
      }
    };
    syncViewport();
    const vv = window.visualViewport;
    vv?.addEventListener('resize', syncViewport);
    vv?.addEventListener('scroll', syncViewport);
    window.addEventListener('resize', syncViewport);
    return () => {
      vv?.removeEventListener('resize', syncViewport);
      vv?.removeEventListener('scroll', syncViewport);
      window.removeEventListener('resize', syncViewport);
    };
  }, [isOpen]);

  // Close menus / sheet on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (optionsOpen) {
          setOptionsOpen(false);
        } else if (settingsOpen) {
          setSettingsOpen(false);
        } else {
          closeTutor();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, optionsOpen, settingsOpen, closeTutor]);

  // Smart auto-scroll when new messages arrive if user is near bottom
  useEffect(() => {
    const el = logRef.current;
    if (!el || !isOpen) return;
    if (nearBottomRef.current) {
      el.scrollTop = el.scrollHeight;
      setShowNewMsgJump(false);
    } else if (messages.length > 1) {
      setShowNewMsgJump(true);
    }
  }, [messages, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = draft.trim();
    if (!q || isBusy) return;
    setDraft('');
    nearBottomRef.current = true;
    if (liveSession.active) {
      sendLiveTextTurn(q);
    } else {
      void sendQuestion(q, 'chat', q);
    }
  };

  const handleQuickChip = (kind: string) => {
    setMoreChipsOpen(false);
    nearBottomRef.current = true;
    if (kind === 'custom-quiz') {
      void requestQuickQuiz();
    } else if (kind === 'visualize') {
      void requestVisualDiagram();
    } else if (kind === 'explain') {
      void sendQuestion(
        `اشرح لي محتوى «${ctx.slideTitle || ctx.stationTitle}» في درس «${ctx.lessonTitle}» بالتفصيل مع خطوات واضحة.`,
        'explain',
        'اشرح لي',
      );
    } else if (kind === 'example') {
      void sendQuestion(
        `أعطني مثالاً عددياً إضافياً مبسطاً يوضح فكرة «${ctx.lessonTitle}».`,
        'example',
        'أعطني مثالًا',
      );
    } else if (kind === 'hint') {
      void sendQuestion(
        'أعطني تلميحاً ذكياً يساعدني على حل السؤال في هذه الخطوة بنفسي دون كشف الإجابة النهائية.',
        'hint',
        'تلميح',
      );
    }
  };

  const handleDictate = () => {
    if (!SpeechRecCtor) return;
    if (dictating && dictationRef.current) {
      try {
        dictationRef.current.stop();
      } catch {}
      dictationRef.current = null;
      setDictating(false);
      return;
    }
    if (liveSession.active) stopLiveSession();
    try {
      const rec = new SpeechRecCtor();
      rec.lang = 'ar-SA';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      dictationRef.current = rec;
      setDictating(true);
      rec.onresult = (ev) => {
        const spoken = ev.results?.[0]?.[0]?.transcript || '';
        if (spoken) {
          setDraft((prev) => `${prev.trim() ? `${prev} ` : ''}${spoken}`.slice(0, 600));
        }
      };
      rec.onerror = () => {
        dictationRef.current = null;
        setDictating(false);
      };
      rec.onend = () => {
        dictationRef.current = null;
        setDictating(false);
      };
      rec.start();
    } catch {
      setDictating(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          id="ai-tutor-sheet"
          role="dialog"
          aria-modal="false"
          aria-labelledby="ai-tutor-title"
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -24 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          style={vvHeight ? { height: `min(88dvh, ${vvHeight})`, maxHeight: vvHeight } : undefined}
          className="fixed inset-x-0 bottom-0 z-[75] flex h-[min(86dvh,680px)] flex-col overflow-hidden rounded-t-[var(--radius-2xl)] border-t-2 border-[var(--border-neutral)] bg-[var(--canvas-desk)] text-[var(--ink-dark)] shadow-[var(--shadow-sheet)] lg:inset-y-0 lg:inset-inline-start-auto lg:inset-inline-end-0 lg:h-[100dvh] lg:w-[420px] lg:rounded-none lg:border-t-0 lg:border-s lg:shadow-[var(--shadow-md)]"
        >
          {/* Header */}
          <header className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-muted)] bg-[var(--surface-card)] px-3.5 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] text-[var(--brand-primary)]">
                <Icon name="owl" size={26} />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2
                    id="ai-tutor-title"
                    className="font-[family-name:var(--font-heading)] text-[var(--text-base)] font-extrabold text-[var(--ink-dark)]"
                  >
                    المعلم الذكي
                  </h2>
                  {headerBadgeText ? (
                    <span className="rounded-[var(--radius-pill)] border border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] px-2 py-0.5 text-[10px] font-bold text-[var(--brand-primary-dark)]">
                      {headerBadgeText}
                    </span>
                  ) : null}
                </div>
                <p className="truncate text-[var(--text-2xs)] text-[var(--muted)]">
                  أتعلم معك خطوة بخطوة
                </p>
              </div>
            </div>

            <div className="relative flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                aria-label="خيارات المعلم الذكي"
                aria-haspopup="menu"
                aria-expanded={optionsOpen}
                onClick={() => setOptionsOpen((v) => !v)}
                className="inline-flex min-h-[var(--touch-min)] min-w-[var(--touch-min)] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--ink-dark)] hover:bg-[var(--surface-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
              >
                <Icon name="moreHorizontal" size={18} />
              </button>

              {optionsOpen ? (
                <div
                  role="menu"
                  aria-label="قائمة خيارات المعلم الذكي"
                  className="absolute top-[calc(100%+6px)] end-0 z-20 min-w-[205px] rounded-[var(--radius-md)] border border-[var(--border-neutral)] bg-[var(--surface-card)] p-1.5 shadow-[var(--shadow-md)]"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOptionsOpen(false);
                      setSettingsOpen((v) => !v);
                    }}
                    className="flex min-h-[var(--touch-min)] w-full items-center gap-2 rounded-[var(--radius-sm)] px-3 text-start text-[var(--text-xs)] font-bold text-[var(--ink-dark)] hover:bg-[var(--surface-muted)] cursor-pointer"
                  >
                    <Icon name="gear" size={16} />
                    <span>إعدادات الشرح والصوت</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOptionsOpen(false);
                      toggleClearConfirm(true);
                    }}
                    className="flex min-h-[var(--touch-min)] w-full items-center gap-2 rounded-[var(--radius-sm)] px-3 text-start text-[var(--text-xs)] font-bold text-[var(--ink-dark)] hover:bg-[var(--surface-muted)] cursor-pointer"
                  >
                    <Icon name="refresh" size={16} />
                    <span>بدء محادثة جديدة</span>
                  </button>
                </div>
              ) : null}

              <button
                type="button"
                aria-label="إغلاق المعلم الذكي"
                onClick={closeTutor}
                className="inline-flex min-h-[var(--touch-min)] min-w-[var(--touch-min)] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--ink-dark)] hover:bg-[var(--surface-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
              >
                <Icon name="close" size={18} />
              </button>
            </div>
          </header>

          {/* Confirm Clear Conversation Banner */}
          {clearConfirmOpen ? (
            <div className="shrink-0 border-b border-[var(--warn-border)] bg-[var(--warn-wash)] px-3.5 py-2.5 text-[var(--warn-ink)]">
              <p className="text-[var(--text-xs)] font-bold">
                سيتم مسح الرسائل والشروحات الحالية لبدء محادثة جديدة حول الدرس.
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={confirmClearChat}
                  className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-sm)] bg-[var(--red)] px-3 text-[var(--text-xs)] font-bold text-white cursor-pointer"
                >
                  مسح المحادثة
                </button>
                <button
                  type="button"
                  onClick={() => toggleClearConfirm(false)}
                  className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-sm)] border border-[var(--border-neutral)] bg-[var(--surface-card)] px-3 text-[var(--text-xs)] font-bold text-[var(--ink-dark)] cursor-pointer"
                >
                  إبقاء المحادثة
                </button>
              </div>
            </div>
          ) : null}

          {/* Undo Clear Banner */}
          {undoSnapshot ? (
            <div
              role="status"
              aria-live="polite"
              className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-muted)] bg-[var(--surface-muted)] px-3.5 py-2 text-[var(--text-xs)]"
            >
              <span className="font-bold text-[var(--ink-dark)]">
                بدأت محادثة جديدة وتم مسح الرسائل السابقة.
              </span>
              <button
                type="button"
                onClick={undoClearChat}
                className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-sm)] border border-[var(--brand-primary-border)] bg-[var(--surface-card)] px-3 font-extrabold text-[var(--brand-primary-dark)] cursor-pointer"
              >
                تراجع
              </button>
            </div>
          ) : null}

          {/* Tutor Settings Panel */}
          {settingsOpen ? (
            <section
              aria-label="إعدادات المعلم الذكي"
              className="shrink-0 space-y-2.5 border-b border-[var(--border-neutral)] bg-[var(--surface-card)] px-3.5 py-3"
            >
              <div className="flex items-center justify-between">
                <strong className="text-[var(--text-xs)] font-extrabold text-[var(--ink-dark)]">
                  إعدادات الشرح والصوت
                </strong>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-sm)] px-3 text-[var(--text-xs)] font-extrabold text-[var(--brand-primary-dark)] hover:bg-[var(--brand-primary-tint)] cursor-pointer"
                >
                  تم
                </button>
              </div>

              <div>
                <span className="mb-1 block text-[var(--text-2xs)] font-bold text-[var(--muted)]">
                  أسلوب الشرح المكتوب
                </span>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="اختيار سرعة وعمق الشرح">
                  {[
                    { id: 'gemini-3.1-flash-lite' as const, label: 'مختصر وسريع' },
                    { id: 'gemini-4-hydrogen' as const, label: 'مفصّل خطوة بخطوة' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={selectedModel === item.id}
                      onClick={() => setModel(item.id)}
                      className={[
                        'inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-sm)] border px-2.5 text-[var(--text-xs)] font-bold cursor-pointer',
                        selectedModel === item.id
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-primary-tint)] text-[var(--brand-primary-dark)]'
                          : 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--ink-dark)]',
                      ].join(' ')}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-1 block text-[var(--text-2xs)] font-bold text-[var(--muted)]">
                  قراءة الشروحات صوتياً
                </span>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="اختيار محرك الصوت">
                  {[
                    { id: 'gemini-3.8-flash-lite-tts' as const, label: 'صوت طبيعي سريع' },
                    { id: 'gemini-3.8-flash-tts' as const, label: 'صوت تعبيري واضح' },
                    { id: 'browser' as const, label: 'صوت الجهاز' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={selectedTtsMode === item.id}
                      onClick={() => setTtsMode(item.id)}
                      className={[
                        'inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-sm)] border px-2.5 text-[var(--text-xs)] font-bold cursor-pointer',
                        selectedTtsMode === item.id
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-primary-tint)] text-[var(--brand-primary-dark)]'
                          : 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--ink-dark)]',
                      ].join(' ')}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-1 block text-[var(--text-2xs)] font-bold text-[var(--muted)]">
                  نبرة صوت المعلم
                </span>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="اختيار نبرة الصوت">
                  {[
                    { id: 'Kore' as const, label: 'واضح ودافئ' },
                    { id: 'Zephyr' as const, label: 'هادئ وودود' },
                    { id: 'Puck' as const, label: 'حيوي ومشجّع' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={selectedTtsVoice === item.id}
                      onClick={() => setTtsVoice(item.id)}
                      className={[
                        'inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-sm)] border px-2.5 text-[var(--text-xs)] font-bold cursor-pointer',
                        selectedTtsVoice === item.id
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-primary-tint)] text-[var(--brand-primary-dark)]'
                          : 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--ink-dark)]',
                      ].join(' ')}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {healthChecked && (staticTutorMode || !serverConfigured) ? (
                <p className="text-[var(--text-2xs)] font-bold leading-relaxed text-[var(--muted)]">
                  {staticTutorMode
                    ? 'المعلم الذكي التفاعلي مفعّل مباشرة على هذه الصفحة (الشرح الخطوة بخطوة، الرسوم البصرية، الاختبارات، والقراءة الصوتية).'
                    : 'يعمل الشرح المنهجي المدمج حالياً عند عدم توفر اتصال مباشر بالخادم.'}
                </p>
              ) : null}
            </section>
          ) : null}

          {/* Collapsible Context Bar */}
          <section
            aria-label="سياق الدرس الحالي"
            className="shrink-0 border-b border-[var(--border-muted)] bg-[var(--surface-muted)] px-3.5 py-2"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <strong className="block truncate text-[var(--text-xs)] font-extrabold text-[var(--ink-dark)]">
                  {formattedCtx.headline}
                </strong>
                {formattedCtx.subline ? (
                  <span className="block truncate text-[var(--text-2xs)] text-[var(--muted)]">
                    {formattedCtx.subline}
                  </span>
                ) : null}
              </div>

              <button
                type="button"
                aria-expanded={detailsOpen}
                onClick={() => setDetailsOpen((v) => !v)}
                className="inline-flex min-h-[var(--touch-min)] shrink-0 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-muted)] bg-[var(--surface-card)] px-2.5 text-[var(--text-2xs)] font-bold text-[var(--brand-primary-dark)] cursor-pointer"
              >
                <span>تفاصيل الدرس</span>
                <Icon name={detailsOpen ? 'chevronUp' : 'chevronDown'} size={14} />
              </button>
            </div>

            {detailsOpen ? (
              <div className="mt-2 space-y-1 border-t border-[var(--border-muted)] pt-2 text-[var(--text-2xs)] text-[var(--ink-slate)]">
                {formattedCtx.detailsFocus ? (
                  <p>
                    {ctx.isTeachingSlide ? 'محتوى الشريحة: ' : 'التركيز الحالي: '}
                    {formattedCtx.detailsFocus}
                  </p>
                ) : null}
                {formattedCtx.detailsSkill ? (
                  <p>المهارة المستهدفة: {formattedCtx.detailsSkill}</p>
                ) : null}
                {formattedCtx.detailsNumbers ? (
                  <p>
                    الأعداد في الشريحة: <BidiNumber value={formattedCtx.detailsNumbers} />
                  </p>
                ) : null}
                <p className="font-bold text-[var(--gold-ink)]">
                  مكافآت اليوم: <BidiNumber value={rewardedCount} /> من <BidiNumber value="3" />
                </p>
              </div>
            ) : null}
          </section>

          {ctx.examSocraticMode ? (
            <div className="shrink-0 border-b border-[var(--warn-border)] bg-[var(--warn-wash)] px-3.5 py-2 text-[var(--text-2xs)] font-bold text-[var(--warn-ink)]">
              وضع الاختبار الرسمي: يقدّم المعلم الذكي تلميحات توجيهية فقط دون كشف الإجابة النهائية حتى تسليم الاختبار.
            </div>
          ) : null}

          {/* Chat Message Stream */}
          <div className="relative min-h-0 flex-1 overflow-hidden">
            <div
              ref={logRef}
              role="log"
              aria-live="polite"
              aria-label="رسائل المحادثة"
              onScroll={(e) => {
                const el = e.currentTarget;
                const near = isNearScrollBottom(el.scrollTop, el.scrollHeight, el.clientHeight);
                nearBottomRef.current = near;
                if (near && showNewMsgJump) setShowNewMsgJump(false);
              }}
              className="h-full space-y-3 overflow-y-auto px-3.5 py-3"
            >
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                const isMsgSpeaking = speakingMsgId === msg.id;

                return (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2 ${isUser ? 'justify-start' : 'justify-end'}`.trim()}
                  >
                    {!isUser ? (
                      <span
                        aria-hidden="true"
                        className="mb-1 hidden sm:inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)]"
                      >
                        <Icon name="owl" size={20} />
                      </span>
                    ) : null}
                    <article
                      className={[
                        'max-w-[88%] rounded-[var(--radius-card)] border-2 p-3 text-[var(--text-sm)] shadow-[var(--shadow-xs)]',
                        isUser
                          ? 'rounded-ss-[4px] border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] text-[var(--ink-dark)]'
                          : 'rounded-se-[4px] border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)]',
                      ].join(' ')}
                    >
                      {msg.customLabel ? (
                        <span className="mb-1.5 inline-block rounded-[var(--radius-pill)] border border-[var(--border-muted)] bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-bold text-[var(--muted)]">
                          {msg.customLabel}
                        </span>
                      ) : null}

                      {msg.isTyping ? (
                        <div className="flex items-center gap-1.5 py-1 text-[var(--text-xs)] text-[var(--muted)]">
                          <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--brand-primary)]" />
                          <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--brand-primary)] [animation-delay:120ms]" />
                          <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--brand-primary)] [animation-delay:240ms]" />
                          <span className="ms-1 font-bold">يفكّر المعلم…</span>
                        </div>
                      ) : (
                        <RichMathText text={msg.text} />
                      )}

                      {/* Welcome Starter Prompt Chips */}
                      {msg.starters && msg.starters.length > 0 ? (
                        <div className="mt-2.5 flex flex-col gap-1.5">
                          {msg.starters.map((st, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                nearBottomRef.current = true;
                                if (st.kind === 'visualize') {
                                  void requestVisualDiagram();
                                } else if (st.kind === 'explain' || st.kind === 'example' || st.kind === 'hint') {
                                  void sendQuestion(st.label, st.kind, st.label);
                                } else if (st.query) {
                                  void sendQuestion(st.query, 'chat', st.label);
                                }
                              }}
                              className="min-h-[var(--touch-min)] rounded-[var(--radius-sm)] border border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] px-3 py-1.5 text-start text-[var(--text-xs)] font-bold text-[var(--brand-primary-dark)] hover:bg-[var(--brand-primary-tint-deep)] cursor-pointer"
                            >
                              {st.label}
                            </button>
                          ))}
                        </div>
                      ) : null}

                      {/* Embedded Interactive Quiz Card */}
                      {msg.quiz ? <TutorQuizCard quiz={msg.quiz} /> : null}

                      {/* Embedded Interactive Visual Diagram Slot */}
                      {msg.visual ? (
                        <div className="mt-2.5">
                          <button
                            type="button"
                            aria-expanded={Boolean(msg.visualExpanded)}
                            onClick={() => toggleVisualExpanded(msg.id)}
                            className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--action-info-border)] bg-[var(--action-info-wash)] px-3 text-[var(--text-xs)] font-bold text-[var(--action-info)] cursor-pointer"
                          >
                            <Icon name="chart" size={14} />
                            <span>
                              {msg.visualExpanded
                                ? 'إخفاء الرسم التوضيحي التفاعلي'
                                : 'عرض الرسم التوضيحي التفاعلي لهذا المفهوم'}
                            </span>
                          </button>
                          {msg.visualExpanded ? (
                            <InteractiveMathVisual spec={msg.visual} ctx={ctx} />
                          ) : null}
                        </div>
                      ) : null}

                      {/* Speak Toggle Footer on Assistant Messages */}
                      {!isUser && !msg.hideSpeak && !msg.isTyping && msg.text ? (
                        <div className="mt-2 flex items-center justify-end border-t border-[var(--border-muted)] pt-1.5">
                          <button
                            type="button"
                            aria-pressed={isMsgSpeaking}
                            aria-label="استمع إلى شرح المعلم"
                            onClick={() => void toggleSpeakMessage(msg.id)}
                            className={[
                              'inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-[var(--radius-pill)] border px-3 text-[var(--text-2xs)] font-bold transition-colors cursor-pointer',
                              isMsgSpeaking
                                ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                                : 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--ink-dark)] hover:bg-[var(--surface-subtle)]',
                            ].join(' ')}
                          >
                            <Icon name={isMsgSpeaking ? 'volumeMute' : 'volume'} size={13} />
                            <span>
                              {isMsgSpeaking && speakingPhase === 'loading'
                                ? 'جارٍ التحميل…'
                                : isMsgSpeaking
                                  ? 'إيقاف'
                                  : 'استمع'}
                            </span>
                          </button>
                        </div>
                      ) : null}
                    </article>
                  </div>
                );
              })}
            </div>

            {showNewMsgJump ? (
              <button
                type="button"
                onClick={() => {
                  if (logRef.current) {
                    logRef.current.scrollTop = logRef.current.scrollHeight;
                    nearBottomRef.current = true;
                    setShowNewMsgJump(false);
                  }
                }}
                className="absolute bottom-3 start-1/2 -translate-x-1/2 inline-flex min-h-[var(--touch-min)] items-center gap-1 rounded-[var(--radius-pill)] bg-[var(--brand-primary)] px-4 text-[var(--text-xs)] font-bold text-white shadow-[var(--shadow-sm)] cursor-pointer"
              >
                <span>رسالة جديدة</span>
                <Icon name="chevronDown" size={14} />
              </button>
            ) : null}
          </div>

          {/* Bottom Dock: Live Bar + Quick Chips + Composer */}
          <footer className="shrink-0 space-y-2 border-t border-[var(--border-muted)] bg-[var(--surface-card)] px-3.5 py-2.5">
            {liveSession.active ? (
              <AlertBanner tone="info" icon="mic" title={liveSession.titleText}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>{liveSession.statusText}</span>
                  <button
                    type="button"
                    onClick={() => stopLiveSession()}
                    className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-sm)] bg-[var(--red)] px-3 text-[var(--text-xs)] font-bold text-white cursor-pointer"
                  >
                    إنهاء
                  </button>
                </div>
              </AlertBanner>
            ) : null}

            {/* Quick Prompt Chips */}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="أدوات مساعدة سريعة">
              {[
                { kind: 'explain', label: 'اشرح لي' },
                { kind: 'example', label: 'أعطني مثالًا' },
                { kind: 'hint', label: 'تلميح' },
              ].map((chip) => (
                <button
                  key={chip.kind}
                  type="button"
                  onClick={() => handleQuickChip(chip.kind)}
                  className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-pill)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-3 text-[var(--text-xs)] font-bold text-[var(--ink-dark)] hover:bg-[var(--brand-primary-tint)] cursor-pointer"
                >
                  {chip.label}
                </button>
              ))}

              <button
                type="button"
                aria-expanded={moreChipsOpen}
                onClick={() => setMoreChipsOpen((v) => !v)}
                className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-pill)] border border-[var(--border-neutral)] bg-[var(--surface-card)] px-3 text-[var(--text-xs)] font-bold text-[var(--brand-primary-dark)] cursor-pointer"
              >
                {moreChipsOpen ? 'أقل' : 'المزيد'}
              </button>

              {moreChipsOpen ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleQuickChip('custom-quiz')}
                    className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-pill)] border border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] px-3 text-[var(--text-xs)] font-bold text-[var(--gold-ink)] cursor-pointer"
                  >
                    اختبر فهمي
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickChip('visualize')}
                    className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-pill)] border border-[var(--action-info-border)] bg-[var(--action-info-wash)] px-3 text-[var(--text-xs)] font-bold text-[var(--action-info)] cursor-pointer"
                  >
                    رسم توضيحي
                  </button>
                </>
              ) : null}
            </div>

            {/* Composer Form */}
            <form onSubmit={handleSubmit} className="flex items-end gap-2">
              <textarea
                rows={1}
                maxLength={600}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    if (draft.trim() && !isBusy) {
                      handleSubmit(e);
                    }
                  }
                }}
                placeholder="اسأل عن الدرس…"
                aria-label="اسأل عن الدرس"
                className="min-h-[var(--touch-min)] max-h-24 flex-1 resize-none rounded-[var(--radius-md)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-3 py-2.5 text-[var(--text-sm)] text-[var(--ink-dark)] placeholder:text-[var(--muted)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]"
              />

              {SpeechRecCtor ? (
                <button
                  type="button"
                  aria-pressed={dictating}
                  aria-label="إملاء نصي بالصوت"
                  onClick={handleDictate}
                  className={[
                    'inline-flex min-h-[var(--touch-min)] min-w-[var(--touch-min)] items-center justify-center rounded-[var(--radius-md)] border cursor-pointer',
                    dictating
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                      : 'border-[var(--border-neutral)] bg-[var(--surface-muted)] text-[var(--ink-dark)]',
                  ].join(' ')}
                >
                  <Icon name={dictating ? 'micOff' : 'mic'} size={17} />
                </button>
              ) : null}

              <button
                type="button"
                aria-pressed={liveSession.active}
                aria-label="بدء محادثة صوتية مباشرة"
                onClick={() => void startLiveSession(false)}
                className={[
                  'inline-flex min-h-[var(--touch-min)] items-center gap-1 rounded-[var(--radius-md)] border px-2.5 text-[var(--text-xs)] font-bold cursor-pointer',
                  liveSession.active
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                    : 'border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] text-[var(--brand-primary-dark)]',
                ].join(' ')}
              >
                <Icon name="mic" size={16} />
                <span className="hidden sm:inline">صوت مباشر</span>
              </button>

              <button
                type="submit"
                disabled={!draft.trim() || isBusy}
                aria-label="إرسال السؤال"
                className="inline-flex min-h-[var(--touch-min)] min-w-[var(--touch-min)] items-center justify-center rounded-[var(--radius-md)] bg-[var(--action-primary)] text-white hover:bg-[var(--action-primary-hover)] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                <Icon name="arrowLeft" size={18} />
              </button>
            </form>
          </footer>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
