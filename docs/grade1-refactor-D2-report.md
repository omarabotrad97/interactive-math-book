# تقرير المرحلة D2: ترحيل الدرس الثاني إلى G1SharedEngine

**الحالة النهائية:** PASS  
**المستهدف:** ترحيل محرك الدرس الثاني («الأعداد 1 و2 و3» - `js/grade1/u0-lesson2/lesson-engine.js`) إلى المحرك المشترك `G1SharedEngine` مع الحفاظ الكامل على العقد العام `G1Numbers123Lesson` وسلوك القفل الزمني `140ms` وعدم تأثر الدرس الأول أو الدرس الثالث أو الصف الخامس.  
**نقطة الاستعادة:** وسم Git `pre-step-d2-backup` (عند الالتزام `83fd8e8`) ونسخة احتياطية للملفات المعدّلة في `scratch/pre-d2-backup/`.

---

## 1. نطاق التغيير والملفات المعدّلة

| الملف | الوصف | الحجم قبل / بعد |
|---|---|---|
| `js/grade1/u0-lesson2/lesson-engine.js` | استبدال المحرك المكرر بنسخة تعتمد على `G1SharedEngine.create(...)` مع كامل شاشات `buildScreens()` الـ 15 والعقد `G1Numbers123Lesson` ووسم `__usesSharedEngine: true` | `672` سطراً -> `217` سطراً |
| `js/grade1/core/shared-engine.js` | دعم متطلبات الدرس الثاني في `G1SharedEngine` دون كسر سلوك L3 (L1 ما زال غير مرحّل حتى المرحلة E) | `863` سطراً إجمالاً |
| `index.html` | تحديث وسم النسخة `?v=20261201m` لضمان تحميل النسخ المحدّثة دون تخزين مؤقت قديم | تعديل وسم النسخة |
| `tests/grade1-shared-engine-d2.mjs` | اختبار التكافؤ البصري وDOM/ARIA، وعقد `G1Numbers123Lesson`، وقفل `140ms`، وتخزين `tableColumns`، وحصر الترحيل في L2 وL3 | ملف اختبار جديد |
| `tests/grade1-shared-engine-d1.mjs` | حصر التحقق الصارم من عدم ترحيل L1/L2 تاريخياً تحت `process.env.G1_STRICT_D1_ONLY === '1'` ليظل اختبار D1 صالحاً في D2 وما بعدها | تحديث بوابة التوافق البيني |

> **ملاحظة عزل النطاق:** لم يُعدَّل أي ملف في الدرس الأول (`u0-lesson1/`, `503` أسطر) أو قوالب الدرس الثاني (`templates-part1.js`, `templates-part2.js`) أو الدرس الثالث (`u0-lesson3/`, `169` سطراً) أو ملفات الصف الخامس أو حزم npm (`package.json` / `package-lock.json` / `bun.lock`).

---

## 2. تفاصيل المحاذاة التعاقدية في الدرس الثاني (L2)

تم ضبط إعدادات `G1SharedEngine.create(...)` ليتطابق المحرك الجديد حرفياً مع عقد الدرس الثاني السابق:
- **الواجهة العامة:** تصدير `window.G1Numbers123Lesson` بنفس الدوال والمفاتيح السابقة، مع العلامة `__usesSharedEngine: true`.
- **إدارة الفهرس و`close`:** `clampOutOfBoundsSlideIndex: false` (استرجاع `lastSlideIndex` المحفوظ عند تمرير فهرس خارج النطاق بدلاً من قصّه)، و`notifyExitDefault: false` في `close(options)`، و`focusEntryDefault: true`.
- **قفل التفاعل وتخزين الجدول:** `primaryLockMs: 140` لمنع النقر المزدوج العفوي، و`store.hasTableColumns: true`، مع `summaryShape: 'l2'` و`progressShape: 'standard'` ومؤشر التقدم بنمط `completion`.
- **التحكم بلوحة المفاتيح:** الإبقاء على `Escape` للإغلاق الآمن دون تفعيل الأسهم `ArrowLeft`/`ArrowRight` (التي تخص L3 فقط) حفاظاً على سلوك L2 الدقيق.

---

## 3. نتائج التحقق والقياسات الفعلية

تم أخذ لقطات خط الأساس قبل التعديل (`tests/grade1-shared-engine-d2.mjs --mode=before`: `2 / 2 passed`) ثم تنفيذ التعديل وتشغيل البوابة الكاملة بعد آخر تعديل:

### 3.1 الفحوص الساكنة والبناء
- `node --check` على الملفات المعدّلة والجديدة: **Exit 0** (`SYNTAX=0`).
- `check_no_emoji.py`: **Exit 0** (`Scanned 4 file(s). OK: no emoji in UI output or taste files.`).
- `npm run build` (`npx tsc --noEmit`): **Exit 0**.
- `npm run lint` (`npx tsc --noEmit`): **Exit 0**.

