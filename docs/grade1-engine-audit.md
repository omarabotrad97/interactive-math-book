# تقرير التدقيق المعماري: توحيد المحركات التعليمية للصف الأول (المرحلة الأولى)

**نطاق العمل:** تحليل معماري غير تعديلي لمحركات الدروس الثلاثة الحالية للصف الأول في مشروع `BOOK` تمهيدًا لبناء محرك تعليمي مشترك (`Shared Lesson Engine`) قابل للتوسع عبر الصفوف (الأول إلى الثانوية العامة)، مع الحفاظ التام على تجربة الطالب، الرسومات، الأنيميشن، الصوت، قواعد `Mobile-First` و`RTL`، ومبادئ التعلّم المتدرّج (فكرة واحدة في كل شريحة ومساعدة المتعثرين).

**حالة التنفيذ:** تقرير المرحلة الأولى فقط. لم يُعدَّل أي ملف تطبيقي (`index.html`, `js/**`, `styles/**`, `server.ts`, `lib/**`) ولم تُنشر أي تغييرات.

---

## 1. ملخص البنية الحالية

### 1.1 نتيجة بروتوكول المزامنة (`AGENTS.md`)
قبل بدء الفحص، تم تنفيذ بروتوكول المزامنة المحدد في `AGENTS.md`:
- تشغيل `git fetch origin` و`git status -sb` و`git rev-list --left-right --count HEAD...origin/main`.
- النتيجة المقيسة: الفرع المحلي `main` متزامن مع `origin/main` بفارق `0` تأخر و`0` تقدم (`0 0`)، مع وجود تعديلات محلية مسبقة غير منشورة وملفات غير متتبعة ضمن `js/grade1/` و`styles/g1-*` بقيت كما هي دون أي تعديل عليها.

### 1.2 الربط العام بالصفحة والتنقل والحالة (`index.html`, `main.js`, `state.js`, `map-and-nav.js`)

| الطبقة / الملف | المسؤولية الحالية وعلاقتها بمحركات الصف الأول الثلاثة | الموضع المرجعي |
|---|---|---|
| **الغلاف والواجهات (`index.html`)** | يحتوي على ثلاثة حاويات HTML منفصلة تمامًا: `#g1-position-view` (الدرس 1)، `#g1-numbers123-view` (الدرس 2)، `#g1-numbers45-view` (الدرس 3)، ويُحمّل 4 ملفات CSS للصف الأول وجميع سكربتات الدروس الثلاثة عبر `<script defer>` بتسلسل ثابت. | `index.html:30-33`, `394-625`, `1098-1158` |
| **التوجيه وعرض الشاشة (`story-and-playground.js`)** | دالة `updateViewDom()` تضبط `document.body.dataset.view = state.viewMode` وتبدّل خاصية `hidden` يدويًا على `#g1-position-view` و`#g1-numbers123-view` و`#g1-numbers45-view`. | `js/lesson1/story-and-playground.js:1348-1368` (`L1359-1361`) |
| **الدخول من الرابط واستعادة الجلسة (`main.js`)** | يدعم معاملات `?view=g1_u0_l1|g1_lesson` و`g1_u0_l2|g1_lesson2` و`g1_u0_l3|g1_lesson3` مع `&slide=1..N`، ويستعيد الدرس المفتوح عند إعادة التحميل بحسب `state.viewMode`. | `js/main.js:358-408` |
| **الخريطة وفهرس المنهج (`map-and-nav.js`)** | يعرّف `GRADE1_UNITS` و`GRADE1_U0_CURRICULUM` و`isGrade1SubView`، ويوفر 6 دوال فتح/إغلاق منفصلة (`openGrade1PositionLesson`/`close...`، `openGrade1Numbers123Lesson`/`close...`، `openGrade1Numbers45Lesson`/`close...`)، ويُعيد تصفير الدروس الثلاثة في `resetAll()`. | `js/lesson1/map-and-nav.js:214-588`, `1422-1658`, `3442-3563` |
| **إدارة التخزين الدائم (`state.js`)** | يخزّن تحت المفتاح `'rihlat_almalayeen_state_v1'` عبر `createDefaultGrade1State()` ومساعدات `getGrade1LessonStore` و`getGrade1Lesson2Store` و`getGrade1Lesson3Store`؛ يقيّد `saveState()` قيم `lastSlideIndex` بثوابت صلبة (`15`, `14`, `10`) ويهيّئ `loadState()` السجلات عند التحميل. | `js/core/state.js:2`, `43-88`, `291-308` (`L297`), `309-552` (`L351-386`, `L541-549`) |
| **الصوت والنطق (`audio-voice.js`)** | وحدة `G1Audio` داخل مجلد الدرس الأول `u0-lesson1` تخدم الدروس الثلاثة عبر Web Speech API (`SpeechSynthesisUtterance`) ومؤثرات Web Audio API المولّدة برمجيًا (لا توجد ملفات `.mp3` أو `.wav` خارجية للصف الأول). | `js/grade1/u0-lesson1/audio-voice.js:1-520` |
| **لوح تتبع الكتابة (`digit-tracer.js`)** | وحدة `G1N123Tracer` داخل مجلد الدرس الثاني `u0-lesson2` تدعم كتابة الأرقام `1` إلى `5` عبر 3 مستويات (`guided`, `faded`, `independent`) وتخدم الدرسين الثاني والثالث. | `js/grade1/u0-lesson2/digit-tracer.js:1-589` |
| **تنسيقات CSS (Mobile-First & Tokens)** | `styles/g1-position-tokens.css` (679 سطرًا) + `styles/g1-position.css` (3852 سطرًا) + `styles/g1-numbers123.css` (1905 أسطر) + `styles/g1-numbers45.css` (362 سطرًا). تطبق CSS logical properties واتجاه RTL ومعايير `.agents/skills/mobile-first-education/SKILL.md`. | `styles/g1-*.css`, `AGENTS.md`, `SKILL.md` |

### 1.3 مقارنة البنية التنظيمية للمحركات الثلاثة

1. **المحرك الأول (`G1PositionLesson` — `js/grade1/u0-lesson1/lesson-engine.js`, 466 سطرًا):**
   يدير `16` شريحة مكتوبة كملفات مستقلة (`slide-01-above.js` حتى `slide-16-home-activity.js`) ومعتمدة ضمن المصفوفة الثابتة `APPROVED_SLIDES`. لا يوجد فيه زر «تحقّق» رئيسي موحد في الأسفل؛ التفاعل مباشر داخل SVG مع شريط تغذية راجعة وصف أزرار ثانوي `#g1-action-row` (`#g1-retry-btn` و`#g1-next-action-btn`).
2. **المحرك الثاني (`G1Numbers123Lesson` — `js/grade1/u0-lesson2/lesson-engine.js`, 598 سطرًا):**
   يدير `15` شاشة تُبنى من قوالب مصنعية (`G1N123Templates1` و`G1N123Templates2`). يقدم غلافًا أحادي التركيز (`#g1n-app`) مع مؤشر خطوات فرعية `#g1n-step-dots` وزر إجراء رئيسي واحد `#g1n-primary-btn` تتبدّل أوضاعه (`check`, `retry`, `continue`, `finish`)، ويسجل جودة الإنجاز (`completed_independent` مقابل `completed_assisted`) في `slideRecords`.
3. **المحرك الثالث (`G1Numbers45Lesson` — `js/grade1/u0-lesson3/lesson-engine.js`, 532 سطرًا):**
   نسخة معدّلة من محرك الدرس الثاني تدير `11` شاشة (`G1N45Templates1` و`G1N45Templates2`) وتعتمد بصريًا على أنماط `.g1n-app` وملفات الدرسين الأول والثاني (`G1N123Art`, `G1N123Tracer`)، لكنها أدخلت تعديلات موضعية على توقيع `ctx` وطريقة النطق والكيبورد سببت تباينات برمجية موثقة في القسم 5.

---

## 2. جدول مقارنة المحركات الثلاثة (الوظائف السبع عشرة + التصنيف)

مفتاح التصنيف المستخدم:
- **المجموعة `A`:** وظائف متطابقة أو شبه متطابقة يمكن توحيدها بسهولة.
- **المجموعة `B`:** وظائف متشابهة الفكرة لكنها تحتاج واجهة مشتركة ومحوّلات (`Adapters`).
- **المجموعة `C`:** وظائف خاصة بأنشطة الدرس أو رسوماته يجب أن تبقى مستقلة.
- **المجموعة `D`:** وظائف/عناصر قديمة أو مكررة أو غير مستخدمة يمكن الاستغناء عنها أو دمجها بعد التحقق.

