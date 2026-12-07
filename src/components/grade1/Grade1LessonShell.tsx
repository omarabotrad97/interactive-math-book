import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Play,
  RotateCcw,
  Sparkles,
  Star,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBookStore } from '../../stores/useBookStore';
import { useTutorStore } from '../../stores/useTutorStore';
import { BidiNumber } from '../ui/BidiNumber';
import { SecondaryButton } from '../ui/Buttons';
import { LessonLayout } from '../lesson/LessonLayout';
import { SmartTeacherBubble } from '../tutor';

export type Grade1RouteSlug =
  | 'u0-lesson1'
  | 'u0-lesson2'
  | 'u0-lesson3'
  | 'u0-lesson4'
  | 'u0-lesson5'
  | 'cars-preview';

export interface Grade1HostConfig {
  slug: Grade1RouteSlug;
  storeKey?: 'u0Lesson1' | 'u0Lesson2' | 'u0Lesson3' | 'u0Lesson4' | 'u0Lesson5';
  viewMode: string;
  hostId: string;
  appId: string;
  prefix: string;
  hostClassName: string;
  appClassName: string;
  ariaLabel: string;
  progressLabel: string;
  slideUnitWord: string;
  navAriaLabel: string;
  prevAriaLabel: string;
  nextAriaLabel: string;
  defaultTotalSlides: number;
  actionMode: 'legacyRow' | 'primary' | 'carsPreview';
  promptBarClass: string;
  promptClass: string;
  stageClass: string;
  footerClass: string;
  feedbackClass: string;
  feedbackTextClass: string;
  hideSingleSlideNav?: boolean;
  hasStepDots?: boolean;
}

