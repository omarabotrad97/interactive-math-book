# المعيار التنفيذي لإنتاج دروس الصف الأول الجديدة (Grade 1 Lesson Authoring Standard)

**الإصدار:** 1.0 (المرحلة I - مرجع معتمد قبل إنتاج أي درس جديد مثل الدرس الرابع)  
**الهدف:** تمكين بناء أي درس جديد للصف الأول بملفات معزولة بالكامل تعتمد على نواة الصف الأول المشتركة (`js/grade1/core/`), دون أي تعديل في `state.js` أو `map-and-nav.js` أو `main.js` أو `audio-voice.js` أو محركات الدروس السابقة, مع ضمان الجودة التربوية والتقنية وتجربة الهاتف والوصولية منذ البناء الأول.

---

## 1. ترتيب التحميل والبنية الملفية (File Structure & Load Order)

### 1.1 هيكل مجلد الدرس الجديد
يوضع كل درس جديد في مجلده الخاص تحت `js/grade1/`, مثل:
- `js/grade1/u0-lessonX/art-assets.js` (رسومات SVG التفاعلية والساكنة, محايدة بدون قيم ألوان صلبة خارج المتغيرات `--g1-*`)
- `js/grade1/u0-lessonX/templates-*.js` (قوالب الشرائح القابلة لإعادة الاستخدام)
- `js/grade1/u0-lessonX/lesson-engine.js` (بناء مصفوفة الشرائح, تهيئة `G1SharedEngine.create(...)`, تصدير واجهة التوافق, واستدعاء `G1LessonRegistry.register(...)`)

### 1.2 حاوية العرض وأوراق الأنماط (`index.html`)
1. تحميل أوراق الأنماط بالترتيب داخل `<head>`:
   - `styles/g1-position-tokens.css` (المتغيرات المرجعية: الألوان الدلالية, الخطوط, المسافات, الزوايا, الحركة)
   - `styles/g1-numbers123.css` و`styles/g1-numbers45.css` (أنماط الحاوية `.g1n-shell`, البطاقات `.g1n-num-card`, أهداف SVG `.g1n-svg-hit` و`.g1n-hit-ring`, لوح الكتابة `.g1n-tracer-*`)
   - ملف CSS خاص بالدرس (إن لزم لتصميم مشهد جديد فقط) دون تكرار أو كسر متغيرات `:root`.
2. إضافة عنصر `<section id="<hostId>" class="g1-lesson-host g1n-host" hidden aria-label="...">` بداخل `<main class="desk">` بنفس بنية الهوية المعيارية لشرائح الدروس (`exitBtnId`, `prevBtnId`, `nextBtnId`, `progressFillId`, `progressTrackId`, `slideBadgeId`, `speakBtnId`, `muteBtnId`, `muteIconId`, `promptId`, `stepDotsId`, `stageId`, `feedbackId`, `feedbackIconId`, `feedbackTextId`, `primaryBtnId`).
3. **ربط قواعد إخفاء قوقعة الخريطة في CSS:** بما أن `styles/g1-numbers123.css` يقيّد ملء الشاشة وإخفاء `.hud-wrap` و`#bottom-tabs` على `body[data-view="g1_lesson2"]` و`g1_lesson3`, يجب عند إضافة أي درس فعلي جديد ضمّ `body[data-view="<viewMode>"]` (أو تعميم القاعدة في المرحلة التالية) وإضافة قاعدة شريط الأدوات المدمج `#<hostId> .g1-topbar` أسوة بـ `#g1-numbers45-view`.

### 1.3 ترتيب تحميل نصوص JavaScript (`defer`)
يجب الالتزام الحرفي بالترتيب التالي قبل أي ملف درس جديد:
1. `js/core/utils.js` (يوفّر `pickArabicVoice` / `getArabicVoices`)
2. `js/grade1/core/lesson-registry.js` (**إلزامي قبل `state.js`** ليقرأ السجل تهيئة المخازن تلقائياً)
3. `js/core/state.js` (`window.getGrade1LessonStore`, `saveState`, `loadState`)
4. `js/core/audio-feedback.js`
5. طبقة نواة الصف الأول (`js/grade1/core/`):
   - `engine-chrome.js` (`G1EngineChrome`)
   - `topbar-sync.js` (`G1TopbarSync`)
   - `feedback-presenter.js` (`G1FeedbackPresenter`)
   - `timer-bag.js` (`G1TimerBag`)
   - `shared-engine.js` (`G1SharedEngine`)
   - `audio-voice.js` (`G1Audio`)
   - `digit-definitions.js` (`G1DigitDefinitions`)
   - `digit-tracer-helpers.js` (`G1DigitTracerHelpers`)
   - `digit-tracer.js` (`G1DigitTracer`)
   - `number-cards.js` (`G1NumberCards`)