| # | الوظيفة | المحرك 1 (`u0-lesson1/lesson-engine.js`) | المحرك 2 (`u0-lesson2/lesson-engine.js`) | المحرك 3 (`u0-lesson3/lesson-engine.js`) | التشابه | التصنيف | الاختلافات | إمكانية النقل لمحرك مشترك | المخاطر المحتملة | أولوية التوحيد |
|---:|---|---|---|---|---|---|---|---|---|---|
| 1 | **تهيئة الدرس** | `openLesson(opts)` (`L379-405`), `APPROVED_SLIDES` (`L23-40`), `focusEntry` عبر `rAF` (`L393-404`) | `openLesson(opts)` (`L512-539`), `buildScreens()` (`L24-161`), `focusEntry` عبر `rAF` (`L527-538`) | `open(opts)` (`L452-472`), `buildScreens()` (`L62-136`), `goToSlide` (`L369-377`), بلا `focusEntry` | متوسط-مرتفع | **B** | الم1 يبني الشرائح مسبقًا؛ الم2 والم3 يستدعيان `buildScreens()` كسولًا. الم3 يضبط `host.hidden = false` ويضبط `store.started = true` مباشرة ويفتقد نقل التركيز لزر الخروج عند الفتح. | نعم، عبر Lifecycle Runner يقبل تهيئة الدرس وخيار التركيز | كسر الترتيب الزمني لإظهار الحاوية أو فتح نطق تلقائي غير متوقع عند الدخول | P2 |
| 2 | **عرض الشرائح** | `renderCurrentSlide(opts)` (`L188-316`), `triggerAttrAnim` (`L213-218`), `ctx.setSceneHtml` (`L230-235`), `slide.mount(ctx)` (`L304`) | `renderCurrentScreen(opts)` (`L270-437`), `activeCleanup = screen.mount(ctx)` (`L436`), `#g1n-step-dots` (`L300-322`) | `renderCurrentScreen(opts)` (`L210-367`), `ctx.setStageSceneKind` (`L240-242`), `ctx.setPrompt` (`L243-251`), `ctx.setSteps` (`L252-272`), `activeCleanup = screen.mount(ctx)` (`L366`) | متوسط | **B** | الم1 يدعم `HTML` في السؤالات (`setPrompt(html, plain)`) و`setSceneHtml` ولا يمسح التغذية تلقائيًا (تتولاه الشريحة)؛ الم2 لا يمسح `#g1n-feedback` قبل `mount` وتعرض شرائحه ذلك؛ الم3 يمسح `#g1n3-feedback` في `L233-235` ويفصل `setSteps` عن `setPrompt`. | نعم، عبر Screen Host + Renderer Adapter | تغيّر توقيت مسح التغذية الراجعة أو أنيميشن الدخول `data-enter` بين الدروس | P2 |
| 3 | **التنقل بين الشرائح** | `goPrev()`/`goNext()` (`L347-359`), `#g1-prev-slide`, `#g1-next-slide`, `#g1-next-action-btn` (`L361-363`), لا أسهم كيبورد | مستمعات مجهولة على `#g1n-prev-slide`/`#g1n-next-slide` (`L453-467`), `ctx.goNext()` (`L421-427`) | `goToSlide(idx, opts)` (`L369-377`), `ctx.goNext()` (`L352-358`), `G1Numbers45Lesson.goTo` (`L519-521`), دعم `ArrowLeft`/`ArrowRight` (`L436-448`) | مرتفع | **B** (زر/دالة) + **A** (منطق الفهرس) | الم3 يضيف `goToSlide` مركزيًا ويدعم أسهم لوحة المفاتيح مع استثناء SVG/INPUT، بينما الم1 يربط `#g1-next-action-btn` داخل صف الأزرار الثانوي والم2 يعطل السهم فقط عبر `syncTopbar`. | نعم، في وحدة Navigation موحدة مع خيار تفعيل أسهم الكيبورد | تعارض أسهم الكيبورد في الأنشطة التفاعلية التي تستخدم الأسهم (مثل نشاط خطوات الدرس 1 أو SVG) | P2 |
| 4 | **إدارة حالة الدرس** | `currentIndex`, `activeSlide`, `lessonOpen`, `completedSlides` (`Set`) (`L42-48`) | `SCREENS`, `currentIndex`, `activeCleanup`, `lessonOpen`, `primaryActionHandler`, `primaryActionLocked` (`L163-171`) | `SCREENS`, `currentIndex`, `isLessonOpen`, `chromeBound`, `activeCleanup`, `primaryActionHandler`, `primaryActionLocked` (`L138-146`) + حالة محلية داخل كل قالب | متوسط | **B** | الم1 يتتبع الإنجاز كـ `Set` فقط بلا حالات فرعية؛ الم2 والم3 يديران `slideRecords[id]` (`status`, `independent`, `assisted`, `data`, `extra`)، والم2 يضيف `tableColumns` لجدول الحس العددي (`L379-387`). | نعم، عبر `LessonSessionState` مع مخزن بيانات فرعي (`slideRecords`) اختياري | فقدان توافق حقول `data` المستعادة من `localStorage` لدى الطلاب الحاليين | P3 |
| 5 | **شريط التقدم** | `syncTopbarProgress()` (`L148-186`): يحسب التقدم موقعيًا `(currentIndex + (slideDone ? 1 : 0.4)) / total` بحد أدنى `12%` | `syncTopbar()` (`L233-257`): يحسب التقدم إنجازيًا `completedCount / total` بحد أدنى `6%` عند وجود إنجاز واحد على الأقل | `syncTopbar()` (`L176-197`): مطابق تمامًا للمحرك 2 (`completedCount / total`، حد أدنى `6%`) | مرتفع جدًا (الم2=الم3)؛ متوسط (الم1) | **A** (الم2/الم3) + **B** (الاستراتيجية) | معادلة حساب النسبة تختلف بين الم1 (موقعية تعطي إحساسًا بالتقدم منذ الشريحة 1) والم2/الم3 (إنجازية صارمة تتطابق في المنطق وARIA ما عدا نص `aria-valuetext` في الم1 مقابل الم2/الم3). | نعم، مكون Topbar مشترك يقبل إستراتيجية `progressMode: 'positional' | 'completion'` | تغيير سلوك شريط التقدم المألوف في الدرس 1 لو لم تُحفظ الاستراتيجيتان | P1 |
| 6 | **إدارة الإجابات والمحاولات** | محلية داخل كل ملف شريحة (مثل `phase` و`cleanupFns` في `slide-01-above.js:18-24`)، مع `ctx.setRetryVisible` (`L260-279`) | محلية داخل القالب (`chosenNum`, `choiceStateMap`, `wrongChoiceCount`, `usedHelp` في `templates-part1.js:89-93`) + `setPrimaryAction` (`L259-268`) مع قفل `140ms` (`L492-498`) | محلية داخل القالب + `setPrimaryAction` (`L199-208`) مع قفل متزامن (`try/finally` في `L419-424`)، وبلا مهلة زمنية `140ms` | منخفض (المنطق بالأنشطة)؛ مرتفع (قفل الزر الرئيسي) | **B** (`setPrimaryAction` + قفل النقر) + **C** (منطق المحاولة داخل النشاط) | الم1 يعتمد التفاعل الفوري بلا زر «تحقّق»؛ الم2 والم3 يتطابقان في `setPrimaryAction` (`dataset.mode`, `label`, `disabled`, `onClick`) لكن يختلفان في زمن فك القفل (`140ms` مقابل فوري). | الزر الرئيسي والقفل ينقلان للمحرك؛ منطق الخطوات والمحاولات لكل نشاط يبقى خاصًا أو عبر Helpers اختيارية | إضعاف الحماية ضد النقر المزدوج أو تجميد زر التحقق إذا حصل استثناء غير معالج | P2 |
| 7 | **التحقق من الإجابات** | فوري داخل الشريحة (مثل `handleBranchSelect`/`handleGroundSelect` في `slide-01-above.js:151-192`) | عبر `onClick` للزر الرئيسي في كل قالب + `G1N123Tracer.evaluate()` (`digit-tracer.js:412-563`) | عبر `onClick` للزر الرئيسي في كل قالب + `G1N123Tracer.evaluate()` (لكن يقرأ حقولًا خاطئة؛ انظر القسم 5) | منخفض | **C** (منطق التصحيح الرياضي) + **B** (عقد `Evaluator`) | كل نوع نشاط يملك قواعد تحقق رياضية أو مكانية أو خطية مختلفة جذريًا، ولا حاجة لتنميط التحقق بل لتوحيد عقد الإخراج (`{ ok, reason, message, usedHelp }`). | لا يُنقل منطق التحقق الخاص بالأنشطة، بل يُعرّف عقد نتيجة موحد | كسر دقة التقييم المكاني أو تتبع الخط العربي عند التعميم القسري | P3 |
| 8 | **التغذية الراجعة** | `ctx.setFeedback(tone, message, feedbackOpts)` (`L236-259`), مع `triggerAttrAnim(feedbackEl, 'data-pop')` (`L249-253`) وتحديث `currentSpeakText` عند النطق (`L256`) | `ctx.setFeedback(tone, text, fOpts)` (`L324-335`), لا يستعمل `triggerAttrAnim` ولا يغيّر `currentSpeakText` | `ctx.setFeedback(tone, text, fOpts)` (`L273-283`), يضيف تفريغ `#g1n3-feedback` تلقائيًا في `renderCurrentScreen` (`L233-235`) | مرتفع جدًا | **A** (مع خيارات مظهرية) | التوقيع والمنطق شبه متطابقين؛ الفروق في تحديث `currentSpeakText` (الم1 يحدّثه، الم2/الم3 يحافظان على نص السؤال لزر «اسمع») وأنيميشن `data-pop` في الم1 ومسح الحالة عند تغيير الشاشة في الم3. | نعم، بالكامل عبر `FeedbackPresenter` مع خيار `preservePromptSpeak` و`animatePop` | تغيير النص المنطوق عند ضغط الطفل على زر السماعة بعد خطأ أو صواب | P1 |
| 9 | **نظام المساعدة (سقالات التعلم)** | مدمج داخل الشرائح: تلميح هادئ بصري (`triggerBranchCue(svg, 'hint')`) + صوت (`playGentleHintCue`)؛ وبعض الشرائح مثل `slide-16` فيها زر عرض توضيحي `demoBtn` (`L828-835`) | سقالة من مستويين في الاختيار (`templates-part1.js:91`, بطاقات مميّزة بعد الخطأ 1/2) + دعم بصري/حركي في `DigitTracer` (`playDemo`, `showComparisonModel`, مساعدة الكيبورد) مع تتبع `usedHelp`/`assisted` | سقالات بصرية + `DigitTracer`، لكن يتأثر بعطل `res.hint === undefined` في قراءة إرشادات تصحيح الكتابة واستخدام `activeTracer.getUsedHelp()` بدل `res.usedHelp` | متوسط | **B** (`AssistantState` ووسم `assisted`) + **C** (رسوم السقالات الخاصة) | الم1 لا يميز بين الإكمال المستقل وبمساعدة في التخزين؛ الم2 والم3 يثبتان `assisted`/`independent` دون تخفيض رتبة الإتقان المستقل عند الإعادة (`markSlideCompleted`: الم2 `L398`, الم3 `L328`). | يمكن توحيد متتبع المحاولات ومؤشر `assisted`، وتبقى طريقة التلميح البصري خاصة بكل شريحة | فقدان التدرج التلقائي ذي المستويين للمتعثرين أو خفض تقييم الطالب عند المراجعة | P2 |
| 10 | **إدارة الصوت والنطق** | `setSpeakingIndicator` (`L94-102`), `setSpeakAttention` (`L104-108`), `speakTextNow` (`L110-116`), `speakPromptAuto` (`L118-124`), `syncMuteUI` (`L126-146`), فك الكتم التلقائي عند ضغط `#g1-speak-btn` (`L328-337`) | `setSpeakingIndicator` (`L202-207`), `speakNow` (`L209-213`), `speakAuto` (`L215-219`), `syncMuteUI` (`L221-231`), فك الكتم التلقائي عند `#g1n-speak-btn` (`L469-478`) | `setSpeakingIndicator` (`L148-151`, يبدّل `.is-speaking`), `speakNow` (`L153-156`, بلا `stopSpeech`), `speakAuto` (`L158-162`), `syncMuteUI` (`L164-174`), `#g1n3-speak-btn` **لا يفك الكتم** (`L403-407`) | مرتفع جدًا | **A** | جميعها تغلف `window.G1Audio` (`audio-voice.js`)؛ التباينات غير المقصودة في الم3 (كلاس `.is-speaking` بدل `aria-busy`/`data-speaking`، غياب فك الكتم، غياب `stopSpeech` قبل `speakArabic` رغم أن `G1Audio.speakArabic` يلغي النطق بنفسه في `L222`). الم1 وحده يدعم `data-attention` (`onBlocked`). | نعم، 100% في وحدة Audio Chrome Controller | استمرار مشكلة عدم النطق عند الكتم في الم3 أو كسر التنسيق المعتمد على `.is-speaking` إن لم نحافظ على السمتين معًا | P1 |
| 11 | **المؤثرات الصوتية (SFX)** | الشرائح تستدعي `G1Audio.playSuccessChime`, `playGentleHintCue`, `playPickupPop`, `playSoftDrop`, `playCatChirp`, `playRoosterChirp`, `playBunnyHopCue`, `playChickPeep`, `playStepHop`, `playFlowerFanfare` مباشرة من `G1Audio` | `ctx.playSuccess`, `playHint`, `playPickup`, `playSoftDrop`, `playStepHop`, `playFanfare` (`L345-362`) | `ctx.playSuccess`, `playHint`, `playPop`, `playDrop`, `playStepHop`, `playFanfare` (`L286-303`) | مرتفع | **A** (واجهة `G1Audio`) + **B** (تسمية دوال `ctx`) | الم1 يستدعي دوال حيوانات متخصصة مباشرة على `G1Audio`؛ الم2 يسميها `playPickup`/`playSoftDrop` بينما الم3 يسميها `playPop`/`playDrop`. | نعم، توحيد الأسماء مع إبقاء اسمين مرادفين للتوافق العكسي | أخطاء `TypeError` في القوالب لو حُذف `playPop` أو `playPickup` دون محوّل | P1 |
| 12 | **الأنيميشن والمؤقتات** | `triggerAttrAnim` في المحرك (`L213-218`)؛ مؤقتات `introDelayTimer`, `waveTimer`, `nudgeTimer`, `cueTimer` مع `clearTimers()` في كل شريحة (مثل `slide-01-above.js:19-47`, `slide-16:858`)؛ `requestAnimationFrame` بالمحرك (`L394`) | `pulseTimers` داخل القوالب مع `clearTimers()` (`templates-part1.js:95-100`)؛ `fireflyTimer`/`rafId` في `DigitTracer` (`digit-tracer.js:238-248`)؛ مؤقت `140ms` لقفل الزر (`L496`) | مؤقتات محلية داخل القوالب، لكن في `templates-part2.js:352` و`732` استُخدمت `setTimeout` مباشرة دون حفظ معرّفاتها لتنظيفها | متوسط | **B** (`TimerBag` + `triggerAttrAnim`) + **C** (حركة كل مشهد) | الم1 والم2 ينظفان مؤقتاتهما بانضباط؛ الم3 يترك مؤقتين عابرين بلا إلغاء عند الانتقال السريع بين الشاشات. | توفير `ctx.timers` (مثل `setTimeout`, `raf`, `clearAll`) بالمحرك المشترك، وإبقاء تفاصيل الأنيميشن بالشرائح | تسرب مؤقتات يغيّر خصائص DOM لشريحة مغلقة أثناء التنقل السريع | P2 |
| 13 | **حفظ تقدم الطالب** | `ensureGrade1Store` (`L54-68`), `hydrateFromState` (`L70-81`), `persistToState` (`L83-92`), `ctx.markCompleted` (`L297-301`) | `ensureStore` (`L177-191`), `persistState` (`L193-200`), `getSlideRecord`/`updateSlideData`/`getTableColumns`/`setTableColumn`/`markSlideCompleted`/`getLessonSummary` (`L363-420`) | `ensureStore` (`L44-54`), `persistState` (`L56-60`), `getSlideRecord`/`saveSlideState`/`markSlideCompleted`/`getLessonSummary` (`L304-351`) | مرتفع (الم2/الم3)؛ متوسط (الم1) | **B** | اختلافات دقيقة وخطيرة في الم3: `persistState` لا يكتب `lastSlideIndex` (يُكتب فقط في `goToSlide`), و`close()` لا يحفظ، والـfallback لا يخزّن في كائن دائم؛ كما يختلف اسم حقل التلخيص: `completedCount`/`totalSlides` (الم2) مقابل `completed`/`total` (الم3)، و`updateSlideData` (الم2) مقابل `saveSlideState` (الم3). | نعم، عبر `Grade1StoreAdapter` موحد يغلف `state.js` ويقدم واجهة تخزين قابلة للتوسع لأي درس | كسر بنية `localStorage` الحالية (`rihlat_almalayeen_state_v1`) أو فقدان تقدم الطلاب المخزن | P3 |
| 14 | **إنهاء الدرس وعرض النتائج** | شرائح ختامية في المنهج: `slide-15-talk-summary.js` (أتحدث) + `slide-16-home-activity.js` (نشاط منزلي بنجوم)، ويغادر الطالب عبر زر الخروج أو الشريط | `ctx.finishLesson()` (`L428-430`)؛ شاشة 15 (`templates-part2.js:2573-2634`) تعرض `.g1n-summary-card` وإحصاءات `getLessonSummary()` وزر «إنهاء الدرس» (`mode: 'finish'`) | `ctx.finishLesson()` (`L359-361`)؛ `goNext` عند النهاية يستدعي `close` (`L356`)؛ شاشة 11 (`templates-part2.js:1474-1528`) تعرض مقارنة 4 و5 + ملخص وزر «إنهاء الدرس والعودة للدروس» | متوسط-مرتفع | **B** | الم1 بلا بطاقة ملخص أو زر «إنهاء الدرس» صريح؛ الم2 والم3 ينهيان الدرس عبر استدعاء `close({ notifyExit: true })` من زر `finish` وتختلف حقول `getLessonSummary()`. | نعم، توفير `ctx.finishLesson()` ومكون إحصاءات اختياري مع ترك محتوى شاشة الختام مخصصًا للدرس | تغيير التصميم التربوي الفريد لنهاية كل درس (مثل شبكة مقارنة 4 و5 أو لعبة الغرفة) | P2 |
| 15 | **إدارة Event Listeners** | `bindGlobalControls()` (`L318-377`, محمي بـ `controlsBound`), `document.keydown` لـ `Escape` مع فحص `dialog[open]` (`L370-376`)، و`cleanupFns` داخل كل شريحة | `bindGlobalControls()` (`L439-510`, محمي بـ `controlsBound`), `document.keydown` لـ `Escape` مع فحص `dialog[open]` (`L503-509`), و`cleanup` من القوالب | `bindChrome()` (`L379-450`, محمي بـ `chromeBound`), `document.keydown` لـ `Escape` (**بلا** فحص `dialog[open]`) + `ArrowLeft`/`ArrowRight` (`L429-449`) | مرتفع | **A** (الربط الأحادي والأساسيات) + **B** (خرائط المفاتيح) | المستمعات الشاملة على `document` تُربط مرة واحدة للأبد دون تفكيك عند الإغلاق؛ الم3 يفتقد التحقق من `dialog[open]` عند ضغط `Escape`، ما قد يغلق الدرس مع وجود نافذة حوار مفتوحة. | نعم، `ChromeEventBinder` يدير أزرار الغلاف و`Escape` واختصارات الكيبورد بشكل آمن | تكرار تنفيذ مستمع الكيبورد إذا ارتبطت حاويتان أو تجاهل حوار مفتوح | P1 |
| 16 | **تنظيف الموارد عند مغادرة الدرس** | `closeLesson(opts)` (`L407-424`): يستدعي `activeSlide.cleanup()`, يصفر `activeSlide`, `G1Audio.stopSpeech()`, مؤشرات الصوت، `persistToState(false)`، ثم `exitHandler()` | `closeLesson(opts)` (`L541-559`): `activeCleanup()`, `G1Audio.stopSpeech()`, `setSpeakingIndicator(false)`, `persistState(false)`, ثم `exitHandler()` | `close(opts)` (`L474-495`): `activeCleanup()`, `G1Audio.stopSpeech()`, `setSpeakingIndicator(false)`, `host.hidden = true`, ثم `onExitCallback()` (**لا** يستدعي `persistState`) | مرتفع جدًا | **A** | الم1 والم2 متطابقان تقريبًا ويعتمدان على `updateViewDom()` لإخفاء العنصر عبر `closeGrade1*` في `map-and-nav.js`؛ الم3 يخفي `#g1-numbers45-view` بنفسه ولا يستدعي `persistState`. | نعم، تسلسل إغلاق معياري موحد في دورة حياة المحرك | بقاء صوت النطق يعمل في الخلفية أو عدم استدعاء `cleanup()` للقالب النشط | P1 |
| 17 | **المتغيرات العامة والاعتماديات** | `window.G1PositionLesson` (`L456-465`), يعتمد على 16 متغير `G1Slide01..16` + `G1Art` + `G1Audio` + `getGrade1LessonStore` + `saveState` | `window.G1Numbers123Lesson` (`L588-597`), يعتمد على `G1N123Templates1/2` + `G1N123Art` + `G1N123Tracer` + `G1Audio` + `getGrade1Lesson2Store` + `saveState` | `window.G1Numbers45Lesson` (`L509-531`), يعتمد على `G1N45Templates1/2` + `G1N45Art` + **`G1N123Art`** + **`G1N123Tracer`** + `G1Audio` + `getGrade1Lesson3Store` + `saveState` | متوسط | **B** | جميعها IIFEs تكتب على `window` وتعتمد على ترتيب تحميل `<script defer>` في `index.html`. الدرس 3 يعتمد متصالبًا على أصول `u0-lesson2`، والدروس الثلاثة تعتمد على `u0-lesson1/audio-voice.js`. `getProgress()` مختلفة التوقيع بين الم1/الم2 والم3 ولا تستعمل خارجيًا الآن. | نعم، عبر سجل وحدات `G1LessonRegistry` مع إبقاء الأسماء العامة كـ Facades أثناء الترحيل | كسر مراجع `map-and-nav.js` أو `main.js` أو `window.G1*` أثناء المرحلة الانتقالية | P2 |

