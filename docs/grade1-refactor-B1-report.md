# تقرير تنفيذ المرحلة الثانية — الخطوة B1: إنشاء خدمة صوت مشتركة ومستقلة للصف الأول

**المراجع المعتمدة:**
- [docs/grade1-engine-audit.md](file:///c:/Dev/BOOK/docs/grade1-engine-audit.md)
- [docs/grade1-refactor-A1-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A1-report.md)
- [docs/grade1-refactor-A2-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A2-report.md)
- [docs/grade1-refactor-A3-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A3-report.md)

**نطاق المرحلة B1:** فصل البنية التحتية الصوتية عن الدرس الأول ونقلها إلى خدمة مشتركة ومستقلة في [js/grade1/core/audio-voice.js](file:///c:/Dev/BOOK/js/grade1/core/audio-voice.js)، وتوحيد التحكم في واجهة النطق عبر [engine-chrome.js](file:///c:/Dev/BOOK/js/grade1/core/engine-chrome.js)، وإصلاح نقص تبعيات التشغيل في البيئة المحلية دون دمج المحركات الثلاثة أو تعديل التصميم أو المؤثرات أو الصف الخامس أو البدء في `B2`.

---

## 1. البنية الصوتية قبل التعديل

- **الموضع والارتباط:** كانت خدمة الصوت `window.G1Audio` موجودة داخل مجلد الدرس الأول في `js/grade1/u0-lesson1/audio-voice.js` (`528` سطرًا)، ومحمّلة عبر `<script defer>` في `index.html:1128`.
- **الاعتماديات المتشابكة:** كانت دالة `attachAutoplayUnlock()` داخل `audio-voice.js` تتضمن قائمة صلبة من `28` محدد DOM مرتبط بالدرس الأول والثاني والثالث (مثل `.g1-monkey-btn` و`.g1-tile-btn` و`.g1n-interactive` و`#g1n-speak-btn` و`#g1n3-exit-btn`)، وكانت ناقصة أيضًا لأزرار تنقل الدرسين الأول والثاني (`#g1-prev-slide`, `#g1-next-slide`, `#g1n-prev-slide`, `#g1n-next-slide`).
- **التكرار في المحركات:** احتفظ كل محرك من المحركات الثلاثة بدوال مستقلة مكررة لـ `speakNow`/`speakTextNow` و`speakAuto`/`speakPromptAuto` و`setSpeakingIndicator` و`syncMuteUI` وزر السماع؛ كما أمكن وصول نداءات متأخرة من `SpeechSynthesisUtterance` أو مؤقت `whenVoicesReady` عند سرعة التنقل دون بوابة epoch كاملة على مستوى الشريحة والمحرك.
- **نقص تبعيات `npm`:** كان `package-lock.json` متوقفًا عند الالتزام الأولي `a74a337` (`52` سطرًا، يقتصر على `axe-core` و`playwright`) بينما أُضيفت حزم الخادم وTypeScript لاحقًا في `package.json` و`bun.lock` (`ef8b78f`). وبسبب عدم تثبيت `bun` محليًا، تعذّر تشغيل `npx tsc --noEmit` (`npm run build` / `npm run lint`).

---

## 2. البنية الصوتية بعد التعديل

- **طبقة الصوت المجردة ([js/grade1/core/audio-voice.js](file:///c:/Dev/BOOK/js/grade1/core/audio-voice.js)):**
  - خدمة أحادية النسخة (`window.G1Audio.__isSharedService === true`) مستقلة تمامًا عن أي معرفات أو أصناف تخص الدروس الثلاثة.
  - تملك دورة حياة `SpeechSynthesis`، واختيار الصوت العربي (`pickArabicVoice`)، والتطبيع العربي (`normalizeArabicSpeech`)، ومنع تداخل الطلبات عبر `speechSession`، وتنظيف مستمع `voiceschanged` (`clearVoicesListener`) ومؤقتات `voicesWaitTimer` (`220ms`) و`autoplayWatchdog` (`650ms`) عند استدعاء `stopSpeech()`، إضافة إلى تنبيه ردود الفعل النشطة السابقة (`notifyInactiveCallbacks`) لإطفاء المؤشر فورًا عند الكتم أو الإيقاف.
  - تحتفظ بـ `AudioContext` مفرد يُعاد استخدامه (`ensureAudioContext`) مع الحفاظ الحرفي على جميع المؤثرات الصوتية العشرة وبنية حفظ الكتم في `localStorage` بالمفتاح `g1_position_muted_v1`.
- **طبقة تنسيق واجهة النطق ([js/grade1/core/engine-chrome.js](file:///c:/Dev/BOOK/js/grade1/core/engine-chrome.js)):**
  - أُضيفت `G1EngineChrome.createSpeechController(config)` لتوحيد تحديث مؤشرات السماع (`aria-busy`/`data-speaking` أو `.is-speaking`) ومؤشر الانتباه (`data-attention`) ومزامنة زر الكتم (`syncMuteUI`) وإلغاء الصوت عند تبديل الشريحة أو إغلاق الدرس، مع عزل ردود الفعل المتأخرة باستخدام `slideEpoch` وحارس `isLessonActive()`.
- **التحميل والترتيب النسبي:** يحمّل [index.html](file:///c:/Dev/BOOK/index.html#L1127-L1128) الملفين المشتركين بالمسار النسبي `js/grade1/core/engine-chrome.js` ثم `js/grade1/core/audio-voice.js` قبل جميع ملفات الدروس ومع توافق كامل مع GitHub Pages وFirebase Hosting.

---

## 3. الملفات المعدلة والمنقولة والمضافة

### أ. خطوة تجهيز التبعيات (منفصلة عن خدمة الصوت)
| المسار | نوع التغيير | التوضيح |
|---|---|---|
| [package-lock.json](file:///c:/Dev/BOOK/package-lock.json) | تعديل | مزامنة ملف قفل `npm` مع حزم `dependencies` المعرّفة مسبقًا في `package.json` لتشغيل `typescript@7.0.2` و`build` و`lint` محليًا دون تعديل `package.json` أو حذف `bun.lock` أو ترقية `playwright`/`axe-core`. |

### ب. خطوة نقل وتوحيد خدمة الصوت
| المسار | نوع التغيير | الغرض |
|---|---|---|
| [js/grade1/core/audio-voice.js](file:///c:/Dev/BOOK/js/grade1/core/audio-voice.js) | جديد (نقل من `u0-lesson1`) | خدمة `window.G1Audio` المشتركة المستقلة عن الدروس، مع `registerControl` و`classifyTarget` وحارس التكرار ومورد `AudioContext` الأحادي. |
| `js/grade1/u0-lesson1/audio-voice.js` | محذوف | إزالة النسخة القديمة لتفادي وجود نسختين فعالتين أو مستمعي تهيئة مكررين. |
| [js/grade1/core/engine-chrome.js](file:///c:/Dev/BOOK/js/grade1/core/engine-chrome.js) | تعديل | إضافة `createSpeechController(config)` وتمرير `canSpeak` داخل `speakWithUnmute(config)`. |
| [index.html](file:///c:/Dev/BOOK/index.html) | تعديل | تحديث `<script defer>` إلى `js/grade1/core/audio-voice.js?v=20261201d` وإضافة `data-audio-role="nav|speak|mute|action"` على أزرار التحكم العليا والسفلى للدروس الثلاثة، وتحديث `?v=20261201d`. |
| [js/grade1/u0-lesson1/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson1/lesson-engine.js) | تعديل | استخدام `Chrome.createSpeechController` وتسجيل `.g1-tile-btn` عبر `G1Audio.registerControl` مع الحفاظ على سلوك إعادة نطق التغذية الراجعة في الدرس الأول. |
| [js/grade1/u0-lesson2/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson2/lesson-engine.js) | تعديل | استخدام `Chrome.createSpeechController` وتسجيل `.g1n-interactive` مع توحيد فك الكتم عند النطق والحفاظ على نص السؤال في الدرس الثاني. |
| [js/grade1/u0-lesson3/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/lesson-engine.js) | تعديل | استخدام `Chrome.createSpeechController` وتسجيل `.g1n-interactive` مع الإبقاء على صنف `.is-speaking` ونص السؤال في الدرس الثالث. |
| [tests/grade1-audio-b1.mjs](file:///c:/Dev/BOOK/tests/grade1-audio-b1.mjs) | جديد | حزمة اختبارات `B1.7` السبع عشرة (محاكاة وفحص متصفح حقيقي ودرس تجريبي رابع). |
| [docs/grade1-refactor-B1-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-B1-report.md) | جديد | هذا التقرير. |

---

## 4. الواجهة العامة لخدمة الصوت (`window.G1Audio`)

تحافظ `window.G1Audio` في [js/grade1/core/audio-voice.js](file:///c:/Dev/BOOK/js/grade1/core/audio-voice.js) على جميع الدوال السبع عشرة السابقة وتضيف واجهات التوسيع والتصنيف التالية:

- **التحكم بالكتم والحالة:**
  - `isMuted()`، `setMuted(nextMuted)`، `toggleMuted()` — تقرأ وتكتب في `g1_position_muted_v1` وتوقف النطق فور الكتم.
  - `isSpeaking()` — ترجع `true` عند وجود نطق نشط أو معلق.
- **النطق والتحكم بالجلسة:**
  - `stopSpeech()` — يرفع `speechSession` ويلغي النطق، وينظف مؤقتات/مستمع `voiceschanged` والانتظار، ويبلغ أي callback نشط سابق بالتوقف.
  - `normalizeArabicSpeech(rawText)` — يستعين بدالة المشروع العامة إن توفرت أو ينظف المسافات.
  - `speakArabic(text, opts)` — يقبل `{ auto, onStateChange, onBlocked, canSpeak }` (أو دالة callback مباشرة)؛ ينظف ما قبله ثم يبدأ نطقًا عربيًا مفردًا.
  - `speakPromptOnOpen(text, opts)` — يوقف السابق ثم ينتظر جاهزية الأصوات عبر `whenVoicesReady` مع فحص `tokenAtSchedule === speechSession` و`canSpeak()`.
- **تسجيل وتصنيف عناصر التفاعل (`B1.3`):**
  - `registerControl(selector, role)` (ويرجع دالة إلغاء تسجيل) و`unregisterControl(selector)` و`getRegisteredControls()`.
  - `registerUnlockSkipSelector(selector)` (واجهة مختصرة لتسجيل عنصر تفاعلي لا يعيد تشغيل النطق المؤجل).
  - `classifyTarget(target)` — يرجع `{ skipAutoplayUnlock, role, reason }`.
- **المؤثرات الصوتية المحفوظة (`B1.5`):**
  - `playSuccessChime()`، `playGentleHintCue()`، `playPickupPop()`، `playSoftDrop()`، `playCatChirp()`، `playRoosterChirp()`، `playBunnyHopCue()`، `playChickPeep()`، `playStepHop(stepNum)`، `playFlowerFanfare()`.

---

## 5. طريقة إضافة الصوت إلى درس جديد

1. تأكد من تحميل [engine-chrome.js](file:///c:/Dev/BOOK/js/grade1/core/engine-chrome.js) ثم [audio-voice.js](file:///c:/Dev/BOOK/js/grade1/core/audio-voice.js) (محمّلان مسبقًا لجميع دروس الصف الأول في `index.html`).
2. في واجهة HTML الخاصة بالدرس الجديد، أضف السمة المناسبة على الأزرار الثابتة:
   - `data-audio-role="speak"` لزر الاستماع.
   - `data-audio-role="mute"` لزر الكتم.
   - `data-audio-role="nav"` لأزرار الخروج والسابق والتالي.
   - `data-audio-role="action"` لزر التحقق/الإجراء الرئيسي.
3. لأي بطاقات أو رسوم تفاعلية غير قياسية (ليست `<button>` ولا تحمل `role="button"`/`role="application"` ولا `tabindex`)، أضف عليها `data-audio-role="interactive"` أو استدعِ مرة واحدة عند تهيئة الدرس `window.G1Audio.registerControl('.my-lesson-card', 'interactive')`.
4. أنشئ منسّق النطق في محرك الدرس عبر:
   ```js
   const speech = window.G1EngineChrome.createSpeechController({
     speakBtnId: 'my-speak-btn',
     muteBtnId: 'my-mute-btn',
     iconId: 'my-mute-icon',
     icons: window.G1EngineChrome.getIcons('default'),
     isLessonActive: () => isOpen
   });
   ```
   ثم استدعِ `speech.speakAuto(prompt)` عند الفتح، و`speech.speakFromGesture(text)` على زر السماع، و`speech.toggleMute()` على زر الكتم، و`speech.stop()` عند تبديل الشريحة وإغلاق الدرس، دون لمس `js/grade1/core/audio-voice.js`.

---

## 6. كيفية إزالة الاعتماد على محددات الدروس

تم استبدال القائمة الثابتة القديمة في `attachAutoplayUnlock()` بدالة `classifyTarget(target)` التي تعمل وفق الترتيب التالي دون أي ذكر لمعرفات الدروس الثلاثة:
1. فحص `[data-audio-unlock="allow"]` عند الحاجة للسماح الصريح بفتح الصوت من منطقة محددة (ما لم يوجد عنصر داخلي يحمل دور تحكم أو تفاعل أقرب).
2. فحص المحددات المسجلة ديناميكيًا عبر `G1Audio.registerControl(selector, role)` (مثل تسجيل `.g1-tile-btn` من الدرس الأول و`.g1n-interactive` من الدرسين الثاني والثالث).
3. فحص السمات الدلالية `[data-audio-unlock="skip"]` و`[data-audio-role="speak|mute|nav|action|interactive"]` للتمييز الصريح بين أزرار النطق والكتم والتنقل والإجراء والتفاعل التعليمي.
4. فحص العناصر التفاعلية المعيارية في DOM/ARIA (`button`, `a[href]`, `input`, `textarea`, `select`, `summary`, `[role="button"]`, `[role="option"]`, `[role="radio"]`, `[role="checkbox"]`, `[role="switch"]`, `[role="menuitem"]`, `[role="slider"]`, `[role="tab"]`, `[role="application"]`, `[tabindex]:not([tabindex="-1"])`).
5. تجاهل مفاتيح التنقل والتعديل غير التفعيلية (`Tab`, `Escape`, `ArrowLeft/Right/Up/Down`, إلخ) في حدث `keydown` كي لا يؤدي التنقل بلوحة المفاتيح لإعادة تشغيل نطق قديم.

---

## 7. الوظائف المتكررة التي تم توحيدها

- توحيد دورة النطق في الدروس الثلاثة (`speakTextNow`/`speakNow` و`speakPromptAuto`/`speakAuto` و`setSpeakingIndicator` و`syncMuteUI` ومعالجات النقر على أزرار السماع والكتم) داخل `G1EngineChrome.createSpeechController`.
- تقليل شيفرة النطق والربط الصوتية داخل `u0-lesson1/lesson-engine.js` و`u0-lesson2/lesson-engine.js` و`u0-lesson3/lesson-engine.js` مع الإبقاء على الفروقات المقصودة لكل درس (تحديث `currentSpeakText` برسالة التغذية الراجعة في الدرس الأول، مقابل بقاء نص السؤال عند الضغط على «استمع» بعد التغذية في الدرسين الثاني والثالث، وبقاء `data-speaking`/`aria-busy` في L1/L2 مقابل `.is-speaking` في L3).

---

## 8. نتائج الاختبارات قبل التعديل وبعده

### 8.1 قبل التعديل (على حالة `pre-step-b1-backup` قبل تعديل الحزم والملفات)
- `node tests/grade1-baseline.mjs`: **`6 / 6 passed`**
- `node tests/grade1-chrome-a1.mjs --mode=after`: **`PASS`** (`0` بكسل اختلاف في جميع اللقطات الـ 8، وتطابق SVG/ARIA 100%)
- `node tests/grade1-digit-tracer-a2.mjs`: **`7 / 7 passed`**
- `node tests/grade1-lifecycle-a3.mjs`: **`6 / 6 passed`**
- `npm run build` و`npm run lint` (قبل مزامنة التبعيات): فشل (`Exit code 1` لعدم وجود `typescript` في `node_modules/.bin/`)

### 8.2 بعد التعديل (التشغيل الكامل الأخير)
1. **الفحص النحوي (`node --check`):** نجح (`Exit code 0`) على `js/grade1/core/audio-voice.js` و`engine-chrome.js` ومحركات الدروس الثلاثة و`tests/grade1-audio-b1.mjs`.
2. **`node tests/grade1-audio-b1.mjs`:** **`B1 Summary: 7 / 7 passed`** (تغطي جميع الحالات الـ 17 المطلوبة في `B1.7` دون أخطاء `pageerror`/`console.error` أو `404`، وبصفر طلبات للملف المحذوف `u0-lesson1/audio-voice.js`):
   - `PASS: core-load` — خلو الملف المشترك من أي محددات خاصة بالدروس الثلاثة + اختبار `AudioContext` و`speechSynthesis` الحقيقي في Chromium.
   - `PASS: speech-playback` (`#1/#2/#3/#15`) — النطق بالعربية واختيار الصوت وتتابعه في L1/L2/L3، منع التداخل مع النقر السريع، عزل نداءات الشريحة السابقة المتأخرة، الحفاظ على تفاوت نص التغذية/السؤال بين L1 وL2/L3، والتفاعل باللمس والفأرة ولوحة المفاتيح.
   - `PASS: mute-sync` (`#4/#5/#10`) — إيقاف النطق فور الكتم في L1، انتقال حالة الكتم إلى L2 وL3، حفظ `g1_position_muted_v1` بعد إعادة التحميل، وفك الكتم عند طلب السماع.
   - `PASS: nav-exit-delayed` (`#6/#7/#8/#9/#11`) — إلغاء النطق المؤجل (`whenVoicesReady` ومستمع `voiceschanged`) عند تغيير الشريحة، الخروج أثناء النطق، تجاهل `onstart` المتأخر، العودة للدرس، والتبديل السريع `L1 -> L2 -> L3 -> L1`.
   - `PASS: sfx-singleton` (`#12/#13/#14`) — `AudioContext` واحد (`audioCtxConstructCount === 1`) عبر التبديل والمؤثرات العشرة، وتطابق الترددات والمكاسب والأزمنة الحرفي لكل المؤثرات الصوتية.
   - `PASS: browser-policies` (`#12/#15/#16`) — العمل بلا أخطاء عند غياب `speechSynthesis`، فتح التشغيل التلقائي المحجوب عند لمس السطح المحايد مقابل إلغائه دون إعادة نطق قديم عند النقر على أزرار التنقل أو العناصر المسجلة، وتجاهل `Tab`، وربط مستمعَي فتح الصوت مرة واحدة فقط.
   - `PASS: mock-lesson4` (`#17`) — تشغيل درس تجريبي رابع مؤقت خالٍ تمامًا من معرفات وأصناف `g1`/`g1n`/`g1n3` عبر `data-audio-role` و`registerControl` و`createSpeechController` ثم إزالته بالكامل بعد الاختبار.
3. **`node tests/grade1-baseline.mjs`:** **`Summary: 6 / 6 passed`**.
4. **`node tests/grade1-chrome-a1.mjs --mode=after`:** **`PASS`** — تطابق SVG/ARIA 100% ومطابقة بصرية (`0px` في 7 لقطات و`1/1024000 px (0.0001%)` في `l1-s1-idle-1280`).
5. **`node tests/grade1-digit-tracer-a2.mjs`:** **`A2 Summary: 7 / 7 passed`**.
6. **`node tests/grade1-lifecycle-a3.mjs`:** **`A3 Summary: 6 / 6 passed`**.
7. **تدقيق Mobile-First & RTL (`verify_mobile_rtl.mjs` على `http://127.0.0.1:4173/index.html?view=g1_u0_l1`):** نجاح المقاسات الستة (`320x568`, `360x640`, `375x667`, `390x844`, `768x1024`, `1280x800`) بنتيجة: `rtlOk: true`, `overflowPx: 0`, `smallTargetsCount: 0`, `occludedCount: 0`, `errors: []`.
8. **فحص الرموز التعبيرية (`check_no_emoji.py`):** نجح (`Exit code 0`) على ملفات الشيفرة والاختبارات الستة المعدلة والمضافة (`0 emojis`).

---

## 9. حالة `build` و`lint` وتحليل تعارض مديري الحزم

- **تشخيص التعارض (`package.json`, `package-lock.json`, `bun.lock`):**
  - يتضمن المشروع `bun.lock` (`357` سطرًا) مولّدًا من بيئة Google AI Studio ومتوافقًا مع `package.json` (`typescript@^7.0.2`, `tsx@^4.23.15`, `express@^5.3.0`, `@google/genai@^3.4.0`, `ws@^8.23.0`, `@types/*`).
  - بالمقابل كان `package-lock.json` قديمًا من الالتزام الأولي `a74a337` (`52` سطرًا) ولا يحتوي إلا على `axe-core@^4.14.0` و`playwright@^1.65.0`.
  - في بيئة التشغيل المحلية (Windows + Node `v24.13.0`) يتوفر `npm 11.6.2` بينما `bun` غير مثبت.
- **المعالجة المحافظة:** لم يُحذف `bun.lock` ولم تُمس `package.json` أو إصدارات `playwright` (`1.65.0`) و`axe-core` (`4.14.0`)، ونُفّذ `npm install` لتثبيت التبعيات الناقصة ومزامنة [package-lock.json](file:///c:/Dev/BOOK/package-lock.json) مع `package.json`.
- **النتيجة الفعلية بعد التثبيت:**
  - `npm run build` (`npx tsc --noEmit`): **`Exit code 0` (PASS)**.
  - `npm run lint` (`npx tsc --noEmit`): **`Exit code 0` (PASS)**.

---

## 10. الاختبارات الصوتية الفعلية مقابل المحاكاة

- **ما اختُبر في المتصفح الحقيقي دون محاكاة:**
  - تحميل وتشغيل [js/grade1/core/audio-voice.js](file:///c:/Dev/BOOK/js/grade1/core/audio-voice.js) داخل Chromium الفعلي، والتحقق من توفر واجهتَي `AudioContext` و`speechSynthesis` الأصليتين، واستدعاء `playSuccessChime()` و`speakArabic()` و`stopSpeech()` دون أخطاء وقت تشغيل (`core-load`).
  - اختبار التمرير الأفقي، لمس الأزرار، تخطيط RTL، وحسابات الشاشات الست على الواجهة الحية عبر Playwright.
- **ما اعتمد على المحاكاة (`Mock` / `Spy` في Playwright):**
  - محاكاة `window.speechSynthesis` و`SpeechSynthesisUtterance` لمحاكاة الأصوات العربية وقوائم الأصوات الفارغة (`voiceschanged`) وحظر التشغيل التلقائي (`not-allowed` / `watchdog`) وقياس التزامن ومنع التداخل والنداءات المتأخرة (`Mock` يثبت منطق التحكم والتزامن في JavaScript ولا يُعد دليلًا على جودة مخارج الصوت السمعية الحقيقية على سماعة الجهاز).
  - محاكاة `AudioContext` لالتقاط الترددات (`Hz`) ومنحنى الكسب (`peakGain`) وأزمنة العقد للتحقق البرمجي من تطابق المؤثرات العشرة وعدم تكرار إنشاء `AudioContext`؛ ويُنصح باستماع يدوي سريع على جهاز فعلي للتأكيد السمعي عند الرغبة عبر الخادم المحلي المفتوح.

---

## 11. المخاطر المتبقية (خارج نطاق B1)

1. **موضع `DigitTracer`:** لا يزال [digit-tracer.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson2/digit-tracer.js) في مجلد الدرس الثاني وفق قيود المرحلة الحالية إلى حين نقله في المراحل اللاحقة.
2. **تباين التحديث بين `npm` و`bun`:** حُدّث `package-lock.json` محليًا لتشغيل `tsc` عبر `npm` بينما أُبقي `bun.lock` كما هو لـ Google AI Studio؛ عند إضافة مكتبات جديدة مستقبلاً يجب مزامنة القفل المناسب للبيئة دون حذف الآخر.
3. **الفحص السمعي البشري:** المتصفح headless يثبت البرمجة ومنحنيات Web Audio API دون استماع بشري مباشر عبر مكبر الصوت.

---

## 12. طريقة التراجع الآمن عن تغييرات B1 فقط

للتراجع عن خطوة `B1` وحدها دون المساس بإصلاحات `A1` و`A2` و`A3` أو التعديلات السابقة، يُمنع استخدام `git reset --hard`. نفّذ من جذر المستودع `c:\Dev\BOOK`:

1. **استعادة الملفات السبعة التي تغيرت مقارنة بنقطة الاستعادة `pre-step-b1-backup` (بما فيها استعادة `js/grade1/u0-lesson1/audio-voice.js`):**
   ```powershell
   $backupDir = "C:\Users\user\.gemini\antigravity\brain\da0a4134-04e8-4e8d-952d-593827c49c34\scratch\pre-b1-backup"
   @(
     "index.html",
     "js/grade1/core/engine-chrome.js",
     "js/grade1/u0-lesson1/audio-voice.js",
     "js/grade1/u0-lesson1/lesson-engine.js",
     "js/grade1/u0-lesson2/lesson-engine.js",
     "js/grade1/u0-lesson3/lesson-engine.js",
     "package-lock.json"
   ) | ForEach-Object { Copy-Item -Path (Join-Path $backupDir $_) -Destination $_ -Force }
   ```
   *(ملاحظة: إذا رغبت في إبقاء `package-lock.json` وتبعيات `npm` حتى بعد التراجع عن خدمة الصوت، استبعد `"package-lock.json"` من القائمة أعلاه.)*
2. **حذف الملفات المضافة في `B1`:**
   ```powershell
   Remove-Item -Force "js/grade1/core/audio-voice.js", "tests/grade1-audio-b1.mjs", "docs/grade1-refactor-B1-report.md"
   ```
3. **التحقق بعد التراجع:** شغّل `node tests/grade1-lifecycle-a3.mjs` و`node tests/grade1-baseline.mjs`.

---

## 13. النتيجة النهائية للمرحلة B1

- **النتيجة:** **`PASS`**
- **ملخص التحقق الأخير:** `grade1-audio-b1.mjs` (**`7 / 7 passed`**)، `grade1-baseline.mjs` (**`6 / 6 passed`**)، `grade1-chrome-a1.mjs` (**`PASS`**)، `grade1-digit-tracer-a2.mjs` (**`7 / 7 passed`**)، `grade1-lifecycle-a3.mjs` (**`6 / 6 passed`**)، `verify_mobile_rtl.mjs` (**`6 / 6 viewports OK`**)، `npm run build` (**`Exit 0`**)، `npm run lint` (**`Exit 0`**).
- **الخادم المحلي:** لا يزال يعمل محليًا على `http://127.0.0.1:4173` للفحص اليدوي، ولم يتم نشر أي تعديل أو بدء المرحلة `B2`.