6. ملفات الدرس الجديد (`art-assets.js` ثم `templates-*.js` ثم `lesson-engine.js`)
7. `js/main.js`

---

## 2. بيان تعريف الدرس والتسجيل المركزي (`G1LessonRegistry`)

كل درس جديد يربط نفسه بالتطبيق عبر `window.G1LessonRegistry.register(manifest)` مرة واحدة داخل `lesson-engine.js` (دون أي `if/else` داخل `main.js` أو `map-and-nav.js` أو `state.js`):

```js
window.G1LessonRegistry.register({
  curriculumId: 'g1_u0_lX',          // المعرف المطابق لعنصر الفهرس إن وجد
  storeKey: 'u0LessonX',             // مفتاح فريد ثابت تحت state.grade1[storeKey]
  viewMode: 'g1_lessonX',            // قيمة document.body.dataset.view
  routes: ['g1_u0_lX', 'g1_lessonX'],// مسارات ?view= و #hash المدعومة
  hostId: 'g1-lessonX-view',         // معرّف <section hidden>
  engine: lessonFacade,              // أو engineGlobal: 'G1LessonX'
  engineGlobal: 'G1LessonX',
  openGlobal: 'openGrade1LessonX',
  closeGlobal: 'closeGrade1LessonX',
  title: 'الدرس X: ...',
  shortTitle: '...',
  railLabel: 'الدرس X: ...',
  pickerTitle: 'الدرس X: ... (N شاشة)',
  unitWord: 'شاشة',
  defaultTotalSlides: N,
  hasSlideRecords: true,
  hasTableColumns: false,
  num: X,
  resumePriority: 50,
  isAvailable: true,                 // يجعل بطاقة المنهج متاحة ديناميكياً فور التسجيل
  accent: '#1b734c',
  tint: '#e6f6ec',
  mapSubView: 'g1_u0_sections',
  documentTitle: '... · الصف الأول الأساسي',
  headingText: 'الصف الأول الأساسي: الدرس ...'
});
```

- **عقد حساب الإجمالي:** يعتمد `map-and-nav.js` و`state.js` على `G1LessonRegistry.getTotalSlides(entry)` التي تقرأ `engine.getTotalSlides()` ثم `engine.totalSlides` ثم `defaultTotalSlides`. لذا يجب أن تعيد الواجهة العامة للدرس `getTotalSlides()` بدقة مطابقة لطول مصفوفة الشرائح الفعلية.

---

## 3. تهيئة المحرك المشترك `G1SharedEngine` وعقد `ctx` للشرائح

### 3.1 الإعداد المعياري لتهيئة المحرك (`G1SharedEngine.create`)
```js
const engine = window.G1SharedEngine.create({
  id: 'u0LessonX',
  hostId: 'g1-lessonX-view',
  manageHostVisibility: true,
  totalSlidesFallback: screens.length,
  getSlides: () => screens,
  iconPreset: 'numbers45',
  progressMode: 'completion',         // الافتراضي للدروس الجديدة ('positional' خاص بالدرس 1 فقط)
  progressShape: 'l3',
  summaryShape: 'l3',
  promptMode: 'l3',
  actionAdapter: 'primary',           // الافتراضي للدروس الجديدة ('legacyRow' خاص بالدرس 1 فقط)
  primaryLockMs: 140,                 // يمنع النقر المزدوج أثناء سقالات التحقّق
  resetStageSceneKind: true,
  stagePropName: 'stageEl',
  audioControlSelector: '.g1n-interactive',
  feedback: {
    animatePop: false,
    strictSpeak: false,
    updateSpeakText: false,
    resetOnRender: true
  },
  speech: {
    speakIndicatorOpts: { useAttributes: false, activeClass: 'is-speaking' }
  },
  store: {
    getStore: () =>
      typeof window.getGrade1LessonStore === 'function'
        ? window.getGrade1LessonStore('u0LessonX')
        : null,
    fallbackGlobalKey: '_g1LessonXFallbackStore',
    hasSlideRecords: true,
    hasTableColumns: false
  },
  keyboard: { escape: true, arrows: true },
  focusEntryDefault: false,
  clampOutOfBoundsSlideIndex: true,
  notifyExitDefault: true,
  openRenderViaGoTo: true,
  persistBeforeGoToRender: true,
  persistOnGoNext: true,
  syncMuteInRender: true,
  setStartedOnOpen: true,
  goNextExitsAtEnd: true,
  dom: {
    exitBtnId: '...', prevBtnId: '...', nextBtnId: '...',
    progressFillId: '...', progressTrackId: '...', slideBadgeId: '...',
    speakBtnId: '...', muteBtnId: '...', muteIconId: '...',
    promptId: '...', stepDotsId: '...', stageId: '...',
    feedbackId: '...', feedbackIconId: '...', feedbackTextId: '...',
    primaryBtnId: '...'
  }
});
```

