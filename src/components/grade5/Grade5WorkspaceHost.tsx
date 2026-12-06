/**
 * Declarative JSX workspace host for Grade 5 interactive stations, Exit Ticket,
 * Unit 1 Exam, Interactive Labs, and Unit 2 Project.
 * Lazily mounted inside `<Grade5Portal />` so landing/map/Grade 1 routes pay zero overhead
 * while one-time shell/dialog event bindings stay live across station transitions.
 */
export function Grade5WorkspaceHost() {
  return (
    <main className="desk" id="main-content">
      <section
        id="step-clarity-bar"
        className="step-clarity-bar"
        aria-label="خطوتك الحالية وهدفك"
        hidden
      >
        <div className="scb-top">
          <div className="scb-pills">
            <span className="scb-stage-step" id="scb-stage-step">
              الخطوة 1 من 3 داخل المرحلة الحالية
            </span>
            <span className="scb-action-badge" id="scb-action-badge">
              اضغط البطاقة
            </span>
          </div>
          <div className="scb-tools">
            <button type="button" className="scb-tool-btn" id="scb-review-slides-btn" hidden>
              راجع الشرح
            </button>
            <button type="button" className="scb-tool-btn" id="scb-opt-review-btn" hidden>
              أراجع قليلًا
            </button>
            <button
              type="button"
              className="scb-read-btn"
              id="scb-read-btn"
              aria-label="استمع لإرشاد البومة والهدف"
            >
              استمع للإرشاد
            </button>
          </div>
        </div>
        <div className="scb-main">
          <span className="scb-owl" aria-hidden="true" id="scb-owl-ico">
            <svg viewBox="0 0 32 32" className="svg-ico">
              <ellipse cx="16" cy="18" rx="12" ry="11" fill="#18795b" />
              <ellipse cx="12" cy="15" rx="4.5" ry="5" fill="#ffffff" />
              <ellipse cx="20" cy="15" rx="4.5" ry="5" fill="#ffffff" />
              <circle cx="12" cy="15" r="2" fill="#102a24" />
              <circle cx="20" cy="15" r="2" fill="#102a24" />
              <polygon points="16,18 18,22 14,22" fill="#d99b26" />
            </svg>
          </span>
          <div className="scb-texts">
            <strong className="scb-goal" id="scb-goal">
              هدف هذه الخطوة
            </strong>
            <p className="scb-owl-msg" id="scb-owl-msg">
              إرشاد البومة
            </p>
          </div>
        </div>
        <div className="scb-bypass-banner" id="scb-bypass-banner" hidden>
          <span id="scb-bypass-text">المراجعة القصيرة: تم تجاوزها بناءً على التهيئة</span>
          <button type="button" id="scb-bypass-review-now">
            أراجع قليلًا الآن
          </button>
        </div>
      </section>

      <div className="book" id="book" hidden>
        <article className="paper explanation-page" aria-labelledby="lesson-title">
          <div className="pattern" aria-hidden="true">
            <span>× 3 ÷ 7 + 8 = 5 × 2 + 9</span>
          </div>
          <div className="lesson-heading">
            <span className="lesson-circle" id="lesson-circle">
              1
            </span>
            <div>
              <span className="eyebrow" id="right-eyebrow">
                الدرس الأول
              </span>
              <h2 id="lesson-title">
                القيمة المنزلية
                <br />
                ضمن الملايين
              </h2>
            </div>
          </div>
          <div className="idea">
            <span className="idea-bulb" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                className="svg-ico"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 18h6" />
                <path d="M10 22h4" />
                <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5.76.76 1.23 1.52 1.41 2.5z" />
              </svg>
            </span>
            <div>
              <h2>فكرة الدرس</h2>
              <p>أحدّد قيمة كل رقم، وأقرأ الأعداد ضمن الملايين، وأكتبها بصيغ مختلفة.</p>
            </div>
          </div>
          <div className="terms">
            <strong>المصطلحات</strong>
            <span>دورة الملايين</span>
            <span>القيمة المنزلية</span>
          </div>

          <section className="player" id="story-player-section" aria-labelledby="player-title">
            <div id="s1-slides-mode-bar" className="s1-slides-mode-bar" hidden>
              <strong>تستعرض الآن شرائح الشرح الست (مراجعة حرة)</strong>
              <div className="s1-slides-mode-actions">
                <button type="button" className="secondary" id="s1-back-interactive-btn">
                  العودة إلى التهيئة وجسر الملايين
                </button>
                <button type="button" className="primary" id="s1-skip-to-play-btn">
                  انتقل إلى ملعب الأعداد ←
                </button>
              </div>
            </div>
            <div id="station1-experience" className="station1-experience" hidden />
            <div className="section-label">
              <span className="section-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
              </span>
              <h2 id="player-title">الدرس بالحركة</h2>
              <small>خطوة واحدة في كل مرة</small>
            </div>
            <div className="chapter-tabs" id="chapter-tabs" role="group" aria-label="أقسام الشرح" />
            <div className="animation-stage" id="animation-stage" />
            <div className="caption" id="story-caption" aria-live="polite" aria-atomic="true" />
            <div className="player-controls">
              <button id="story-prev" type="button" aria-label="خطوة الشرح السابقة">
                → <span>السابق</span>
              </button>
              <button className="play-btn" id="story-play" type="button" aria-pressed="false">
                تشغيل تلقائي
              </button>
              <button id="story-speak" type="button" aria-label="نطق العدد المعروض بالدورات">
                <span className="btn-svg">
                  <svg
                    viewBox="0 0 24 24"
                    className="svg-ico"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
                  </svg>
                </span>
                <span>نطق العدد</span>
              </button>
              <button id="story-read" type="button" aria-label="اقرأ نص الشرح بصوت عالٍ">
                <span className="btn-svg">
                  <svg
                    viewBox="0 0 24 24"
                    className="svg-ico"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M11 5L6 9H2v6h4l5 4V5z" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  </svg>
                </span>
                <span>اقرأ الشرح</span>
              </button>
              <button
                id="story-ask-ai"
                type="button"
                className="story-ai-btn"
                data-open-ai="explain"
                aria-label="اسأل المعلم الذكي عن هذه الشريحة"
              >
                <span className="btn-svg">
                  <svg
                    viewBox="0 0 24 24"
                    className="svg-ico"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z" />
                  </svg>
                </span>
                <span>اسأل المعلم الذكي</span>
              </button>
              <button id="story-next" type="button" aria-label="خطوة الشرح التالية">
                <span>التالي</span> ←
              </button>
            </div>
            <div className="story-position">
              <div id="story-dots" className="story-dots" aria-label="خطوات القسم" />
              <small id="story-count" />
            </div>
            <div id="story-gate-bar" className="gate-bar locked">
              <div className="gate-info">
                <strong id="story-gate-title">أكمل مشاهدة شرائح هذه المحطة</strong>
                <small id="story-gate-sub">تصفّح جميع الشرائح بالترتيب لفتح المحطة التالية.</small>
              </div>
              <div className="gate-actions">
                <button type="button" id="story-gate-btn" className="primary">
                  الشريحة التالية ←
                </button>
              </div>
            </div>
          </section>

          <section className="playground" id="number-playground" aria-labelledby="playground-title">
            <div className="section-label">
              <span aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  className="svg-ico"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v4" />
                  <path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v7" />
                  <path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8" />
                  <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.83L7 15" />
                </svg>
              </span>
              <h2 id="playground-title">ملعب الأعداد</h2>
              <small>المس الرقم وشاهده يتغيّر أمامك فورًا</small>
            </div>
            <p id="touch-instructions" className="touch-instructions">
              اسحب الرقم لأعلى ليزيد، ولأسفل لينقص، أو اضغط أزرار الزيادة والنقصان. شاشة العدد في الأعلى تتحرك مع إصبعك مباشرة.
            </p>
            <div className="quest-box" id="playground-quest" role="region" aria-label="تحدي ملعب الأعداد">
              <div className="quest-main-row">
                <div className="quest-info">
                  <span className="quest-badge sr-only" id="quest-badge">
                    تحدي الملعب 1 من 5
                  </span>
                  <div id="quest-prompt" className="quest-prompt" />
                </div>
                <div className="quest-owl-mascot" aria-hidden="true">
                  <svg viewBox="0 0 110 110" className="quest-owl-svg" width="48" height="48">
                    <ellipse cx="44" cy="98" rx="8" ry="4" fill="#c88d21" />
                    <ellipse cx="66" cy="98" rx="8" ry="4" fill="#c88d21" />
                    <path d="M22 66 C10 64, 8 48, 22 42 Z" fill="#0a4236" />
                    <path d="M88 66 C100 64, 102 48, 88 42 Z" fill="#0a4236" />
                    <path d="M22 42 C22 18, 88 18, 88 42 L86 86 C86 96, 24 96, 24 86 Z" fill="#18795b" />
                    <path d="M22 36 L16 20 L34 28 Z" fill="#0f5c4b" />
                    <path d="M88 36 L94 20 L76 28 Z" fill="#0f5c4b" />
                    <ellipse cx="55" cy="70" rx="26" ry="20" fill="#7bc49d" opacity="0.55" />
                    <ellipse cx="42" cy="46" rx="12.5" ry="13.5" fill="#fbf3db" />
                    <ellipse cx="68" cy="46" rx="12.5" ry="13.5" fill="#fbf3db" />
                    <ellipse cx="42" cy="46" rx="10" ry="11" fill="#ffffff" />
                    <ellipse cx="68" cy="46" rx="10" ry="11" fill="#ffffff" />
                    <ellipse cx="43" cy="46" rx="5.5" ry="6.5" fill="#102a24" />
                    <ellipse cx="67" cy="46" rx="5.5" ry="6.5" fill="#102a24" />
                    <circle cx="45" cy="43" r="2.2" fill="#ffffff" />
                    <circle cx="69" cy="43" r="2.2" fill="#ffffff" />
                    <polygon points="50,51 60,51 55,60" fill="#d99b26" />
                    <path d="M28 84 Q55 88 55 77 Q55 88 82 84 L80 67 Q55 72 55 61 Q55 72 30 67 Z" fill="#c88d21" />
                    <path d="M30 82 Q55 86 55 75 Q55 86 80 82 L78 68 Q55 73 55 63 Q55 73 32 68 Z" fill="#fffdf5" />
                    <line x1="55" y1="63" x2="55" y2="76" stroke="#946616" strokeWidth="1.5" />
                  </svg>
                </div>
              </div>
              <div className="quest-actions">
                <button type="button" id="quest-read" aria-label="اقرأ التحدي بصوت عالٍ">
                  <span className="btn-svg">
                    <svg
                      viewBox="0 0 24 24"
                      className="svg-ico"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                      <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
                    </svg>
                  </span>
                </button>
                <button type="button" id="quest-hint-btn" aria-label="مساعدة في تحدي الملعب">
                  <span className="btn-svg">
                    <svg
                      viewBox="0 0 24 24"
                      className="svg-ico"
                      fill="none"
                      stroke="#d97706"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M9 18h6" />
                      <path d="M10 22h4" />
                      <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5.76.76 1.23 1.52 1.41 2.5z" />
                    </svg>
                  </span>
                  <span>ساعدني</span>
                </button>
                <button type="button" id="quest-next" aria-label="التحدي التالي في الملعب">
                  <span className="btn-svg">
                    <svg
                      viewBox="0 0 24 24"
                      className="svg-ico"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.19" />
                    </svg>
                  </span>
                  <span>تحدٍّ آخر</span>
                </button>
              </div>
            </div>
            <div className="play-monitor" id="play-monitor">
              <div className="play-readout">
                <span>العدد الآن</span>
                <div id="play-live-strip" className="live-digit-strip" aria-hidden="true" />
                <output id="play-number" className="num sr-only">
                  2,051,841
                </output>
              </div>
              <div className="touch-results">
                <div className="tr-card tr-selected">
                  <div className="tr-header">
                    <span className="btn-svg">
                      <svg
                        viewBox="0 0 24 24"
                        className="svg-ico"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                        <line x1="7" y1="7" x2="7.01" y2="7" />
                      </svg>
                    </span>
                    <span>الرقم المختار وبيته</span>
                  </div>
                  <strong id="play-selected" />
                </div>
                <div className="tr-card tr-value">
                  <div className="tr-header">
                    <span className="btn-svg">
                      <svg
                        viewBox="0 0 24 24"
                        className="svg-ico"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <ellipse cx="12" cy="5" rx="9" ry="3" />
                        <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
                        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
                      </svg>
                    </span>
                    <span>قيمته المنزلية</span>
                  </div>
                  <output className="num" id="play-value" />
                </div>
              </div>
              <p className="live-caption" id="play-status" role="status" aria-live="polite" aria-atomic="true" />
              <div className="play-analysis">
                <strong>التحليل المباشر:</strong>
                <div id="play-expanded" className="expanded-preview" />
              </div>
              <div className="play-color-coded-wrap" id="play-color-coded-wrap" />
            </div>
            <div id="play-digits" className="play-digits" />
            <div className="play-actions">
              <button type="button" id="play-speak">
                <span>اقرأ بالدورات</span>
              </button>
              <button type="button" id="play-random">
                <span>عدد عشوائي</span>
              </button>
              <button type="button" id="play-zero">
                تصفير
              </button>
              <button type="button" id="play-example">
                مثال من الكتاب
              </button>
            </div>
            <p className="touch-scroll-note">لتمرير الصفحة، حرّك إصبعك خارج خانات الأرقام.</p>
            <div id="playground-gate-bar" className="gate-bar locked">
              <div className="gate-info">
                <strong id="playground-gate-title">أنجز 3 تحديات في الملعب لفتح التمارين</strong>
                <small id="playground-gate-sub">غيّر الأرقام لتطابق التحدي الأصفر أعلاه.</small>
              </div>
              <div className="gate-actions">
                <button type="button" id="playground-gate-btn" className="primary" disabled>
                  أكمل تحديات الملعب أولًا
                </button>
              </div>
            </div>
          </section>

          <aside className="magic" id="magic-card">
            <span aria-hidden="true">
              <svg viewBox="0 0 24 24" className="svg-ico gold">
                <polygon points="12,2 14.5,9.5 22,12 14.5,14.5 12,22 9.5,14.5 2,12 9.5,9.5" fill="currentColor" />
              </svg>
            </span>
            <div>
              <h2>السر السحري</h2>
              <p>عدّ الأرقام على يمين الرقم، ثم أَلحِق به هذا العدد من الأصفار.</p>
              <div className="magic-example">
                <bdi>5 ← 50,000</bdi>
                <span>أربعة أرقام على يمينه ← أربعة أصفار</span>
              </div>
              <small>أي: الرقم × قيمة المنزلة. والصفر قيمته صفر دائمًا.</small>
            </div>
          </aside>

          <details className="experiments" id="experiments">
            <summary>
              <span>
                تجارب إضافية <span>افتح وجرّب بنفسك</span>
              </span>
            </summary>
            <p>اضغط أي رقم؛ تعرف منزِلته وقيمته مباشرة في الشريط العلوي.</p>
            <p id="experiment-answer" className="experiment-answer" aria-live="polite">
              أي رقم تريد أن تستكشف؟
            </p>
            <div id="experiment-cards" />
          </details>
          <div className="source-tag" id="source-tag">
            أمثلة الدرس من الصفحتين 8 و9 · السكان في نهاية 2019 والمسافات تقريبية.
          </div>
          <footer className="paper-footer">
            <span>أفهم، ثم أجرّب</span>
            <bdi id="right-page-number">8</bdi>
            <i aria-hidden="true" />
          </footer>
        </article>

        <article className="paper missions-page" aria-labelledby="mission-title">
          <div className="work-heading">
            <div>
              <span className="eyebrow" id="task-section-name">
                أجرّب وأتعلّم
              </span>
              <h2 id="left-title">ست محطات للاكتشاف</h2>
              <p>كل مهمة مكتملة تمنحك 20 نقطة، وتُحفظ تلقائيًا.</p>
            </div>
            <div className="owl-seal" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none">
                <ellipse cx="16" cy="18" rx="12" ry="11" fill="#18795b" />
                <ellipse cx="12" cy="15" rx="4.5" ry="5" fill="#ffffff" />
                <ellipse cx="20" cy="15" rx="4.5" ry="5" fill="#ffffff" />
                <circle cx="12" cy="15" r="2" fill="#102a24" />
                <circle cx="20" cy="15" r="2" fill="#102a24" />
                <polygon points="16,18 18,22 14,22" fill="#d99b26" />
              </svg>
            </div>
          </div>
          <div id="infinite-bar" className="infinite-bar" hidden>
            <div className="infinite-top">
              <strong>وضع التحدي المتجدد اللانهائي</strong>
              <span className="infinite-stats" id="infinite-stats">
                سلسلة: 0 · حُلّت: 0
              </span>
            </div>
            <div className="infinite-skills" id="infinite-skills" role="group" aria-label="مهارات التحدي المتجدد">
              <button type="button" data-skill="all" className="active">
                ذكي شامل
              </button>
              <button type="button" data-skill="place">
                المنزلة والقيمة
              </button>
              <button type="button" data-skill="verbal">
                الصيغة اللفظية
              </button>
              <button type="button" data-skill="standard">
                خزنة القياسية
              </button>
              <button type="button" data-skill="expanded">
                التحليلية والخطأ
              </button>
            </div>
            <div className="infinite-actions">
              <button type="button" id="infinite-new" className="primary">
                مسألة جديدة
              </button>
              <button type="button" id="infinite-exit" className="secondary">
                العودة لمسار التعلّم
              </button>
            </div>
          </div>
          <nav className="mission-steps" id="mission-steps" aria-label="مراحل المهام الست" />
          <div className="mission-meta">
            <span id="mission-index">المهمة 1 من 12 · الدرس</span>
            <span id="mission-source" />
          </div>
          <h2 className="mission-title" id="mission-title" />
          <p className="mission-goal" id="mission-goal" />
          <button type="button" className="read-btn" id="read-task" aria-label="اقرأ لي المطلوب في هذه المهمة">
            <span>اقرأ لي المطلوب</span>
          </button>
          <aside className="action-coach" id="action-coach" role="status" aria-live="polite">
            <span className="coach-owl-ico" aria-hidden="true">
              <svg viewBox="0 0 32 32" className="svg-ico">
                <ellipse cx="16" cy="18" rx="12" ry="11" fill="#18795b" />
                <ellipse cx="12" cy="15" rx="4.5" ry="5" fill="#ffffff" />
                <ellipse cx="20" cy="15" rx="4.5" ry="5" fill="#ffffff" />
                <circle cx="12" cy="15" r="2" fill="#102a24" />
                <circle cx="20" cy="15" r="2" fill="#102a24" />
                <polygon points="16,18 18,22 14,22" fill="#d99b26" />
              </svg>
            </span>
            <div>
              <strong id="coach-title">ابدأ من هنا</strong>
              <p id="coach-text" />
              <button type="button" className="ai-coach-trigger" id="ask-ai-coach-btn">
                <span>اسأل المعلم الذكي عن هذه الخطوة</span>
              </button>
            </div>
          </aside>
          <div id="heart-recharge-box" className="heart-recharge-box" hidden>
            <div>
              <strong>نفدت قلوبك الثلاثة!</strong>
              <p>لا تقلق، تقدمك ونقاطك محفوظة! اشحن قلوبك الكاملة بإنجاز تحدٍّ سريع واحد في ملعب الأعداد.</p>
            </div>
            <button type="button" id="start-heart-recharge">
              <span>اشحن قلوبك في الملعب</span>
            </button>
          </div>
          <div className="sub-progress" id="sub-progress" />
          <div className="mission-card-wrap">
            <div className="mission-card" id="mission-content" />
            <div
              id="in-place-recharge-overlay"
              className="in-place-recharge-overlay"
              hidden
              role="dialog"
              aria-modal="true"
              aria-labelledby="recharge-overlay-title"
            />
          </div>
          <div className="hint-area">
            <div className="hint-header">
              <button id="hint-button" type="button" aria-expanded="false" aria-controls="hint-text">
                <span>تلميح متدرّج (1/3)</span>
              </button>
              <span className="hint-dots" id="hint-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </div>
            <p id="hint-text" hidden />
          </div>
          <div id="feedback" className="feedback" role="status" aria-live="polite" />
          <div className="mission-nav">
            <button id="task-prev" className="secondary" type="button">
              <span>خريطة المسار</span>
            </button>
            <button id="task-next" className="primary" type="button" disabled>
              أنجز المهمة أولًا ←
            </button>
          </div>
          <div className="task-note">
            <p>ليس المطلوب أن تُسرع. جرّب، واطلب تلميحًا متدرجًا، وستصل.</p>
          </div>
          <footer className="paper-footer">
            <span id="left-footer">أتعلّم بالمحاولة</span>
            <bdi id="left-page-number">9</bdi>
            <i aria-hidden="true" />
          </footer>
        </article>
        <div className="turning-sheet" id="turning-sheet" aria-hidden="true">
          <span>كتاب الرياضيات</span>
        </div>
      </div>

      <section
        id="exit-ticket-view"
        className="exit-ticket-view"
        aria-label="بطاقة خروج الدرس · تقييم الإتقان المستقل"
        hidden
      >
        <header className="et-header">
          <button type="button" className="et-back-btn" id="et-back-btn" aria-label="العودة لخريطة المسار">
            <span className="btn-svg">
              <svg
                viewBox="0 0 24 24"
                className="svg-ico"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 12H5" />
                <path d="M12 19l-7-7 7-7" />
              </svg>
            </span>
            <span>العودة للمسار</span>
          </button>
          <div className="et-header-center">
            <h2 className="et-main-title">بطاقة خروج الدرس</h2>
            <span className="et-sub-title">تقييم مستقل وشامل لقياس إتقان أهداف الدرس الخمسة</span>
          </div>
          <div className="et-progress-pill" id="et-progress-pill">
            <span id="et-step-counter">السؤال 1 من 5</span>
          </div>
        </header>
        <div
          className="et-progress-bar-wrap"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={20}
          aria-label="تقدم بطاقة الخروج"
        >
          <div className="et-progress-bar-fill" id="et-progress-bar-fill" style={{ width: '20%' }} />
        </div>
        <div className="et-card" id="et-card">
          <div className="et-card-head" id="et-card-head" />
          <div className="et-card-body" id="et-card-body" />
          <footer className="et-card-footer">
            <button type="button" className="et-nav-btn prev" id="et-prev-btn" disabled>
              <span>→ السؤال السابق</span>
            </button>
            <button type="button" className="et-nav-btn next" id="et-next-btn">
              <span>السؤال التالي ←</span>
            </button>
            <button type="button" className="et-submit-btn" id="et-submit-btn" hidden>
              <span className="btn-svg">
                <svg
                  viewBox="0 0 24 24"
                  className="svg-ico"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </span>
              <span>تسليم بطاقة الخروج واعتماد النتيجة</span>
            </button>
          </footer>
        </div>
        <div className="et-report-sheet" id="et-report-sheet" hidden />
      </section>

      <section
        id="lesson2-view"
        className="lesson2-view"
        hidden
        aria-label="أنشطة ومحطات الدرس الثاني: مقارنة الأعداد وترتيبها"
      >
        <article className="l2-card" id="l2-activity-card">
          <div className="l2-card-head">
            <div className="l2-card-titles">
              <h2 id="l2-station-title">1. رحلة أعداد الحجاج</h2>
              <p className="l2-card-desc" id="l2-station-desc">
                استكشف بيانات حجاج بيت الله الحرام، وقارن بين الأعوام لاكتشاف العام الأكبر.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="l2-sound-btn l2-card-speak-btn"
                id="l2-speak-btn"
                aria-label="استمع للشرح والقراءة الصوتية"
                title="استمع لقراءة النشاط"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
                <span>استمع</span>
              </button>
              <button
                type="button"
                className="l2-sound-btn l2-card-ai-btn"
                id="l2-ask-ai-btn"
                data-open-ai="explain"
                aria-label="اسأل المعلم الذكي عن هذا النشاط"
                title="اسأل المعلم الذكي"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z" />
                </svg>
                <span>المعلم الذكي</span>
              </button>
            </div>
          </div>
          <div className="l2-act-box" id="l2-interactive-container" />
          <div className="l2-feedback" id="l2-feedback-box" role="status" aria-live="polite">
            <div id="l2-feedback-text">
              فكّر وجرّب بنفسك أولاً. المساعدة التدريجية ستظهر إذا احتجت إليها.
            </div>
          </div>
          <div className="l2-hints-wrap" id="l2-hints-wrap">
            <div className="l2-hint-pills" id="l2-hint-pills">
              <button type="button" className="l2-hint-btn" id="l2-hint-btn-1" hidden>
                تلميح 1: تذكّر القاعدة
              </button>
              <button type="button" className="l2-hint-btn" id="l2-hint-btn-2" hidden>
                تلميح 2: وجّه انتباهك
              </button>
              <button type="button" className="l2-hint-btn" id="l2-hint-btn-3" hidden>
                تلميح 3: خطوة جزئية
              </button>
              <button type="button" className="l2-hint-btn" id="l2-hint-btn-solution" hidden>
                عرض الشرح الكامل
              </button>
            </div>
            <div className="l2-hint-box" id="l2-hint-box" hidden />
          </div>
          <div className="l2-actions" id="l2-actions-footer">
            <button type="button" className="l2-action-btn secondary" id="l2-action-prev" hidden>
              السابق
            </button>
            <button type="button" className="l2-action-btn primary" id="l2-action-check">
              تحقق من إجابتي
            </button>
            <button type="button" className="l2-action-btn primary" id="l2-action-next" hidden>
              الانتقال للمحطة التالية ←
            </button>
            <button type="button" className="l2-action-btn secondary" id="l2-action-retry" hidden>
              تدريب جديد مماثل
            </button>
          </div>
        </article>
      </section>

      <section id="l1-shell" className="l1-shell" hidden aria-label="شاشة التعلّم التفاعلي">
        <header className="l1-topbar">
          <div className="l1-topbar-inner">
            <button
              type="button"
              className="l1-exit-btn"
              id="l1-exit-btn"
              aria-label="العودة إلى الخريطة وحفظ التقدم"
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
              <span className="l1-exit-text">الخريطة</span>
            </button>
            <div className="l1-progress-wrap">
              <div className="l1-progress-meta">
                <span className="l1-station-pill" id="l1-station-pill">
                  الدرس الأول
                </span>
                <span className="l1-step-counter" id="l1-step-counter">
                  1 / 1
                </span>
              </div>
              <div
                className="l1-progress-track"
                id="l1-progress-track"
                role="progressbar"
                aria-label="تقدّم المحطة"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={0}
              >
                <div className="l1-progress-fill" id="l1-progress-fill" />
              </div>
            </div>
            <button
              type="button"
              className="l1-audio-btn"
              id="l2-shell-lab-btn"
              hidden
              aria-label="فتح مختبر مقارنة الأعداد"
              title="مختبر المقارنة"
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M3 9h18M9 21V9" />
              </svg>
              <span className="l1-audio-text">المختبر</span>
            </button>
            <button
              type="button"
              className="l1-audio-btn l3-shell-lab-btn"
              id="l3-shell-lab-btn"
              hidden
              aria-label="فتح مختبر الجمع والطرح"
              title="مختبر الجمع والطرح"
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M12 8v8M8 12h8" />
              </svg>
              <span className="l1-audio-text">المختبر</span>
            </button>
            <button
              type="button"
              className="l1-audio-btn l4-shell-lab-btn"
              id="l4-shell-lab-btn"
              hidden
              aria-label="فتح مختبر الأعداد السالبة"
              title="مختبر الأعداد السالبة"
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="3" y1="12" x2="21" y2="12" />
                <circle cx="12" cy="12" r="2.2" />
                <path d="M6 8v8M18 8v8" />
              </svg>
              <span className="l1-audio-text">المختبر</span>
            </button>
            <button
              type="button"
              className="l1-audio-btn l5-shell-lab-btn"
              id="l5-shell-lab-btn"
              hidden
              aria-label="فتح مختبر الجداول التفاعلي"
              title="مختبر الجداول"
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="M3 10h18M9 4v16M15 4v16" />
              </svg>
              <span className="l1-audio-text">المختبر</span>
            </button>
            <button
              type="button"
              className="l1-audio-btn u2l1-shell-lab-btn"
              id="u2l1-shell-lab-btn"
              hidden
              aria-label="فتح مختبر الضرب الذهني التفاعلي"
              title="مختبر الضرب الذهني"
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="7" cy="12" r="4" />
                <circle cx="17" cy="12" r="4" />
                <path d="M11 12h2" />
              </svg>
              <span className="l1-audio-text">المختبر</span>
            </button>
            <button
              type="button"
              className="l1-audio-btn"
              id="l1-audio-btn"
              hidden
              aria-label="الاستماع إلى النشاط"
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
              <span className="l1-audio-text">استمع</span>
            </button>
            <button
              type="button"
              className="l1-audio-btn l1-ai-tutor-btn"
              id="l1-ai-tutor-btn"
              aria-label="اسأل المعلم الذكي عن هذه الشريحة أو الدرس"
              title="اسأل المعلم الذكي"
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z" />
              </svg>
              <span className="l1-audio-text">المعلم الذكي</span>
            </button>
            <div className="l1-hearts-pill" id="l1-hearts-pill" role="img" hidden aria-label="القلوب المتبقية" />
          </div>
        </header>
        <div className="l1-stage" id="l1-stage">
          <div className="l1-stage-inner">
            <div className="l1-context-row">
              <span className="l1-context-pill" id="l1-context-pill">
                خطوة تعليمية
              </span>
              <span className="l1-sub-tag" id="l1-sub-tag" />
            </div>
            <h1 className="l1-prompt" id="l1-prompt" />
            <div className="l1-body" id="l1-body" />
            <div className="l1-tutor-slot" id="l1-tutor-slot" hidden />
          </div>
        </div>
        <footer className="l1-footer" id="l1-footer">
          <div className="l1-footer-inner">
            <div className="l1-feedback" id="l1-feedback" hidden role="status" aria-live="polite">
              <span className="l1-feedback-ico" id="l1-feedback-ico" aria-hidden="true" />
              <span id="l1-feedback-text" />
            </div>
            <button type="button" className="l1-primary-btn" id="l1-primary-btn" disabled>
              تحقّق
            </button>
          </div>
        </footer>
      </section>

      <section id="l1-result-view" className="l1-result-view" hidden aria-label="نتيجة المحطة">
        <div className="l1-result-card" id="l1-result-card" />
      </section>

      <section id="unit1-exam-view" className="u1e-shell" hidden aria-label="اختبار نهاية الوحدة الأولى" />

      <dialog id="cmp-lab-dialog" className="cmp-lab-dialog" aria-label="مختبر مقارنة الأعداد التفاعلي">
        <div className="cmp-lab-header">
          <h3>
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M3 9h18M9 21V9" />
            </svg>
            <span>مختبر مقارنة الأعداد التفاعلي</span>
          </h3>
          <button
            type="button"
            className="cmp-lab-close"
            id="cmp-lab-close-btn"
            aria-label="إغلاق مختبر المقارنة"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div className="cmp-lab-body">
          <div className="cmp-lab-presets" aria-label="أمثلة جاهزة من الكتاب">
            <span style={{ fontSize: '0.88rem', fontWeight: 700, alignSelf: 'center', color: '#64748b' }}>
              أمثلة الكتاب:
            </span>
            <button type="button" className="cmp-lab-preset-btn" data-a="3456210" data-b="3759120">
              مثال 1 (ص 12)
            </button>
            <button type="button" className="cmp-lab-preset-btn" data-a="56109789" data-b="5678089">
              منازل مختلفة (ص 13)
            </button>
            <button type="button" className="cmp-lab-preset-btn" data-a="671984675" data-b="671984380">
              اختلاف في المئات (ص 14)
            </button>
            <button type="button" className="cmp-lab-preset-btn" data-a="27039810" data-b="27039810">
              عددان متساويان (=)
            </button>
          </div>
          <div
            style={{
              display: 'flex',
              gap: '12px',
              alignItems: 'center',
              justifyContent: 'center',
              flexWrap: 'wrap',
              margin: '14px 0',
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <label
                htmlFor="cmp-input-a"
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '4px', color: '#475569' }}
              >
                العدد الأول:
              </label>
              <input
                type="text"
                id="cmp-input-a"
                defaultValue="3456210"
                maxLength={9}
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 800,
                  textAlign: 'center',
                  padding: '8px 14px',
                  border: '2px solid #cbd5e1',
                  borderRadius: '12px',
                  width: '170px',
                  direction: 'ltr',
                }}
              />
            </div>
            <div
              style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--action-info)', paddingTop: '20px' }}
              id="cmp-lab-symbol-display"
            >
              ؟
            </div>
            <div style={{ textAlign: 'center' }}>
              <label
                htmlFor="cmp-input-b"
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '4px', color: '#475569' }}
              >
                العدد الثاني:
              </label>
              <input
                type="text"
                id="cmp-input-b"
                defaultValue="3759120"
                maxLength={9}
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 800,
                  textAlign: 'center',
                  padding: '8px 14px',
                  border: '2px solid #cbd5e1',
                  borderRadius: '12px',
                  width: '170px',
                  direction: 'ltr',
                }}
              />
            </div>
            <div style={{ alignSelf: 'flex-end', paddingBottom: '2px' }}>
              <button type="button" className="l2-tool-btn primary" id="cmp-lab-load-btn">
                تحديث اللوحة
              </button>
            </div>
          </div>
          <div className="cmp-board-wrap" id="cmp-lab-board-wrap" tabIndex={0} role="region" aria-label="لوحة مقارنة المنازل التفاعلية" />
          <div className="cmp-lab-banner" id="cmp-lab-banner">
            اضغط «ابدأ الفحص التفاعلي» لتتبع فحص المنازل خطوة بخطوة من اليسار مع الصوت والتظليل.
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '18px', flexWrap: 'wrap' }}>
            <button type="button" className="l2-tool-btn primary" id="cmp-lab-play-btn">
              <span>ابدأ الفحص التفاعلي</span>
            </button>
            <button type="button" className="l2-tool-btn" id="cmp-lab-step-btn">
              <span>المنزلة التالية</span>
            </button>
            <button type="button" className="l2-tool-btn" id="cmp-lab-reset-btn">
              <span>إعادة الفحص</span>
            </button>
            <button type="button" className="l2-tool-btn" id="cmp-lab-voice-btn">
              <span>استمع للشرح</span>
            </button>
          </div>
        </div>
      </dialog>

      <dialog className="cmp-lab-dialog" id="ops-lab-dialog" aria-labelledby="ops-lab-title">
        <div className="cmp-lab-head">
          <h2 id="ops-lab-title">مختبر الجمع والطرح العمودي</h2>
          <button type="button" className="l2-tool-btn" id="ops-lab-close" aria-label="إغلاق المختبر">
            إغلاق
          </button>
        </div>
        <div className="cmp-lab-body">
          <div className="cmp-lab-presets" role="group" aria-label="أمثلة جاهزة من الكتاب">
            <span className="ops-lab-presets-lbl">أمثلة الكتاب:</span>
            <button type="button" className="cmp-lab-preset-btn ops-lab-preset-btn" data-a="3421664" data-b="1897632" data-op="add">
              مثال 1 (ص 16)
            </button>
            <button type="button" className="cmp-lab-preset-btn ops-lab-preset-btn" data-a="35421664" data-b="17897632" data-op="add">
              أتحقق 1 (ص 17)
            </button>
            <button type="button" className="cmp-lab-preset-btn ops-lab-preset-btn" data-a="6938179" data-b="3165478" data-op="sub">
              مثال 2 (ص 17)
            </button>
            <button type="button" className="cmp-lab-preset-btn ops-lab-preset-btn" data-a="303631" data-b="214711" data-op="sub">
              طائرات الشحن (ص 19)
            </button>
          </div>
          <div className="ops-lab-inputs">
            <div className="ops-lab-num-row">
              <div className="ops-lab-field">
                <label htmlFor="ops-input-a">العدد الأول</label>
                <input type="text" id="ops-input-a" className="ops-lab-input" defaultValue="3421664" maxLength={8} inputMode="numeric" />
              </div>
              <div className="ops-lab-field">
                <label htmlFor="ops-input-b">العدد الثاني</label>
                <input type="text" id="ops-input-b" className="ops-lab-input" defaultValue="1897632" maxLength={8} inputMode="numeric" />
              </div>
              <div className="ops-lab-controls-pair">
                <div className="ops-lab-op-toggle" role="group" aria-label="اختيار العملية الحسابية">
                  <button type="button" className="ops-lab-op-btn is-active" id="ops-op-add" aria-pressed="true" aria-label="عملية الجمع">
                    +
                  </button>
                  <button type="button" className="ops-lab-op-btn" id="ops-op-sub" aria-pressed="false" aria-label="عملية الطرح">
                    −
                  </button>
                </div>
                <button type="button" className="l2-tool-btn primary ops-lab-refresh-btn" id="ops-lab-load-btn">
                  تحديث
                </button>
              </div>
            </div>
          </div>
          <div className="cmp-board-wrap" id="ops-lab-board-wrap" tabIndex={0} role="region" aria-label="لوحة الجمع والطرح العمودي التفاعلية" />
          <div className="cmp-lab-banner" id="ops-lab-banner" aria-live="polite">
            اختر «تشغيل الخطوات» أو «المنزلة التالية» لمتابعة الحل من اليمين إلى اليسار.
          </div>
          <div className="ops-lab-actions">
            <button type="button" className="l2-tool-btn primary" id="ops-lab-play-btn">
              <span>تشغيل الخطوات</span>
            </button>
            <button type="button" className="l2-tool-btn" id="ops-lab-step-btn">
              <span>المنزلة التالية</span>
            </button>
            <button type="button" className="l2-tool-btn" id="ops-lab-reset-btn">
              <span>إعادة</span>
            </button>
            <button type="button" className="l2-tool-btn" id="ops-lab-voice-btn">
              <span>استمع للشرح</span>
            </button>
          </div>
        </div>
      </dialog>

      <dialog className="neg-lab-dialog" id="neg-lab-dialog" aria-labelledby="neg-lab-title">
        <div className="neg-lab-head">
          <h2 id="neg-lab-title">مختبر الأعداد السالبة وخط الأعداد</h2>
          <button type="button" className="neg-lab-close" id="neg-lab-close" aria-label="إغلاق المختبر">
            إغلاق
          </button>
        </div>
        <div className="neg-lab-body">
          <div className="neg-lab-modes" role="group" aria-label="أوضاع العرض التفاعلي">
            <button type="button" className="neg-lab-mode-btn is-active" data-mode="line" aria-pressed="true">
              خط الأعداد
            </button>
            <button type="button" className="neg-lab-mode-btn" data-mode="thermo" aria-pressed="false">
              ميزان الحرارة
            </button>
            <button type="button" className="neg-lab-mode-btn" data-mode="altitude" aria-pressed="false">
              الارتفاع والعمق
            </button>
          </div>
          <div className="neg-lab-presets" role="group" aria-label="أمثلة سريعة من الكتاب">
            <button type="button" className="neg-lab-preset-btn" data-preset="shubak">
              الشوبك <bdi dir="ltr">-3°C</bdi>
            </button>
            <button type="button" className="neg-lab-preset-btn" data-preset="fish">
              السمكة <bdi dir="ltr">-20m</bdi>
            </button>
            <button type="button" className="neg-lab-preset-btn" data-preset="plane">
              الطائرة <bdi dir="ltr">+40m</bdi>
            </button>
            <button type="button" className="neg-lab-preset-btn" data-preset="rotana">
              روتانا <bdi dir="ltr">-7</bdi>
            </button>
            <button type="button" className="neg-lab-preset-btn" data-preset="tafilah">
              الطفيلة <bdi dir="ltr">-5°C</bdi>
            </button>
            <button type="button" className="neg-lab-preset-btn" data-preset="nevin">
              تحدي نيفين <bdi dir="ltr">-5°C</bdi>
            </button>
          </div>
          <div className="neg-lab-slider-wrap">
            <div className="neg-lab-val-row">
              <span>القيمة المختارة:</span>
              <span className="l4-signed-badge is-neg" id="neg-lab-val-badge">
                <bdi dir="ltr">-3</bdi>
              </span>
            </div>
            <input
              type="range"
              className="neg-lab-slider"
              id="neg-lab-slider"
              min={-10}
              max={10}
              step={1}
              defaultValue={-3}
              aria-label="تغيير القيمة على المقياس"
            />
            <div className="neg-lab-stepper-row">
              <button type="button" className="l4-step-btn is-neg" data-lab-delta="-5">
                <bdi dir="ltr">-5</bdi>
              </button>
              <button type="button" className="l4-step-btn is-neg" data-lab-delta="-1">
                <bdi dir="ltr">-1</bdi>
              </button>
              <button type="button" className="l4-step-btn" data-lab-delta="zero">
                <bdi dir="ltr">0</bdi>
              </button>
              <button type="button" className="l4-step-btn is-primary" data-lab-delta="1">
                <bdi dir="ltr">+1</bdi>
              </button>
              <button type="button" className="l4-step-btn is-primary" data-lab-delta="5">
                <bdi dir="ltr">+5</bdi>
              </button>
              <button type="button" className="l4-step-btn" data-lab-delta="opp">
                اعكس الإشارة
              </button>
            </div>
          </div>
          <div id="neg-lab-stage" />
          <div className="neg-lab-summary" id="neg-lab-summary" aria-live="polite" />
          <div className="neg-lab-footer">
            <button type="button" className="secondary" id="neg-lab-speak">
              استمع للشرح
            </button>
          </div>
        </div>
      </dialog>

      <dialog className="table-lab-dialog" id="table-lab-dialog" aria-labelledby="table-lab-title">
        <div className="table-lab-head">
          <h2 id="table-lab-title">مختبر إنشاء الجداول لحل المسائل</h2>
          <button type="button" className="table-lab-close" id="table-lab-close" aria-label="إغلاق مختبر الجداول">
            إغلاق
          </button>
        </div>
        <div className="table-lab-body">
          <div className="table-lab-presets" role="group" aria-label="مسائل الدرس الخامس">
            <button type="button" className="table-lab-preset-btn is-active" data-preset="marbles" aria-pressed="true">
              كرات مهند
            </button>
            <button type="button" className="table-lab-preset-btn" data-preset="flowers" aria-pressed="false">
              زهور لمياء
            </button>
            <button type="button" className="table-lab-preset-btn" data-preset="outfits" aria-pressed="false">
              ملابس مازن
            </button>
            <button type="button" className="table-lab-preset-btn" data-preset="coffee" aria-pressed="false">
              آلة القهوة
            </button>
            <button type="button" className="table-lab-preset-btn" data-preset="rope" aria-pressed="false">
              القفز بالحبل
            </button>
          </div>
          <div id="table-lab-stage" />
          <div className="table-lab-summary" id="table-lab-summary" aria-live="polite" />
          <div className="table-lab-controls">
            <button type="button" className="table-lab-ctrl-btn" id="table-lab-prev">
              خطوة سابقة
            </button>
            <button type="button" className="table-lab-ctrl-btn is-primary" id="table-lab-next">
              خطوة تالية
            </button>
            <button type="button" className="table-lab-ctrl-btn" id="table-lab-all">
              كل الجدول
            </button>
            <button type="button" className="table-lab-ctrl-btn" id="table-lab-speak">
              استمع
            </button>
          </div>
        </div>
      </dialog>

      <dialog id="u1e-submit-dialog" className="modal u1e-submit-dialog" aria-labelledby="u1e-submit-title">
        <h2 id="u1e-submit-title">تسليم اختبار نهاية الوحدة الأولى</h2>
        <p id="u1e-submit-summary" />
        <div id="u1e-submit-jumps" hidden />
        <div className="u1e-submit-actions">
          <button type="button" id="u1e-submit-confirm" className="u1e-btn u1e-btn-primary">
            اعتماد وتسليم الاختبار
          </button>
          <button type="button" id="u1e-submit-cancel" className="u1e-btn u1e-btn-secondary">
            متابعة المراجعة
          </button>
        </div>
      </dialog>

      <dialog className="u2-lab-dialog" id="mental-mul-lab-dialog" aria-labelledby="mm-lab-title">
        <div className="u2-lab-head">
          <h2 id="mm-lab-title">مختبر الضرب الذهني (المضاعفة والتنصيف)</h2>
          <button type="button" className="u2-lab-close" id="mm-lab-close" aria-label="إغلاق مختبر الضرب الذهني">
            إغلاق
          </button>
        </div>
        <div className="u2-lab-body">
          <div className="u2-lab-tabs is-three" role="group" aria-label="وضع مختبر الضرب الذهني">
            <button type="button" className="u2-lab-tab is-active" data-mm-mode="chain" aria-pressed="true">
              سلسلة الضرب
            </button>
            <button type="button" className="u2-lab-tab" data-mm-mode="tree" aria-pressed="false">
              شجرة التجزئة
            </button>
            <button type="button" className="u2-lab-tab" data-mm-mode="challenge" aria-pressed="false">
              تحدي السرعة
            </button>
          </div>
          <div className="u2-lab-presets" id="mm-lab-presets" role="group" aria-label="أمثلة الكتاب الجاهزة" />
          <div className="u2-lab-custom-row" id="mm-lab-custom" />
          <div id="mm-lab-stage" />
          <div className="u2-lab-summary" id="mm-lab-summary" aria-live="polite" />
          <div className="u2-lab-controls" id="mm-lab-controls" />
        </div>
      </dialog>

      <dialog className="u2-lab-dialog" id="u2-project-dialog" aria-labelledby="u2-proj-title">
        <div className="u2-lab-head">
          <h2 id="u2-proj-title">الوحدة 2 · أبحث وأكتشف (الضرب والقسمة)</h2>
          <button type="button" className="u2-lab-close" id="u2-proj-close" aria-label="إغلاق مشروع الوحدة الثانية">
            إغلاق
          </button>
        </div>
        <div className="u2-lab-body">
          <div className="u2-lab-tabs is-three" role="group" aria-label="أقسام مشروع الوحدة الثانية">
            <button type="button" className="u2-lab-tab is-active" data-u2p-tab="overview" aria-pressed="true">
              عن الوحدة <bdi dir="ltr">2</bdi>
            </button>
            <button type="button" className="u2-lab-tab" data-u2p-tab="lines" aria-pressed="false">
              الضرب بالخطوط
            </button>
            <button type="button" className="u2-lab-tab" data-u2p-tab="lattice" aria-pressed="false">
              الطريقة الشبكية
            </button>
          </div>
          <div id="u2-proj-stage" />
          <div className="u2-proj-complete-bar" id="u2-proj-complete-bar" />
        </div>
      </dialog>

      <div className="confetti" id="confetti" aria-hidden="true" />
    </main>
  );
}
