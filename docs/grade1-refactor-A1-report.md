# تقرير تنفيذ المرحلة الثانية — الخطوة A1: استخراج الأدوات المشتركة (`G1EngineChrome`)

**المرجع المعماري:** [docs/grade1-engine-audit.md](file:///c:/Users/user/Documents/BOOK/docs/grade1-engine-audit.md)  
**نطاق الخطوة A1:** استخراج طبقة الأدوات الصامتة المشتركة (`byId`, `ICONS`/`getIcons`, `getSvgPoint`, `setSpeakingIndicator`, `syncMuteUI`) في وحدة مستقلة وربطها تدريجيًا بمحركات الصف الأول الثلاثة والقالبين المستهدفين، دون أي دمج للمحركات أو تغيير للسلوك أو الأخطاء المرصودة مسبقًا.

---

## 1. الملفات التي تم إنشاؤها

1. [js/grade1/core/engine-chrome.js](file:///c:/Users/user/Documents/BOOK/js/grade1/core/engine-chrome.js) — المكتبة المشتركة الجديدة التي تصدّر `window.G1EngineChrome`.
2. [tests/grade1-chrome-a1.mjs](file:///c:/Users/user/Documents/BOOK/tests/grade1-chrome-a1.mjs) — حزمة اختبارات مركزة للوظائف المستخرجة، وفحص عدم تكرار مستمعات الأحداث، ومطابقة DOM/SVG/ARIA، والمقارنة البصرية بالبكسل قبل التعديل وبعده على المقاسات `320x568` و`360x640` و`390x844` و`1280x800`.
3. [docs/grade1-refactor-A1-report.md](file:///c:/Users/user/Documents/BOOK/docs/grade1-refactor-A1-report.md) — هذا التقرير الختامي للخطوة A1.
4. نقطة استعادة محلية آمنة غير منشورة: الوسم `pre-step-a1-backup` (`110db2d`) الذي يحفظ حالة شجرة العمل كاملةً قبل التعديل (المعدّلة وغير المتتبعة)، إضافةً إلى نسخ احتياطية للملفات الستة المعدّلة ضمن مجلد المسودة `scratch/pre-a1-backup/`.

---

## 2. الملفات التي تم تعديلها

1. [index.html](file:///c:/Users/user/Documents/BOOK/index.html) — إضافة `<script defer src="js/grade1/core/engine-chrome.js?v=20261201a"></script>` قبل جميع سكربتات الصف الأول، وتحديث معامل الإصدار `?v=20261201a` للملفات الخمسة المعدّلة فقط مع الحفاظ على المسارات النسبية وترتيب الاعتماديات وتوافق GitHub Pages وFirebase Hosting.
2. [js/grade1/u0-lesson2/lesson-engine.js](file:///c:/Users/user/Documents/BOOK/js/grade1/u0-lesson2/lesson-engine.js) — الخطوة الأولى في الترحيل.
3. [js/grade1/u0-lesson3/lesson-engine.js](file:///c:/Users/user/Documents/BOOK/js/grade1/u0-lesson3/lesson-engine.js) — الخطوة الثانية في الترحيل.
4. [js/grade1/u0-lesson1/lesson-engine.js](file:///c:/Users/user/Documents/BOOK/js/grade1/u0-lesson1/lesson-engine.js) — الخطوة الثالثة في الترحيل.
5. [js/grade1/u0-lesson2/templates-part1.js](file:///c:/Users/user/Documents/BOOK/js/grade1/u0-lesson2/templates-part1.js) — تفويض `getSvgPoint` إلى `G1EngineChrome.getSvgPoint`.
6. [js/grade1/u0-lesson3/templates-part1.js](file:///c:/Users/user/Documents/BOOK/js/grade1/u0-lesson3/templates-part1.js) — تفويض `getSvgPoint` إلى `G1EngineChrome.getSvgPoint`.

**تحقق نطاق التعديل (`git diff --name-only pre-step-a1-backup`):** لم يُعدَّل أي ملف في `js/core/` أو `js/features/` أو `js/lesson1..5/` أو `js/u2-lesson1/` أو `js/unit1-exam/` أو `js/main.js` أو `styles/` أو `server.ts` أو `lib/`.

---

## 3. الوظائف التي تم توحيدها

1. **`byId(id)`:** استبدلت دالة `function $(id) { return document.getElementById(id); }` المحلية في المحركات الثلاثة باستدعاء `Chrome.byId(id)` مع بقاء احتياط مباشر عند غياب الكائن.
2. **`ICONS` و`getIcons(presetOrOverrides)`:**
   - احتُفظ بالنسخة القياسية (`default` / `standard`) للدرسين الأول والثاني (`speaker`, `muted`, `success`, `hint`) بنفس فئات `g1-btn-svg` و`g1-feedback-icon` ومسارات `<path>` وإحداثيات `muted` (`22..16`).
   - أُتيحت نسخة `'numbers45'` المخصصة للدرس الثالث للحفاظ على أشكاله المميزة بدقة (`g1-btn-svg` في `success`/`hint`، `<polyline>`، وإحداثيات `muted` `23..17`، و`stroke-width="2.6"` و`"2.4"`).
3. **`getSvgPoint(svg, clientX, clientY)`:** وُحّدت طريقة تحويل إحداثيات اللمس والفأرة (`getScreenCTM().inverse()` مع بديل `viewBox`/`getBoundingClientRect`) بين `u0-lesson2/templates-part1.js` و`u0-lesson3/templates-part1.js` مع إبقاء تصديرها على `G1N123Templates1.getSvgPoint` و`G1N45Templates1.getSvgPoint` لتستفيد منها ملفات `templates-part2.js` تلقائيًا.
4. **`setSpeakingIndicator(targetOrId, isSpeaking, opts)`:** وُحّد مع تخصيص الخصائص حسب كل محرك:
   - الدرس 1: `aria-busy` و`data-speaking` + تصفير `data-attention="false"` عند بدء النطق (`clearAttentionWhenActive: true`).
   - الدرس 2: `aria-busy` و`data-speaking` فقط.
   - الدرس 3: كلاس `.is-speaking` فقط (`useAttributes: false, activeClass: 'is-speaking'`) دون لمس CSS أو إضافة سمات غير متوقعة.
5. **`syncMuteUI(config)`:** وُحّد تحديث `aria-pressed` و`aria-label` و`title` وتبديل الأيقونة والنص الاختياري (`labelEl`/`labelId`) وإطفاء مؤشر النطق عند الكتم، بالاعتماد على مراجع/معرّفات ممررة دون أي معرفات صلبة داخل المكتبة ودون تغيير مفتاح التخزين `'g1_position_muted_v1'` أو آلية `G1Audio`.

---

## 4. عدد أسطر الكود قبل التعديل وبعده

| الملف | قبل التعديل (سطر) | بعد التعديل (سطر) | الفارق |
|---|---:|---:|---:|
| `js/grade1/core/engine-chrome.js` (جديد) | 0 | 211 | +211 |
| `index.html` | 1160 | 1161 | +1 |
| `js/grade1/u0-lesson1/lesson-engine.js` | 466 | 456 | -10 |
| `js/grade1/u0-lesson2/lesson-engine.js` | 598 | 588 | -10 |
| `js/grade1/u0-lesson2/templates-part1.js` | 1515 | 1499 | -16 |
| `js/grade1/u0-lesson3/lesson-engine.js` | 532 | 516 | -16 |
| `js/grade1/u0-lesson3/templates-part1.js` | 1094 | 1078 | -16 |
| **إجمالي الملفات الخمسة المعدّلة في `js/grade1/`** | **4205** | **4137** | **-68** |

---

## 5. نتائج الاختبارات قبل التنفيذ وبعده

### 5.1 قبل التعديل
- **`node tests/grade1-baseline.mjs`:** **`Summary: 6 / 6 passed`** (صفر أخطاء `pageerror`/`console.error`، مع رصد الملاحظات المسبقة للدرس الثالث كما هي).
- **`node tests/grade1-chrome-a1.mjs --mode=before`:** **`PASS: Snapshots captured (before) — 8 screens across 320/360/390/1280`**.
- **`npm run build` و`npm run lint` (`npx tsc --noEmit`):** تعذّر تشغيلهما (Exit code `1`) لعدم تثبيت `typescript` (`tsc`) داخل `node_modules/.bin/`.

### 5.2 الترحيل المرحلي المتسلسل (تحت قاعدة التوقف عند أي فشل)
1. **بعد ترحيل المحرك الثاني (`u0-lesson2`):**
   - `node --check`: ناجح.
   - `node tests/grade1-chrome-a1.mjs --mode=l2-only`: **`PASS`** (اختبارات الوحدة ومنع تكرار المستمعات).
   - `node tests/grade1-baseline.mjs`: **`6 / 6 passed`**.
2. **بعد ترحيل المحرك الثالث (`u0-lesson3`):**
   - `node --check`: ناجح.
   - `node tests/grade1-chrome-a1.mjs --mode=l3-only`: **`PASS`**.
   - `node tests/grade1-baseline.mjs`: **`6 / 6 passed`**.
3. **بعد ترحيل المحرك الأول (`u0-lesson1`):**
   - `node --check`: ناجح.
   - `node tests/grade1-baseline.mjs`: **`6 / 6 passed`**.

### 5.3 الاختبارات النهائية بعد نقل `getSvgPoint` في القالبين
- **الفحص النحوي (`node --check`):** نجح لجميع الملفات الستة (`engine-chrome.js`, `u0-lesson1/lesson-engine.js`, `u0-lesson2/lesson-engine.js`, `u0-lesson2/templates-part1.js`, `u0-lesson3/lesson-engine.js`, `u0-lesson3/templates-part1.js`).
- **`node tests/grade1-baseline.mjs`:** **`Summary: 6 / 6 passed`**:
  - الفهرس والصف الأول والخامس RTL وصفر فيض أفقي على `320x568`, `360x640`, `1280x800`.
  - الدرس 1 (16 شريحة، التغذية، الإعادة، الكتم/النطق، الحفظ، Escape) + الشرائح 5، 11، 15، 16 على `320x568`.
  - الدرس 2 (15 شاشة، الفراشات، سقالات المستويين، `DigitTracer`، الحفظ، الخروج).
  - الدرس 3 (11 شاشة، المزهرية، أسهم الكيبورد، `DigitTracer` بنفس سلوكه الأصلي `btnDisabledAfterTap=false, shortStrokeFeedback=""`, الكتم `mutedAfterSpeakClick=true (was true)`، الخروج).
  - التبديل المتبادل `L1 <-> L2 <-> L3 <-> Grade 5` دون أخطاء.
- **`node tests/grade1-chrome-a1.mjs --mode=after`:** **`PASS`**:
  - اختبارات الوحدة للوظائف الخمس (`byId`, `ICONS`/`getIcons`, `getSvgPoint`, `setSpeakingIndicator`, `syncMuteUI`)، ومنع تكرار المستمعات بعد تكرار الفتح/الإغلاق/الفتح في الدروس الثلاثة، ومطابقة نصوص SVG وARIA بنسبة **100%**.
- **تدقيق Mobile-First & RTL الآلي (`verify_mobile_rtl.mjs` على `http://127.0.0.1:4173`):**
  - تم تشغيله على 4 عناوين: الفهرس الرئيسي، `?view=g1_u0_l1`، `?view=g1_u0_l2`، `?view=g1_u0_l3`، عبر 6 مقاسات لكل صفحة (`320x568`, `360x640`, `375x667`, `390x844`, `768x1024`, `1280x800`) بمجموع **24 حالة**.
  - النتيجة في الحالات الـ 24 جميعها: `rtlOk: true`، `overflowPx: 0`، `smallTargetsCount: 0`، `occludedCount: 0`، `errors: []`.
- **فحص خلو الكود من الإيموجي:** `0 emojis` عبر جميع الملفات الـ 8 المنشأة والمعدلة.
- **`npm run build` و`npm run lint` بعد التعديل:**
  - **حالة التشغيل:** تعذّر تشغيلهما (Exit code `1` — **لم يُعتبرا ناجحين**).
  - **السبب:** الأمر `npx tsc --noEmit` يفشل لأن الحزمة `typescript` (الأمر `tsc`) غير مثبّتة في `node_modules/.bin/` (الموجود حاليًا هو `playwright` و`playwright-core` فقط)، مع التأكيد أن خطوة A1 لم تعدّل أي ملف TypeScript.

---

## 6. الاختلافات البصرية المرصودة

تمت مقارنة اللقطات الثابتة بالبكسل عبر `<canvas>` داخل Chromium، ومعاينة الصور الناتجة:

| اللقطة | الدقة | البكسلات المختلفة / الإجمالي | النسبة | الحالة |
|---|---|---:|---:|---|
| `l2-s1-correct-360` | 360x640 | `0 / 230400` | `0%` | تطابق تام |
| `l2-s1-idle-390` | 390x844 | `0 / 329160` | `0%` | تطابق تام |
| `l3-s1-correct-360` | 360x640 | `0 / 230400` | `0%` | تطابق تام |
| `l3-s1-idle-320` | 320x568 | `0 / 181760` | `0%` | تطابق تام |
| `g5-lesson1-390` | 390x844 | `0 / 329160` | `0%` | تطابق تام |
| `l1-s1-correct-360` | 360x640 | `1 / 230400` | `0.0004%` | تطابق بصري (بكسل مفرد عابر في توقيت رسم SVG) |
| `l1-s1-idle-320` | 320x568 | `1 / 181760` | `0.0006%` | تطابق بصري (بكسل مفرد عابر) |
| `l1-s1-idle-1280` | 1280x800 | `1 / 1024000` | `0.0001%` | تطابق بصري (بكسل مفرد عابر) |

**تطابق DOM:** متطابق حرفيًا (`100% identical SVG strings & ARIA/data attributes`) في جميع الأيقونات والسمات بين ما قبل التعديل وما بعده.

---

## 7. الأخطاء التي ظهرت وكيف عولجت

- لم تظهر أي أخطاء تشغيل أو أخطاء JavaScript أو 404 خلال أي مرحلة من مراحل الترحيل الأربع.
- فشل أمر `npx tsc --noEmit` (`npm run build` / `npm run lint`) بسبب غياب حزمة `typescript` من `node_modules` المحلية؛ تم توثيقه كما هو بصراحة دون احتسابه نجاحًا، واستُكمل التحقق النحوي الفعلي لملفات JavaScript عبر `node --check`.
- حافظنا عمدًا على عدم إصلاح أخطاء الدرس الثالث الموثقة مسبقًا (مثل `res.hint` وعدم فك الكتم عند ضغط زر النطق) لعزل نتائج إعادة الهيكلة عن إصلاح الأخطاء كما هو مطلوب.

---

## 8. المخاطر المتبقية

1. **استدعاء `getSvgPoint` بدوال مكررة أخرى في الدرس الأول (`slide-05`, `slide-06`, `slide-16`):** تركت خارج نطاق A1 عمدًا، ويمكن توحيدها في خطوة لاحقة.
2. **اعتماد الترتيب الزمني في `index.html`:** يجب أن يبقى وسم `engine-chrome.js` قبل جميع ملفات `js/grade1/` (تم التحقق منه وتأمينه في الترتيب الحالي).
3. **أعطال الدرس الثالث المؤجلة (`G1N123Tracer` contract & `speakBtn` unmute):** لا تزال قائمة كما هي موثقة وتحتاج خطوة إصلاح مخصصة بعد الموافقة.
4. **غياب تبعيات `npm` المحلية (`typescript`, `express`, `tsx`):** يمنع تشغيل `npm run build/lint` و`server.ts` محليًا حتى تُنفذ `npm install` عند الحاجة.

---

## 9. طريقة التراجع عن تغييرات الخطوة A1 فقط (دون المساس بالتعديلات السابقة)

ممنوع استخدام `git reset --hard` أو `git checkout -- js/grade1/`. لاستعادة الملفات الستة التي مسّتها هذه الخطوة فقط إلى حالتها المباشرة قبل التنفيذ مع بقاء جميع تعديلات المستخدم السابقة سليمة تمامًا:

1. **استعادة الملفات الستة من نقطة الاستعادة `pre-step-a1-backup` (أو من `scratch/pre-a1-backup/`):**
   ```powershell
   $backupDir = "C:\Users\user\.gemini\antigravity\brain\e07e2112-281b-4ec8-bbc1-ecab2c79c15b\scratch\pre-a1-backup"
   @(
     "index.html",
     "js/grade1/u0-lesson1/lesson-engine.js",
     "js/grade1/u0-lesson2/lesson-engine.js",
     "js/grade1/u0-lesson2/templates-part1.js",
     "js/grade1/u0-lesson3/lesson-engine.js",
     "js/grade1/u0-lesson3/templates-part1.js"
   ) | ForEach-Object { Copy-Item -Path (Join-Path $backupDir $_) -Destination $_ -Force }
   ```
2. **حذف الملف الجديد للخطوة A1 فقط (واختبار/تقرير A1 عند الرغبة):**
   ```powershell
   Remove-Item -Force "js/grade1/core/engine-chrome.js"
   if ((Get-ChildItem "js/grade1/core" -Force).Count -eq 0) { Remove-Item "js/grade1/core" }
   ```
3. تشغيل `node tests/grade1-baseline.mjs` للتأكد من رجوع خط الأساس `6 / 6 passed`.

---

## 10. نتيجة المرحلة

**نتيجة المرحلة (الخطوة A1):** **`PASS`** (ناجحة بالكامل في النطاق التنفيذي والاختبارات الوظيفية والبصرية وMobile-First/RTL، مع توثيق صريح لتعذّر تشغيل `npm run build` و`npm run lint` بسبب غياب `tsc` في `node_modules/.bin/`).