---

## 3. الوظائف المشتركة (المجموعتان A وB)

### 3.1 المجموعة A: وظائف متطابقة يمكن توحيدها بسهولة
هذه الوظائف متكررة حرفيًا تقريبًا عبر المحركات الثلاثة ولا تحمل تعقيدًا تربويًا خاصًا بكل درس:

1. **تعريف الأيقونات القياسية (`ICONS`):**
   - `u0-lesson1/lesson-engine.js:11-20` و`u0-lesson2/lesson-engine.js:13-22` متطابقان تمامًا حرفيًا (`speaker`, `muted`, `success`, `hint`).
   - `u0-lesson3/lesson-engine.js:14-38` يكرر نفس الأيقونات بفروقات طفيفة غير مقصودة في الإحداثيات و`<polyline>`.
   - يمكن نقلها فورًا إلى كائن مشترك `G1CoreIcons`.
2. **مساعد الوصول للـ DOM (`$`):**
   - مكرر محليًا في الم1 (`L50-52`) والم2 (`L173-175`) والم3 (`L40-42`) رغم أن الدالة العامة `$` في `js/core/utils.js:146` معرّفة أصلًا بصيغة `const $ = id => document.getElementById(id)` (بقي المحلي فقط كاحتياط لو حُمّل المحرك دون `utils.js`). يمكن الاستغناء عن التكرار المحلي واعتماد مساعد مشترك `byId(id)` داخل حزمة الصف الأول.
