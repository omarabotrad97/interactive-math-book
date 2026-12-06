# تقرير المرحلة E: ترحيل الدرس الأول عبر LegacyActionRowAdapter

**الحالة النهائية:** PASS  
**المستهدف:** ترحيل محرك الدرس الأول («الموقع والاتجاه» - `js/grade1/u0-lesson1/lesson-engine.js`) إلى المحرك المشترك `G1SharedEngine` باستخدام `LegacyActionRowAdapter` دون أي تعديل على ملفات الشرائح الست عشرة (`js/grade1/u0-lesson1/slide-*.js`).  
**نقطة الاستعادة:** وسم Git `pre-step-e-backup` (عند الالتزام `ccafae8`) ونسخة احتياطية للملفات قبل التعديل مع بصمات SHA-256 للشرائح الست عشرة في مجلد النسخ الاحتياطي للمرحلة E.

---

## 1. نطاق التغيير والملفات المعدّلة

| الملف | الوصف | القياس / الأثر |
|---|---|---|
| `js/grade1/u0-lesson1/lesson-engine.js` | ترحيل المحرك ليعتمد بالكامل على `G1SharedEngine.create(...)` مع الحفاظ على `APPROVED_SLIDES` الست عشرة وعقد `G1PositionLesson` وإضافة `__usesSharedEngine: true` | `544` سطراً -> `133` سطراً |
| `js/grade1/core/shared-engine.js` | إضافة خيارات التطابق الدقيق للدرس الأول دون تغيير سلوك الدرسين الثاني والثالث (`ctxSpeakNowUpdatesText`, `ctxSpeakAutoAlwaysAuto`, `persistAfterMount`, `hydrateIndexOnProgress`) | `887` سطراً إجمالاً |
| `index.html` | تحديث وسمي الإصدار `shared-engine.js?v=20261201n` و`u0-lesson1/lesson-engine.js?v=20261201n` | تحديث التخزين المؤقت |
| `tests/grade1-shared-engine-e.mjs` | اختبار التكافؤ البصري وDOM/ARIA عبر 5 شرائح، وعقد `G1PositionLesson`، و`LegacyActionRowAdapter`، والشروط التعاقدية الدقيقة الأربعة للدرس الأول | ملف اختبار جديد |
| `tests/grade1-shared-engine-d2.mjs` | حصر قيد عدم ترحيل L1 تاريخياً تحت `process.env.G1_STRICT_D2_ONLY === '1'` ليظل اختبار D2 صالحاً في E وما بعدها | تحديث بوابة التوافق البيني |

> **التحقق من عزل الشرائح:** تطابقت بصمات SHA-256 لجميع ملفات الشرائح الست عشرة (`slide-01-above.js` حتى `slide-16-home-activity.js`) بنسبة `100%` قبل وبعد المرحلة (`L1_SLIDES_UNMODIFIED=16`). كما لم تمس ملفات الدرس الثاني أو الثالث أو الصف الخامس أو حزم npm.

---

## 2. تفاصيل التطابق السلوكي للدرس الأول (L1)

تم إغلاق الفوارق الأربعة الدقيقة بين المحرك المشترك وسلوك L1 الأصلي بصورة مصرح بها في الإعدادات (مع الحفاظ على سلوك L2/L3 دون أي تغيير):
1. **`getProgress()` قبل أول `open()`:** تفعيل `hydrateIndexOnProgress: true` بحيث يعيد `G1PositionLesson.getProgress()` قراءة `completedSlides` و`lastSlideIndex` المقيّد من المخزن حتى قبل استدعاء `open()` أول مرة.
2. **`ctx.speakNow(text)`:** تفعيل `ctxSpeakNowUpdatesText: true` ليحدّث `currentSpeakText` عند تمرير نص، ويعود إلى `currentSpeakText` المخزون عند الاستدعاء دون معامل.
3. **`ctx.speakAuto(text)`:** تفعيل `ctxSpeakAutoAlwaysAuto: true` ليبقى `ctx.speakAuto` دائماً على مسار النطق التلقائي (`speakPromptOnOpen`) ويحترم الكتم وبوابة التشغيل التلقائي حتى عندما تُفتح الشريحة من ضغطة مستخدم (`fromUserGesture: true`).
4. **ترتيب `mount` قبل الحفظ والمزامنة:** تفعيل `persistAfterMount: true` بحيث ينفّذ `screen.mount(ctx)` قبل `persistState(true)` و`syncTopbar()` تماماً كما في محرك L1 الأصلي.

---

## 3. نتائج التحقق والقياسات الفعلية

### 3.1 خط الأساس قبل التعديل
- `tests/grade1-shared-engine-e.mjs --mode=before`: **2 / 2 passed** (`E_BEFORE_EXIT=0`).

