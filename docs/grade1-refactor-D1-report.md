# تقرير تنفيذ المرحلة الثانية: الخطوة D1 - بناء G1SharedEngine وترحيل الدرس الثالث فقط

**المراجع المعتمدة:**
- [docs/grade1-engine-audit.md](file:///c:/Dev/BOOK/docs/grade1-engine-audit.md)
- [docs/grade1-refactor-A1-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A1-report.md)
- [docs/grade1-refactor-A2-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A2-report.md)
- [docs/grade1-refactor-A3-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A3-report.md)
- [docs/grade1-refactor-B1-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-B1-report.md)
- [docs/grade1-refactor-B2-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-B2-report.md)
- [docs/grade1-refactor-C1-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-C1-report.md)
- [docs/grade1-refactor-C2-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-C2-report.md)
- [docs/grade1-refactor-C3-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-C3-report.md)

**نطاق الخطوة D1:** بناء نواة المحرك المشترك للصف الأول (`window.G1SharedEngine`) في [js/grade1/core/shared-engine.js](file:///c:/Dev/BOOK/js/grade1/core/shared-engine.js) فوق وحدات `G1EngineChrome`, `G1TopbarSync`, `G1FeedbackPresenter`, `G1TimerBag`, و`G1Audio` مع محوّلات توافق صريحة، وترحيل **الدرس الثالث فقط** ([js/grade1/u0-lesson3/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/lesson-engine.js)) مع الحفاظ الكامل على واجهته العامة `window.G1Numbers45Lesson`، ودون المساس بمحركَي الدرسين الأول والثاني (`D2`/`E`) أو قوالبهما أو الصف الخامس أو بنية `localStorage`.

---

## 1. البنية المعمارية للمحرك المشترك وترحيل الدرس الثالث

- **نواة `window.G1SharedEngine` ([js/grade1/core/shared-engine.js](file:///c:/Dev/BOOK/js/grade1/core/shared-engine.js)):**
  - تجمع `createPrimaryActionAdapter` (للمعيار `primary-cta` في `L2` و`L3` مع قفل `0ms` متزامن أو `140ms`) و`createLegacyActionRowAdapter` (مُعدّ للمرحلة `E` دون المساس بشرائح الدرس الأول).
  - تدير دورة الحياة (`open`, `close`, `goTo`, `resetProgress`, `getProgress`, `isOpen`, `getTotalSlides`), وتصريف المؤقتات والـ `RAF` في `activeTimerBag` و`engineTimerBag`، وربط الغلاف ومستمعي الكيبورد (`Escape` و`ArrowLeft`/`ArrowRight` القابلين للتفعيل)، والتكامل مع `G1TopbarSync` و`G1FeedbackPresenter` و`G1EngineChrome.createSpeechController`.
  - تدعم تباين العقود عبر خيارات التكوين فقط دون فرض قالب واحد (`progressMode`, `progressShape`, `summaryShape`, `promptMode`, `actionAdapter`, `manageHostVisibility`, `clampOutOfBoundsSlideIndex`, `notifyExitDefault`, `focusEntryDefault`, `openRenderViaGoTo`, `goNextExitsAtEnd`).
- **ترحيل الدرس الثالث ([js/grade1/u0-lesson3/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/lesson-engine.js)):**
  - انخفض حجم محرك الدرس الثالث من `605` أسطر إلى تكوين خفيف يستدعي `G1SharedEngine.create(...)` مع الاحتفاظ بمصفوفة الشاشات الإحدى عشرة كاملة في `buildScreens()`.
  - يحافظ `window.G1Numbers45Lesson` على كامل واجهته (`totalSlides`, `isOpen()`, `open()` مع `clampOutOfBoundsSlideIndex: true` لتقييد الأعداد الصحيحة خارج المدى إلى `[0..10]` بدل استعادة `lastSlideIndex`, و`close()` التي تطبّق `options.notifyExit !== false` حصريًا بما فيها `null`/`0`, و`goTo(idx, opts)`, و`resetProgress()`, و`getProgress()` بشكل `{ totalSlides, completedCount, lastSlideIndex }`)، وعلى عدم خفض `completed_independent` إلى `completed_assisted` عند الإعادة.

---

## 2. الملفات المنشأة والمعدلة

| المسار | الحالة | الغرض |
|---|---|---|
| [js/grade1/core/shared-engine.js](file:///c:/Dev/BOOK/js/grade1/core/shared-engine.js) | جديد | نواة `window.G1SharedEngine` مع محوّلات الإجراء والسياق واللوحة والتخزين ودورة الحياة. |
| [js/grade1/u0-lesson3/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/lesson-engine.js) | معدل | ترحيل منظم الدرس الثالث فقط فوق `G1SharedEngine` مع الإبقاء التام على الشاشات الـ 11 وواجهة `G1Numbers45Lesson`. |
| [index.html](file:///c:/Dev/BOOK/index.html) | معدل | تحميل `js/grade1/core/shared-engine.js?v=20261201k` وتحديث `?v=20261201k` للدرس الثالث فقط. |
| [tests/grade1-shared-engine-d1.mjs](file:///c:/Dev/BOOK/tests/grade1-shared-engine-d1.mjs) | جديد | اختبار `D1` قبل/بعد التعديل للقطات الدرس 3، واجهة `G1Numbers45Lesson`، اختبار `G1SharedEngine` المستقل، وعدم ترحيل `L1`/`L2` مبكرًا. |
| [docs/grade1-refactor-D1-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-D1-report.md) | جديد | هذا التقرير. |

---

## 3. نتائج الاختبارات والمقارنة البصرية (قبل وبعد التعديل)

### 3.1 قبل التعديل (على نقطة الاستعادة `pre-step-d1-backup` / `00eec8b`)
- `node tests/grade1-shared-engine-d1.mjs --mode=before`: **`2 / 2 passed`** (`D1_BEFORE_EXIT=0`) مع حفظ 4 لقطات بصرية وحالة DOM/ARIA للدرس 3 (`S1`, `S3`, `S6`, `S11`) في `scratch/d1-visual/before/`.

### 3.2 بعد التعديل (التشغيل الكامل الأخير)
1. **اختبار `D1` المستقل (`node tests/grade1-shared-engine-d1.mjs --mode=after`):** **`3 / 3 passed`** (`D1_TEST=0`):
   - التطابق البصري للدرس الثالث: `l3-s1-360=0%`, `l3-s3-390=0%`, `l3-s6-320=0%`, `l3-s11-1280=0%` مع تطابق DOM/ARIA **100%**.
   - تطابق واجهة `G1Numbers45Lesson`: `totalSlides=11`, `getProgress()`، سلوك `close()` الافتراضي ومع `null`/`0` (`notifyExit !== false`) مقابل `close({ notifyExit: false })`، وتقييد `open({ slideIndex: -1 }) -> 0` و`open({ slideIndex: 999 }) -> 10` حتى مع مخزن عند `lastSlideIndex = 4`، وأسهم لوحة المفاتيح `ArrowLeft`/`ArrowRight`، وبقاء `L1` و`L2` عاملين دون ترحيل (`__usesSharedEngine` مفعل لـ `L3` فقط).
   - اختبار `G1SharedEngine.create(...)` مع درس تجريبي معزول (`mock_d1`): الفتح، الإكمال، التنقل، `reset` للتغذية، التنظيف عند الإغلاق، والإخفاء التلقائي للحاوية.
2. **حزم المراحل السابقة والأساس:**
   - `node tests/grade1-baseline.mjs`: **`6 / 6 passed`** (`BASELINE=0`)
   - `node tests/grade1-chrome-a1.mjs --mode=after`: **`PASS`** (`A1=0`؛ أقصى فرق بصري `0.0003%`)
   - `node tests/grade1-digit-tracer-a2.mjs`: **`7 / 7 passed`** (`A2=0`)
   - `node tests/grade1-lifecycle-a3.mjs`: **`6 / 6 passed`** (`A3=0`)
   - `node tests/grade1-audio-b1.mjs`: **`7 / 7 passed`** (`B1=0`)
   - `node tests/grade1-digit-tracer-b2.mjs --mode=after`: **`6 / 6 passed`** (`B2=0`)
   - `node tests/grade1-topbar-c1.mjs --mode=after`: **`6 / 6 passed`** (`C1=0`)
   - `node tests/grade1-feedback-c2.mjs --mode=after`: **`5 / 5 passed`** (`C2=0`)
   - `node tests/grade1-timer-bag-c3.mjs --mode=after`: **`4 / 4 passed`** (`C3=0`)
3. **البناء والتنسيق والجوال والرموز:**
   - `npm run build` و`npm run lint`: **`BUILD=0`**, **`LINT=0`**.
   - `verify_mobile_rtl.mjs` على `g1_u0_l1` و`g1_u0_l2` و`g1_u0_l3`: **`RTL_g1_u0_l1=0`, `RTL_g1_u0_l2=0`, `RTL_g1_u0_l3=0`**.
   - `node --check` و`check_no_emoji.py`: نجاح على الملفات الثلاثة (`D1_NODE_CHECK=0`, `D1_EMOJI=0`).

---

## 4. المخاطر والتراجع الآمن عن D1 فقط

- **النطاق المحكوم:** بقي الدرسان الأول والثاني على منظماتهما السابقة حتى مرحلتي `D2` و`E` لتفادي تغيير أكثر من محرك في خطوة واحدة.
- **التراجع الآمن عن D1 فقط (من `c:\Dev\BOOK`):**
  ```powershell
  $backupDir = "C:\Users\user\.gemini\antigravity\brain\da0a4134-04e8-4e8d-952d-593827c49c34\scratch\pre-d1-backup"
  @("index.html","js/grade1/u0-lesson3/lesson-engine.js") | ForEach-Object { Copy-Item (Join-Path $backupDir $_) $_ -Force }
  Remove-Item -Force "js/grade1/core/shared-engine.js", "tests/grade1-shared-engine-d1.mjs", "docs/grade1-refactor-D1-report.md"
  ```

---

## 5. النتيجة النهائية للخطوة D1

- **الحالة:** **`PASS`** (جاهز للانتقال تلقائيًا إلى `D2` لترحيل الدرس الثاني).
