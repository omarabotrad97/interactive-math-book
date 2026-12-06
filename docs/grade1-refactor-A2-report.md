# تقرير تنفيذ المرحلة الثانية — الخطوة A2: إصلاح عقد أداة كتابة الأرقام `DigitTracer`

**المرجعان المعتمدان:**
- [docs/grade1-engine-audit.md](file:///c:/Dev/BOOK/docs/grade1-engine-audit.md)
- [docs/grade1-refactor-A1-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A1-report.md)

**نطاق الخطوة A2:** إصلاح عدم توافق الدرس الثالث «العددان: 4، 5» مع العقد البرمجي الفعلي لأداة كتابة الأرقام المشتركة `G1N123Tracer` (`js/grade1/u0-lesson2/digit-tracer.js`) دون تعديل التصميم أو الرسومات أو الأنيميشن أو خوارزمية تقييم الكتابة أو التأثير على الدرس الثاني أو الصف الخامس.

---

## 1. ملخص العقد الفعلي لأداة `DigitTracer` (`js/grade1/u0-lesson2/digit-tracer.js`)

بعد فحص [digit-tracer.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson2/digit-tracer.js) بالكامل (`589` سطرًا)، تبيّن العقد الحقيقي التالي:

- **الدوال المُصدّرة من `G1N123Tracer.mount(container, options)` (`L574-583`):**
  - `evaluate()` — تقييم المسارات المرسومة.
  - `clear()` — مسح المسارات وإخفاء طبقة المقارنة وإعادة `data-status="idle"` وإطلاق `onStrokeChange`.
  - `playDemo()` — تشغيل حركة النقطة المضيئة (`firefly`) على المسار المعياري للرقم.
  - `showComparisonModel()` — إظهار طبقة النموذج الأزرق للمقارنة البصرية (`opacity="1"`).
  - `getUsedHelp()` — تُرجع `boolean` (`usedHelp || keyboardAssisted`)، وتصبح `true` عند استخدام زر المساعدة `"إظهار الدليل"` في المستوى المستقل `independent`.
  - `cleanup()` — تنظيف المؤقتات وإزالة مستمعي أحداث SVG (ولا توجد دالة باسم `destroy()` في الأداة).
- **حدث تغيير الكتابة `onStrokeChange(info)` (`L231-236`):**
  - يمرّر كائنًا: `{ hasInk: boolean, strokeCount: number }` حيث `hasInk = getTotalDrawnLength() >= 14`.
  - عند اللمس العابر أو النقرة القصيرة أقل من `14` وحدة viewBox، يصبح `strokeCount >= 1` بينما يظل `hasInk === false`.
  - عند استدعاء `clear()`، يرسل `{ hasInk: false, strokeCount: 0 }`.
- **مخرجات `evaluate()` (`L412-563`):**
  - **عند الفشل (`ok: false`):** يرجع `{ ok: false, reason, message }` حيث قيم `reason` الفعلية هي فقط:
    - `too_short`: لمس أو خط قصير جدًا (`allPts.length < 4 || totalLen < Math.min(55, minLen * 0.45)`).
    - `too_small`: خط صغير في المستوى `independent` دون دليل (`spanY < 58 || (digit > 1 && spanX < 28)`).
    - `off_track`: الخروج عن الممر المعياري للمسار المنقط.
    - `missing_stroke`: في الرقمين `4` و`5`، إتمام أحد جزئي الرقم ونسيان الجزء الثاني.
    - `incomplete`: بدء المسار داخل الممر مع عدم إكمال نقاط التحقق أو الطول المطلوب.
    - `wrong_start`: عدم البدء من نقطة البداية (الأرقام `1`–`3`).
  - **عند النجاح (`ok: true`):** يرجع `{ ok: true, honestPractice, usedHelp, message }`، مع إظهار `showComparisonModel()` تلقائيًا في المستوى `independent` غير المساعد.

---

## 2. مواضع الاستخدام الخاطئ المكتشفة وأسبابها البرمجية

رُصد الخلل في **أربعة قوالب** تغطي **جميع أنشطة الكتابة الثمانية** في الدرس الثالث (`S3` و`S4` في الجزء الأول، و`S6` و`S7` و`S8` و`S9` و`S10` و`S11` في الجزء الثاني):

| # | الموضع (قبل الإصلاح) | الشاشات المتأثرة | العطل المكتشف والسبب البرمجي |
|---|---|---|---|
| 1 | `u0-lesson3/templates-part1.js:758-765` | `S3` (العدد 4 · السيارات)، `S4` (العدد 5 · الدببة) | `disabled: count === 0` تقارن كائن `{ hasInk, strokeCount }` بالرقم `0` فتعطي `false` دائمًا، ما يفعّل زر التحقق عند اللمسة الأولى ولا يعطّله عند المسح؛ وقراءة `res.hint` (`undefined`) تترك شريط التغذية فارغًا؛ واختبار `res.reason === 'missed_waypoints'` غير المدعوم يعطل تشغيل التوجيه الحركي عند نقص المسار؛ واستدعاء `showComparisonModel()` بشكل موحد على كل خطأ حتى اللمسة القصيرة؛ وعدم التحقق من `typeof activeTracer.getUsedHelp === 'function'` أو حفظ `usedHelp` عند المغادرة أثناء الكتابة. |
| 2 | `u0-lesson3/templates-part2.js:535-588` | `S6` (الفراولة 4)، `S7` (الأناناس 5)، `S8` (العنب 4) — 3 مستويات لكل شاشة | نفس مقارنة `count === 0` الخاطئة؛ ونفس `res.hint` (`undefined`)؛ ونفس `missed_waypoints`؛ إضافة إلى أن زر `"حاول مجددًا"` ينفّذ `activeTracer.clear()` فقط دون إعادة ضبط نص التغذية إلى الوضع الهادئ `idle`؛ وفقدان علامة `usedHelp` عند استخدام زر `"إظهار الدليل"` في المستوى الثالث ثم مغادرة الشريحة أو إعادة تحميل الصفحة قبل الإكمال. |
| 3 | `u0-lesson3/templates-part2.js:933-967` | `S9` (الحس العددي · التفاح على الأوراق — العدد 5) | نفس أخطاء `count === 0` و`res.hint` و`missed_waypoints`، وبقاء شريط التغذية في حالة `hint` بعد الضغط على `"حاول مجددًا"`, وعدم حفظ `usedHelp` إذا غادر الطالب منتصف الكتابة. |
| 4 | `u0-lesson3/templates-part2.js:1424-1471` | `S10` (النشاط المنزلي · المجموعة 4)، `S11` (النشاط المنزلي · المجموعة 5) | نفس أخطاء `count === 0` و`res.hint` و`missed_waypoints`؛ إضافة إلى عدم وجود حارس `writeSolved` في `S10` (التي يظل لوح الكتابة فيها ظاهرًا بعد النجاح)، ما قد يعيد زر `"المجموعة الثانية (5)"` إلى زر `"تحقّق من الكتابة"` معطّلًا لو مسح الطالب أو لمس اللوح بعد اجتياز النشاط. |

---

## 3. الكود قبل الإصلاح وبعده

### 3.1 طبقة العقد المشتركة في [js/grade1/u0-lesson3/templates-part1.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/templates-part1.js)

أُضيفت أربع دوال مساعدة مشتركة في `G1N45Templates1` (لتستفيد منها شاشات الجزء الأول والثاني دون تكرار):
- `hasTracerInk(strokeInfo)` — تفحص `Boolean(strokeInfo.hasInk)` عند استقبال كائن `{ hasInk, strokeCount }`.
- `didTracerUseHelp(tracer, res)` — تفحص `tracer && typeof tracer.getUsedHelp === 'function' && tracer.getUsedHelp()` أولًا ثم `Boolean(res && typeof res === 'object' && res.usedHelp)` دون افتراض وجوده مسبقًا.
- `resolveTracerFeedback(res, digit, tier)` — تقرأ `res.message` وتتحقق من خلوه من `undefined` و`null` والفراغ والرسائل التقنية غير العربية، مع رسالة عربية تربوية احتياطية عند تعذر صلاحية الرسالة فقط.
- `handleTracerFailure(ctx, tracer, res, opts)` — تربط كل سبب خطأ حقيقي بتوجيهه التربوي المناسب دون تعميم مساعدة واحدة على جميع الأخطاء.

#### الكود قبل الإصلاح (مثال `S3/S4` في `templates-part1.js:755-799` والمماثل في `templates-part2.js`):
```js
activeTracer = G1N123Tracer.mount(host, {
  digit: targetCount,
  tier: 'guided',
  onStrokeChange: (count) => {
    ctx.setPrimaryAction({
      mode: 'check',
      label: 'تحقّق من الكتابة',
      disabled: count === 0,
      onClick: evaluateTrace
    });
  }
});
// ...
if (res.ok) {
  if (activeTracer.getUsedHelp()) usedHelp = true;
  ctx.markSlideCompleted({ independent: !usedHelp, assisted: usedHelp });
  // ...
} else {
  ctx.playHint();
  if (res.reason === 'too_short' || res.reason === 'missed_waypoints') {
    activeTracer.playDemo();
  }
  activeTracer.showComparisonModel();
  ctx.setFeedback('hint', res.hint, { speak: true });
  ctx.setPrimaryAction({
    mode: 'retry',
    label: 'حاول مجددًا',
    disabled: false,
    onClick: () => {
      activeTracer.clear();
      ctx.setFeedback('idle', 'ابدأ من النقطة الزرقاء وتتبّع الخط المنقّط.');
    }
  });
}
```

#### الكود بعد الإصلاح (`templates-part1.js` و`templates-part2.js`):
```js
activeTracer = G1N123Tracer.mount(host, {
  digit: targetCount,
  tier,
  onStrokeChange(info) {
    if (writeSolved) return;
    setWriteCheckAction(!P1().hasTracerInk(info));
  },
  onHelpToggle() {
    markUsedHelp();
  }
});
// ...
if (res && res.ok) {
  writeSolved = true;
  if (P1().didTracerUseHelp(activeTracer, res)) markUsedHelp();
  ctx.markSlideCompleted({ independent: !usedHelp, assisted: usedHelp });
  // ...
} else {
  P1().handleTracerFailure(ctx, activeTracer, res, {
    digit: targetCount,
    tier,
    onResetCheck: () => setWriteCheckAction(true)
  });
}
```

### 3.2 خريطة التوجيه التربوي حسب سبب الخطأ (`res.reason`)

| سبب الخطأ (`res.reason`) | الإجراء البصري/الحركي الفوري | سلوك زر «حاول مجددًا» | المبرر التربوي |
|---|---|---|---|
| `too_short` | `playDemo()` فقط (دون `showComparisonModel`) | `clear()` + تذكير بإتمام الخط دون توقف مبكر | الطفل لم يرسم رقمًا كاملًا بعد للمقارنة، ويحتاج مشاهدة حركة البدء والسير. |
| `too_small` | `showComparisonModel()` فقط (دون `playDemo`) | `clear()` + تذكير بالكتابة بين السطر العلوي والسفلي | يخص المستوى المستقل؛ الطفل يعرف الشكل ويحتاج مرجع الحجم فقط. |
| `wrong_start` | `playDemo()` فقط (دون `showComparisonModel`) | `clear()` + تذكير بالبدء من النقطة الزرقاء | توجيه انتباه الطفل لنقطة البداية واتجاه السهم. |
| `missing_stroke` | `showComparisonModel()` فقط (دون `playDemo`) | `clear()` + تذكير بجزئي العدد `4` أو `5` | يبرز للطفل الجزء الناقص بوضوح بجانب ما رسمه بالفعل. |
| `off_track` | `showComparisonModel()` فورًا | `clear()` + `playDemo()` (في `guided`/`faded`) | يكشف موضع الابتعاد عن المسار أولًا، ثم يعرض الحركة الصحيحة عند الإعادة. |
| `incomplete` | `showComparisonModel()` + `playDemo()` معًا | `clear()` + تذكير بإكمال المسار حتى النهاية | البديل الحقيقي الدقيق لـ `missed_waypoints`: يُري ما تبقّى من المسار ويكمل حركته. |

---

## 4. الملفات المعدلة والمنشأة

- [js/grade1/u0-lesson3/templates-part1.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/templates-part1.js) — إضافة دوال عقد `DigitTracer` المشتركة (`hasTracerInk`, `didTracerUseHelp`, `resolveTracerFeedback`, `handleTracerFailure`)، وإصلاح نشاط الكتابة في `S3` و`S4` وتنظيف `activeTracer` عند إتمام الخطوة وحفظ `usedHelp` أثناء المحاولة غير المكتملة.
- [js/grade1/u0-lesson3/templates-part2.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/templates-part2.js) — إصلاح جميع أنشطة الكتابة في `S6–S8` (`createFruitCrateWriteScreen`) و`S9` (`createAppleSheetsScreen`) و`S10–S11` (`createHomeSetTrayScreen`) بما يشمل حارس `writeSolved` في `S10`.
- [index.html](file:///c:/Dev/BOOK/index.html) — تحديث معامل الإصدار إلى `?v=20261201b` لملفي `u0-lesson3/templates-part1.js` و`u0-lesson3/templates-part2.js` فقط.
- [tests/grade1-baseline.mjs](file:///c:/Dev/BOOK/tests/grade1-baseline.mjs) — تحديث فحص `DigitTracer` للدرس الثالث في `L3 Screen 3` ليتحقق من بقاء الزر معطلًا بعد اللمسة العابرة (`btnDisabledAfterTap=true`) ثم ظهور رسالة عربية صالحة بعد رسم خط قصير (`too_short`)، مع إبقاء ملاحظة كتم الصوت دون تغيير خارج نطاق A2.
- [tests/grade1-digit-tracer-a2.mjs](file:///c:/Dev/BOOK/tests/grade1-digit-tracer-a2.mjs) — اختبار جديد مستقل يغطي الحالات الـ 14 المطلوبة عبر الشاشات الثماني كلها للرقمين `4` و`5` والدرس الثاني (`1`–`3`) والمقاسات الخمسة باللمس والفأرة.
- [docs/grade1-refactor-A2-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A2-report.md) — هذا التقرير.
- **نقطة الاستعادة المستقلة:** الوسم `pre-step-a2-backup` (`044a0f292a4ff2619c64f6faf439cc4bf0c15bf6`) + نسخ احتياطية مطابقة بالبايت في `scratch/pre-a2-backup/`.
- **نطاق الحماية:** لم يُعدّل أي ملف في `u0-lesson1` أو `u0-lesson2` (بما فيها `digit-tracer.js`) أو `js/core/` أو `js/lesson1..5/` أو `js/u2-lesson1/` أو `styles/` أو `server.ts`.

---

## 5. نتائج الاختبارات قبل الإصلاح وبعده

### 5.1 قبل الإصلاح (على حالة `pre-step-a2-backup`)
- **`node tests/grade1-baseline.mjs`:** **`Summary: 6 / 6 passed`** مع تسجيل العطل المسبق: `btnDisabledAfterTap=false, shortStrokeFeedback=""`.
- **`node tests/grade1-chrome-a1.mjs --mode=after`:** **`PASS`** (`0` أخطاء، تطابق DOM وSVG 100%).
- **`node tests/grade1-digit-tracer-a2.mjs --capture=before`:** **`A2 Summary: 2 / 7 passed`** (فشل موثق كما هو متوقع):
  - فشل `L3 Screen 3`: `Case 2a (touch tap): Check button must remain disabled on tap without stroke (false !== true)`.
  - فشل `L3 Screen 4`: زر التحقق لم يبقَ معطلًا بعد اللمس (`false !== true`).
  - فشل `L3 Screens 6, 7, 8`: زر التحقق لم يبقَ معطلًا بعد اللمس (`false !== true`).
  - فشل `L3 Screens 9, 10, 11`: زر التحقق لم يبقَ معطلًا بعد اللمس (`false !== true`).
  - فشل `L3 Lifecycle`: ضياع حالة المساعدة بعد الضغط على «إظهار الدليل» والمغادرة وإعادة التحميل (`actual: 'completed_independent', expected: 'completed_assisted'`).
  - نجح `L3 DigitTracer Mobile & Desktop Layout` و`Lesson 2 non-regression (1, 2, 3)`.

### 5.2 بعد الإصلاح
- **الفحص النحوي (`node --check`):** نجح (Exit code `0`) للملفات المعدلة والاختبارات (`u0-lesson3/templates-part1.js`, `u0-lesson3/templates-part2.js`, `tests/grade1-baseline.mjs`, `tests/grade1-digit-tracer-a2.mjs`).
- **`node tests/grade1-digit-tracer-a2.mjs --capture=after`:** **`A2 Summary: 7 / 7 passed`** (صفر أخطاء `pageerror`/`console.error` وصفر `404`):
  1. `PASS: L3 Screen 3 (Digit 4 guided): open/tap/short/off_track/missing_stroke/incomplete/clear/retry/pass via touch & mouse`
  2. `PASS: L3 Screen 4 (Digit 5 guided): missing_stroke(5), valid stroke, assisted counting -> completed_assisted`
  3. `PASS: L3 Screens 6, 7, 8 (3 tiers each): independent, too_small, help button -> completed_assisted, full pass`
  4. `PASS: L3 Screens 9, 10, 11: faded writing, post-pass S10 guard, replay preserves completed_independent`
  5. `PASS: L3 Lifecycle: leave mid-writing, return, reload, rapid nav across all writing slides, assisted-replay preservation`
  6. `PASS: L3 DigitTracer Mobile & Desktop Layout (320x568, 360x640, 390x844, 768x1024, 1280x800)`
  7. `PASS: Lesson 2 non-regression: Digits 1, 2, 3 (Shells S4, S5, S6) work identically`
- **`node tests/grade1-baseline.mjs`:** **`Summary: 6 / 6 passed`** — ملاحظة الدرس 3 المحدثة: `btnDisabledAfterTap=true, shortStrokeFeedback="مرّر قلمك على طول مسار العدد من النقطة الزرقاء إلى النهاية.", mutedAfterSpeakClick=true (was true)`.
- **`node tests/grade1-chrome-a1.mjs --mode=after`:** **`PASS`** — مطابقة DOM/SVG/ARIA بنسبة 100% ومطابقة بصرية (`0` بكسل اختلاف في 7 لقطات و`1/1024000` بكسل عابر في `l1-s1-idle-1280`).
- **تدقيق Mobile-First & RTL (`verify_mobile_rtl.mjs` على `http://127.0.0.1:4173/index.html?view=g1_u0_l3`):** نجحت جميع المقاسات الستة (`320x568`, `360x640`, `375x667`, `390x844`, `768x1024`, `1280x800`) بنتيجة: `rtlOk: true`, `overflowPx: 0`, `smallTargetsCount: 0`, `occludedCount: 0`, `errors: []`.
- **فحص الإيموجي:** `0 emojis` في جميع الملفات المعدّلة والجديدة الخمسة.
- **`npm run build` و`npm run lint` (`npx tsc --noEmit`):** تعذر تشغيلهما (Exit code `1` — **لم يُعتبرا ناجحين**)، لأن الحزمة `typescript` غير مثبتة في `node_modules/.bin/` (الموجود محليًا `playwright` و`playwright-core` و`axe-core` فقط)، ولم تُمسّ أي ملفات TypeScript في خطوة A2.

---

## 6. نتائج اختبار الأرقام 1–5

| الرقم | الدرس والشاشات المختبرة | المستويات المختبرة | حالات الخطأ والنجاح المختبرة | النتيجة |
|---|---|---|---|---|
| **1** | الدرس 2 — `S4` (صدفة واحدة) | `guided` | فتح دون رسم (معطل)، لمس عابر (معطل)، رسم صحيح بالفأرة | **PASS** |
| **2** | الدرس 2 — `S5` (صدفتان) | `guided` | فتح دون رسم (معطل)، لمس عابر (معطل)، رسم صحيح باللمس | **PASS** |
| **3** | الدرس 2 — `S6` (ثلاث أصداف) | `guided` | فتح دون رسم (معطل)، لمس عابر (معطل)، رسم صحيح بالفأرة | **PASS** |
| **4** | الدرس 3 — `S3` (السيارات)، `S6` (الفراولة ×3)، `S8` (العنب ×3)، `S10` (المجموعة 1) | `guided`, `faded`, `independent` | لمس عابر، `too_short`, `too_small`, `off_track`, `missing_stroke`, `incomplete`, مسح، إعادة، دليل، إكمال مستقل/مساعد، حفظ بعد الإكمال في `S10` | **PASS** |
| **5** | الدرس 3 — `S4` (الدببة)، `S7` (الأناناس ×3)، `S9` (التفاح على الأوراق)، `S11` (المجموعة 2) | `guided`, `faded`, `independent` | لمس عابر، `too_short`, `off_track`, `missing_stroke` (الشرطة العلوية)، مسح، إعادة، إكمال مستقل/مساعد، إعادة التمرين بمساعدة مع الحفاظ على الإتقان المستقل | **PASS** |

---

## 7. طريقة التحقق من الإنجاز المستقل والمساعد

1. **التحقق من الاستخدام الفعلي للأداة (`didTracerUseHelp`):** يفحص `typeof activeTracer.getUsedHelp === 'function' && activeTracer.getUsedHelp()` أولًا، ثم يفحص `res && typeof res === 'object' && res.usedHelp` دون افتراض وجوده.
2. **التثبت أثناء التنقل قبل الإكمال:** عند تفعيل المساعدة عبر زر «إظهار الدليل» (`onHelpToggle`) أو تكرار الخطأ في الخطوة السابقة للكتابة، تُحدَّث `usedHelp = true` وتُحفظ في `data.usedHelp` (بشرط ألا تكون الشريحة قد سجلت مسبقًا `completed_independent`)؛ فإذا غادر الطالب الشريحة وعاد أو أعاد تحميل الصفحة ثم أكمل الكتابة، يُسجَّل الإنجاز بصيغة `completed_assisted` (`assisted: true`, `independent: false`).
3. **التجربة المعيارية على `S6` (الفراولة):** عند إكمال المستويات الثلاثة مع الضغط على «إظهار الدليل» في المستوى الثالث، سُجِّل `status: "completed_assisted"`. وعند إكمال `S7` و`S8` و`S3` و`S9` و`S10` دون مساعدة، سُجِّل `status: "completed_independent"`.
4. **حماية الإنجاز المستقل السابق عند الإعادة بمساعدة:** أُكملت `S11` بشكل مستقل (`completed_independent`)، ثم أُعيدت عبر زر «تكوين مجموعة أخرى» مع افتعال أخطاء في الصينية حتى تفعيل المساعدة ثم إكمال الكتابة؛ وبفضل حماية `wasIndependent` في `u0-lesson3/lesson-engine.js:312-320` وعدم تلوث السجل، بقيت النتيجة `status: "completed_independent"`, `independent: true`, `assisted: false`.

---

## 8. صور قبل وبعد للأنشطة المتأثرة

حُفظت لقطات المتصفح الحقيقية للمقارنة في مجلد المسودة (خارج ملفات المستودع المتتبعة):
- `C:\Users\user\.gemini\antigravity\brain\da0a4134-04e8-4e8d-952d-593827c49c34\scratch\a2-visual\before\`
- `C:\Users\user\.gemini\antigravity\brain\da0a4134-04e8-4e8d-952d-593827c49c34\scratch\a2-visual\after\`

| اللقطة | ما ظهر قبل الإصلاح (`before`) | ما ظهر بعد الإصلاح (`after`) |
|---|---|---|
| `s3-after-tap.png` | زر «تحقّق من الكتابة» مفعّل بالأخضر رغم وجود نقطة لمس واحدة دون مسار | زر «تحقّق من الكتابة» يبقى معطلًا ومبهتًا حتى يُرسم مسار فعلي (`>= 14` وحدة) |
| `s3-short-stroke-hint.png` | شريط التغذية الراجعة يظهر بأيقونة `(!)` ونص فارغ تمامًا، مع فرض طبقة المقارنة | ظهور النص العربي الصحيح (`مرّر قلمك على طول مسار العدد...`) وتشغيل النقطة المضيئة فقط |
| `s3-off-track-hint.png` | (مقارنة إضافية) | ظهور نص `off_track` مع طبقة المقارنة الزرقاء لإظهار موضع الانحراف |
| `s6-tier3-too-small-hint.png` | شريط التغذية فارغ تمامًا بعد كتابة رقم صغير في المستوى المستقل | ظهور رسالة `too_small` (`اكتب العدد بحجم واضح بين السطر العلوي والسطر السفلي.`) مع طبقة المقارنة |
| `s9-short-stroke-hint.png` | شريط التغذية فارغ تمامًا في نشاط التفاح على الأوراق | ظهور رسالة `too_short` العربية مع حركة النقطة المضيئة |
| `s10-missing-stroke-hint.png` | شريط التغذية فارغ تمامًا عند نسيان العمود الثاني للعدد 4 | ظهور رسالة `missing_stroke` (`أكمل الخط العمودي الثاني للعدد 4 حتى يكتمل شكله.`) مع طبقة المقارنة |
| `s6-hint-320x568.png` و`s6-hint-390x844.png` | — | تخطيط متزن دون فيض أفقي (`0px`) ودون تداخل بين اللوح وأزرار الأدوات والتغذية والزر الرئيسي |

---

## 9. المخاطر المتبقية (خارج نطاق الخطوة A2)

1. **مشكلة كتم الصوت وحفظ التقدم في `u0-lesson3/lesson-engine.js`:** لا تزال كما هي حسب قيود A2 (زر «اسمع» لا يفك الكتم تلقائيًا، و`close()` لا تستدعي `persistState`) ومؤجلة للخطوة المخصصة لها.
2. **نقل `DigitTracer` إلى مجلد مشترك (`js/grade1/core/`):** لا يزال الملف في موضعه الأصلي `js/grade1/u0-lesson2/digit-tracer.js` التزامًا بقيود A2.
3. **غياب تبعيات `npm` المحلية (`typescript`, `express`, `tsx`):** يمنع تشغيل `npm run build/lint` و`server.ts` محليًا، بينما يعمل التطبيق الساكن عبر الخادم المحلي المفتوح على `http://127.0.0.1:4173`.

---

## 10. طريقة التراجع عن تغييرات A2 فقط (دون المساس بتعديلات A1 أو التعديلات السابقة)

ممنوع استخدام `git reset --hard` أو `git checkout -- js/grade1/`. للتراجع عن خطوة A2 وحدها:

1. **استعادة الملفات الأربعة المعدّلة من نقطة الاستعادة `pre-step-a2-backup` (أو من `scratch/pre-a2-backup/`):**
   ```powershell
   $backupDir = "C:\Users\user\.gemini\antigravity\brain\da0a4134-04e8-4e8d-952d-593827c49c34\scratch\pre-a2-backup"
   @(
     "index.html",
     "js/grade1/u0-lesson3/templates-part1.js",
     "js/grade1/u0-lesson3/templates-part2.js",
     "tests/grade1-baseline.mjs"
   ) | ForEach-Object { Copy-Item -Path (Join-Path $backupDir $_) -Destination $_ -Force }
   ```
2. **حذف ملفات خطوة A2 الجديدة عند الرغبة:**
   ```powershell
   Remove-Item -Force "tests/grade1-digit-tracer-a2.mjs", "docs/grade1-refactor-A2-report.md"
   ```
3. التحقق من عودة A1 سليمة عبر `node tests/grade1-chrome-a1.mjs --mode=after`.

---

## 11. نتيجة المرحلة

**نتيجة المرحلة (الخطوة A2):** **`PASS`** (نجحت جميع اختبارات `grade1-digit-tracer-a2.mjs` الـ 7، و`grade1-baseline.mjs` الـ 6، و`grade1-chrome-a1.mjs`، وفحوصات الهواتف والحاسوب عبر المقاسات الخمسة والستة دون أخطاء، مع توثيق تعذّر تشغيل `npm run build`/`lint` لعدم تثبيت `typescript` في `node_modules`).
