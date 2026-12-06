# تقرير تنفيذ المرحلة الثانية: الخطوة C1 - توحيد TopbarSync للشريط العلوي

**المراجع المعتمدة:**
- [docs/grade1-engine-audit.md](file:///c:/Dev/BOOK/docs/grade1-engine-audit.md)
- [docs/grade1-refactor-A1-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A1-report.md)
- [docs/grade1-refactor-A2-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A2-report.md)
- [docs/grade1-refactor-A3-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A3-report.md)
- [docs/grade1-refactor-B1-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-B1-report.md)
- [docs/grade1-refactor-B2-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-B2-report.md)

**نطاق الخطوة C1:** توحيد مزامنة شريط التقدم والتنقل العلوي عبر نواة مشتركة (`window.G1TopbarSync`) في [js/grade1/core/topbar-sync.js](file:///c:/Dev/BOOK/js/grade1/core/topbar-sync.js) تدعم صيغتي التقدم الموضعّية (`positional` للدرس الأول) والإنجازية (`completion` للدرسين الثاني والثالث)، مع الحفاظ الحرفي على بنية DOM وسمات ARIA و`<bdi dir="ltr">` وحالة أزرار السابق والتالي وإخفاء `navWrap` في الدرس الأول عند شريحة واحدة، ودون تعديل أي محتوى أو تخزين أو رسومات أو ملفات الحزم.

---

## 1. البنية قبل التعديل وبعده

- **قبل C1:** احتفظ كل محرك بدالة مكررة خاصة به (`syncTopbarProgress` في `u0-lesson1/lesson-engine.js` و`syncTopbar` المتطابقة في `u0-lesson2/lesson-engine.js` و`u0-lesson3/lesson-engine.js`).
- **بعد C1:**
  - أنشئ [js/grade1/core/topbar-sync.js](file:///c:/Dev/BOOK/js/grade1/core/topbar-sync.js) ليصدّر `window.G1TopbarSync` (`{ __isSharedService: true, computeProgressState, sync, createController }`).
  - وضع **`positional` (الدرس 1):** يطبق `Math.round(((currentIndex + (slideDone ? 1 : 0.4)) / total) * 100)` (أو `slideDone ? 100 : 45` عند `total === 1`) مع عرض أدنى `12%` لشريط التقدم (`fill.style.width`)، وضبط `aria-valuenow` و`aria-valuetext` بصيغة `الشريحة X من Y`، وتحديث `navWrap.hidden = total <= 1` عند تمرير `navWrapId: 'g1-slide-nav'`.
  - وضع **`completion` (الدرسان 2 و3):** يطبق `Math.round((completedCount / total) * 100)` دون تقييد ضمني فوق `100` حفظًا للصيغة الحرفية للدرسين 2 و3 حتى مع المعرّفات القديمة الزائدة في التخزين (`completedCount > total`)، مع عرض أدنى `6%` عند وجود إنجاز واحد على الأقل (`completedCount > 0 ? 6 : 0`) وضبط `aria-valuetext` بصيغة `أنجزت C من Y شاشة` دون لمس عنصر `navWrap`، وإتاحة خيار صريح `maxPct` لمن يرغب بالتقييد مستقبلاً.
  - في جميع الأوضاع: يضبط الشارة `<bdi dir="ltr">X / Y</bdi>` ويعطل `prevBtn` عند `index <= 0` و`nextBtn` عند `index >= total - 1`.

---

## 2. الملفات المنشأة والمعدلة

| المسار | الحالة | الغرض |
|---|---|---|
| [js/grade1/core/topbar-sync.js](file:///c:/Dev/BOOK/js/grade1/core/topbar-sync.js) | جديد | وحدة `window.G1TopbarSync` بوضعَي `positional` و`completion` ودعم `createController` و`computeProgressState` و`sync`. |
| [index.html](file:///c:/Dev/BOOK/index.html) | معدل | تحميل `js/grade1/core/topbar-sync.js?v=20261201f` بالمسار النسبي وتحديث لاحقة `?v=20261201f` لمحركات الدروس الثلاثة. |
| [js/grade1/u0-lesson1/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson1/lesson-engine.js) | معدل | ربط `syncTopbarProgress()` عبر `G1TopbarSync.createController({ mode: 'positional', navWrapId: 'g1-slide-nav', ... })` مع الإبقاء على fallback احتياطي داخلي خلال المرحلة الانتقالية. |
| [js/grade1/u0-lesson2/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson2/lesson-engine.js) | معدل | ربط `syncTopbar()` عبر `G1TopbarSync.createController({ mode: 'completion', ... })` مع fallback احتياطي. |
| [js/grade1/u0-lesson3/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/lesson-engine.js) | معدل | ربط `syncTopbar()` عبر `G1TopbarSync.createController({ mode: 'completion', ... })` مع fallback احتياطي. |
| [tests/grade1-topbar-c1.mjs](file:///c:/Dev/BOOK/tests/grade1-topbar-c1.mjs) | جديد | اختبار `C1` قبل/بعد التعديل لأطراف الفهرس، `0`/1/عدة/كل الإنجازات، حفظ واستعادة التقدم، العقد البرمجي، واللقطات البصرية. |
| [docs/grade1-refactor-C1-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-C1-report.md) | جديد | هذا التقرير. |

---

## 3. نتائج الاختبارات والمقارنة البصرية (قبل وبعد التعديل)

### 3.1 قبل التعديل (على نقطة الاستعادة `pre-step-c1-backup` / `c1ecc4d`)
- `node tests/grade1-topbar-c1.mjs --mode=before`: **`4 / 4 passed`** (`C1_BEFORE_EXIT=0`) مع حفظ 6 لقطات بصرية وحالة DOM/ARIA كاملة في `scratch/c1-visual/before/`.

### 3.2 بعد التعديل (التشغيل الكامل الأخير)
1. **اختبار `C1` المستقل (`node tests/grade1-topbar-c1.mjs --mode=after`):** **`6 / 6 passed`** (`C1_TEST=0`):
   - مطابقة DOM/ARIA بنسبة **100%** ومطابقة بصرية **`0%` اختلاف (`0 px`)** عبر اللقطات الست: `l1-s1-zero-360=0%`, `l1-s16-full-1280=0%`, `l2-s1-zero-360=0%`, `l2-s5-partial-390=0%`, `l3-s1-zero-360=0%`, `l3-s11-done-320=0%`.
   - الدرس 1 (`positional`): فحص البداية (`1 / 16`, `12%`, `valuenow=3`, `prevDisabled=true`), إنجاز `1`, الشريحة `5` (`28%`), استعادة إعادة التحميل، النهاية (`16 / 16`, `96%` ثم `100%`, `nextDisabled=true`).
   - الدرس 2 (`completion`): `0 / 15` (`0%`), `1 / 15` (`7%`), `5 / 15` (`33%`), `15 / 15` (`100%`) مع حفظ واستعادة التقدم عبر إعادة التحميل.
   - الدرس 3 (`completion`): `0 / 11` (`0%`), `1 / 11` (`9%`), `4 / 11` (`36%`), `11 / 11` (`100%`) مع حفظ واستعادة التقدم.
   - اختبار التراجع للتخزين القديم المتجاوز (`completedSlides.length > total`): تمرير `18` معرّفًا فريدًا للدرس 2 و`14` للدرس 3 بعد إعادة التحميل و`loadState()`؛ حُفظت جميع معرّفات الطالب (`18` و`14`) دون حذف، وتطابق الإخراج الحرفي (`L2: 120% / aria-valuenow=120 / أنجزت 18 من 15 شاشة`، و`L3: 127% / aria-valuenow=127 / أنجزت 14 من 11 شاشة`) مع قص بصري سليم داخل `.g1-progress-track { overflow: hidden }` وصفر فيض أفقي (`overflowPx <= 1`).
   - اختبار العقد المباشر لـ `G1TopbarSync`: الشريحة الواحدة (`45%` ثم `100%`, وإخفاء `navWrap`), الحد الأدنى `12%` للموضعي والحد الأدنى `6%` للإنجازي عند `1 / 25`, تقييد الفهرس السالب، عدم لمس `navWrap` في الوضع الإنجازي، وبقاء الافتراضي `120` عند `18/15` مقابل دعم التقييد الاختياري `maxPct: 100`.
2. **حزم المراحل السابقة والأساس:**
   - `node tests/grade1-baseline.mjs`: **`6 / 6 passed`** (`BASELINE=0`)
   - `node tests/grade1-chrome-a1.mjs --mode=after`: **`PASS`** (`A1=0`؛ أقصى فرق بصري `0.0004%` أي `1 px`)
   - `node tests/grade1-digit-tracer-a2.mjs`: **`7 / 7 passed`** (`A2=0`)
   - `node tests/grade1-lifecycle-a3.mjs`: **`6 / 6 passed`** (`A3=0`)
   - `node tests/grade1-audio-b1.mjs`: **`7 / 7 passed`** (`B1=0`)
   - `node tests/grade1-digit-tracer-b2.mjs --mode=after`: **`6 / 6 passed`** (`B2=0`)
3. **البناء والتنسيق والجوال والرموز:**
   - `npm run build` و`npm run lint`: **`BUILD=0`**, **`LINT=0`**.
   - `verify_mobile_rtl.mjs` على `g1_u0_l1` و`g1_u0_l2` و`g1_u0_l3`: **`RTL_L1=0`, `RTL_L2=0`, `RTL_L3=0`** (جميع المقاسات الستة `rtlOk: true`, `overflowPx: 0`, `smallTargetsCount: 0`, `occludedCount: 0`, `errors: []`).
   - `node --check` و`check_no_emoji.py`: نجاح على الملفات الخمسة المضافة والمعدلة (`C1_NODE_CHECK=0`, `C1_EMOJI_JS=0`).

---

## 4. الفروق والمخاطر والتراجع الآمن عن C1 فقط

- **الفروق المقصودة المحفوظة:** استمرار احتساب التقدم الموضعي والحد الأدنى `12%` وإخفاء `navWrap` في الدرس 1 مقابل التقدم الإنجازي الحرفي دون تقييد ضمني فوق `100%` والحد الأدنى `6%` في الدرسين 2 و3.
- **ملاحظة مخاطر التخزين القديم:** إذا احتوى `localStorage` القديم معرّفات غير معروفة تفوق `total`، يبقي `state.js` القيم الفريدة دون حذف وقد تتجاوز `aria-valuenow` عتبة `100` مع قصها بصريًا عبر `overflow: hidden`؛ ويمكن معالجة ذلك في المرحلة `F` أو بتفعيل `maxPct: 100` صراحةً دون تعديل بيانات الطالب. أبقيت أيضًا دوال fallback قصيرة داخل المحركات الثلاثة خلال المرحلة الانتقالية لحين الترحيل إلى `G1SharedEngine` في `D` و`E`.
- **التراجع الآمن عن C1 فقط (من `c:\Dev\BOOK`):**
  ```powershell
  $backupDir = "C:\Users\user\.gemini\antigravity\brain\da0a4134-04e8-4e8d-952d-593827c49c34\scratch\pre-c1-backup"
  @("index.html","js/grade1/u0-lesson1/lesson-engine.js","js/grade1/u0-lesson2/lesson-engine.js","js/grade1/u0-lesson3/lesson-engine.js") | ForEach-Object { Copy-Item (Join-Path $backupDir $_) $_ -Force }
  Remove-Item -Force "js/grade1/core/topbar-sync.js", "tests/grade1-topbar-c1.mjs", "docs/grade1-refactor-C1-report.md"
  ```

---

## 5. النتيجة النهائية للخطوة C1

- **الحالة:** **`PASS`** (تم الانتقال تلقائيًا بعد اجتياز جميع البوابات إلى الخطوة `C2`).
