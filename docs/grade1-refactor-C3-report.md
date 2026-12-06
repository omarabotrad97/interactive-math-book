# تقرير تنفيذ المرحلة الثانية: الخطوة C3 - توحيد TimerBag لدورة حياة الشرائح والأنشطة

**المراجع المعتمدة:**
- [docs/grade1-engine-audit.md](file:///c:/Dev/BOOK/docs/grade1-engine-audit.md)
- [docs/grade1-refactor-A1-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A1-report.md)
- [docs/grade1-refactor-A2-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A2-report.md)
- [docs/grade1-refactor-A3-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-A3-report.md)
- [docs/grade1-refactor-B1-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-B1-report.md)
- [docs/grade1-refactor-B2-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-B2-report.md)
- [docs/grade1-refactor-C1-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-C1-report.md)
- [docs/grade1-refactor-C2-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-C2-report.md)

**نطاق الخطوة C3:** إنشاء وحدة إدارة المؤقتات والمستمعات المشتركة (`window.G1TimerBag`) في [js/grade1/core/timer-bag.js](file:///c:/Dev/BOOK/js/grade1/core/timer-bag.js)، وتمرير `ctx.timers` عبر محركات الدروس الثلاثة، وتفويض `createTimerBag` في الدرس الثالث ومؤقتات النبض المتداخلة في الدرس الثاني إلى `G1TimerBag` مع الحفاظ الكامل على تنظيف كل شريحة، وتكرارية الإغلاق الآمن، ودون تغيير الفيزياء أو التوقيتات أو ملفات الشرائح الـ 16 في الدرس الأول.

---

## 1. البنية قبل التعديل وبعده

- **قبل C3:**
  - احتفظ الدرس الثالث (`u0-lesson3/templates-part1.js`) بدالة محلية `createTimerBag()` تتابع `setTimeout` و`addCleanup` فقط دون دعم `setInterval` أو `requestAnimationFrame` أو ربط المستمعات التلقائي `on()`.
  - أدار الدرس الثاني مصفوفات يدوية (`pulseTimers`, `spTimers`) للمؤقتات المتداخلة في نبضات الفراشات والطيور وحلقات السلة والملاعق، بينما لم يوفر أي من المحركات الثلاثة حقيبة `ctx.timers` تُغلق تلقائيًا عند تبديل الشريحة أو إغلاق الدرس، كما كانت نداءات `requestAnimationFrame` للتركيز (`L1`, `L2`) وقفل النقر المزدوج `140ms` (`L2`) تعمل دون تتبع إيقاف عند الخروج الفوري.
- **بعد C3:**
  - أُنشئت [js/grade1/core/timer-bag.js](file:///c:/Dev/BOOK/js/grade1/core/timer-bag.js) وتصدّر `window.G1TimerBag` (`{ __isSharedService: true, create }`) مع الدوال: `setTimeout`, `clearTimeout`, `setInterval`, `clearInterval`, `requestAnimationFrame`, `cancelAnimationFrame`, `raf`, `on`, `addEventListener`, `addCleanup`, `add`, `reset`, `clear`, `dispose`, `cleanup`, `isDisposed`, `getStats`.
  - يلتزم التنظيف بترتيب `LIFO` داخل `try/catch` وبخاصية `idempotent` (آمن عند تكرار استدعاء `clear()`/`dispose()` مع منع النداءات المتأخرة بمجرد التصريف `disposed = true`)، كما يمنع العلم الداخلي `draining = true` أي تسجيل متداخل لـ `setTimeout`/`setInterval`/`requestAnimationFrame`/`on()`/`addCleanup()` أثناء تنفيذ `reset()` مع عودة الصلاحية لإعادة الاستخدام فور انتهاء `reset()`.
  - المحركات الثلاثة (`u0-lesson1`, `u0-lesson2`, `u0-lesson3`) تنشئ `activeTimerBag` لكل شريحة وتمرره في `ctx.timers` وتنظفه تلقائيًا بعد `cleanup()` الخاصة بالشريحة عند الانتقال أو الخروج، كما تستخدم `engineTimerBag` لمؤقت التركيز الأولي وقفل `140ms`.
  - فُوّضت `createTimerBag()` في [u0-lesson3/templates-part1.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/templates-part1.js) ومؤقتات `pulseTimers`/`spTimers` في [u0-lesson2/templates-part1.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson2/templates-part1.js) و[u0-lesson2/templates-part2.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson2/templates-part2.js) إلى `G1TimerBag` مع الإبقاء التام على جميع التوقيتات والفيزياء و`cleanup()` الحالية.

---

## 2. الملفات المنشأة والمعدلة

| المسار | الحالة | الغرض |
|---|---|---|
| [js/grade1/core/timer-bag.js](file:///c:/Dev/BOOK/js/grade1/core/timer-bag.js) | جديد | وحدة `window.G1TimerBag` لتتبع وإلغاء `setTimeout`, `setInterval`, `requestAnimationFrame`, `addEventListener`, و`cleanup`. |
| [index.html](file:///c:/Dev/BOOK/index.html) | معدل | تحميل `js/grade1/core/timer-bag.js?v=20261201i` بالمسار النسبي وتحديث لاحقة `?v=20261201i`. |
| [js/grade1/u0-lesson1/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson1/lesson-engine.js) | معدل | تمرير `ctx.timers` وتتبع `focusEntry` rAF وتنظيف `activeTimerBag` و`engineTimerBag` مع `try/catch` (دون لمس ملفات الشرائح الـ 16). |
| [js/grade1/u0-lesson2/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson2/lesson-engine.js) | معدل | تمرير `ctx.timers` وتتبع `focusEntry` rAF ومؤقت قفل `140ms` وتنظيفهما وتصفير القفل عند الخروج. |
| [js/grade1/u0-lesson2/templates-part1.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson2/templates-part1.js) | معدل | ربط مؤقتات `pulseLandedFlowers` عبر `G1TimerBag` + `ctx.timers.addCleanup` دون تغيير الأزمنة (`700ms`, `620ms`). |
| [js/grade1/u0-lesson2/templates-part2.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson2/templates-part2.js) | معدل | ربط مؤقتات الطيور والسلة والملاعق عبر `G1TimerBag` + `ctx.timers.addCleanup` دون تغيير الأزمنة أو الفيزياء. |
| [js/grade1/u0-lesson3/lesson-engine.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/lesson-engine.js) | معدل | تمرير `ctx.timers` وتنظيف `activeTimerBag` عند تبديل الشاشات وعند الإغلاق. |
| [js/grade1/u0-lesson3/templates-part1.js](file:///c:/Dev/BOOK/js/grade1/u0-lesson3/templates-part1.js) | معدل | تفويض `createTimerBag()` إلى `G1TimerBag.create()` مع الحفاظ على التوافق لـ `templates-part2.js` و`A3`. |
| [tests/grade1-timer-bag-c3.mjs](file:///c:/Dev/BOOK/tests/grade1-timer-bag-c3.mjs) | جديد | اختبار `C3` قبل/بعد التعديل للخروج وسط الحركة، التنقل السريع، النداءات المتأخرة، التبديل المتقاطع، و`G1TimerBag`. |
| [docs/grade1-refactor-C3-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-C3-report.md) | جديد | هذا التقرير. |

---

## 3. نتائج الاختبارات والمقارنة البصرية (قبل وبعد التعديل)

### 3.1 قبل التعديل (على نقطة الاستعادة `pre-step-c3-backup`)
- `node tests/grade1-timer-bag-c3.mjs --mode=before`: **`3 / 3 passed`** (`C3_BEFORE_EXIT=0`) مع التقاط 3 لقطات مرجعية للأنشطة والفيزياء في `scratch/c3-visual/before/`.

### 3.2 بعد التعديل (التشغيل الكامل الأخير)
1. **اختبار `C3` المستقل (`node tests/grade1-timer-bag-c3.mjs --mode=after`):** **`4 / 4 passed`** (`C3_TEST=0`):
   - التطابق البصري للأنشطة والفيزياء: `l1-s5-360=0.0022%`, `l2-s12-basket-360=0%`, `l3-s6-fruits-390=0%`.
   - الخروج والتنقل السريع (`L1`, `L2` فراشات وسلة فيزياء, `L3` فواكه وأسهم لوحة المفاتيح): `0` مؤقتات متبقية، `0` حلقات `RAF` متسربة، و`0` نداءات `playStepHop` متأخرة بعد الخروج.
   - التبديل السريع المتقاطع (`L1 -> L2 -> L3 -> Grade 5 Map`) واستدعاء `close()` مرتين متتاليتين لكل درس: تكرارية آمنة بلا أخطاء وعمل خريطة الصف الخامس بنجاح.
   - عقد `G1TimerBag`: تتبع وإلغاء `setTimeout` و`setInterval` و`requestAnimationFrame` و`on(target, event)` و`LIFO cleanup`، وإعادة التهيئة بـ `reset()`، ومنع التسجيل المتداخل لـ `setTimeout`/`setInterval`/`RAF`/`on`/`addCleanup` أثناء `reset()` (`draining`) مع بقاء إعادة الاستخدام صالحة بعد انتهاء `reset()`، والتكرارية الآمنة لـ `clear()`/`dispose()`، ومنع النداءات بعد التصريف.
2. **حزم المراحل السابقة والأساس:**
   - `node tests/grade1-baseline.mjs`: **`6 / 6 passed`** (`BASELINE=0`)
   - `node tests/grade1-chrome-a1.mjs --mode=after`: **`PASS`** (`A1=0`؛ أقصى فرق بصري `0.0004%`)
   - `node tests/grade1-digit-tracer-a2.mjs`: **`7 / 7 passed`** (`A2=0`)
   - `node tests/grade1-lifecycle-a3.mjs`: **`6 / 6 passed`** (`A3=0`)
   - `node tests/grade1-audio-b1.mjs`: **`7 / 7 passed`** (`B1=0`)
   - `node tests/grade1-digit-tracer-b2.mjs --mode=after`: **`6 / 6 passed`** (`B2=0`)
   - `node tests/grade1-topbar-c1.mjs --mode=after`: **`6 / 6 passed`** (`C1=0`)
   - `node tests/grade1-feedback-c2.mjs --mode=after`: **`5 / 5 passed`** (`C2=0`)
3. **البناء والتنسيق والجوال والرموز:**
   - `npm run build` و`npm run lint`: **`BUILD=0`**, **`LINT=0`**.
   - `verify_mobile_rtl.mjs` على `g1_u0_l1` و`g1_u0_l2` و`g1_u0_l3`: **`RTL_g1_u0_l1=0`, `RTL_g1_u0_l2=0`, `RTL_g1_u0_l3=0`**.
   - `node --check` و`check_no_emoji.py`: نجاح على الملفات الثمانية (`C3_NODE_CHECK=0`, `C3_EMOJI=0`).

---

## 4. المخاطر والتراجع الآمن عن C3 فقط

- **الملاحظات:** تظل حلقات `RAF` الفيزيائية الداخلية في شرائح الدرس 1 (`slide-05`/`06`/`16`) وقوالب الدرسين 2 و3 تدار أيضًا بدوال الإلغاء المباشرة داخل دوال التنظيف الخاصة بها مع بقاء دعمها بالكامل؛ ويمكن في الدروس المستقبلية استخدام `ctx.timers.requestAnimationFrame` مباشرة.
- **التراجع الآمن عن C3 فقط (من `c:\Dev\BOOK`):**
  ```powershell
  $backupDir = "C:\Users\user\.gemini\antigravity\brain\da0a4134-04e8-4e8d-952d-593827c49c34\scratch\pre-c3-backup"
  @("index.html","js/grade1/u0-lesson1/lesson-engine.js","js/grade1/u0-lesson2/lesson-engine.js","js/grade1/u0-lesson3/lesson-engine.js","js/grade1/u0-lesson2/templates-part1.js","js/grade1/u0-lesson2/templates-part2.js","js/grade1/u0-lesson3/templates-part1.js") | ForEach-Object { Copy-Item (Join-Path $backupDir $_) $_ -Force }
  Remove-Item -Force "js/grade1/core/timer-bag.js", "tests/grade1-timer-bag-c3.mjs", "docs/grade1-refactor-C3-report.md"
  ```

---

## 5. النتيجة النهائية للخطوة C3

- **حالة التشغيل على الكود النهائي لـ C3:** اجتاز `timer-bag.js` و`tests/grade1-timer-bag-c3.mjs` وجميع حزم `baseline` (`6/6`), `A1` (`PASS` بأقصى فرق `0.0006%`), `A2` (`7/7`), `A3` (`6/6`), `B1` (`7/7`), `B2` (`6/6`), `C1` (`6/6`), `C2` (`5/5`), `npm run build` (`0`), `npm run lint` (`0`), و`verify_mobile_rtl.mjs` (`RTL=0` للدروس الثلاثة) بعد آخر تعديل على الكود المصدري.
- **الحالة:** **`PASS`** (جاهز للانتقال تلقائيًا إلى `D1`).
