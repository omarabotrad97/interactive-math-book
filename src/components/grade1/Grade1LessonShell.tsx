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

/**
 * Unified declarative JSX lesson shell replacing all 5 duplicated Grade 1 HTML view blocks.
 * Renders exact mobile-first topbar, progress bar, prompt dock, interactive stage container,
 * status feedback region, and lesson-specific primary action controls.
 */
export function Grade1LessonShell({
  config,
  isLoading,
  onExitBeforeReady,
}: Grade1LessonShellProps) {
  const p = config.prefix;
  const stageId = config.actionMode === 'legacyRow' ? 'g1-scene-stage' : `${p}-stage`;

  return (
    <section
      id={config.hostId}
      className={config.hostClassName}
      data-g1-ready={!isLoading ? 'true' : 'false'}
      aria-label={config.ariaLabel}
    >
      <div className={config.appClassName} id={config.appId}>
        <header className="g1-topbar" aria-label="شريط التنقل والتقدّم والصوت">
          <div className="g1-progress-cluster">
            <button
              type="button"
              className="g1-btn g1-btn-back"
              id={`${p}-exit-btn`}
              data-audio-role="nav"
              onClick={() => {
                if (isLoading && onExitBeforeReady) onExitBeforeReady();
              }}
              aria-label="العودة إلى دروس الصف الأول"
              title="العودة إلى دروس الصف الأول"
            >
              <svg
                className="g1-btn-svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
              <span className="g1-btn-back-label">الدروس</span>
            </button>

            {config.actionMode === 'carsPreview' ? (
              <button
                type="button"
                className="g1-btn g1p-reset-btn"
                id="g1p-reset-btn"
                data-audio-role="action"
                aria-label="إعادة النشاط"
                title="إعادة النشاط"
              >
                <svg
                  className="g1-btn-svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
                <span className="g1p-reset-label">إعادة</span>
              </button>
            ) : (
              <nav
                className="g1-slide-nav"
                id={`${p}-slide-nav`}
                aria-label={config.navAriaLabel}
                hidden={config.hideSingleSlideNav}
              >
                <button
                  type="button"
                  className="g1-btn g1-btn-icon"
                  id={`${p}-prev-slide`}
                  data-audio-role="nav"
                  aria-label={config.prevAriaLabel}
                  title={config.prevAriaLabel}
                >
                  <svg
                    className="g1-btn-svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="g1-btn g1-btn-icon"
                  id={`${p}-next-slide`}
                  data-audio-role="nav"
                  aria-label={config.nextAriaLabel}
                  title={config.nextAriaLabel}
                >
                  <svg
                    className="g1-btn-svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>
              </nav>
            )}

            <div
              className="g1-progress-track"
              id={`${p}-progress-track`}
              role="progressbar"
              aria-label={config.progressLabel}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={0}
            >
              <span className="g1-progress-fill" id={`${p}-progress-fill`} />
            </div>

            <span
              className="g1-slide-badge"
              id={`${p}-slide-badge`}
              aria-label={config.slideUnitWord}
            >
              <bdi dir="ltr">1 / {config.defaultTotalSlides}</bdi>
            </span>
          </div>

          <div className="g1-audio-controls">
            <button
              type="button"
              className="g1-btn g1-btn-speak"
              id={`${p}-speak-btn`}
              data-audio-role="speak"
              aria-label="استمع إلى التعليمة"
              title="استمع إلى التعليمة"
            >
              <svg
                className="g1-btn-svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9.5" />
                <polygon points="10 8.5 16 12 10 15.5 10 8.5" fill="currentColor" stroke="none" />
              </svg>
              <span className="g1-btn-speak-label">استمع</span>
            </button>

            <button
              type="button"
              className="g1-btn g1-btn-icon"
              id={`${p}-mute-btn`}
              data-audio-role="mute"
              aria-label="كتم الصوت"
              aria-pressed="false"
              title="كتم الصوت"
            >
              <span id={`${p}-mute-icon`}>
                <svg
                  className="g1-btn-svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
              </span>
            </button>
          </div>
        </header>

        <section className={config.promptBarClass} aria-label="التعليمة">
          <h2 className={config.promptClass} id={`${p}-prompt`}>
            {isLoading ? 'جارٍ تحميل الدرس التفاعلي...' : ''}
          </h2>
          {config.hasStepDots ? <div className="g1n-step-dots" id={`${p}-step-dots`} hidden /> : null}
          {config.actionMode === 'carsPreview' ? (
            <div className="g1p-status-row" id="g1p-status-row" />
          ) : null}
        </section>

        <div
          className={config.stageClass}
          id={stageId}
          role="region"
          aria-label="المشهد التفاعلي"
        />

        <footer
          className={config.footerClass}
          aria-label={
            config.actionMode === 'legacyRow'
              ? 'التغذية الراجعة وإعادة المحاولة'
              : 'التغذية الراجعة والإجراء الرئيسي'
          }
        >
          <div
            className={config.feedbackClass}
            id={`${p}-feedback`}
            data-tone="idle"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            <span id={`${p}-feedback-icon`} aria-hidden="true" />
            <p className={config.feedbackTextClass} id={`${p}-feedback-text`} />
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
                <svg
                  className="g1-btn-svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>

              <button
                type="button"
                className="g1-btn g1-btn-primary"
                id="g1-retry-btn"
                data-audio-role="action"
              >
                <svg
                  className="g1-btn-svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
                <span id="g1-retry-label">أُعيد المحاولة</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="g1-btn g1n-primary-cta"
              id={`${p}-primary-btn`}
              data-audio-role="action"
              data-mode="check"
              disabled={config.actionMode === 'primary'}
            >
              تحقّق
            </button>
          )}
        </footer>
      </div>
    </section>
  );
}
