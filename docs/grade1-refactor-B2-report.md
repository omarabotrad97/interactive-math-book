# تقرير تنفيذ المرحلة الثانية: الخطوة B2 - تحويل DigitTracer إلى مكون تعليمي مشترك ومستقل

**المراجع المعتمدة:**
- [docs/grade1-engine-audit.md](file:///c:/Dev/BOOK/docs/grade1-engine-audit.md)
- [docs/grade1-refactor-A1-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A1-report.md)
- [docs/grade1-refactor-A2-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A2-report.md)
- [docs/grade1-refactor-A3-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A3-report.md)
- [docs/grade1-refactor-B1-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-B1-report.md)

**نطاق الخطوة B2:** نقل أداة كتابة الأرقام وتجريدها في مجلد النواة المشتركة للصف الأول مع فصل بيانات المسارات إلى سجل قابل للتوسيع ومساعدات قابلة للتخصيص، دون تغيير التصميم البصري أو الرسومات أو الأنيميشن أو المحتوى التعليمي أو خوارزمية وحدود التقييم أو بنية `localStorage` أو خدمة `G1Audio` أو الصف الخامس أو ملفات إدارة الحزم (`package.json`, `package-lock.json`, `bun.lock`).

---

## 1. البنية قبل التعديل وبعده

### 1.1 البنية قبل B2
- كانت أداة الكتابة موجودة داخل مجلد الدرس الثاني فقط في `js/grade1/u0-lesson2/digit-tracer.js` عبر الواجهة `window.G1N123Tracer`.
- كانت الأداة تعتمد مباشرة على `window.G1N123Art.DIGIT_PATHS` في [art-assets.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson2/art-assets.js)، مما ربط مكون الكتابة بالرسوم التوضيحية الخاصة بالدرس الثاني وكرّر تعريف المسارات.
- لم يكن هناك سجل مركزي لتعريفات الأرقام أو دعم لتركيب الأعداد متعددة الخانات، كما بقيت مساعدات فحص الحبر والمساعدة وبناء تغذية الخطأ مدمجة داخل ملف قوالب الدرس الثالث (`u0-lesson3/templates-part1.js`).

### 1.2 البنية بعد B2
- **سجل تعريفات الأرقام ([js/grade1/core/digit-definitions.js](file:///c:/Dev/BOOK/js/grade1/core/digit-definitions.js)):** يصدّر `window.G1DigitDefinitions` ويحتوي على التعريفات المدمجة للأرقام `1` إلى `5` كما هي دون زيادة أي أرقام غير مطلوبة على التطبيق (`0` أو `6` إلى `9`)، مع دوال تسجيل وتوسيع للأرقام الجديدة والأعداد متعددة الخانات (`10+`).
- **مكون الكتابة المشترك ([js/grade1/core/digit-tracer.js](file:///c:/Dev/BOOK/js/grade1/core/digit-tracer.js)):** يصدّر `window.G1DigitTracer` مع الإبقاء على الاسم المرجعي المتوافق `window.G1N123Tracer` للتوافق العكسي الكامل، مع إزالة أي اعتماد على `G1N123Art`، وعزل حالة كل نسخة داخل `mount()`، وإضافة حراس `destroyed` للمؤقتات و`requestAnimationFrame` ومستمعي الأحداث، وتحرير التقاط المؤشر عند التنظيف (`releasePointerCapture`).
- **مساعدات التغذية الراجعة القابلة للتخصيص ([js/grade1/core/digit-tracer-helpers.js](file:///c:/Dev/BOOK/js/grade1/core/digit-tracer-helpers.js)):** تصدّر `window.G1DigitTracerHelpers` لفحص الحبر والمساعدة وإدارة إعادة المحاولة ونطق رسائل الخطأ بخيارات مرنة لكل درس.
- **الرسوم والتنسيقات:** احتفظت [art-assets.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson2/art-assets.js) بجميع الرسوم والـ `renderTextbookNumeralSVG` مع ربط `DIGIT_PATHS` مباشرة بـ `G1DigitDefinitions.DIGIT_PATHS` دون تكرار. وظلت أصناف CSS (`.g1n-tracer-panel`, `.g1n-tracer-board`, `.g1n-tracer-svg`, `.g1n-tracer-tools`, `.g1n-tool-btn`) ومتغيرات `--g1n-*` في [g1-numbers123.css](file:///c:/Dev/BOOK/styles/g1-numbers123.css) و[g1-position-tokens.css](file:///c:/Dev/BOOK/styles/g1-position-tokens.css) مشتركة كما هي دون تعديل.
- **التحميل في [index.html](file:///c:/Dev/BOOK/index.html):** تُحمّل الملفات المشتركة بالترتيب النسبي الآتي عبر `<script defer>`:
  1. `js/grade1/core/digit-definitions.js?v=20261201e`
  2. `js/grade1/core/digit-tracer-helpers.js?v=20261201e`
  3. `js/grade1/core/digit-tracer.js?v=20261201e`
  قبل `js/grade1/u0-lesson2/art-assets.js`.

---

## 2. الملفات المنشأة والمنقولة والمعدلة والمحذوفة

| المسار | الحالة | الغرض |
|---|---|---|
| [js/grade1/core/digit-definitions.js](file:///c:/Dev/BOOK/js/grade1/core/digit-definitions.js) | جديد | سجل تعريفات الأرقام `window.G1DigitDefinitions` (`VIEWBOX: 240`, `DEFAULT_CORRIDOR`, الأرقام `1` إلى `5`, ودوال التسجيل والأعداد متعددة الخانات). |
| [js/grade1/core/digit-tracer-helpers.js](file:///c:/Dev/BOOK/js/grade1/core/digit-tracer-helpers.js) | جديد | مساعدات الكتابة المخصصة `window.G1DigitTracerHelpers` (`hasTracerInk`, `didTracerUseHelp`, `resolveTracerFeedback`, `handleTracerFailure`). |
| [js/grade1/core/digit-tracer.js](file:///c:/Dev/BOOK/js/grade1/core/digit-tracer.js) | منقول ومطوّر | المكون المشترك `window.G1DigitTracer` (والاسم المتوافق `window.G1N123Tracer`) بعد فصله عن الدرس الثاني وإزالة ارتباطه بـ `G1N123Art`. |
| `js/grade1/u0-lesson2/digit-tracer.js` | محذوف | إزالة النسخة القديمة منعًا للازدواجية وتضارب التحديث. |
| [js/grade1/u0-lesson2/art-assets.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson2/art-assets.js) | معدل | استبدال تعريف `DIGIT_PATHS` المكرر بمرجع مشترك إلى `G1DigitDefinitions.DIGIT_PATHS` مع الحفاظ على كامل الرسوم. |
| [js/grade1/u0-lesson2/templates-part1.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson2/templates-part1.js) | معدل | ربط شاشة الأصداف (`S4-6`) بـ `(global.G1DigitTracer || global.G1N123Tracer).mount`. |
| [js/grade1/u0-lesson2/templates-part2.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson2/templates-part2.js) | معدل | ربط شاشات العصافير (`S8-11`) وملاعق المنزل (`S15`) بـ `(global.G1DigitTracer || global.G1N123Tracer).mount`. |
| [js/grade1/u0-lesson3/templates-part1.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/templates-part1.js) | معدل | استخدام `G1DigitTracer` وتفويض دوال المساعدة إلى `G1DigitTracerHelpers` مع إبقاء أسماء `G1N45Templates1` للتوافق. |
| [js/grade1/u0-lesson3/templates-part2.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/templates-part2.js) | معدل | ربط أنشطة الكتابة في `S6-8`, `S9`, `S10-11` عبر `G1DigitTracer` و`G1DigitTracerHelpers`. |
| [index.html](file:///c:/Dev/BOOK/index.html) | معدل | إزالة السكربت القديم، تحميل الثلاثي المشترك بالترتيب الصحيح، وتحديث لاحقة `?v=20261201e`. |
| [tests/grade1-digit-tracer-b2.mjs](file:///c:/Dev/BOOK/tests/grade1-digit-tracer-b2.mjs) | جديد | حزمة اختبارات `B2` المستقلة (مطابقة التقييم، جميع أنشطة `L2`/`L3`، العزل والتنظيف، رقم مخصص ومركب، والمقارنة البصرية وRTL). |
| [docs/grade1-refactor-B2-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-B2-report.md) | جديد | هذا التقرير. |

---

## 3. الواجهة العامة للمكون ومساعداته وسجل الأرقام

### 3.1 سجل الأرقام `window.G1DigitDefinitions`
- **الثوابت والبيانات:** `__isSharedRegistry: true`, `VIEWBOX: 240`, `DEFAULT_CORRIDOR`, `DIGIT_PATHS`.
- **قيم `DEFAULT_CORRIDOR` المحفوظة:**
  - `guided: { hitRadius: 36, corridorRadius: 46 }`
  - `faded: { hitRadius: 42, corridorRadius: 54 }`
  - `singleOnTrackMin: 0.52`, `multiOnTrackMin: 0.48`, `singleCoverageMin: 0.65`, `groupCoverageMin: 0.65`, `allGroupsMin: 0.6`, `singleLengthRatio: 0.6`, `multiLengthRatio: 0.58`.
- **الدوال:**
  - `normalizeKey(key)`: يطبّع القيمة إلى مفتاح نصي مشذّب (يدعم مثلًا `'10'`).
  - `isMultiDigit(key)` و`parseSequence(key)`: يتحقق من تعدد الخانات ويفكك السلسلة إلى خانات فردية.
  - `get(key)`, `has(key)`, `register(key, def)`, `unregister(key)`, `listKeys()`.
- **الأرقام المدمجة:** `1` (`minLength: 75, demoDuration: 1200, independentBounds: { minSpanY: 58, minSpanX: 0 }`), `2` (`150, 1900, minSpanX: 28`), `3` (`175, 1900, minSpanX: 28`), `4` (`150, 2200, strokeGroups[2], missingRules`), `5` (`185, 2200, strokeGroups[2], missingRules`).

### 3.2 المكون الرئيسي `window.G1DigitTracer` (والاسم البديل `window.G1N123Tracer`)
- **الاستدعاء:** `mount(container, options)` ويرجع كائن التحكم: `{ evaluate, clear, playDemo, showComparisonModel, getUsedHelp, cleanup }`.
- **الخيارات المدعومة (`options`):** `{ digit, value, label, definition, tier: 'guided' | 'faded' | 'independent', onStrokeChange({ hasInk, strokeCount }), onDemo(), onHelpToggle(visible) }`.
- **نتيجة التقييم (`evaluate()`):**
  - النجاح: `{ ok: true, honestPractice: boolean, usedHelp: boolean, message: string }`.
  - الخطأ: يحتوي الحقل `reason` على إحدى القيم التالية: `'too_short'`, `'too_small'`, `'off_track'`, `'missing_stroke'`, `'wrong_start'`, `'incomplete'`.
- **قواعد الحبر والتنظيف:**
  - الحد الأدنى لاعتبار اللوح به كتابة: `getTotalDrawnLength() >= 14`، وحد الطول القصير: `shortThreshold = Math.min(55, minLen * 0.45)`.
  - التنظيف عبر `cleanup()`: محمي بعلم `destroyed` ضد التكرار، يحرر التقاط المؤشر النشط `svg.releasePointerCapture(activePointerId)`, يوقف `fireflyTimer` و`rafId`, ويزيل جميع مستمعات المؤشر الخمسة (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`, `lostpointercapture`) وأزرار الأدوات (`demo`, `clear`, `help`).

### 3.3 مساعدات التقييم والتغذية الراجعة `window.G1DigitTracerHelpers`
- `hasTracerInk(tracerState)`: التحقق الفعلي من وجود حبر بالاستناد إلى `hasInk`.
- `didTracerUseHelp(tracer, localFlag)`: توحيد التحقق من استخدام النموذج التوضيحي أو العرض التفاعلي.
- `resolveTracerFeedback(res, opts)`: استخراج رسالة التغذية الراجعة الملائمة مع دعم الرسالة البديلة المخصصة.
- `handleTracerFailure(opts)`: توحيد معالجة الإخفاق وإعادة المحاولة بالخيارات: `{ digit, tier, fallbackFeedback, retryPrompt, retryPrompts, retryLabel, playCue, showModelOn, playDemoOn, playDemoOnRetry, speakFeedback, resetFeedbackOnRetry, onResetCheck, onRetry }`.

---

## 4. إزالة الاعتماديات المتشابكة وتوحيد السلوك

1. **فصل `G1N123Art`:** لم يعد `core/digit-tracer.js` يقرأ `G1N123Art.DIGIT_PATHS`، بل يأخذ تعريف الرقم من `opts.definition` أو من `G1DigitDefinitions.get(...)`.
2. **منع ازدواجية المسارات:** أصبحت `u0-lesson2/art-assets.js` تشير مباشرة إلى `G1DigitDefinitions.DIGIT_PATHS`، فلا توجد نسختان لمسارات الأرقام `1` إلى `5`.
3. **الاحتفاظ بالفروقات التربوية بين الدرسين:** واصلت قوالب الدرس الثالث (`u0-lesson3/templates-part1.js` و`part2.js`) استخدام `G1DigitTracerHelpers` (مع بقاء أسماء `G1N45Templates1` لعقد `A2`), بينما بقيت شاشات الدرس الثاني (`S4-6`, `S8-11`, `S15`) محافظة على سلوكها الخاص دون تعديل تجربة الطالب.

---

## 5. دليل إضافة DigitTracer لدرس جديد وتعريف رقم جديد أو متعدد الخانات

### 5.1 استخدام المكون في درس جديد
```js
const def = window.G1DigitDefinitions.get('4');
const tracer = window.G1DigitTracer.mount(boardHostEl, {
  digit: '4',
  tier: 'guided',
  definition: def,
  onStrokeChange: ({ hasInk }) => {
    checkBtn.disabled = !hasInk;
  },
  onHelpToggle: (visible) => {
    if (visible) usedHelp = true;
  }
});

checkBtn.addEventListener('click', () => {
  const res = tracer.evaluate();
  if (res.ok) {
    // حفظ التقدم وفق res.usedHelp
  } else {
    window.G1DigitTracerHelpers.handleTracerFailure({
      digit: '4',
      tier: 'guided',
      res,
      playCue: () => window.G1Audio && window.G1Audio.playGentleHintCue(),
      speakFeedback: (msg) => speechController.speakText(msg)
    });
  }
});

// عند مغادرة الشريحة أو الدرس:
tracer.cleanup();
```

### 5.2 تسجيل رقم جديد أو عدد متعدد الخانات مؤقتًا أو لدرس مستقبلي
```js
window.G1DigitDefinitions.register('10', {
  label: '10',
  strokeGroups: [ /* مسارات الخانة الأولى والخانة الثانية داخل ViewBox 240x240 */ ],
  minLength: 210,
  demoDuration: 2400,
  independentBounds: { minSpanY: 54, minSpanX: 60 },
  missingRules: [
    { groupIndex: 0, message: 'اكتب الرقم 1 ثم الصفر.' }
  ]
});
// وإذا سُجل للاختبار فقط يُنظف عبر:
window.G1DigitDefinitions.unregister('10');
```

---

## 6. نتائج مطابقة التقييم قبل النقل وبعده (110 متجهًا)

تم تشغيل جميع متجهات التقييم المسجلة قبل التعديل (`pre-eval-results.json`, عددها `110`) على كل من `window.G1DigitTracer` و`window.G1N123Tracer` بعد النقل؛ وكانت المطابقة **100% حرفيًا** في `ok` و`reason` و`message` و`usedHelp` و`honestPractice` و`onStrokeChange`:

| البعد | التوزيع الدقيق للمتجهات الـ 110 | نسبة المطابقة |
|---|---|---|
| **حسب الرقم** | `d1: 22`, `d2: 22`, `d3: 19`, `d4: 25`, `d5: 22` | `110 / 110 (100%)` |
| **حسب المستوى** | `guided: 35`, `faded: 35`, `independent: 40` | `110 / 110 (100%)` |
| **حسب نتيجة التقييم** | `PASS: 30`, `too_short: 57`, `off_track: 10`, `incomplete: 5`, `wrong_start: 3`, `missing_stroke: 3`, `too_small: 2` | `110 / 110 (100%)` |

---

## 7. التغطية التفصيلية لجميع الأرقام والمستويات وشاشات الكتابة في الصف الأول

غطت اختبارات `grade1-digit-tracer-b2.mjs --mode=after` (بنتيجة **`6 / 6 passed`**) جميع شاشات الكتابة الخمس عشرة الفعلية بالإضافة إلى الأرقام المخصصة والمتعددة الخانات:

1. **الدرس الثاني (`u0-lesson2`):** شاشات الأصداف `S4-6` (الأرقام `1, 2, 3`, `guided`)، وشاشات العصافير `S8-11` (`1, 2, 3, 3` بمستوياتها الثلاثة)، وشاشة ملاعق المنزل `S15` (`faded`) مع إعادة المحاولة والعرض التوضيحي.
2. **الدرس الثالث (`u0-lesson3`):** شاشات التعلم `S3-4` (`4, 5`, `guided`)، وشاشات `S6-8` (المستويات الثلاثة)، وشاشة `S9` (`faded`)، وشاشات `S10-11` (`independent` مع حارس عدم التراجع بعد الإنجاز).
3. **المدخلات المتعددة ودورة الحياة:** اللمس والفأرة ولوحة المفاتيح على أدوات العرض/المساعدة/المسح، عزل نسختين متجاورتين، تحرير `pointerCapture` عند `cleanup()`، وصفر مؤقتات أو حلقات `RAF` متبقية بعد الخروج أو التبديل السريع.
4. **اختبار التوسعة المستقل (`B2.4 / #24`):** تسجيل الرقم المخصص `"6"` والعدد متعدد الخانات `"10"` وتمرير مساعدات مخصصة داخل حاوية مستقلة ثم إلغاء التسجيل والتنظيف بالكامل.

---

## 8. المقارنة البصرية قبل التعديل وبعده وفحص الجوال RTL

### 8.1 المقارنة البصرية (Before vs After في Playwright)
تمت مقارنة اللقطات الست من مجلد `scratch/b2-visual/before` مع `scratch/b2-visual/after` (تفاوت قناة RGBA المسموح `4`):

| اللقطة | الدقة | البكسلات الكلية | البكسلات المختلفة | النسبة |
|---|---|---|---|---|
| `l2-digit1-guided-360.png` | `360x640` | `230400` | `15` | `0.0065%` |
| `l2-digit2-guided-360.png` | `360x640` | `230400` | `0` | `0%` |
| `l2-digit3-independent-390.png` | `390x844` | `329160` | `65` | `0.0197%` |
| `l3-digit4-done-1280.png` | `1280x800` | `1024000` | `0` | `0%` |
| `l3-digit4-guided-360.png` | `360x640` | `230400` | `0` | `0%` |
| `l3-digit5-faded-390.png` | `390x844` | `329160` | `0` | `0%` |

*(التباين الطفيف جدًا في لقطتي `l2-digit1` و`l2-digit3` ضمن `0.0197%` وأقل بكثير من عتبة الاختبار البالغة `0.5%`.)*

### 8.2 فحص التجاوب والاتجاه العربي (`verify_mobile_rtl.mjs`)
عُرض الدرسان على الخادم المحلي `http://127.0.0.1:4173` (`g1_u0_l2` و`g1_u0_l3`) عبر المقاسات الستة (`compact-320`, `android-360`, `ios-se-375`, `modern-390`, `tablet-768`, `desktop-1280`) بنتيجة:
- `L2_RTL=0`, `L3_RTL=0`
- في جميع المقاسات الستة للدرسين: `rtlOk: true`, `overflowPx: 0`, `smallTargetsCount: 0`, `occludedCount: 0`, `errors: []`.

---

## 9. ملخص اختبارات المراحل السابقة والحالية بعد التعديل النهائي

| الحزمة / الفحص | النتيجة قبل B2 (`pre-step-b2-backup`) | النتيجة النهائية بعد B2 | الملاحظات الفعلية |
|---|---|---|---|
| `node tests/grade1-baseline.mjs` | `6 / 6 passed` | **`6 / 6 passed`** (`EXIT_BASELINE=0`) | الفهرس، `L1`, `L2`, `L3`, التبديل، والصف الخامس |
| `node tests/grade1-chrome-a1.mjs --mode=after` | `PASS` | **`PASS`** (`EXIT_A1=0`) | تطابق SVG/ARIA 100%، وأقصى فرق بصري `0.003%` (`l2-s1-idle-390`) |
| `node tests/grade1-digit-tracer-a2.mjs` | `7 / 7 passed` | **`7 / 7 passed`** (`EXIT_A2=0`) | عقد الكتابة للدرس الثالث وعدم انحدار `L2` |
| `node tests/grade1-lifecycle-a3.mjs` | `6 / 6 passed` | **`6 / 6 passed`** (`EXIT_A3=0`) | الصوت، الحفظ، تنظيف المؤقتات، العودة للخريطة، `Escape` |
| `node tests/grade1-audio-b1.mjs` | `7 / 7 passed` | **`7 / 7 passed`** (`EXIT_B1=0`) | خدمة الصوت المشتركة والمؤثرات والدرس الرابع التجريبي |
| `node tests/grade1-digit-tracer-b2.mjs` | `1 / 1` (`--mode=before`, 110 متجه و6 صور) | **`6 / 6 passed`** (`--mode=after`, `EXIT_B2=0`) | مطابقة `110` متجهًا وجميع شاشات `L2`/`L3` والعزل و`6`/`10` والصور |
| `node --check` (9 ملفات JS) | - | **`NODE_CHECK_ALL=0`** | سلامة الصياغة في كل الملفات المنشأة والمعدلة |
| `check_no_emoji.py` (9 ملفات JS) | - | **`EMOJI_JS_EXIT=0`** | صفر رموز تعبيرية؛ ملاحظة مسبقة في `index.html:88` تحتوي `'–'` سابقًا لـ B2 ولم يُعدل |

---

## 10. نتائج `build` و`lint` وملفات الحزم

- `npm run build` (`npx tsc --noEmit`): **`EXIT_BUILD=0` (PASS)**.
- `npm run lint` (`npx tsc --noEmit`): **`EXIT_LINT=0` (PASS)**.
- لم يُعدل أي ملف من ملفات إدارة الحزم (`package.json`, `package-lock.json`, `bun.lock`) خلال خطوة `B2`.

---

## 11. ملاحظات تدقيقية مرصودة في B2.8 (تم توثيقها دون تغيير السلوك)

رُصدت الملاحظات الثلاث الآتية أثناء تحليل قوالب الدرسين وأُبقيت كما هي حفاظًا على السلوك المعتمد في هذه المرحلة:
1. في شاشة العصافير بالدرس الثاني (`js/grade1/u0-lesson2/templates-part2.js`, حول السطور `451-489`): لا يمرر استدعاء `G1N123Tracer.mount` معامل `onHelpToggle` لحفظ `data.usedHelp` لحظيًا عند التبديل قبل التحقق (بينما يُفحص `res.usedHelp` عند الإكمال).
2. في شاشة ملاعق المنزل بالدرس الثاني (`js/grade1/u0-lesson2/templates-part2.js`, حول السطور `2283-2338`, المستوى `faded`): يفحص `handleWriteCheck` رسالة التقييم مباشرة دون `resolveTracerFeedback` ولا يمرر `res.usedHelp` إلى `markSlideCompleted` (مع ملاحظة أن مستوى `faded` لا يعرض زر مساعدة أصلًا).
3. يحمل عنصر الرسم `.g1n-tracer-svg` سمة `role="application"` دون `tabindex="0"` لرسم الخطوط بلوحة المفاتيح، بينما تدعم أزرار شريط الأدوات `.g1n-tracer-tools` (`demo`, `help`, `clear`) التنقل والتفعيل الكامل بلوحة المفاتيح (`Tab`, `Enter`, `Space`)، وتم الحفاظ على حقل `keyboardAssisted` في `getUsedHelp()` لاستكمال العقد البرمجي.

---

## 12. المخاطر المتبقية خارج نطاق B2

1. **الشاشات الفعلية للأعداد متعددة الخانات:** يوفر `G1DigitDefinitions` و`G1DigitTracer` واجهة تسجيل الخانات المركبة مثل `"10"` على مستوى النواة والاختبار المستقل، أما قوالب الدروس المستقبلية ذات المربعات المتعددة فستُبنى عند إضافة دروس الأعداد فوق `5`.
2. **التجربة اللمسية الحقيقية على الأجهزة:** الاختبارات المؤتمتة تثبت سلوك المؤشر واللمس والفأرة في Chromium؛ ويُفضّل التحقق اليدوي السريع بالقلم أو الإصبع على الهاتف عبر الخادم المحلي العامل حاليًا.

---

## 13. طريقة التراجع الآمن عن B2 فقط

للتراجع عن تغييرات `B2` وحدها دون المساس بإصلاحات `A1` و`A2` و`A3` و`B1` ودون استخدام `git reset --hard`، نفّذ من جذر المستودع `c:\Dev\BOOK`:

1. **استعادة الملفات السبعة مقارنة بنقطة الاستعادة `pre-step-b2-backup` (بما فيها استرجاع `js/grade1/u0-lesson2/digit-tracer.js`):**
   ```powershell
   $backupDir = "C:\Users\user\.gemini\antigravity\brain\da0a4134-04e8-4e8d-952d-593827c49c34\scratch\pre-b2-backup"
   @(
     "index.html",
     "js/grade1/u0-lesson2/art-assets.js",
     "js/grade1/u0-lesson2/digit-tracer.js",
     "js/grade1/u0-lesson2/templates-part1.js",
     "js/grade1/u0-lesson2/templates-part2.js",
     "js/grade1/u0-lesson3/templates-part1.js",
     "js/grade1/u0-lesson3/templates-part2.js"
   ) | ForEach-Object { Copy-Item -Path (Join-Path $backupDir $_) -Destination $_ -Force }
   ```
2. **حذف الملفات الجديدة المضافة في `B2`:**
   ```powershell
   Remove-Item -Force `
     "js/grade1/core/digit-definitions.js", `
     "js/grade1/core/digit-tracer-helpers.js", `
     "js/grade1/core/digit-tracer.js", `
     "tests/grade1-digit-tracer-b2.mjs", `
     "docs/grade1-refactor-B2-report.md"
   ```
3. **التحقق بعد التراجع:** شغّل `node tests/grade1-audio-b1.mjs` و`node tests/grade1-baseline.mjs`.

---

## 14. خريطة تحقق المتطلبات (سيناريوهات B2)

| المجموعة في `tests/grade1-digit-tracer-b2.mjs` | التغطية | الحالة |
|---|---|---|
| `B2.2-B2.6` (البنية والفصل) | خلو `core/digit-tracer.js` من `G1N123Art`, مشاركة `DIGIT_PATHS`, تطابق الاسم البديل، مفاتيح `[1..5]` | `PASS` |
| `B2.7 / B2.10` (`#1-#6`, `#10-#14`, `#23`) | مطابقة `110` متجه تقييم كاملة أمام خط الأساس قبل التعديل | `PASS` |
| `B2.8 / B2.10` (`#7-#20`) | الشاشات الخمس عشرة في `L2` و`L3` باللمس والفأرة ولوحة المفاتيح وحفظ الإنجاز | `PASS` |
| `B2.9` (`#21-#22`) | عزل النسخ المتعددة، تحرير `pointerCapture`, وصفر تسريب بعد `cleanup()` | `PASS` |
| `B2.4` (`#24`) | تسجيل الرقم `"6"` والعدد `"10"` ومساعدات مخصصة في نشاط مستقل وتنظيفه | `PASS` |
| `B2.11` | مطابقة `6` لقطات قبل/بعد و6 مقاسات جوال وسطح مكتب RTL بصفر تجاوز أفقي | `PASS` |

---

## 15. النتيجة النهائية للخطوة B2

- **الحالة النهائية:** **`PASS`**
- **حالة التسليم:** جميع اختبارات `baseline`, `A1`, `A2`, `A3`, `B1`, `B2` وفحص `verify_mobile_rtl.mjs` و`npm run build` و`npm run lint` نجحت بعد آخر تعديل.
- **الخادم المحلي:** لا يزال يعمل على `http://127.0.0.1:4173` (`LIVE=200`) للفحص اليدوي.
- **حدود التوقف:** تم التوقف عند إتمام `B2` دون البدء في `C1` ودون رفع التغييرات إلى المستودع البعيد (`git push`).