export const GRADE1_HOST_CONFIGS: Record<Grade1RouteSlug, Grade1HostConfig> = {
  'u0-lesson1': {
    slug: 'u0-lesson1',
    storeKey: 'u0Lesson1',
    viewMode: 'g1_lesson',
    hostId: 'g1-position-view',
    appId: 'g1-app',
    prefix: 'g1',
    hostClassName: 'g1-lesson-host',
    appClassName: 'g1-app',
    ariaLabel: 'الدرس الأول للصف الأول الأساسي: الموقع والاتجاه',
    progressLabel: 'تقدّم درس الموقع والاتجاه',
    slideUnitWord: 'رقم الشريحة',
    navAriaLabel: 'التنقل بين شرائح الدرس',
    prevAriaLabel: 'الشريحة السابقة',
    nextAriaLabel: 'الشريحة التالية',
    defaultTotalSlides: 16,
    actionMode: 'legacyRow',
    promptBarClass: 'g1-prompt-wrap',
    promptClass: 'g1-prompt',
    stageClass: 'g1-scene-stage',
    footerClass: 'g1-footer-dock',
    feedbackClass: 'g1-feedback',
    feedbackTextClass: 'g1-feedback-text',
    hideSingleSlideNav: true,
    hasStepDots: false,
  },
  'u0-lesson2': {
    slug: 'u0-lesson2',
    storeKey: 'u0Lesson2',
    viewMode: 'g1_lesson2',
    hostId: 'g1-numbers123-view',
    appId: 'g1n-app',
    prefix: 'g1n',
    hostClassName: 'g1-lesson-host g1n-host',
    appClassName: 'g1n-app',
    ariaLabel: 'الدرس الثاني للصف الأول الأساسي: الأعداد 1، 2، 3',
    progressLabel: 'تقدّم درس الأعداد 1، 2، 3',
    slideUnitWord: 'رقم الشاشة',
    navAriaLabel: 'التنقل بين شاشات الدرس',
    prevAriaLabel: 'الشاشة السابقة',
    nextAriaLabel: 'الشاشة التالية',
    defaultTotalSlides: 15,
    actionMode: 'primary',
    promptBarClass: 'g1n-prompt-bar',
    promptClass: 'g1n-prompt-text',
    stageClass: 'g1n-stage',
    footerClass: 'g1n-footer-dock',
    feedbackClass: 'g1n-feedback',
    feedbackTextClass: 'g1n-feedback-text',
    hideSingleSlideNav: false,
    hasStepDots: true,
  },
  'u0-lesson3': {
    slug: 'u0-lesson3',
    storeKey: 'u0Lesson3',
    viewMode: 'g1_lesson3',
    hostId: 'g1-numbers45-view',
    appId: 'g1n3-app',
    prefix: 'g1n3',
    hostClassName: 'g1-lesson-host g1n-host',
    appClassName: 'g1n-app',
    ariaLabel: 'الدرس الثالث للصف الأول الأساسي: العددان 4، 5',
    progressLabel: 'تقدّم درس العددان 4، 5',
    slideUnitWord: 'رقم الشاشة',
    navAriaLabel: 'التنقل بين شاشات الدرس',
    prevAriaLabel: 'الشاشة السابقة',
    nextAriaLabel: 'الشاشة التالية',
    defaultTotalSlides: 11,
    actionMode: 'primary',
    promptBarClass: 'g1n-prompt-bar',
    promptClass: 'g1n-prompt-text',
    stageClass: 'g1n-stage',
    footerClass: 'g1n-footer-dock',
    feedbackClass: 'g1n-feedback',
    feedbackTextClass: 'g1n-feedback-text',
    hideSingleSlideNav: false,
    hasStepDots: true,
  },
  'u0-lesson4': {
    slug: 'u0-lesson4',
    storeKey: 'u0Lesson4',
    viewMode: 'g1_lesson4',
    hostId: 'g1-zero-view',
    appId: 'g1n4-app',
    prefix: 'g1n4',
    hostClassName: 'g1-lesson-host g1n-host',
    appClassName: 'g1n-app',
    ariaLabel: 'الدرس الرابع للصف الأول الأساسي: العدد صفر',
    progressLabel: 'تقدّم درس العدد صفر',
    slideUnitWord: 'رقم الشاشة',
    navAriaLabel: 'التنقل بين شاشات الدرس',
    prevAriaLabel: 'الشاشة السابقة',
    nextAriaLabel: 'الشاشة التالية',
    defaultTotalSlides: 13,
    actionMode: 'primary',
    promptBarClass: 'g1n-prompt-bar',
    promptClass: 'g1n-prompt-text',
    stageClass: 'g1n-stage',
    footerClass: 'g1n-footer-dock',
    feedbackClass: 'g1n-feedback',
    feedbackTextClass: 'g1n-feedback-text',
    hideSingleSlideNav: false,
    hasStepDots: true,
  },
  'u0-lesson5': {
    slug: 'u0-lesson5',
    storeKey: 'u0Lesson5',
    viewMode: 'g1_lesson5',
    hostId: 'g1-numbers678-view',
    appId: 'g1n5-app',
    prefix: 'g1n5',
    hostClassName: 'g1-lesson-host g1n-host',
    appClassName: 'g1n-app',
    ariaLabel: 'الدرس الخامس للصف الأول الأساسي: الأعداد 6، 7، 8',
    progressLabel: 'تقدّم درس الأعداد 6، 7، 8',
    slideUnitWord: 'رقم الشاشة',
    navAriaLabel: 'التنقل بين شاشات الدرس',
    prevAriaLabel: 'الشاشة السابقة',
    nextAriaLabel: 'الشاشة التالية',
    defaultTotalSlides: 18,
    actionMode: 'primary',
    promptBarClass: 'g1n-prompt-bar',
    promptClass: 'g1n-prompt-text',
    stageClass: 'g1n-stage',
    footerClass: 'g1n-footer-dock',
    feedbackClass: 'g1n-feedback',
    feedbackTextClass: 'g1n-feedback-text',
    hideSingleSlideNav: false,
    hasStepDots: true,
  },
  'cars-preview': {
    slug: 'cars-preview',
    viewMode: 'g1_l5_cars_preview',
    hostId: 'g1-l5-cars-preview-view',
    appId: 'g1p-app',
    prefix: 'g1p',
    hostClassName: 'g1-lesson-host g1n-host',
    appClassName: 'g1n-app',
    ariaLabel: 'معاينة أستكشف: السيارات (الدرس الخامس)',
    progressLabel: 'تقدّم أسئلة السيارات',
    slideUnitWord: 'رقم السؤال',
    navAriaLabel: 'التنقل بين الأسئلة',
    prevAriaLabel: 'السؤال السابق',
    nextAriaLabel: 'السؤال التالي',
    defaultTotalSlides: 3,
    actionMode: 'carsPreview',
    promptBarClass: 'g1n-prompt-bar',
    promptClass: 'g1n-prompt-text',
    stageClass: 'g1n-stage g1p-stage',
    footerClass: 'g1n-footer-dock',
    feedbackClass: 'g1n-feedback',
    feedbackTextClass: 'g1n-feedback-text',
  },
};