3. **التحكم في كتم الصوت ومؤشر القراءة (`syncMuteUI`, `setSpeakingIndicator`, `speakAuto`, `speakNow`):**
   - المنطق واحد تمامًا: قراءة `G1Audio.isMuted()`، ضبط `aria-pressed` و`aria-label` و`title` وتبديل أيقونة `speaker`/`muted`، وضبط `aria-busy`/`data-speaking` (مع دعم إضافي لـ `.is-speaking` في الدرس 3 للتوافق البصري).
4. **مزامنة الشريط العلوي (`syncTopbar`) في الدرسين 2 و3:**
   - الدالة في الم2 (`L233-257`) والم3 (`L176-197`) متطابقة في الحساب، `aria-valuenow`، شارة `<bdi dir="ltr">i / total</bdi>`، وتعطيل زرّي السابق والتالي. مع إضافة استراتيجية حساب النسبة (`positional` للدرس 1 و`completion` للدرسين 2 و3) يصبح هذا المكون موحدًا بالكامل.
5. **أدوات الإحداثيات في SVG (`getSvgPoint`) وأزرار البطاقات الرقمية (`renderNumCardsHtml`):**
   - `getSvgPoint(svg, clientX, clientY)` مكررة حرفيًا بين `u0-lesson2/templates-part1.js:15-33` و`u0-lesson3/templates-part1.js:18-36`.
   - `renderNumCardsHtml` (`u0-lesson2/templates-part1.js:35-66`) و`renderNumCardsHtml3` (`u0-lesson3/templates-part1.js:38-69`) متطابقتان في البنية باستثناء قاموس الكلمات (`NUM_WORDS` مقابل `NUM_WORDS_3`).
6. **تنظيف دورة الإغلاق (`closeLesson` / `close`):**
   - استدعاء `activeCleanup()` بأمان، إيقاف النطق `G1Audio.stopSpeech()`، تصفير مؤشر النطق، حفظ الحالة، وإخطار مستدعي الخروج (`onExit`).