### 3.2 عقد `ctx` الممرّر إلى `screen.mount(ctx)`
كل شريحة تُعرّف ككائن `{ id, title, mount(ctx) { ... return () => cleanup(); } }`:
- **العرض والتنقل:** `ctx.stageEl`, `ctx.setStageSceneKind(kind)`, `ctx.setPrompt(text, { speak, speakText })`, `ctx.setSteps(totalSteps, activeStep)`, `ctx.goNext()`, `ctx.finishLesson()`
- **التغذية والإجراء الرئيسي:**
  - `ctx.setFeedback(tone, message, opts)` حيث `tone` واحد من `'idle' | 'hint' | 'correct' | 'error'`
  - `ctx.setPrimaryAction({ mode, label, disabled, onClick })` حيث `mode` أحد `'check' | 'retry' | 'continue' | 'finish'`
- **الصوت والمؤثرات:**
  - `ctx.speakAuto(text)` عند فتح الشريحة أو الخطوة تلقائياً (يحترم الكتم وممنوع التشغيل التلقائي إن كانت النية مكتومة)
  - `ctx.speakNow(text, opts)` بعد لمسة/إجراء مباشر من الطالب
  - `ctx.setSpeakText(plainText)` لتحديث نص زر «استمع»
  - `ctx.playSuccess()`, `ctx.playHint()`, `ctx.playPickup()`, `ctx.playPop()`, `ctx.playSoftDrop()`, `ctx.playDrop()`, `ctx.playStepHop(n)`, `ctx.playFanfare()`
- **المخزن وسجلات الشرائح (`Persistence`):**
  - `ctx.getSlideRecord()` -> يعيد سجل الشريحة أو `null`
  - `ctx.saveSlideState(partialData)` -> يدمج داخل `store.slideRecords[screen.id].data` ويستدعي `saveState()`
  - `ctx.markSlideCompleted({ independent, assisted, extra })` -> يضيف `screen.id` إلى `store.completedSlides`, يضبط `status` إلى `'completed_independent'` أو `'completed_assisted'` (ولا يُخفض أي شريحة أُنجزت باستقلال سابقاً إلى `assisted`), ويحدّث الشريط العلوي
  - `ctx.getLessonSummary()` -> يعيد `{ total, completed, independentCount, assistedCount }`
- **إدارة الموارد (`G1TimerBag`):**
  - `ctx.timers.setTimeout`, `ctx.timers.setInterval`, `ctx.timers.requestAnimationFrame`, `ctx.timers.on(target, type, fn, opts)`, `ctx.timers.addCleanup(fn)`
  - يصفّي المحرك `ctx.timers` ويشغّل دالة الإرجاع من `mount(ctx)` تلقائياً عند مغادرة الشريحة أو تبديل الدرس أو الخروج للخريطة.

---

## 4. المكونات المشتركة المعتمدة (منع التكرار)