export interface Grade1LessonShellProps {
  config: Grade1HostConfig;
  isLoading: boolean;
  onExitBeforeReady?: () => void;
}

const LESSON_NUM_BY_SLUG: Record<Grade1RouteSlug, number> = {
  'u0-lesson1': 1,
  'u0-lesson2': 2,
  'u0-lesson3': 3,
  'u0-lesson4': 4,
  'u0-lesson5': 5,
  'cars-preview': 5,
};

/**
 * Unified declarative React shell (`LessonLayout fillHeight`) hosting Grade 1 Unit 0
 * interactive lessons (`u0-lesson2..5` & `cars-preview`) behind G1SharedEngine contracts.
 */
export function Grade1LessonShell({
  config,
  isLoading,
  onExitBeforeReady,
}: Grade1LessonShellProps) {
  const p = config.prefix;
  const stageId = config.actionMode === 'legacyRow' ? 'g1-scene-stage' : `${p}-stage`;

  const totalPoints = useBookStore((s) => s.totalPoints);
  const openTutor = useTutorStore((s) => s.openTutor);
  const tutorOpen = useTutorStore((s) => s.isOpen);
  const setSlideContext = useTutorStore((s) => s.setSlideContext);

  const [showTeacherBubble, setShowTeacherBubble] = useState(false);

  const badgeRef = useRef<HTMLSpanElement | null>(null);
  const promptRef = useRef<HTMLHeadingElement | null>(null);
  const primaryBtnRef = useRef<HTMLButtonElement | null>(null);
  const muteIconRef = useRef<HTMLSpanElement | null>(null);

  // Seed initial text in externally mutated leaf elements ONCE on mount so
  // React virtual DOM updates (e.g., points / tutor bubble) never overwrite
  // G1SharedEngine's live DOM mutations (`badge`, `prompt`, `primaryBtn`, `muteIcon`).
  useEffect(() => {
    if (badgeRef.current && badgeRef.current.childNodes.length === 0) {
      badgeRef.current.innerHTML = `<bdi dir="ltr">1 / ${config.defaultTotalSlides}</bdi>`;
    }
    if (promptRef.current && !promptRef.current.textContent && isLoading) {
      promptRef.current.textContent = 'جارٍ تحميل الدرس التفاعلي...';
    }
    if (
      primaryBtnRef.current &&
      config.actionMode !== 'legacyRow' &&
      !primaryBtnRef.current.textContent
    ) {
      primaryBtnRef.current.textContent = 'تحقّق';
    }
    if (muteIconRef.current && muteIconRef.current.childNodes.length === 0) {
      muteIconRef.current.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>';
    }
  }, [config.actionMode, config.defaultTotalSlides, isLoading]);

  // Keep SmartTeacher synchronized with the live G1SharedEngine slide prompt & counter.
  useEffect(() => {
    const syncContextFromDom = () => {
      const promptText = promptRef.current?.textContent?.trim() || config.ariaLabel;
      const badgeText = badgeRef.current?.textContent?.trim() || '';
      setSlideContext({
        grade: 'grade1',
        g1LessonKey: config.storeKey || config.slug,
        lesson: LESSON_NUM_BY_SLUG[config.slug] ?? 2,
        lessonTitle: config.ariaLabel,
        stationTitle: badgeText
          ? `${config.progressLabel} (${badgeText})`
          : config.progressLabel,
        slideTitle: promptText,
        questionPrompt: promptText,
      });
    };

    syncContextFromDom();

    const observer = new MutationObserver(() => {
      syncContextFromDom();
    });
    if (promptRef.current) {
      observer.observe(promptRef.current, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }
    if (badgeRef.current) {
      observer.observe(badgeRef.current, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }

    return () => {
      observer.disconnect();
    };
  }, [config.ariaLabel, config.progressLabel, config.slug, config.storeKey, setSlideContext]);

  return (
    <LessonLayout
      id={config.hostId}
      ready={!isLoading}
      ariaLabel={config.ariaLabel}
      fillHeight
      className={cn(config.hostClassName, 'g1-unified-lesson')}
      header={
        <header
          aria-label="شريط الدرس العلوي والتقدّم"
          className="shrink-0 border-b border-[var(--border-muted)] bg-[var(--surface-card)]/95 backdrop-blur-sm pt-[max(6px,var(--safe-top))] pb-1.5 px-2 sm:px-5 sm:pt-2 sm:pb-2"
        >
          <div className="mx-auto flex max-w-4xl lg:max-w-5xl items-center justify-between gap-1 sm:gap-3 min-w-0">
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                id={`${p}-exit-btn`}
                data-audio-role="nav"
                onClick={() => {
                  if (isLoading && onExitBeforeReady) onExitBeforeReady();
                }}
                aria-label="العودة إلى الدروس"
                title="العودة إلى الدروس"
                className="inline-flex min-h-[var(--touch-min)] min-w-[44px] items-center justify-center gap-0 sm:gap-1.5 rounded-[var(--radius-sm)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] px-2.5 sm:px-3.5 py-2 font-bold text-[var(--ink-dark)] shadow-[0_var(--btn-tactile-lip-sm)_0_0_var(--surface-lip)] transition-all hover:bg-[var(--surface-muted)] hover:border-[var(--border-soft)] active:translate-y-[2px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer select-none"
              >
                <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
                <span className="hidden sm:inline text-[length:var(--text-xs)] font-bold">
                  الدروس
                </span>
              </button>
            </div>

            <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2.5">
              <div className="min-w-[28px] flex-1">
                <div
                  className="h-3 sm:h-3.5 w-full overflow-hidden rounded-[var(--radius-pill)] border border-[var(--border-neutral)] bg-[var(--surface-muted)]"
                  id={`${p}-progress-track`}
                  role="progressbar"
                  aria-label={config.progressLabel}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={0}
                >
                  <span
                    className="block h-full w-0 rounded-[var(--radius-pill)] bg-[var(--brand-primary)] transition-[width] duration-300 ease-out"
                    id={`${p}-progress-fill`}
                  />
                </div>
              </div>

              <span
                ref={badgeRef}
                className="inline-flex shrink-0 items-center rounded-[var(--radius-pill)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-2 py-0.5 text-[length:11px] sm:px-2.5 sm:py-1 sm:text-[length:var(--text-xs)] font-extrabold text-[var(--ink-dark)]"
                id={`${p}-slide-badge`}
                aria-label={config.slideUnitWord}
              />
            </div>

            <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
              <span
                aria-label="النقاط"
                className="hidden sm:inline-flex min-h-[var(--touch-min)] items-center gap-1 rounded-[var(--radius-pill)] border border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] px-2.5 py-1 text-[length:var(--text-xs)] font-extrabold text-[var(--gold-ink)]"
              >
                <Star
                  className="h-3.5 w-3.5 fill-current text-[var(--brand-gold)]"
                  aria-hidden="true"
                />
                <BidiNumber value={totalPoints} format />
              </span>

              <button
                type="button"
                className="g1r-header-btn inline-flex min-h-[var(--touch-min)] min-w-[var(--touch-min)] items-center justify-center rounded-[var(--radius-sm)] border-2 border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] p-2 font-bold text-[var(--brand-primary-dark)] shadow-[0_var(--btn-tactile-lip-sm)_0_0_var(--surface-lip)] transition-all hover:bg-[var(--brand-primary-tint-deep)] active:translate-y-[2px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer select-none"
                id={`${p}-speak-btn`}
                data-audio-role="speak"
                aria-label="استمع إلى التعليمات"
                title="استمع إلى التعليمات"
              >
                <Play className="h-[17px] w-[17px] fill-current" aria-hidden="true" />
              </button>

              <button
                type="button"
                className="g1r-header-btn inline-flex min-h-[var(--touch-min)] min-w-[var(--touch-min)] items-center justify-center rounded-[var(--radius-sm)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] p-2 font-bold text-[var(--ink-dark)] shadow-[0_var(--btn-tactile-lip-sm)_0_0_var(--surface-lip)] transition-all hover:bg-[var(--surface-muted)] active:translate-y-[2px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer select-none"
                id={`${p}-mute-btn`}
                data-audio-role="mute"
                aria-label="كتم الصوت"
                aria-pressed="false"
                title="كتم الصوت"
              >
                <span
                  ref={muteIconRef}
                  id={`${p}-mute-icon`}
                  className="inline-flex items-center justify-center text-[var(--brand-primary)]"
                />
              </button>

              <SecondaryButton
                size="sm"
                selected={tutorOpen || showTeacherBubble}
                aria-label="المعلم الذكي"
                title="المعلم الذكي"
                onClick={() => setShowTeacherBubble((v) => !v)}
                startIcon={
                  <Sparkles
                    className="h-4 w-4 text-[var(--brand-primary)]"
                    aria-hidden="true"
                  />
                }
                className="min-w-[44px] px-2.5 sm:px-3"
              >
                <span className="hidden md:inline text-[length:var(--text-xs)]">المعلم</span>
              </SecondaryButton>
            </div>
          </div>
        </header>
      }
      footer={
        <footer
          aria-label={
            config.actionMode === 'legacyRow'
              ? 'التغذية الراجعة وإعادة المحاولة'
              : 'التغذية الراجعة والإجراء الرئيسي'
          }
          className="shrink-0 border-t border-[var(--border-muted)] bg-[var(--surface-card)]/95 backdrop-blur-sm pb-[max(8px,var(--safe-bottom))] pt-2 px-3 sm:px-6 sm:pt-2.5"
        >
          <div className="mx-auto flex w-full max-w-4xl lg:max-w-5xl flex-col gap-2">
            <div
              className={cn(config.feedbackClass, 'g1r-feedback')}
              id={`${p}-feedback`}
              data-tone="idle"
              role="status"
              aria-live="polite"
              aria-atomic="true"
            >
              <span id={`${p}-feedback-icon`} aria-hidden="true" />
              <p className={cn(config.feedbackTextClass, 'g1r-feedback-text')} id={`${p}-feedback-text`} />
            </div>

            {config.actionMode === 'legacyRow' ? (
              <div className="g1-action-row" id="g1-action-row" hidden>
                <button
                  type="button"
                  className="g1-btn g1-btn-primary"
                  id="g1-next-action-btn"
                  data-audio-role="nav"
                  hidden
                >
                  <span>التالي</span>
                </button>
                <button
                  type="button"
                  className="g1-btn g1-btn-primary"
                  id="g1-retry-btn"
                  data-audio-role="action"
                >
                  <span id="g1-retry-label">أُعيد المحاولة</span>
                </button>
              </div>
            ) : (
              <div className="flex w-full items-center justify-between gap-2 sm:gap-3">
                <button
                  ref={primaryBtnRef}
                  type="button"
                  className="g1n-primary-cta g1r-primary-btn"
                  id={`${p}-primary-btn`}
                  data-audio-role="action"
                  data-mode="check"
                  disabled={config.actionMode === 'primary'}
                />

                {config.actionMode === 'carsPreview' ? (
                  <button
                    type="button"
                    id="g1p-reset-btn"
                    data-audio-role="action"
                    aria-label="إعادة النشاط"
                    title="إعادة النشاط"
                    className="inline-flex min-h-[var(--touch-min)] min-w-[44px] items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] px-3 py-2 font-bold text-[var(--ink-dark)] shadow-[0_var(--btn-tactile-lip-sm)_0_0_var(--surface-lip)] transition-all hover:bg-[var(--surface-muted)] active:translate-y-[2px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer select-none"
                  >
                    <RotateCcw className="h-[18px] w-[18px]" aria-hidden="true" />
                    <span className="text-[length:var(--text-xs)] font-bold">إعادة</span>
                  </button>
                ) : (
                  <nav
                    className="flex shrink-0 items-center gap-1.5"
                    id={`${p}-slide-nav`}
                    aria-label={config.navAriaLabel}
                    hidden={config.hideSingleSlideNav}
                  >
                    <button
                      type="button"
                      id={`${p}-prev-slide`}
                      data-audio-role="nav"
                      aria-label={config.prevAriaLabel}
                      title={config.prevAriaLabel}
                      className="g1r-step-nav-btn inline-flex min-h-[var(--touch-min)] min-w-[44px] items-center justify-center rounded-[var(--radius-sm)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] px-2.5 py-2 font-bold text-[var(--ink-dark)] shadow-[0_var(--btn-tactile-lip-sm)_0_0_var(--surface-lip)] transition-all hover:bg-[var(--surface-muted)] active:translate-y-[2px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer select-none"
                    >
                      <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      id={`${p}-next-slide`}
                      data-audio-role="nav"
                      aria-label={config.nextAriaLabel}
                      title={config.nextAriaLabel}
                      className="g1r-step-nav-btn inline-flex min-h-[var(--touch-min)] min-w-[44px] items-center justify-center rounded-[var(--radius-sm)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] px-2.5 py-2 font-bold text-[var(--ink-dark)] shadow-[0_var(--btn-tactile-lip-sm)_0_0_var(--surface-lip)] transition-all hover:bg-[var(--surface-muted)] active:translate-y-[2px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer select-none"
                    >
                      <ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" />
                    </button>
                  </nav>
                )}
              </div>
            )}
          </div>
        </footer>
      }
    >
      <div className={config.appClassName} id={config.appId}>
        <section className={config.promptBarClass} aria-label="التعليمة">
          <h1
            ref={promptRef}
            className={cn(config.promptClass, 'g1r-prompt-heading')}
            id={`${p}-prompt`}
          />
          {config.hasStepDots ? (
            <div className="g1n-step-dots" id={`${p}-step-dots`} hidden />
          ) : null}
          {config.actionMode === 'carsPreview' ? (
            <div className="g1p-status-row" id="g1p-status-row" />
          ) : null}
          {showTeacherBubble ? (
            <div className="w-full pt-1">
              <SmartTeacherBubble
                message="اقرأ التعليمة بتركيز، ويمكنك الضغط على زر السماعة أو طلب شرح مبسّط من المعلم الذكي."
                actionLabel="اسأل المعلم الذكي"
                onAction={() => openTutor('hint')}
              />
            </div>
          ) : null}
        </section>

        <div
          className={cn(config.stageClass, 'g1r-stage')}
          id={stageId}
          role="region"
          aria-label="المشهد التفاعلي"
        />
      </div>
    </LessonLayout>
  );
}