### 3.2 المجموعة B: وظائف متشابهة تحتاج واجهة مشتركة (`Adapters` / `Contracts`)
هذه الوظائف تؤدي نفس الدور المعماري لكنها تختلف في الشكل أو البيانات وتتطلب عقدًا موحدًا (`ctx` & `LessonProfile`):

1. **عرض التغذية الراجعة وحفظ نص النطق (`ctx.setFeedback`):**
   تحتاج خيارًا يحدد هل تستبدل `currentSpeakText` (سلوك الم1 عند تفعيل `speak: true`) أم تبقي سؤال الشريحة لزر «اسمع» (سلوك الم2 والم3)، مع دعم `triggerAttrAnim(..., 'data-pop')` للم1.
2. **شريط الإجراءات السفلي (`ctx.setPrimaryAction` مقابل `ctx.setRetryVisible`):**
   - الم2 والم3 يستخدمان زرًا رئيسيًا واحدًا (`#g1n*-primary-btn`) بوضعيات `check | retry | continue | next | finish` مع قفل نقر مزدوج.
   - الم1 يستخدم حاوية مزدوجة `#g1-action-row` تحتوي `#g1-retry-btn` و`#g1-next-action-btn` مخفية حتى ينجح الطالب.
   - يجب أن يوفر المحرك المشترك محوّلًا يحفظ كلا التصميمين البصريين 100% دون فرض قالب الم2/الم3 على الم1 أو العكس.
3. **توحيد واجهة سياق الشريحة `ctx` (Bridge Adapter):**
   يجب دعم الأسماء المتباينة أثناء الانتقال دون تعديل فوري لكل الشرائح:
   - `setPrompt(textOrHtml, plainOrOpts, stepMeta)` ومواءمة `setSteps(total, active)`.
   - `updateSlideData` (الم2) و`saveSlideState` (الم3) فوق مخزن موحد.
   - توحيد دوال المؤثرات الصوتية (`playPop` / `playPickup` و`playDrop` / `playSoftDrop`).
   - توحيد شكل مخرجات `getLessonSummary()` ليشمل الحقول المتوقعة في الدروس الحالية (`completedCount`, `totalSlides`, `completed`, `total`, `independentCount`, `assistedCount`).
4. **مدير حالة الدرس والتخزين (`Grade1StoreManager`):**
   الانتقال من 3 دوال منفصلة في `js/core/state.js` (`getGrade1LessonStore`, `getGrade1Lesson2Store`, `getGrade1Lesson3Store`) إلى مصنع مخازن عام `getGrade1Store(lessonId, totalSlides)` مع الحفاظ على التوافق مع مفاتيح `u0Lesson1`, `u0Lesson2`, `u0Lesson3` في `localStorage`.
5. **المحتوى وتنقل الكيبورد ودورة الحياة:**
   غلاف `G1LessonRunner` يقبل `lessonConfig` فيه `viewId`, `domPrefix`, `slides` (سواء كائنات ثابتة مثل الم1 أو نتائج قوالب مصنعية مثل الم2/الم3)، و`keyboardNav: { arrows: boolean, guardDialogs: boolean }`.

---

## 4. الوظائف الخاصة بكل درس (المجموعتان C وD)

### 4.1 المجموعة C: وظائف خاصة يجب أن تبقى مستقلة
يمثل هذا القسم جوهر الإبداع التربوي والبصري في `BOOK` ولا يجوز صهره في قالب جامد واحد:

- **الدرس الأول (`u0-lesson1` — الموقع والاتجاه):**
  - 16 ملف شريحة مخصص (`slide-01-above.js` إلى `slide-16-home-activity.js`) لكل منها مسرح SVG مخصص وآليات تفاعل فريدة (اللمس المباشر على عناصر داخل المشهد، تحريك دجاجة أو قرد عبر أسهم/سحب، لوح اتجاهات `D-Pad` في متاهة المسار للشرائح 11–14، محاكاة صوتية للمقارنة في «أتحدث» `slide-15-talk-summary.js`، ولعبة الخطوات التفاعلية في الغرفة `slide-16-home-activity.js`).
  - رسومات `art-characters.js` (`window.G1Art`) والمؤثرات الصوتية للشخصيات (`playCatChirp`, `playRoosterChirp`, `playBunnyHopCue`, `playChickPeep` في `audio-voice.js`).
- **الدرس الثاني (`u0-lesson2` — الأعداد: 1، 2، 3):**
  - القوالب التفاعلية في `templates-part1.js` (مرج الفراشات 1–3، عقد الأصداف 4–6، النملة المعلمة 7) و`templates-part2.js` (بيوت الطيور 8–11، جدول الحس العددي `3|1|2` وبقاء أعمدته `tableColumns` عبر الشاشات 12–14، ونشاط صينية الملاعق ومفهوم ثبات العدد رغم إعادة الترتيب في الشاشة 15).
  - رسومات `u0-lesson2/art-assets.js` (`G1N123Art` ومسارات `DIGIT_PATHS` من 1 إلى 5).
  - منطق تقييم المسارات الكتابية في `digit-tracer.js` (`G1N123Tracer`) الذي يراعي طبيعة يد طفل الصف الأول (الممر الآمن، عدم ادعاء OCR زائف في المستوى المستقل).
- **الدرس الثالث (`u0-lesson3` — العددان: 4، 5):**
  - القوالب التفاعلية في `u0-lesson3/templates-part1.js` و`templates-part2.js` (المزهرية الخزفية 1–2، مواقف السيارات 3، وسائد الدببة 4، قراءة النملة 5، صناديق الفاكهة 6–8، أوراق التفاح الأخضر 9، مقارنة المجموعتين 4 و5 في 10–11).
  - رسومات `u0-lesson3/art-assets.js` (`G1N45Art`).

### 4.2 المجموعة D: وظائف وعناصر مكررة أو قديمة يمكن الاستغناء عنها / دمجها (بعد التحقق)

1. **العنصر غير الموجود في HTML (`#g1-mute-label`):**
   في `u0-lesson1/lesson-engine.js:129` و`139-141` يبحث المحرك عن `$('g1-mute-label')` لتحديث نص «كتم / الصوت مكتوم»، ولكن العنصر `#g1-mute-label` غير موجود أساسًا في `index.html:394-479` (يوجد `#g1-mute-icon` فقط مع `aria-label`). يمكن الاستغناء عنه بعد التحقق أو دعمه كخيار صامت إن لزم.
2. **المساعد المحلي `$` المكرر في المحركات الثلاثة:**
   `function $(id)` في `u0-lesson1:50-52`، و`u0-lesson2:173-175`، و`u0-lesson3:40-42` مكرر كليًا ويمكن استبداله بمساعد DOM واحد مشترك داخل حزمة الصف الأول.
3. **أيقونات `ICONS` المكررة في الملفات الثلاثة:**
   تكرار نفس سلاسل SVG الأربع (`speaker`, `muted`, `success`, `hint`) في كل محرك دون فائدة.
4. **ازدواجية `pickArabicVoice()` بين `utils.js` و`audio-voice.js`:**
   توجد `window.pickArabicVoice` في `js/core/utils.js:225-244`، وأُعيد تعريف دالة محلية مطورة من `pickArabicVoice` داخل `js/grade1/u0-lesson1/audio-voice.js:76-101` (تفضيل `ar-JO` و`ar-SA` والأصوات الطبيعية). ينبغي لاحقًا توحيدها أو استدعاء النواة المشتركة دون كسر سلوك الصف الأول.
5. **دالة `getProgress()` في المحركات الثلاثة غير مستخدمة خارجيًا بتوقيع متعارض:**
   فحص `js/lesson1/map-and-nav.js:434-477` (`getGrade1OverviewData`) يثبت أن الفهرس الخارجي لا يستدعي `getProgress()` إطلاقًا على أي من المحركات الثلاثة؛ بل يقرأ `.totalSlides` فقط ويحسب الإنجاز مباشرة من `state.grade1.*`! كما أن شكل القيمة المرجعة من `getProgress()` يختلف في الم3 (`{ totalSlides, completedCount, lastSlideIndex }`) عن الم1 والم2 (`{ done, total, pct, lastSlideIndex, started, completedIds }`). يمكن توحيدها على واجهة واحدة.
6. **تضارب تسمية `stepDots` في الدرس 2 مقابل الدرس 3:**
   الم2 يمررها كـ 3 معاملات في `setPrompt(visible, speak, stepMeta)`، والم3 يخرجها في `setSteps(total, active)` ويمرر `{ speak, speakText }` كمعامل ثانٍ لـ `setPrompt`. توحيد الواجهة يغني عن هذا التشعب.

---

