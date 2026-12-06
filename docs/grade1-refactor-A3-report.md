# تقرير تنفيذ المرحلة الثانية — الخطوة A3: إصلاح دورة حياة محركات الصف الأول

**المراجع المعتمدة:**
- [docs/grade1-engine-audit.md](file:///c:/Dev/BOOK/docs/grade1-engine-audit.md)
- [docs/grade1-refactor-A1-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A1-report.md)
- [docs/grade1-refactor-A2-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A2-report.md)

**نطاق الخطوة A3:** معالجة أعطال دورة حياة محركات الصف الأول الخمسة (`A3.1` حتى `A3.5`) بالتسلسل، مع الإبقاء على التصميم المرئي والمحتوى التعليمي والرسومات والأنيميشن وبيانات التخزين وموضع ملفات `G1Audio` و`DigitTracer` ودون المساس بمنطق الصف الخامس أو البدء في المرحلة `B1`.

---

## 1. ملخص الإصلاحات الخمسة (`A3.1`–`A3.5`)

### A3.1 — إصلاح زر سماع السؤال في الدرس الثالث ومنع تداخل النطق
- **المشكلة قبل الإصلاح:** عند كتم الصوت ثم النقر على زر السماع `#g1n3-speak-btn` في الدرس الثالث، كان الصوت يبقى مكتومًا (`mutedAfterSpeakClick=true` في الملاحظة الأساسية السابقة)، كما قد تعيد `attachAutoplayUnlock()` في `audio-voice.js` إطلاق نطق مؤجل فوق أزرار التحكم.
- **الإصلاح المنفذ:**
  - أُضيفت الدالة المشتركة `speakWithUnmute(config)` وتصديرها ضمن [engine-chrome.js](file:///c:/Dev/BOOK/js/grade1/core/engine-chrome.js#L209-L281)، بحيث تفك الكتم (`audio.setMuted(false)` مع مزامنة الواجهة عبر `syncMuteUI`) وتستدعي `audio.stopSpeech()` قبل تشغيل `audio.speakArabic(...)`.
  - اعتمد [u0-lesson3/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/lesson-engine.js#L401-L419) على `Chrome.speakWithUnmute` (مع مسار احتياطي مكافئ عند غياب `Chrome`) لتوحيد سلوك `#g1n3-speak-btn` مع الدرسين الأول والثاني، مع الإبقاء على مؤشر `.is-speaking` وإيقاف النطق عند تغيير الشريحة أو إغلاق الدرس.
  - استُكملت قائمة استثناءات `attachAutoplayUnlock()` في [audio-voice.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson1/audio-voice.js#L163-L176) بأزرار التحكم والتنقل والخروج الخاصة بالدرس الثالث (`#g1n3-speak-btn`, `#g1n3-mute-btn`, `#g1n3-primary-btn`, `#g1n3-exit-btn`, `#g1n3-prev-slide`, `#g1n3-next-slide`) إضافة إلى أزرار الدرسين الأول والثاني.
  - حُوّل الرصد السابق `mutedAfterSpeakClick` في [tests/grade1-baseline.mjs](file:///c:/Dev/BOOK/tests/grade1-baseline.mjs) إلى تأكيد تراجع إلزامي (`mutedAfterMuteClick === 'true'` ثم `mutedAfterSpeakClick === 'false'`).

### A3.2 — إصلاح حفظ التقدم والمخزن المؤقت في الدرس الثالث
- **المشكلة قبل الإصلاح:** كانت `ensureStore()` تنشئ كائنًا جديدًا في الذاكرة عند غياب `getGrade1Lesson3Store` في كل استدعاء، ولم تكن `persistState()` تحفظ `store.lastSlideIndex = currentIndex` كما لم تكن `close()` تستدعي `persistState(false)`.
- **الإصلاح المنفذ في [u0-lesson3/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/lesson-engine.js#L21-L41):**
  - تخزين المخزن الاحتياطي مرة واحدة في `global._g1N45FallbackStore` داخل `ensureStore()`.
  - كتابة `store.lastSlideIndex = currentIndex` داخل `persistState(markStarted)` مع استدعاء `persistState(true)` في `renderCurrentScreen` و`goToSlide` و`persistState(false)` داخل `close(opts)`.
  - إضافة الحارس `wasOpen = isLessonOpen` في `close(opts)` لمنع استدعاء `onExitCallback` مرتين أو عند إغلاق درس مغلق بالفعل، وتحديث `resetProgress()` لاستدعاء `close({ notifyExit: false })` إذا كان الدرس مفتوحًا أو `persistState(false)` إذا كان مغلقًا، دون تغيير مفتاح `localStorage` (`rihlat_almalayeen_state_v1`) أو بنية السجلات المستقلة والمساعدة.

### A3.3 — تسجيل وتنظيف المؤقتات وحلقات الفيزياء ومستمعي الأحداث
- **المشكلة قبل الإصلاح:** وجود مؤقتات غير مسجلة (`setTimeout` لارتداد العناصر `440ms` و`400ms` ومؤقت `600ms` في الأنشطة التفاعلية) ومستمعي سحب على `<svg>`، واحتمال استمرار دورات `requestAnimationFrame` في محركات الفيزياء إذا استُدعي الإطار بعد تدمير الشاشة.
- **الإصلاح المنفذ:**
  - إضافة وتصدير `createTimerBag()` في [templates-part1.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/templates-part1.js#L26-L75) واستخدامها في أنشطة الشاشات الأولى والثالثة (بما فيها تنظيف مستمعي السحب ومؤقتات التغذية الراجعة).
  - تسجيل مؤقتي الارتداد (`440ms` في نشاط الصناديق و`400ms` في نشاط أوراق التفاح) ومستمعي سحب SVG عبر `P1().createTimerBag()` في [templates-part2.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/templates-part2.js#L285-L1070) وتصفيرها في `reset` و`clear` عند مغادرة الشريحة أو الدرس.
  - إضافة الحارس `destroyed` داخل `attachCratePhysics` و`attachHomeTrayPhysics` في [templates-part2.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/templates-part2.js#L53-L230) و`L1094-1290` لإلغاء `cancelAnimationFrame(rafId)` ومنع جدولة إطارات جديدة بعد التدمير، دون تعديل شكل أو مدد الأنيميشن.

### A3.4 — إغلاق جميع محركات الصف الأول عند العودة للخريطة
- **المشكلة قبل الإصلاح:** استدعاء `showDuolingoMap()` عبر شريط التبويب السفلي (`bottom-tabs.js`) أو الرجوع في سجل المتصفح (`popstate` / `hashchange` في `display-prefs.js`) كان يبدّل واجهة العرض دون استدعاء `close({ notifyExit: false })` لمحرك الصف الأول المفتوح، ما يُبقي الدرس نشطًا في الخلفية (واستمرار عمل اختصار `ArrowLeft` أو الصوت).
- **الإصلاح المنفذ:**
  - إضافة `closeActiveGrade1Lessons()` في [map-and-nav.js](file:///c:/Dev/BOOK/js/lesson1/map-and-nav.js#L478-L487) التي تمر على `G1PositionLesson` و`G1Numbers123Lesson` و`G1Numbers45Lesson` وتغلق المفتوح منها عبر `eng.close({ notifyExit: false })` ثم توقف النطق عبر `G1Audio.stopSpeech()`.
  - استدعاء `closeActiveGrade1Lessons()` في `showDuolingoMap()` (`map-and-nav.js:3454`) وكذلك عند فتح أي من دروس الصف الأول الثلاثة لمنع التداخل ومنع حلقات الخروج المتكرر.
  - تحديث `applyHashRoute(isInit)` وحدث `hashchange` في [display-prefs.js](file:///c:/Dev/BOOK/js/features/display-prefs.js#L55-L105) بحيث يرجع المسار `#map` القيمة `false` عند `popstate` (كي تُستدعى `showDuolingoMap()`) ويُغلق المحرك عند `hashchange` إلى `#map` دون المساس بمسارات الصف الخامس (`#lesson1..5`, `#u2_lesson1`, `#u2_sections`).

### A3.5 — حماية زر `Escape` (ومفاتيح الأسهم في L3) مع النوافذ والأنشطة النشطة
- **المشكلة قبل الإصلاح:** في الدرس الثالث لم يكن معالج `keydown` يتحقق من `<dialog open>` أو من الحوارات ذات `role="dialog"` / `aria-modal="true"` أو من حالة سحب/التقاط `Escape`؛ وفي الدرسين الأول والثاني اقتصر الفحص على `dialog[open]` دون فحص `defaultPrevented` أو الحوارات المخصصة أو حقول الإدخال.
- **الإصلاح المنفذ:**
  - إضافة وتصدير `hasOpenModalDialog()` و`shouldIgnoreEscape(ev)` في [engine-chrome.js](file:///c:/Dev/BOOK/js/grade1/core/engine-chrome.js#L237-L281) لفحص `dialog[open]`، والحوارات الظاهرة (`[role="dialog"], [aria-modal="true"]`)، و`ev.defaultPrevented`، وحقول `INPUT`/`TEXTAREA`/`SELECT`/`isContentEditable`، والعناصر الحاملة لـ `[data-capture-escape="true"]` أو `[aria-expanded="true"]` أو `[data-dragging="true"]`.
  - ربط `shouldIgnoreEscape` في معالجات `keydown` لدى المحركات الثلاثة: [u0-lesson1/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson1/lesson-engine.js#L360-L370)، [u0-lesson2/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson2/lesson-engine.js#L493-L503)، و[u0-lesson3/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/lesson-engine.js#L441-L468) (مع منع `ArrowLeft`/`ArrowRight` في الدرس الثالث أثناء فتح الحوارات أو حقول الإدخال أو التقاط المفاتيح).

---

## 2. الملفات المعدّلة والجديدة في الخطوة A3

| المسار | نوع التغيير | الغرض |
|---|---|---|
| [js/grade1/core/engine-chrome.js](file:///c:/Dev/BOOK/js/grade1/core/engine-chrome.js) | تعديل | إضافة `speakWithUnmute` و`hasOpenModalDialog` و`shouldIgnoreEscape` |
| [js/grade1/u0-lesson1/audio-voice.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson1/audio-voice.js) | تعديل | توسيع استثناءات `attachAutoplayUnlock` لأزرار التنقل والصوت والخروج |
| [js/grade1/u0-lesson1/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson1/lesson-engine.js) | تعديل | تطبيق `Chrome.shouldIgnoreEscape(ev)` في معالج `Escape` |
| [js/grade1/u0-lesson2/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson2/lesson-engine.js) | تعديل | تطبيق `Chrome.shouldIgnoreEscape(ev)` في معالج `Escape` |
| [js/grade1/u0-lesson3/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/lesson-engine.js) | تعديل | إصلاح السماع والحفظ (`persistState`, `ensureStore`, `close`, `goToSlide`) وحماية `Escape`/الأسهم |
| [js/grade1/u0-lesson3/templates-part1.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/templates-part1.js) | تعديل | إضافة `createTimerBag` وتسجيل مؤقتات ومستمعي الشاشات الأولى والثالثة |
| [js/grade1/u0-lesson3/templates-part2.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/templates-part2.js) | تعديل | تسجيل مؤقتات الارتداد ومستمعي السحب وحماية حلقات الفيزياء `RAF` بـ `destroyed` |
| [js/lesson1/map-and-nav.js](file:///c:/Dev/BOOK/js/lesson1/map-and-nav.js) | تعديل | إضافة واستدعاء `closeActiveGrade1Lessons()` في `showDuolingoMap` وفتح دروس الصف الأول |
| [js/features/display-prefs.js](file:///c:/Dev/BOOK/js/features/display-prefs.js) | تعديل | تمرير مسار `#map` في `applyHashRoute` ومعالجة `hashchange` لاستدعاء `showDuolingoMap()` |
| [index.html](file:///c:/Dev/BOOK/index.html) | تعديل | تحديث وسوم النسخ (`?v=20261201c`) للنصوص البرمجية التسعة المعدلة فقط |
| [tests/grade1-baseline.mjs](file:///c:/Dev/BOOK/tests/grade1-baseline.mjs) | تعديل | تحويل فحص `mutedAfterSpeakClick` من ملاحظة إلى تأكيد تراجع إلزامي |
| [tests/grade1-lifecycle-a3.mjs](file:///c:/Dev/BOOK/tests/grade1-lifecycle-a3.mjs) | جديد | حزمة اختبارات Playwright المستقلة لمحاور A3.1–A3.5 والصف الخامس والموبايل/RTL |
| [docs/grade1-refactor-A3-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A3-report.md) | جديد | هذا التقرير |

---

## 3. نتائج الاختبارات قبل الإصلاح وبعده

### 3.1 قبل الإصلاح (على لقطة `pre-step-a3-backup` مع اختبارات التراجع الجديدة)
عند تشغيل `node tests/grade1-lifecycle-a3.mjs` قبل أي تعديل، سُجل **`A3 Summary: 1 / 6 passed`**:
- `a3.1` (`FAIL`): `'true' !== 'false'` — بقي الصوت مكتومًا عند النقر على زر سماع السؤال في الدرس الثالث.
- `a3.2` (`FAIL`): `99 !== 3` — فشل حفظ `lastSlideIndex` واستعادته عند الإغلاق وإعادة التحميل في الدرس الثالث.
- `a3.3` (`FAIL`): `false !== true` — عدم تنظيف المؤقتات المتأخرة عند مغادرة شاشات الدرس الثالث.
- `a3.4` (`FAIL`): `true !== false` — بقاء محرك الصف الأول مفتوحًا في الخلفية عند استدعاء العودة للخريطة.
- `a3.5` (`FAIL`): `'2 / 11' !== '1 / 11'` + إغلاق الدرس رغم وجود `<dialog open>` / التقاط `Escape`.
- `g5-rtl` (`PASS`): خرائط ودروس الصف الخامس والتخطيط RTL سليمة أصلًا.

### 3.2 بعد الإصلاح (التشغيل الكامل الأخير)
1. **الفحص النحوي (`node --check`):** نجح (Exit code `0`) لجميع ملفات JS التسعة المعدلة في المتصفح.
2. **`node tests/grade1-lifecycle-a3.mjs`:** **`A3 Summary: 6 / 6 passed`**:
   - `PASS: A3.1`: فك الكتم التلقائي عند السماع، منع تداخل النقر المتكرر، الحفاظ على مؤشر النطق، وإيقاف الصوت عند تبديل الشريحة والخروج.
   - `PASS: A3.2`: حفظ `lastSlideIndex` داخل `persistState()` وفي `close()`، ثبات المخزن الاحتياطي `_g1N45FallbackStore`، استعادة الشريحة بعد إعادة التحميل، وحماية بيانات الإنجاز المستقل والمساعد والبيانات القديمة.
   - `PASS: A3.3`: إلغاء مؤقتات `S6`/`S9` وحلقات `requestAnimationFrame` والمستمعين عند الخروج أو التنقل السريع دون أخطاء.
   - `PASS: A3.4`: إغلاق محركات `L1`/`L2`/`L3` من `showDuolingoMap(true)` وشريط التبويب السفلي `#bottom-tabs .bt[data-tab="map"]` ورجوع المتصفح (`popstate`)، والتبديل المباشر بين `L1 <-> L2 <-> L3` دون تكرار الإغلاق، مع فتح وإغلاق متكرر (`3x`) لكل درس وتأكيد التقدم خطوة واحدة فقط لكل نقرة.
   - `PASS: A3.5`: منع إغلاق الدروس الثلاثة بـ `Escape` عند وجود `<dialog open>` أو `[data-capture-escape="true"]` أو `defaultPrevented` (مع منع `ArrowLeft` في الدرس الثالث أثناء الحوار المفتوح)، والإغلاق الطبيعي بـ `Escape` في الحالات العادية.
   - `PASS: Grade 5 unaffected + Mobile/Desktop RTL`: بقاء مسار الصف الخامس وتوافق العرض RTL دون فيض عبر `320x568` و`390x844` و`1280x800`.
3. **`node tests/grade1-baseline.mjs`:** **`Summary: 6 / 6 passed`** (`mutedAfterSpeakClick=false (was true)` و`btnDisabledAfterTap=true` مع سلامة `Catalog` و`L1` و`L2` و`L3` والتحويل إلى الصف الخامس).
4. **`node tests/grade1-chrome-a1.mjs --mode=after`:** **`PASS`** — مطابقة DOM SVG وARIA بنسبة `100%`؛ الفارق البصري في 7 لقطات `0px` (`0%`) وفي `l2-s1-idle-390` فارق هامشي عابر `10/329160 px (0.003%)` و`0` أخطاء تكرار مستمعين.
5. **`node tests/grade1-digit-tracer-a2.mjs`:** **`A2 Summary: 7 / 7 passed`** — سلامة جميع أنشطة كتابة الرقمين 4 و5 في الدرس الثالث وعدم تأثر أرقام الدرس الثاني (1، 2، 3).
6. **تدقيق Mobile-First & RTL (`verify_mobile_rtl.mjs` على `http://127.0.0.1:4173/index.html?view=g1_u0_l3`):** نجاح جميع المقاسات الستة (`320x568`, `360x640`, `375x667`, `390x844`, `768x1024`, `1280x800`) بنتيجة: `rtlOk: true`, `overflowPx: 0`, `smallTargetsCount: 0`, `occludedCount: 0`, `errors: []`.
7. **فحص الرموز التعبيرية (`check_no_emoji.py`):** نجح (`Exit code 0`) على الملفات البرمجية والاختبارية المعدلة في هذه الخطوة (`0 emojis`).
8. **`npm run build` و`npm run lint` (`npx tsc --noEmit`):** تعذر تشغيلهما وأعاد كل منهما **`Exit code 1`** (`typescript` غير مثبتة في `node_modules/.bin/`) — **لا يُعتبران ناجحين**؛ ولم تُعدل أي ملفات TypeScript في خطوة A3.

---

## 4. المخاطر المتبقية (خارج نطاق A3)

1. **غياب حزمة `typescript` محليًا:** يمنع تشغيل `npm run build` و`npm run lint` محليًا قبل تثبيتها، مع عدم تعديل أي ملف `.ts` هنا.
2. **تعدد المحركات قبل المرحلة `B1`:** لا تزال الدروس الثلاثة في الصف الأول تستخدم محركات منفصلة مع اشتراكها في `G1EngineChrome` ومفاتيح التخزين الخاصة بها حتى بدء مرحلة الدمج اللاحقة (`B1`).
3. **مواضع غير مرتبطة بـ A3:** توجد رموز سابقة في ملفات أخرى لم تمسها A3 (مثل `index.html:88` و`js/lesson1/map-and-nav.js:3051` و`js/features/ai-tutor.js:2029`) ومفكّكة عن نطاق تغييرات هذه الخطوة.

---

## 5. طريقة التراجع الآمن عن تغييرات A3 فقط

للتراجع عن خطوة `A3` وحدها مع الحفاظ الكامل على تعديلات `A1` و`A2` والتعديلات المحلية السابقة، يُمنع استخدام `git reset --hard`. نفّذ بدلًا من ذلك ما يلي من جذر المستودع `c:\Dev\BOOK`:

1. **استعادة الملفات الأحد عشر المعدّلة من النسخة الاحتياطية `scratch/pre-a3-backup/` (أو مباشرة من لقطة `pre-step-a3-backup`):**
   ```powershell
   $backupDir = "C:\Users\user\.gemini\antigravity\brain\da0a4134-04e8-4e8d-952d-593827c49c34\scratch\pre-a3-backup"
   @(
     "index.html",
     "js/features/display-prefs.js",
     "js/grade1/core/engine-chrome.js",
     "js/grade1/u0-lesson1/audio-voice.js",
     "js/grade1/u0-lesson1/lesson-engine.js",
     "js/grade1/u0-lesson2/lesson-engine.js",
     "js/grade1/u0-lesson3/lesson-engine.js",
     "js/grade1/u0-lesson3/templates-part1.js",
     "js/grade1/u0-lesson3/templates-part2.js",
     "js/lesson1/map-and-nav.js",
     "tests/grade1-baseline.mjs"
   ) | ForEach-Object { Copy-Item -Path (Join-Path $backupDir $_) -Destination $_ -Force }
   ```
2. **حذف الملفات المضافة في الخطوة A3 عند الرغبة:**
   ```powershell
   Remove-Item -Force "tests/grade1-lifecycle-a3.mjs", "docs/grade1-refactor-A3-report.md"
   ```
3. **التحقق من سلامة `A1` و`A2` بعد التراجع:** شغّل `node tests/grade1-chrome-a1.mjs --mode=after` ثم `node tests/grade1-digit-tracer-a2.mjs`.

---

## 6. الحالة النهائية للخطوة A3

- **النتيجة:** **`PASS`** في جميع اختبارات Playwright وفحص الموبايل/RTL (`grade1-lifecycle-a3.mjs`: `6/6`، `grade1-baseline.mjs`: `6/6`، `grade1-chrome-a1.mjs`: `PASS`، `grade1-digit-tracer-a2.mjs`: `7/7`، `verify_mobile_rtl.mjs`: `6/6`).
- **حالة `build`/`lint`:** لم يمرّ (`Exit code 1` لعدم توفر `tsc` في `node_modules`).
- **الخادم المحلي:** متاح للفحص اليدوي على `http://127.0.0.1:4173`.
- **حالة النشر والمرحلة التالية:** لم يتم إجراء `git push` ولم تبدأ المرحلة `B1`.