| المكون | الوظيفة والواجهة القياسية | قواعد الاستخدام الإلزامية |
|---|---|---|
| `G1NumberCards` | `renderHtml(order, selectedVal, stateMap, { words, ariaLabel, btnClass })` | لبطاقات الاختيار العددي `0..10+`؛ يستخدم هروب HTML تلقائياً و`<bdi dir="ltr">` و`aria-pressed` و`aria-invalid` |
| `G1DigitDefinitions` | `get(key)`, `has(key)`, `register(key, def)`, `unregister(key)` | لإضافة مسارات ونقاط تحقق الأرقام المستقبلية (`0`, `6..10+`) من ملف الدرس أو القوالب دون تعديل `digit-definitions.js` |
| `G1DigitTracer` | `mount(container, { value, digit, definition, tier, onStrokeChange, onDemo, onHelpToggle })` | لمربعات كتابة الأرقام بالمستويات الثلاثة: `'guided'` ثم `'faded'` ثم `'independent'`؛ ويجب استدعاء `.cleanup()` في تفكيك الشريحة |
| `G1Audio` | `speakArabic`, `speakPromptOnOpen`, `stopSpeech`, `isMuted`, `setMuted`, `toggleMuted`, `selectNaturalArabicVoice`, `registerControl` | لا تنشئ `AudioContext` أو `speechSynthesis` مباشرة داخل ملفات الدروس؛ اعتمد على `ctx` و`G1Audio` |
| `G1EngineChrome` | `byId`, `getIcons`, `getSvgPoint`, `wireEscapeHandler`, `hasOpenModalDialog` | لحساب إحداثيات SVG الدقيقة عبر `getSvgPoint(svg, clientX, clientY)` في السحب والإفلات |
| `G1TopbarSync` | يُدار تلقائياً عبر `G1SharedEngine` | لا تعدّل الشريط العلوي يدوياً من داخل الشرائح |
| `G1FeedbackPresenter` | يُدار تلقائياً عبر `ctx.setFeedback` | لا تنشئ شرائط تغذية راجعة مخصصة بمؤقتات منفصلة |
| `G1TimerBag` | يُدار تلقائياً عبر `ctx.timers` أو `G1TimerBag.create()` | يُمنع استدعاء `window.setTimeout` أو `requestAnimationFrame` خارج الحقيبة |
| `G1SvgDragDrop` | `attach(svg, { bag, itemSelector, dropSelector, itemAttr, dragThreshold, isDropped, getSelected, onSelectItem, onDropItem }) -> { destroy }` و`getSvgPoint` | لسحب وإفلات SVG المزدوج مع النقر المتتالي (Tap-then-Tap) ولوحة المفاتيح (`Enter`/`Space` مع `viaKeyboard`) دون فرض أي رسم أو تنسيق خاص |
| `G1WriteStage` | `mountController(mountEl, ctx, { digit, tier, label, title, timers, solved, isSolved, primaryMode, primaryLabel, idleMessage, fallbackErrorMessage, onHelpToggle, onStroke, onPass, onFail }) -> { evaluate, cleanup, getTracer }` و`hasInk`, `didUseHelp` | يدير دورة `G1DigitTracer` الكاملة (ربط حبر القلم بزر CTA, التقييم, النطق بالخطأ, تتبع `usedHelp`, التنظيف التلقائي عبر `timers`, وعدم استبدال CTA بعد `onPass`) |
| `G1CountScaffoldActivity` | `createScaffoldController(ctx, cfg)` و`createCountAndWriteSlide(cfg)` و`DEFAULT_NUM_WORDS` (`0..10`) | يطبق سقالات `AGENTS.md` القسم 3 القياسية (محاولة 1 نظيفة بقرص ذهني, خطأ 1 مساعد بصري + حفظ `assisted`, خطأ 2+ بطاقات `G1NumberCards`, احترام `noHints: true`, والانتقال الاختياري إلى `writeStage` عبر `G1WriteStage`) |

> ملاحظة تحميل المرحلة K: تُحمَّل وحدات `js/grade1/activities/*.js` في `index.html` مباشرة بعد `js/grade1/core/*` وقبل ملفات الدروس (`u0-lesson1..4+`). حافظ الدرس 4 على واجهات التوافق القديمة (`G1ZeroTemplates1.attachRemoveInteraction` و`createZeroCounterActivitySlide`) لتمرير النداءات مباشرة إلى هذه المكتبة دون كسر أي مرجع قائم.

---

## 5. التخطيط التربوي والقالب القياسي لكل شريحة (`AGENTS.md` القسم 3)