## 5. مشكلات التكرار والاعتماديات (تم التحقق منها عمليًا في الكود وPlaywright)

### 5.1 أخطاء وتباينات ناتجة مباشرة عن نسخ الكود وتعديله

1. **عدم توافق عقد `G1N123Tracer` في الدرس الثالث (عطل فعلي مثبت في الاختبار):**
   - `G1N123Tracer` في `js/grade1/u0-lesson2/digit-tracer.js:234` يمرر إلى `onStrokeChange` كائنًا: `{ hasInk, strokeCount: strokes.length }`، ودالة `evaluate()` (`L412-563`) تُرجع `{ ok, reason, message }` حيث قيم `reason` الحقيقية هي `too_short`, `too_small`, `off_track`, `missing_stroke`, `wrong_start`, `incomplete`.
   - الدرس الثاني يلتزم بالعقد الصحيح: `disabled: !info.hasInk` ويقرأ `res.message` (`u0-lesson2/templates-part1.js:1174-1230`، `templates-part2.js:454-511`, `2286-2323`).
   - **لكن في الدرس الثالث** (`u0-lesson3/templates-part1.js:774-806`، و`u0-lesson3/templates-part2.js:535-581`, `933-960`, `1424-1464`):
     - يختبر `disabled: count === 0` حيث `count` هو كائن `{ hasInk, strokeCount }` لا رقم، فشرط `object === 0` يعطي `false` دائمًا! وبذلك يظل زر «تحقّق من الكتابة» مفعّلًا حتى بنقرة عابرة طولها صفر.
     - عند الخطأ يقرأ `res.hint` بدل `res.message` فتكون النتيجة `undefined` ويظهر شريط التغذية الراجعة فارغًا تمامًا!
     - يتحقق من `res.reason === 'missed_waypoints'` وهي قيمة غير موجودة أصلًا في `digit-tracer.js`!
     - **التأكيد التجريبي عبر Playwright (الاختبار 5 في `tests/grade1-baseline.mjs`):** `btnDisabledAfterTap=false, shortStrokeFeedback=""`.
2. **زر «اسمع السؤال» في الدرس الثالث لا يفك كتم الصوت:**
   - في الم1 (`L331-334`) والم2 (`L472-475`)، عند ضغط الطفل على زر النطق أثناء الكتم، يفك المحرك الكتم تلقائيًا وينطق السؤال.
   - في الم3 (`u0-lesson3/lesson-engine.js:403-407`) يتجاهل فك الكتم ويظل الزر صامتًا (`mutedAfterSpeakClick=true (was true)` في Playwright).
3. **ثغرات حفظ وتنظيف الحالة في محرك الدرس الثالث:**
   - `persistState(markStarted)` (`L56-60`) لا تحفظ `store.lastSlideIndex = currentIndex`.
   - `close(opts)` (`L474-495`) لا تستدعي `persistState(false)`.
   - `ensureStore()` (`L48-53`) عند غياب `getGrade1Lesson3Store` ترجع كائنًا جديدًا مؤقتًا غير مخزن على `global` (بخلاف الم2 في `L181`).
   - في `u0-lesson3/templates-part2.js:352` و`732` تُنشأ مؤقتات `setTimeout` دون تسجيلها للتنظيف عند الخروج.
   - في `u0-lesson3/templates-part2.js:1477` يستدعي `ctx.setSteps(3, 3)` في دالة ذات فهرس صفري (`i < activeStep`)، كما أن `u0-lesson3/lesson-engine.js:433` يلتقط مفتاح `Escape` دون التحقق من `!document.querySelector('dialog[open]')`.
4. **مخالفة متعلقة بإغلاق الدروس من التبويب السفلي (`showDuolingoMap`):**
   - في `js/lesson1/map-and-nav.js:3447`، الدالة تغلق `G1PositionLesson` فقط إذا كان مفتوحًا، وتغفل إغلاق `G1Numbers123Lesson` و`G1Numbers45Lesson` عند العودة للخريطة عبر التبويب.

### 5.2 اعتماديات متشابكة (`Coupling`) تقيد التوسع المستقبلي
1. **ارتباط `G1Audio` بمجلد الدرس الأول ومحددات DOM مبعثرة:**
   - ملف `audio-voice.js` موجود في `js/grade1/u0-lesson1/` رغم أنه البنية التحتية الصوتية لكل الصف الأول.
   - يستخدم مفتاح التخزين `'g1_position_muted_v1'` (`L10`) المنفصل عن `state.muted`.
   - دالة `attachAutoplayUnlock` (`L149-168`) تحتوي على قائمة طويلة صلبة من محددات الدرس الأول والثاني (`.g1-monkey-btn` ... `#g1n-primary-btn`) وتفتقد محددات الدرس الثالث (`#g1n3-*`)؛ كل درس جديد سيضطر لتعديل هذا الملف أو سيسمع نطقًا متداخلًا.
2. **اعتماد الدرس الثالث على ملفات داخلية للدرس الثاني وCSS الدروس السابقة:**
   - `u0-lesson3/art-assets.js` و`templates-part1/2.js` تعتمد مباشرة على `G1N123Art` و`G1N123Tracer`.
   - `styles/g1-numbers45.css` يعتمد على وجود `styles/g1-position.css` و`styles/g1-numbers123.css` قبلهما في `index.html`.
3. **ثغرات المركزية في `js/core/state.js` و`js/lesson1/map-and-nav.js` و`js/features/`:**
   - `state.js:297` يقيّد فهارس الشرائح بأرقام صلبة (`15`, `14`, `10`)؛ أي شريحة جديدة ستتطلب تعديل نواة المشروع!
   - `map-and-nav.js` و`story-and-playground.js` (`updateViewDom` في `L1359-1361`) و`main.js:358-408` تحتوي تفرعات `if/else` مكتوبة يدويًا لكل درس من الدروس الثلاثة، وهذا النموذج لا يصمد عند الوصول إلى 30+ درسًا أو 12 صفًا دراسيًا.
   - `js/features/display-prefs.js:40-49` لا يتعرف على `viewMode` الخاص بالصف الأول (`g1_lesson*`) عند التعامل مع سجل المتصفح `History/popstate`.
   - `js/features/ai-tutor.js:504-724` لا يقرأ سياق شرائح الصف الأول (مخفي حاليًا عبر CSS لـ `#ai-floating-fab`).

---

## 6. البنية الموحدة المقترحة (`Shared Lesson Engine`)

لتغطية الصفوف من الأول إلى الثانوية العامة مع صيانة 100% من حرية التصميم التربوي، نقترح بنية طبقية مرنة (**Core Shell + Pluggable Adapters**) مستوحاة من نجاح فصل `L1Runner` في الصف الخامس (`js/lesson1/runner.js`)، ولكن مصممة لتعددية المراحل الدراسية وعدم فرض قالب بصري واحد:

```mermaid
flowchart TD
    Registry["سجل الدروس الموحد (LessonRegistry / GRADE_CATALOG)"] --> Shell["نواة المحرك المشترك (LessonShell)"]
    Shell --> Lifecycle["1. دورة الحياة (open / close / reset / focus)"]
    Shell --> State["2. إدارة الحالة + التخزين (StateStoreAdapter -> state.js)"]
    Shell --> Nav["3. التنقل والكيبورد + شريط التقدم (NavController)"]
    Shell --> Audio["4. خدمة الصوت والنطق الموحدة (AudioService / G1Audio)"]
    Shell --> EvalFeedback["5-6. التغذية الراجعة وعقد التقييم (Feedback & EvaluatorContract)"]

    Shell --> Adapter["طبقة المحوّلات (LessonProfile & HostAdapter)"]
    Adapter --> L1Adapter["محوّل الدرس 1 (G1LegacySlideAdapter: شرائح مستقلة + ActionRow)"]
    Adapter --> L23Adapter["محوّل القوالب التفاعلية (GuidedStageAdapter: PrimaryCTA + StepDots)"]
    Adapter --> FutureAdapter["محوّلات الصفوف 1..12 (مستقبليًا)"]

    L1Adapter --> L1Content["محتوى الدرس 1 (16 شريحة + G1Art)"]
    L23Adapter --> L23Content["محتوى الدرسين 2 و3 (Templates + G1DigitTracer + Art)"]
```

### فصل المسؤوليات العشر في البنية المقترحة

