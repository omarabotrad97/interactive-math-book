# تقرير تنفيذ المرحلة الثانية: الخطوة C2 - توحيد FeedbackPresenter للتغذية الراجعة

**المراجع المعتمدة:**
- [docs/grade1-engine-audit.md](file:///c:/Dev/BOOK/docs/grade1-engine-audit.md)
- [docs/grade1-refactor-A1-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A1-report.md)
- [docs/grade1-refactor-A2-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A2-report.md)
- [docs/grade1-refactor-A3-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A3-report.md)
- [docs/grade1-refactor-B1-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-B1-report.md)
- [docs/grade1-refactor-B2-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-B2-report.md)
- [docs/grade1-refactor-C1-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-C1-report.md)

**نطاق الخطوة C2:** إنشاء عارض التغذية الراجعة المشترك (`window.G1FeedbackPresenter`) في [js/grade1/core/feedback-presenter.js](file:///c:/Dev/BOOK/js/grade1/core/feedback-presenter.js) مع خيارات صريحة تضمن الحفاظ التام على الاختلافات المقصودة بين الدروس الثلاثة (حركة `data-pop`، صرامة `speak === true`، وتحديث `currentSpeakText` في الدرس الأول، مقابل غياب `data-pop` وحفظ نص السؤال لزر السماع في الدرسين الثاني والثالث، وإعادة التعيين التلقائية عند انتقال الشاشات في الدرس الثالث)، دون تغيير توقيت الحركة أو إعادة النطق أو محتوى التغذية الراجعة أو سياق الأزرار.

---

## 1. البنية قبل التعديل وبعده

- **قبل C2:** تضمنت محركات الدروس الثلاثة دوال `setFeedback(tone, text, opts)` متشابهة مع تفاصيل دقيقة متباينة:
  - الدرس 1 (`u0-lesson1/lesson-engine.js`): يحرك السمة `data-pop` (`idle -> reflow -> play`) عند `hint` و`correct` ويعيدها إلى `idle` في `idle`، ويتطلب `feedbackOpts.speak === true` تحديدًا، ويحدّث `currentSpeakText` برسالة التغذية الراجعة المنطوقة، ولا يصفر الشريط قبل `slide.mount(ctx)`.
  - الدرس 2 (`u0-lesson2/lesson-engine.js`): لا يلمس `data-pop`، يقبل `Boolean(fOpts.speak)`، يحافظ على `currentSpeakText` على نص سؤال الشاشة كي يقرأ زر «استمع» السؤال وليس التغذية، ولا يصفر الشريط قبل `screen.mount(ctx)`.
  - الدرس 3 (`u0-lesson3/lesson-engine.js`): يماثل الدرس 2 في غياب `data-pop` وحفظ `currentSpeakText` وأيقونات `numbers45`، ويزيد عليه تصفير `#g1n3-feedback` قبل تركيب كل شاشة جديدة.
- **بعد C2:**
  - أُنشئت [js/grade1/core/feedback-presenter.js](file:///c:/Dev/BOOK/js/grade1/core/feedback-presenter.js) وتصدّر `window.G1FeedbackPresenter` (`{ __isSharedService: true, triggerAttrAnim, createPresenter }`).
  - تستقبل `createPresenter(config)` خيارات صريحة: `animatePop`, `popAttr`, `popTones`, `strictSpeak`, `updateSpeakText`, `icons`, `onUpdateSpeakText`, `onSpeak`، إضافة إلى دالة `reset()` التي يستدعيها الدرس 3 عند الانتقال بين الشاشات دون التأثير على `data-pop` عند `animatePop: false`.
  - بقيت أزرار الإجراءات (`#g1-action-row` و`#g1-retry-btn` في الدرس 1، و`#g1n-primary-btn` / `#g1n3-primary-btn` في الدرسين 2 و3) في سياقها الخاص دون تغيير.

---

## 2. الملفات المنشأة والمعدلة

| المسار | الحالة | الغرض |
|---|---|---|
| [js/grade1/core/feedback-presenter.js](file:///c:/Dev/BOOK/js/grade1/core/feedback-presenter.js) | جديد | وحدة `window.G1FeedbackPresenter` (`triggerAttrAnim`, `createPresenter` بدالتي `setFeedback`/`present` و`reset`). |
| [index.html](file:///c:/Dev/BOOK/index.html) | معدل | تحميل `js/grade1/core/feedback-presenter.js?v=20261201h` بالمسار النسبي وتحديث لاحقة `?v=20261201h` لمحركات الدروس الثلاثة. |
| [js/grade1/u0-lesson1/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson1/lesson-engine.js) | معدل | تهيئة `G1FeedbackPresenter` بالخيارات `{ animatePop: true, strictSpeak: true, updateSpeakText: true }` وتفويض `triggerAttrAnim` و`setFeedback` مع fallback انتقالي. |
| [js/grade1/u0-lesson2/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson2/lesson-engine.js) | معدل | تهيئة `G1FeedbackPresenter` بالخيارات `{ animatePop: false, strictSpeak: false, updateSpeakText: false }` دون تصفير مسبق. |
| [js/grade1/u0-lesson3/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/lesson-engine.js) | معدل | تهيئة `G1FeedbackPresenter` بالخيارات `{ animatePop: false, strictSpeak: false, updateSpeakText: false, icons: numbers45 }` واستدعاء `feedbackPresenter.reset()` عند عرض كل شاشة. |
| [tests/grade1-feedback-c2.mjs](file:///c:/Dev/BOOK/tests/grade1-feedback-c2.mjs) | جديد | اختبار `C2` قبل/بعد التعديل لـ `data-pop`, `currentSpeakText`, `speak===true`, إعادة التعيين في `L3`، واللقطات البصرية. |
| [docs/grade1-refactor-C2-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-C2-report.md) | جديد | هذا التقرير. |

---

## 3. نتائج الاختبارات والمقارنة البصرية (قبل وبعد التعديل)

### 3.1 قبل التعديل (على نقطة الاستعادة `pre-step-c2-backup` / `d488d65`)
- `node tests/grade1-feedback-c2.mjs --mode=before`: **`4 / 4 passed`** (`C2_BEFORE_EXIT=0`) مع حفظ 6 لقطات بصرية وحالة DOM/SVG كاملة في `scratch/c2-visual/before/`.

### 3.2 بعد التعديل (التشغيل الكامل الأخير)
1. **اختبار `C2` المستقل (`node tests/grade1-feedback-c2.mjs --mode=after`):** **`5 / 5 passed`** (`C2_TEST=0`):
   - مطابقة DOM/ARIA/SVG icons بنسبة **100%** ومطابقة بصرية **`0%` اختلاف (`0 px`)** عبر اللقطات الست: `l1-hint-360=0%`, `l1-correct-360=0%`, `l2-hint-360=0%`, `l2-correct-360=0%`, `l3-hint-360=0%`, `l3-correct-360=0%`.
   - الدرس 1: التحقق من تفعيل `data-pop="play"` عند `hint`/`correct` وإعادته إلى `idle` عند الإعادة، وتحديث `currentSpeakText` وإعادة نطق التغذية من `#g1-speak-btn`، وحفظ سلوك `#g1-action-row`.
   - الدرس 2: بقاء `data-pop === null`، وحفظ نص الخطوة النشطة عند الضغط على `#g1n-speak-btn` بعد الخطأ، وبقاء وضع `#g1n-primary-btn`.
   - الدرس 3: بقاء `data-pop === null` وأيقونات `numbers45` (`<line>`, `<polyline>`)، وحفظ نص الخطوة النشطة لزر السماع، وتصفير `#g1n3-feedback` (`data-tone="idle"`, مسح الأيقونة) عند الانتقال للشاشة التالية.
   - اختبار العقد المباشر لـ `G1FeedbackPresenter`: رفض `{ speak: 'yes' }` عند `strictSpeak: true`، وقبول `{ speak: 1 }` عند `strictSpeak: false`، واختلاف `updateSpeakText` و`reset()`.
2. **حزم المراحل السابقة والأساس:**
   - `node tests/grade1-baseline.mjs`: **`6 / 6 passed`** (`BASELINE=0`)
   - `node tests/grade1-chrome-a1.mjs --mode=after`: **`PASS`** (`A1=0`؛ أقصى فرق بصري `0.0055%` أي `10 px` في `l1-s1-idle-320`)
   - `node tests/grade1-digit-tracer-a2.mjs`: **`7 / 7 passed`** (`A2=0`)
   - `node tests/grade1-lifecycle-a3.mjs`: **`6 / 6 passed`** (`A3=0`)
   - `node tests/grade1-audio-b1.mjs`: **`7 / 7 passed`** (`B1=0`)
   - `node tests/grade1-digit-tracer-b2.mjs --mode=after`: **`6 / 6 passed`** (`B2=0`)
   - `node tests/grade1-topbar-c1.mjs --mode=after`: **`6 / 6 passed`** (`C1=0`)
3. **البناء والتنسيق والجوال والرموز:**
   - `npm run build` و`npm run lint`: **`BUILD=0`**, **`LINT=0`**.
   - `verify_mobile_rtl.mjs` على `g1_u0_l1` و`g1_u0_l2` و`g1_u0_l3`: **`RTL_g1_u0_l1=0`, `RTL_g1_u0_l2=0`, `RTL_g1_u0_l3=0`**.
   - `node --check` و`check_no_emoji.py`: نجاح على الملفات الخمسة (`C2_NODE_CHECK=0`, `C2_EMOJI=0`).

---

## 4. المخاطر والتراجع الآمن عن C2 فقط

- **الملاحظات والقيود:** أبقيت دوال fallback قصيرة داخل المحركات الثلاثة في حالة غياب `G1FeedbackPresenter` وتُزال تلقائيًا عند توحيد المحرك في `D` و`E`؛ كما يظل اعتماد أي شريحة جديدة على استدعاء `reset()` أو إسناد نص مبدئي مسؤولية تهيئة الدرس.
- **التراجع الآمن عن C2 فقط (من `c:\Dev\BOOK`):**
  ```powershell
  $backupDir = "C:\Users\user\.gemini\antigravity\brain\da0a4134-04e8-4e8d-952d-593827c49c34\scratch\pre-c2-backup"
  @("index.html","js/grade1/u0-lesson1/lesson-engine.js","js/grade1/u0-lesson2/lesson-engine.js","js/grade1/u0-lesson3/lesson-engine.js") | ForEach-Object { Copy-Item (Join-Path $backupDir $_) $_ -Force }
  Remove-Item -Force "js/grade1/core/feedback-presenter.js", "tests/grade1-feedback-c2.mjs", "docs/grade1-refactor-C2-report.md"
  ```

---

## 5. النتيجة النهائية للخطوة C2

- **الحالة:** **`PASS`** (جاهز للانتقال تلقائيًا إلى الخطوة `C3` بعد التحقق الكامل).