### 5.1 قواعد التأليف التربوي الإلزامية
1. **فكرة واحدة ومثال واحد في كل شريحة شرح:** يُمنع دمج مفهومين أو عرض لوحين متجاورين للشرح أو خلط الشرح باختبار متعدد الأسئلة؛ يجب أن يتحكّم زر تقدم موحّد في الخطوة البصرية والشرح معاً.
2. **مسألة واحدة فقط في كل شريحة تدريب:** يُمنع تكديس تمارين «أتدرّب» أو «أتحقق» في شريحة واحدة؛ تُفرد شريحة هادئة منخفضة التمرير لكل مسألة.
3. **التدرّج للمتعثر (`Struggling-Learner Warm-Up Ramp`):** قبل مسائل الكتاب المركبة أو الأعداد الأكبر, أضف شرائح تمهيدية محسوسة بأعداد صغيرة أو مجموعات ملموسة مألوفة للطفل مع الحفاظ الكامل على 100% من أمثلة الكتاب وتمارينه وتفكيره و«أتحدث».
4. **تفكيك المسائل المركّبة:** تُقسم المهام متعددة المراحل إلى خطوات متسلسلة (`ctx.setSteps`) وتُخفى مدخلات الخطوة التالية حتى إتمام الخطوة الحالية.
5. **سقالات الخطأ التلقائية ذات المستويين (`2-Level Error Scaffolding` وفق `AGENTS.md`):**
   - **المحاولة 1 (العرض الأولي):** مساحة عمل نظيفة تماماً للتفكير الذهني المستقل بدون إظهار بطاقات الاختيارات المرشدة مسبقاً، مع زر مساعدة اختياري غير متطفل.
   - **الخطأ 1:** فتح المساعد البصري تلقائياً (مثل شجرة تفكيك القيمة المكانية، حقيقة أساسية مساعدة، أو عدّ بصري مرئي) مقترناً برسالة تشخيصية هادئة توضح الخطأ المحدد، مع تسجيل المساعدة في الحالة فوراً (`usedHelp = true` وحفظ `assisted: true` في `saveSlideState`) بحيث تستمر المساعدة عند الاستئناف.
   - **الخطأ 2+:** إظهار `3–4` بطاقات/خيارات مرشدة (`G1NumberCards.renderHtml`) تلقائياً بجانب المساعد البصري المفتوح حتى لا يتعثر الطالب ويُنهي الشريحة بفهم حقيقي، وتُسجل الشريحة عند الحل بـ `status: 'completed_assisted'`.
   - **شرائح الإتقان المستقل (`noHints: true` / `tier: 'independent'`):** تبقى خالية تماماً من فتح المساعد البصري أو إظهار الخيارات المرشدة عند أي خطأ (الأول أو الثاني) لضمان صدق قياس التمكن.

### 5.2 الخطة التربوية المعيارية لشرائح الدرس
| الترتيب | نوع الشريحة | الهدف التربوي | المكونات والسقالات |
|---|---|---|---|
| `S1` | تهيئة/استكشاف محسوس (`Warm-Up / Explore`) | فهم المفهوم بصرياً بأمثلة مألوفة ثم التفكير الذهني المستقل | سحب + لمس + لوحة مفاتيح؛ محاولة 1 نظيفة -> خطأ 1 مساعد بصري تشخيصي -> خطأ 2 `3-4` بطاقات `G1NumberCards` |
| `S2..Sk` | أتعلم (كتابة موجهة `guided` + `faded`) | ربط الكمية بالرمز واتجاه الكتابة الصحيح | نشاط تفاعلي ثم `G1DigitTracer` (`guided` ثم `faded`) |
| `Sm` | أتحدث (`Oral & Discrimination`) | التعبير الشفوي عن المفهوم وتمييز النطق | بطاقات نطق مطابقة لـ WCAG 2.5.3 + تقييم سمعي متدرج |
| `Sn..Sp` | أتحقق / أتدرّب (`Independent Transition`) | مسألة واحدة لكل شريحة بالانتقال من `faded` إلى `independent` | مكون تفاعلي + `DigitTracer` أو سقالات خطأ 1/2 |
| `Sq` | أحل المسألة (حس عددي / تفكير) | تطبيق المفهوم لحل مسألة صفية متعددة الخطوات المتسلسلة | خطوة تمثيل متسلسلة + كتابة أو تحقق منطقي |
| `S_last` | تذكرة خروج / نشاط منزلي (`noHints: true`) | التحقق المستقل وإشراك الأسرة + إنهاء الدرس | `tier: 'independent'` بدون مساعدات تلقائية عند الخطأ + `ctx.finishLesson()` |