1. **إدارة دورة حياة الدرس (`LessonLifecycle`):** تشغيل الفتح، ربط أحداث الغلاف لمرة واحدة، استعادة الفهرس، ضمان تنظيف الشريحة السابقة ومؤقتاتها عند الإغلاق، وإرجاع التركيز ونداء الخروج `onExit`.
2. **إدارة حالة الدرس (`LessonSessionState`):** تتبع الشريحة الحالية، معرّفات الإنجاز، سجل الشريحة `slideRecords[id]` (`status`, `independent`, `assisted`, `data`)، ومدير مؤقتات آمن (`timerBag`) يُصفّر آليًا مع كل خروج.
3. **التنقل (`NavigationController`):** إدارة زرّي السابق/التالي و`goToSlide(idx)`، وتخصيص خرائط لوحة المفاتيح (`ArrowLeft`/`ArrowRight` في `RTL`) بشرط تجنّب العناصر التفاعلية وSVG وحقول الإدخال، مع حماية `Escape` عند وجود `dialog[open]`.
4. **الصوت والمؤثرات (`SharedAudioService`):** نقل `audio-voice.js` إلى موقع محايد (`js/grade1/core/audio-voice.js` مع إبقاء مرجع/اسم `window.G1Audio`)، استبدال القائمة الصلبة لفك الحظر الصوتي بدالة عامة أو سمة `data-audio-unlock="self"` على العناصر التفاعلية، وتوحيد سلوك زر السماعة (إلغاء الكتم عند النقر).
5. **التقييم والتصحيح (`EvaluatorContract` & `ScaffoldingHelper`):** عدم فرض مصحح واحد؛ كل شريحة أو أداة (مثل `G1N123Tracer`) ترجع كائنًا قياسيًا `{ ok, reason, message, usedHelp }`. يتاح للأنشطة مساعد اختياري لتتبع المحاولات وتفعيل سقالات المتعثرين ذات المستويين (`AGENTS.md`: خطأ 1 = مساعدة بصرية هادئة، خطأ 2+ = خيارات موجهة).
6. **التغذية الراجعة (`FeedbackPresenter`):** مكون واحد يدير `data-tone="idle|hint|correct"` والأيقونات الموحدة والأنيميشن (`data-pop`) مع إعدادات لكل درس تحدد هل التغذية تحدث نص النطق التلقائي أم لا، وهل صف الإجراءات هو زر واحد `#*-primary-btn` أم صف ثنائي `#g1-action-row`.
7. **الأنشطة التفاعلية المشتركة (`SharedActivityKit`):** استخراج الأدوات الهندسية والحركية الصافية فقط: `getSvgPoint`، مكون تتبع الكتابة (`DigitTracer` في `js/grade1/core/digit-tracer.js`)، ومساعد بطاقات الأعداد (`renderNumCards`)، وتبقى ألعاب السحب والفيزياء والبيئات الخاصة مستقلة.
8. **حفظ التقدم (`StoreAdapter`):** دالة مصنعية عامة في `state.js` تستبدل الدوال الثلاث المكررة بـ `getGradeLessonStore(gradeKey, lessonKey, defaults)` وتلغي حدود الفهارس الصلبة (`15, 14, 10`) لتعتمد ديناميكيًا على `lesson.totalSlides`.
9. **المحتوى التعليمي (`LessonManifest & Slides`):** كل شريحة أو قالب يعلن هويته (`id`, `title`, `mount(ctx) => cleanup`) دون افتراض قالب بصري واحد؛ فيستمر الدرس 1 بأسلوب الشرائح الحرة 100%، ويستمر الدرسان 2 و3 بقوالب الخطوات 100%.
10. **الرسومات والأنيميشن (`VisualAssets & Tokens`):** بقاء `G1Art` و`G1N123Art` و`G1N45Art` ومكتبات SVG والـ CSS الخاصة بكل وحدة مع توحيد الرموز (`tokens.css` و`g1-position-tokens.css`) والالتزام التام بقواعد `Mobile-First` و`RTL` وفكرة واحدة في كل شريحة.

---

## 7. خطة الترحيل التدريجية (من الأقل خطورة إلى الأعلى خطورة)

تعتمد الخطة مبدأ **عدم كسر أي درس حي في أي لحظة** عبر إدخال طبقة مشتركة تدريجيًا خلف واجهات التوافق (`window.G1PositionLesson`, `window.G1Numbers123Lesson`, `window.G1Numbers45Lesson`, `window.G1Audio`, `window.G1N123Tracer`):

1. **المرحلة أ (الأقل خطورة): استخراج الأدوات الصامتة والأيقونات وأدوات SVG (`js/grade1/core/g1-helpers.js`)**
   استخراج `$` / `byId`، `ICONS` الموحد، `syncMuteUI`، `setSpeakingIndicator`، و`getSvgPoint`. التحويل يتم داخل الملفات دون تغيير DOM أو CSS أو توقيع خارجي.
2. **المرحلة ب: فصل البنية التحتية المشتركة للصف الأول (`G1Audio` و`DigitTracer` و`Shared Number Cards`)**
   نقل/تغليف `audio-voice.js` و`digit-tracer.js` تحت `js/grade1/core/` مع إبقاء الأسماء القديمة (`window.G1Audio`, `window.G1N123Tracer`)، واستبدال قائمة المحددات الصلبة في `attachAutoplayUnlock` بسمة عمومية، وإصلاح استهلاك `G1N123Tracer` في الدرس 3 (بعد أخذ الموافقة الصريحة على إصلاح العطل المرصود).
3. **المرحلة ج: توحيد شريط التقدم والتغذية الراجعة و`TimerBag`**
   استخراج `TopbarSync` (مع وضعَي `positional` و`completion`) و`FeedbackPresenter`، وتوفير `ctx.timers` لتتبع المؤقتات وتنظيفها تلقائيًا عند مغادرة الشريحة.
4. **المرحلة د: بناء محرك الصف الأول المشترك `G1SharedEngine` مع محوّلات التوافق**
   بناء الغلاف الموحد (`open`, `close`, `render`, `goTo`, `bindChrome`, `ctx`) وتحويل الدرس 3 ثم الدرس 2 أولًا (لتقاربهما المعماري في `buildScreens` و`primary-btn`)، مع إبقاء الكائنات العامة `G1Numbers45Lesson` و`G1Numbers123Lesson` كـ Thin Wrappers.
5. **المرحلة هـ: ضم الدرس الأول عبر محوّل `LegacyActionRowAdapter`**
   تحويل `u0-lesson1/lesson-engine.js` ليصبح تكوينًا خفيفًا فوق `G1SharedEngine` باستخدام محوّل يحافظ على `#g1-action-row` وعلى قراءة `currentSpeakText` وتوقيع `slide.cleanup()` دون أي تعديل على ملفات الشرائح الـ 16.
6. **المرحلة و (الأعلى خطورة — تُنفذ آخرًا): توحيد سجل الدروس والربط الخارجي (`state.js`, `map-and-nav.js`, `main.js`, `story-and-playground.js`, `display-prefs.js`)**
   تعميم سجل الدروس في `map-and-nav.js` و`updateViewDom()` و`saveState()` بحيث لا يتطلب كل درس جديد كتابة شيفرة مكررة في 5 ملفات مركزية، مع إصلاح `showDuolingoMap` ودعم `History/popstate`، وإجراء اختبار تراجع كامل لكل من الصف الأول والصف الخامس.

---

## 8. الاختبارات المطلوبة (وخط الأساس المنفذ عبر Playwright)

### 8.1 خط الأساس المنفذ حاليًا (`tests/grade1-baseline.mjs`)
تم إنشاء وتشغيل اختبار شامل باستخدام `Playwright` (`playwright: ^1.65.0`) لتوثيق السلوك الفعلي قبل أي تعديل تطبيقي:
- تم التشغيل عبر الأمر: `node tests/grade1-baseline.mjs` (باستخدام خادم محلي على `127.0.0.1` ومحاكاة `/api/ai/health` لمنع أخطاء `404` الجانبية).
- **المخرجات الفعلية المسجلة (`Summary: 6 / 6 passed`):**
  1. `PASS: Catalog: Grade 1 & Grade 5 visible, RTL, zero overflow across mobile/desktop — 320x568, 360x640, 1280x800 OK`
  2. `PASS: Lesson 1: Mount, interaction, feedback, progress persistence, nav, mute, exit — 16 slides, hint/success/retry, mute/speak, resume, Escape exit OK`
  3. `PASS: Lesson 1: Slides 11, 15, 16 mount & interact with zero overflow/errors — Slides 5, 11, 15, 16 at 320x568 OK`
  4. `PASS: Lesson 2: Butterfly flow, 2-level error hints, DigitTracer, persistence, exit — 15 screens, assisted tracking, DigitTracer stroke pass, mute/exit OK`
  5. `PASS: Lesson 3: Flower vase flow, keyboard ArrowLeft/Right, DigitTracer probe, exit — 11 screens OK; baseline observations -> btnDisabledAfterTap=false, shortStrokeFeedback="", mutedAfterSpeakClick=true (was true)`
  6. `PASS: Cross-lesson switching (L1 -> L2 -> L3 -> Grade 5 Map) — L1 <-> L2 <-> L3 <-> Grade 5 transitions clean`