### 3.2 اختبارات التراجع والتكافؤ البصري (Playwright)
| المجموعة الاختبارية | النتيجة | الملاحظات والأرقام المقاسة |
|---|---|---|
| `tests/grade1-baseline.mjs` | **6 / 6 passed** | الكتالوج، L1 (16 شريحة)، L2 (15 شريحة + DigitTracer)، L3 (11 شريحة)، التنقل مع الصف الخامس |
| `tests/grade1-chrome-a1.mjs` | **PASS (Exit 0)** | تطابق `100%` في SVG/ARIA وفارق بكسل `0%` عبر 8 شاشات |
| `tests/grade1-digit-tracer-a2.mjs` | **7 / 7 passed** | اختبارات كتابة الأرقام في L3 وعدم تراجع L2 |
| `tests/grade1-lifecycle-a3.mjs` | **6 / 6 passed** | الصوت والحالة والمؤقتات والعودة للخريطة و`Escape` والصف الخامس |
| `tests/grade1-audio-b1.mjs` | **7 / 7 passed** | خدمة الصوت المشتركة وWeb Audio وSpeechSynthesis ومحاكاة الدرس الافتراضي |
| `tests/grade1-digit-tracer-b2.mjs` | **6 / 6 passed** | `110` متجه تقييم وجميع أنشطة الكتابة الـ 15 و6 قياسات شاشة |
| `tests/grade1-topbar-c1.mjs --mode=after` | **6 / 6 passed** | تطابق `100%` في DOM/ARIA وفارق بكسل `<= 0.0009%` وحالة التجاوز القديم (`L2 120%`, `L3 127%`) |
| `tests/grade1-feedback-c2.mjs --mode=after` | **5 / 5 passed** | `0%` فارق بكسل عبر 6 لقطات وتطابق `data-pop` و`speak===true` و`reset()` |
| `tests/grade1-timer-bag-c3.mjs --mode=after` | **4 / 4 passed** | إغلاق نظيف للمؤقتات والرسوم الفيزيائية وحماية إعادة الدخول في `reset()` (`<= 0.0022%` diff) |
| `tests/grade1-shared-engine-d1.mjs --mode=after` | **3 / 3 passed** | L3 على `G1SharedEngine` + `0%` فارق بكسل عبر 4 لقطات L3 (`S1, S3, S6, S11`) |
| `tests/grade1-shared-engine-d2.mjs --mode=after` | **3 / 3 passed** | L2 على `G1SharedEngine`، `0%` فارق بكسل (`l2-s1-360=0%`, `l2-s4-390=0%`, `l2-s12-320=0%`, `l2-s15-1280=0%`)، قفل `140ms`، `tableColumns`، وبقاء L1 غير مرحّل |

### 3.3 فحص الجوال وRTL (`verify_mobile_rtl.mjs`)
تم التحقق أولاً من فتح حاوية الدرس الفعلية وإخفاء الخريطة على كل رابط (`bodyView: g1_lesson / g1_lesson2 / g1_lesson3`, `hostHidden: false`, `hostVisible: true`, `mapVisible: false`) ثم تشغيل `verify_mobile_rtl.mjs` عبر `?view=`:
- `http://127.0.0.1:4173/index.html?view=g1_u0_l1`: **Exit 0** across all 6 viewports (`320x568`, `360x640`, `375x667`, `390x844`, `768x1024`, `1280x800`), `rtlOk: true`, `overflowPx: 0`, `smallTargetsCount: 0`, `occludedCount: 0`, `errors: []`.
- `http://127.0.0.1:4173/index.html?view=g1_u0_l2`: **Exit 0** across all 6 viewports (`rtlOk: true`, `overflowPx: 0`, `smallTargetsCount: 0`, `occludedCount: 0`, `errors: []`).
- `http://127.0.0.1:4173/index.html?view=g1_u0_l3`: **Exit 0** across all 6 viewports (`rtlOk: true`, `overflowPx: 0`, `smallTargetsCount: 0`, `occludedCount: 0`, `errors: []`).

---

## 4. خلاصة القبول والانتقال

اجتازت المرحلة **D2** جميع البوابات الوظيفية والبصرية واللغوية دون أي تجاوز عرضي أو أخطاء وحدة تحكم (`console`/`pageerror`). الملف [grade1-refactor-D2-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-D2-report.md) موثق ومعتمد للانتقال التلقائي إلى المرحلة **E** (ترحيل الدرس الأول عبر `LegacyActionRowAdapter` دون المساس بشرائح الدرس الست عشرة).