### 5.3 قوالب ومكونات الأنشطة القابلة لإعادة الاستخدام (`js/grade1/activities/`)

#### أ) شريحة عدّ وكتابة قياسية بسقالات الخطأ 1/2 (`G1CountScaffoldActivity.createCountAndWriteSlide`)
تصلح مباشرةً لشرائح «أستكشف»، «أتحقق من فهمي»، «أتدرّب»، و«تذكرة الخروج المستقلة (`noHints: true`)» في الدروس `L5–L7` وما بعدها:
```js
const slide = window.G1CountScaffoldActivity.createCountAndWriteSlide({
  id: 'l5_ex1_flowers_six',
  title: 'أتحقق من فهمي: 6',
  targetCount: 6,
  minVal: 0,
  maxVal: 10,
  choiceOrder: [4, 5, 6, 8],
  noHints: false, // اضبط true لتذكرة الخروج المستقلة
  prompt: 'أَعُدُّ الْأَزْهارَ وَأَكْتُبُ الْعَدَدَ، ثُمَّ أَقْرَأُهُ:',
  helperTitle: 'عُدَّ الزَّهْراتِ داخِلَ كُلِّ إِطارٍ واحدةً واحدة.',
  helperTokens: '<span class="g1z-helper-token">6 = سِتَّةٌ</span>',
  err1Diagnostic: 'تأمّل الإطار: عدد الزهرات ستة (6).',
  err2Diagnostic: 'استعن بالبطاقات المرشدة أسفل الشاشة لاختيار العدد 6.',
  renderScene: (pickedVal, helperOpen) => window.G1Lesson5Art.renderFlowersScene(pickedVal, helperOpen),
  writeStage: {
    digit: '6',
    tier: 'faded',
    headerLabel: 'المصطلح: سِتَّةٌ (<bdi dir="ltr">six</bdi>)',
    title: 'اكتب العدد 6 ثم اضغط تحقّق',
    prompt: 'أَكْتُبُ الْعَدَدَ 6 (سِتَّةٌ) ثُمَّ أَقْرَأُهُ:',
    idleMessage: 'اكتب العدد 6 فوق المسار ثم اضغط تحقّق.'
  }
});
```

#### ب) شريحة متعددة الخطوات أو مخصصة باستخدام المتحكمات المركبة (`createScaffoldController` + `G1WriteStage` + `G1SvgDragDrop`)
عند الحاجة لمسألة متعددة الفروع (مثل فروع الشجرة أو سحب مجموعات SVG قبل كتابة الناتج):
```js
const scaffold = window.G1CountScaffoldActivity.createScaffoldController(ctx, {
  id: 'l5_branch',
  minVal: 0,
  maxVal: 10,
  domIds: { minusId: 'g1z-br-minus', plusId: 'g1z-br-plus', helpBtnId: 'g1z-branch-help-btn', helperLabel: 'تلميح' }
});
const writeCtrl = window.G1WriteStage.mountController(mountEl, ctx, {
  digit: '10',
  tier: 'independent',
  label: '10',
  timers: bag,
  primaryMode: 'finish',
  primaryLabel: 'إنهاء الدرس',
  onPass: (_res, usedTracerHelp) => {
    ctx.markSlideCompleted({ independent: !usedTracerHelp && !scaffold.state.usedHelp, assisted: usedTracerHelp || scaffold.state.usedHelp });
  }
});
const dnd = window.G1SvgDragDrop.attach(svgEl, {
  bag,
  dropSelector: '.g1-drop-target',
  getSelected: () => selectedId,
  onSelectItem: (id, viaKeyboard) => { /* تفعيل العنصر وحفظ focus عند viaKeyboard */ },
  onDropItem: (id, viaKeyboard) => { /* نقل العنصر وتحديث الحالة بأمان */ }
});
```