- صفر أخطاء `pageerror` أو `console.error`، واتجاه `rtl` ولغة `ar` وفيض أفقي `<= 1px` في جميع الدروس وأحجام الشاشات المختبرة.

### 8.2 مصفوفة الاختبارات المطلوبة في مرحلة التنفيذ (المرحلة الثانية)
1. **اختبارات الوحدة والعقود (`Contract Tests`):** اختبار `StoreAdapter` (عدم خفض `completed_independent` عند الإعادة، صحة حدود الفهارس، توافق البيانات القديمة)، واختبار `Evaluator` في `DigitTracer` للأرقام 1–5، واختبار `AudioController` عند الكتم وفك الكتم.
2. **اختبارات التكامل والتراجع (`Playwright Regression Suite`):**
   - إبقاء `node tests/grade1-baseline.mjs` أخضر `6 / 6` بعد كل خطوة ترحيل صغيرة.
   - إضافة اختبارات إكمال كاملة لجميع شرائح الدرس 1 (1–16)، والدرس 2 (1–15 حتى شاشة الملاعق والملخص)، والدرس 3 (1–11 حتى مقارنة 4 و5)، والتحقق من `localStorage` بعد التحديث.
   - اختبار استقرار المؤقتات: التنقل السريع (`next`/`prev` 5 مرات متتالية) والتحقق من عدم تسرب مؤقتات `setTimeout`.
3. **اختبارات الأجهزة الصغيرة وإمكانية الوصول (`Mobile-First & A11y`):**
   - فحص `320x568` و`360x640` و`390x844` و`1280x800` لعدم وجود تداخل أو فيض أفقي (`scrollWidth <= innerWidth`) مع التوافق مع `.agents/skills/mobile-first-education/scripts/verify_mobile_rtl.mjs`.
   - فحص قراءة الشاشات والتنقل بلوحة المفاتيح (`Tab`, `Enter`, `Space`, `Escape` مع وجود `<dialog open>`) وأحجام مناطق اللمس (`>= 44x44px`).
4. **اختبار عدم تأثر الصف الخامس (`Non-Regression`):** التأكد من فتح واستخدام محرك الصف الخامس `L1Runner` وتخزينه دون أي تغيير.

---

## 9. المخاطر وطرق التعامل معها

| # | الخطر المحتمل | مستوى الخطورة | أسلوب التخفيف والمنع |
|---|---|---|---|
| 1 | **كسر سلوك شرائح الدرس 1 المعتمدة على `ctx` الخاص بها** (مثل `currentSpeakText` عند التغذية أو `retryBtn` مباشرة) | مرتفع | تقديم طبقة محوّل صريحة (`LegacyCtxAdapter`) تترجم النداءات دون تعديل أي من ملفات الشرائح الـ 16. |
| 2 | **تداخل التنسيقات أو فقدان قواعد CSS في الصف الأول** بسبب اعتماد `g1-numbers45.css` على `g1-position.css` و`g1-numbers123.css` | متوسط | عدم إعادة هيكلة ملفات CSS أثناء ترحيل JS؛ الحفاظ على ترتيب الروابط في `index.html` والمسارات النسبية المتوافقة مع GitHub Pages. |
| 3 | **فقدان بيانات الطلاب المخزنة مسبقًا في `localStorage`** | مرتفع | الحفاظ الكامل على مفاتيح التخزين `'rihlat_almalayeen_state_v1'` و`grade1.u0Lesson1` و`u0Lesson2` و`u0Lesson3` و`'g1_position_muted_v1'` دون تغيير هيكلي في المرحلة الانتقالية. |
| 4 | **إفساد خط اليد أو تعطل تقييم `G1N123Tracer` عند إصلاح الدرس 3** | متوسط | تثبيت اختبارات Playwright لكل من خطوط الدرس 2 (1، 2، 3) والدرس 3 (4، 5) قبل وبعد أي تعديل على `templates-part*`. |
| 5 | **تداخل اختصارات الكيبورد (`ArrowLeft`/`ArrowRight`) أو `Escape`** مع تفاعلات داخلية أو نوافذ حوار | متوسط | تفعيل أسهم التنقل كخيار صريح في تهيئة الدرس فقط، وفحص `dialog[open]` وحقول الإدخال وSVG قبل اعتراض المفتاح. |
| 6 | **كسر الصف الخامس أو فشل النشر على GitHub Pages أو تعارض مع Google AI Studio** | مرتفع | عدم لمس ملفات الصف الخامس أو `.github/workflows/deploy-pages.yml`، استخدام مسارات نسبية للملفات الجديدة، والالتزام بمزامنة `git pull` ودورة التعديل على خطوة واحدة في المرة. |

---

## 10. أول تعديل تنفيذي مقترح (أصغر خطوة آمنة)

نقترح أن تكون أول خطوة تنفيذية في المرحلة الثانية هي **استخراج وحدة مساعدة صامتة مشتركة لمظاهر الغلاف وSVG (`G1EngineChrome`)** دون تغيير بنية المحركات أو واجهاتها العامة:

### 10.1 التوصيف الدقيق للخطوة
- **المهام المستخرجة:**
  1. دالة الوصول `byId(id)`.
  2. كائن الأيقونات القياسي `ICONS` (`speaker`, `muted`, `success`, `hint`).
  3. دالتا مزامنة الصوت البصرية `syncMuteUI(opts)` و`setSpeakingIndicator(btn, isSpeaking)` مع دعم كل من `aria-busy`/`data-speaking` وكلاس `.is-speaking` لضمان التوافق التام مع CSS الدروس الثلاثة.
  4. دالة توحيد السلوك عند ضغط زر النطق (`bindSpeakButton`) بحيث توحد السلوك الصحيح (إلغاء الكتم ثم النطق).
  5. دالة تحويل إحداثيات الـ SVG المشتركة `getSvgPoint(svg, clientX, clientY)`.
- **لماذا هي أول خطوة مثالية؟**
  جميعها دوال نقية محدودة الأثر (`stateless/DOM-only`)، لا تلمس منطق التخزين في `state.js`، ولا تمس منطق التحقق الرياضي أو الشرائح الـ 16 أو قوالب الأنشطة، وتتيح اختبار التكامل مبكرًا قبل الاقتراب من محرك الحالة والتنقل.

### 10.2 الملفات المتأثرة والتغييرات المطلوبة
- **ملف جديد:** `js/grade1/core/engine-chrome.js` (بمسار نسبي) يصدّر `window.G1EngineChrome`.
- **تعديل طفيف في `index.html`:** إضافة `<script defer src="js/grade1/core/engine-chrome.js"></script>` قبل سكربتات محركات الصف الأول الثلاثة.
- **تعديل في المحرك الثاني أولًا (أو الأول ثم الثاني والثالث تباعًا):**
  - استبدال `ICONS` و`$` و`setSpeakingIndicator` و`syncMuteUI` المحلية في `js/grade1/u0-lesson2/lesson-engine.js` و`js/grade1/u0-lesson1/lesson-engine.js` و`js/grade1/u0-lesson3/lesson-engine.js` باستدعاءات `G1EngineChrome` مع fallback آمن.
  - استبدال `getSvgPoint` المحلية في `u0-lesson2/templates-part1.js` و`u0-lesson3/templates-part1.js` بـ `G1EngineChrome.getSvgPoint`.

### 10.3 الاختبارات اللازمة قبل الإقرار
1. تشغيل `node tests/grade1-baseline.mjs` والتأكد من نجاح `6 / 6 passed` دون أي خطأ console أو تجاوز عرض أفقي على `320x568` و`360x640` و`390x844` و`1280x800`.
2. التحقق يدويًا وببرمجة Playwright من أيقونات الكتم/النطق وتفعيل `.is-speaking` و`data-speaking` في الدروس الثلاثة، ومن سحب/لمس نقطة في SVG في الدرسين 2 و3.
3. تشغيل فحص التوافق مع Mobile-First و`npm run build` / `npm run lint` (`npx tsc --noEmit`).

### 10.4 طريقة التراجع الآمن (`Rollback`)
1. بما أن كل محرك يحتفظ بمساره العام وسلوكه دون تغيير، يكفي تنفيذ التراجع عبر Git للملفات المعدلة (`git checkout -- index.html js/grade1/`) وحذف `js/grade1/core/engine-chrome.js` لإعادة النظام إلى حالته السابقة في خطوة واحدة.
2. كخط أمان مزدوج أثناء التطوير، يمكن الإبقاء على fallback داخلي قصير في مرحلة الانتقال إذا لم يُحمَّل `G1EngineChrome` لأي سبب.