### 3.2 الفحوص الساكنة والبناء بعد آخر تعديل
- `node --check` على `shared-engine.js` و`u0-lesson1/lesson-engine.js` و`grade1-shared-engine-d2.mjs` و`grade1-shared-engine-e.mjs`: **Exit 0** (`SYNTAX=0`).
- `check_no_emoji.py`: **Exit 0** (`Scanned 4 file(s). OK: no emoji in UI output or taste files.`).
- التحقق من بصمات ملفات الشرائح: **`L1_SLIDES_UNMODIFIED=16`**.
- `npm run build` (`npx tsc --noEmit`): **Exit 0**.
- `npm run lint` (`npx tsc --noEmit`): **Exit 0**.

### 3.3 اختبارات التراجع والتكافؤ البصري (Playwright)
| المجموعة الاختبارية | النتيجة | الملاحظات والأرقام المقاسة |
|---|---|---|
| `tests/grade1-baseline.mjs` | **6 / 6 passed** | الكتالوج، L1 (16 شريحة)، L2 (15 شريحة)، L3 (11 شريحة)، التنقل مع الصف الخامس |
| `tests/grade1-chrome-a1.mjs` | **PASS (Exit 0)** | تطابق `100%` SVG/ARIA وأقصى فرق بكسل `0.0061%` عبر 8 شاشات |
| `tests/grade1-digit-tracer-a2.mjs` | **7 / 7 passed** | اختبارات كتابة الأرقام في L3 وL2 |
| `tests/grade1-lifecycle-a3.mjs` | **6 / 6 passed** | دورة الحياة والمؤقتات والعودة للخريطة و`Escape` والصف الخامس |
| `tests/grade1-audio-b1.mjs` | **7 / 7 passed** | خدمة الصوت المشتركة وWeb Audio وSpeechSynthesis |
| `tests/grade1-digit-tracer-b2.mjs` | **6 / 6 passed** | `110` متجه تقييم وجميع أنشطة الكتابة الـ 15 |
| `tests/grade1-topbar-c1.mjs --mode=after` | **6 / 6 passed** | أقصى فرق `0.0004%` عبر 6 لقطات وحالات الحدود والتجاوز |
| `tests/grade1-feedback-c2.mjs --mode=after` | **5 / 5 passed** | `0%` فارق بكسل عبر 6 لقطات وتطابق `data-pop` و`speak===true` |
| `tests/grade1-timer-bag-c3.mjs --mode=after` | **4 / 4 passed** | إغلاق المؤقتات وRAF دون تسريب وحماية `reset()` (`0.0004%` max diff) |
| `tests/grade1-shared-engine-d1.mjs --mode=after` | **3 / 3 passed** | L3 على `G1SharedEngine` وفارق بكسل `0%` عبر 4 لقطات |
| `tests/grade1-shared-engine-d2.mjs --mode=after` | **3 / 3 passed** | L2 على `G1SharedEngine` وفارق بكسل `0%` عبر 4 لقطات |
| `tests/grade1-shared-engine-e.mjs --mode=after` | **3 / 3 passed** | `l1-s1-360=0%`, `l1-s5-390=0.0006%`, `l1-s11-320=0.0006%`, `l1-s15-360=0.0009%`, `l1-s16-1280=0.0002%` مع تطابق 100% في DOM/SVG/ARIA والتحقق من `getProgress()` قبل `open()` وترتيب `mount->persist` وسلوك `speakAuto`/`speakNow` و`LegacyActionRowAdapter` وتغطية الدروس الثلاثة عبر `G1SharedEngine` |

### 3.4 فحص الجوال وRTL (`verify_mobile_rtl.mjs` عبر `?view=`)
- `http://127.0.0.1:4173/index.html?view=g1_u0_l1`: **Exit 0** عبر القياسات الستة (`320x568`, `360x640`, `375x667`, `390x844`, `768x1024`, `1280x800`), `rtlOk: true`, `overflowPx: 0`, `smallTargetsCount: 0`, `occludedCount: 0`, `errors: []`.
- `http://127.0.0.1:4173/index.html?view=g1_u0_l2`: **Exit 0** عبر القياسات الستة (`rtlOk: true`, `overflowPx: 0`, `smallTargetsCount: 0`, `occludedCount: 0`, `errors: []`).
- `http://127.0.0.1:4173/index.html?view=g1_u0_l3`: **Exit 0** عبر القياسات الستة (`rtlOk: true`, `overflowPx: 0`, `smallTargetsCount: 0`, `occludedCount: 0`, `errors: []`).

---

## 4. خلاصة القبول والانتقال

اكتمل ترحيل جميع محركات دروس الصف الأول الحالية (L1 وL2 وL3) إلى `G1SharedEngine` بنجاح تام (`PASS`). الملف [grade1-refactor-E-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-E-report.md) جاهز ومعتمد، وننتقل الآن إلى **المرحلة F** لتوحيد سجل الدروس المركزي والربط الخارجي في `state.js` و`map-and-nav.js` و`story-and-playground.js` و`main.js` و`display-prefs.js`.