> التزام نطاق الفصل الكامل: تفصل مكتبة `js/grade1/activities/` منطق التفاعل والـ SVG/DigitTracer/Scaffolding فقط عن الرسومات والنصوص، ولا تفترض أي مسار أو مظهر ثابت لدرس معين؛ كما تبقي الدروس القائمة (`L1–L3`) على محاكاتها الفيزيائية الخاصة دون تعديل.

---

## 6. متطلبات الجوال RTL واللمس والوصولية والدروس المستفادة من المرحلة H

1. **Mobile-First RTL (`320px` إلى `1280px`):**
   - التصاميم تبدأ من عرض `320px` وتنمو بـ `min-width`, مع `dir="rtl"` و`overflowPx = 0` وتجنب التمرير الطويل (`scrollHeight <= 1.35 * viewportHeight`).
   - عزل كل عدد وأي تعبير حسابي بـ `<bdi dir="ltr">...</bdi>`.
2. **أهداف اللمس `>= 44x44 px` في HTML وSVG:**
   - جميع أزرار الـ HTML وبطاقات الأعداد (`G1NumberCards`) يجب أن تبقى `>= 44px` عرضاً وارتفاعاً حتى عند التكبير إلى `125%`.
   - **قاعدة SVG الحرجة (درس مستفاد من H):** لا تعتمد على رسم عناصر تفاعلية ضيقة في SVG إذا كان تصغير `viewBox` على عرض `320px` سيقلصها تحت `44px`. حافظ داخل مشاهد `viewBox="0 0 460 320"` على مناطق لمس شفافة بنصف قطر لا يقل عن `38-45` وحدة SVG (`>= 76` وحدة عرضاً وارتفاعاً) مع تباعد مراكز `>= 74` وحدة لمنع التداخل, أو زوّد أزرار HTML بديلة مباشرة تتجاوز `44px`.
3. **بدائل السحب ولوحة المفاتيح وحلقات `:focus-visible`:**
   - كل عنصر قابل للسحب داخل SVG يدعم بالتوازي: السحب (`pointerdown/move/up` مع `setPointerCapture`), الاختيار ثم الإفلات باللمس (`Tap-then-Tap`), ومفتاحي `Enter` / `Space`.
   - **إلزامي:** كل عنصر `<g class="... g1n-svg-hit" tabindex="0" role="button">` **يجب** أن يضم عنصر `<circle|rect class="g1n-hit-ring" ... fill="transparent" stroke="transparent" stroke-width="3" opacity="0" pointer-events="none"/>` حتى تعمل قاعدة التركيز `.g1n-svg-hit:focus-visible .g1n-hit-ring` تلقائياً.
4. **قاعدة WCAG 2.5.3 للبطاقات وعناصر SVG ذات النصوص (دروس مستفادة من `L3 S5` وI):**
   - أي زر HTML يضم رقماً داخل `<bdi>` وكلمة عربية مشكلة داخل `<small>` يجب أن تتطابق سمة `aria-label` الخاصة به مع النص المرئي بتشكيله وفاصله، مثل:
     `aria-label="استمع واقرأ العدد 4 أَرْبَعَةٌ"` مع `<bdi dir="ltr">4</bdi> <small>أَرْبَعَةٌ</small>`.
   - بالمثل، أي `<g role="button">` داخل SVG يحتوي عنصر `<text>` مرئي يجب أن يتضمن `aria-label` الخاص به ذلك النص/الرقم حرفياً، أو تُوضع `aria-hidden="true"` على شارة الرقم الزخرفية فقط إن كان المعنى منقولاً في `aria-label`.
5. **الصوت العربي والتنظيف ومنع الإيموجي:**
   - يُمنع استخدام أي رمز إيموجي (`check_no_emoji.py`) في الواجهة أو الكود أو التعليقات؛ تُستخدم أيقونات SVG من `G1EngineChrome` أو كلمات عربية واضحة.
   - النطق التلقائي يتم عبر `G1Audio.speakPromptOnOpen` (المرتبط بـ `selectNaturalArabicVoice` لصوت `ar-JO/SA`) ولا يتجاوز حدود دورة الحياة عند تبديل الشرائح أو الخروج للخريطة.

---

## 7. مصفوفة التحقق الإلزامية قبل وبعد اعتماد أي درس جديد

### 7.1 اختبارات العقد والآلية (تنفذ قبل الدمج وتُعاد بعد أي تعديل)
1. **اختبار العقد القابل للتكرار (`tests/grade1-authoring-contract-i.mjs` مع العينة المرجعية غير المنشورة `tests/grade1-reference-lesson-sample.js`):**
   - التسجيل الديناميكي في `G1LessonRegistry` مع إثبات عدم تسرب أي محتوى تجريبي إلى ملفات الإنتاج (وبقاء الدروس الحقيقية القادمة كـ `g1_u0_l4` مقفلة حتى اعتمادها لاحقاً), وتنظيف الموارد دون كسر L1/L2/L3 أو فتح الصف الخامس فعلياً.
   - الفتح/الإغلاق/الانتقال/الاستئناف من `localStorage` مع حفظ حالة `assisted` فور استخدام المساعدة أو الخطأ 1/2+, والتحقق من عدم ظهور أي مساعدة تلقائية عند ارتكاب خطأ فعلي في شريحة `noHints: true`.
   - تغطية `G1NumberCards`, `G1DigitDefinitions`, `G1DigitTracer`, `G1Audio` (وقف/إلغاء الصوت عند الخروج وتبديل الشريحة محاكاةً), ومسبار إلغاء `setTimeout`/`requestAnimationFrame`/`addEventListener`/`addCleanup` بعد المغادرة.
   - قابلية تشغيل الاختبار من أي بيئة عبر مسار مخرجات اختياري (`BOOK_AUDIT_DIR`) أو مجلد نظام مؤقت (`os.tmpdir()`).
2. **مصفوفة الحجم المتجاوب والوصولية (`6` مقاسات `320..1280` × كل شاشة):**
   - `identityOk`, `rtlOk`, `overflowPx=0`, `smallHtmlCount=0`, `smallSvgCount=0`, `overlapCount=0`, `clippedCount=0`, `ctaOk=true`, `scrollRatio<=1.35`, وفحص التكبير `125%`.
   - `axe-core` بـ `0` مخالفات, وفحص لوحة المفاتيح `:focus-visible` على كل أزرار HTML وعناصر SVG (`tabindex="0"`) إضافة لاختبار السحب الفعلي وبديل اللمس (`Tap-then-Tap`) وبديل `Enter`/`Space` والتنقل بالأسهم و`Escape`.
3. **بوابات المشروع القياسية:**
   - `node --check`، `python3 .../check_no_emoji.py`، `npm run build`، `npm run lint`، `verify_mobile_rtl.mjs`، وكامل حزمة الانحدار (`baseline` و`A1` حتى `J`).
4. **اختبار مكتبة الأنشطة المشتركة (`tests/grade1-shared-activities-k.mjs`):**
   - يتحقق من تكافؤ الصور والـ DOM والتفاعل عبر 6 مقاسات لصفوف الدرس 4 المهاجرة (`0%` فرق بكسل بعد الاستخراج مقابل لقطات ما قبل K)، ويختبر الوحدات الثلاث (`G1SvgDragDrop`, `G1WriteStage`, `G1CountScaffoldActivity`) بشكل مستقل وفي مثال تجريبي معزول لدرس مستقبلي (`6..10`) مع إثبات بقاء `g1_u0_l5` مقفلاً في الإنتاج.
5. **حدود الاختبار الآلي:** يتحقق الاختبار الآلي من السلوك البرمجي وتخطيط المتصفح في Chromium الصامت (Headless)، ولا يغني عن فحص سماعات الأجهزة الحقيقية (iOS/Android/Bluetooth) ولا عن المراجعة التربوية للمحتوى المنهجي عند تأليف درس حقيقي.

### 7.2 قائمة الفحص اليدوي الإلزامية على الأجهزة الحقيقية قبل الإطلاق الفعلي
1. **iPhone (iOS Safari):** اختبار مفتاح الصامت الجانبي، وفك قفل الصوت عند أول لمسة، وعدم تقطيع النطق عند التنقل السريع أو الخروج.
2. **Android (Chrome):** تأكيد جودة الصوت العربي المثبت في النظام وسلاسة الكتابة بالإصبع داخل `DigitTracer`.
3. **سماعات الرأس / Bluetooth وحجب الشاشة:** التحقق من استئناف النطق واستجابة الأزرار بعد قفل الشاشة وإعادة فتح المتصفح.
