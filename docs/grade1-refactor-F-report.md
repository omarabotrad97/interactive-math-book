# تقرير المرحلة F: توحيد السجل المركزي والربط الخارجي

**الحالة النهائية:** PASS  
**المستهدف:** إنشاء سجل مركزي واحد لدروس الصف الأول (`G1LessonRegistry` في `js/grade1/core/lesson-registry.js`) واستبدال التشعّب الثلاثي اليدوي والحدود الصلبة (`15`, `14`, `10`) عبر `state.js` و`story-and-playground.js` و`map-and-nav.js` و`main.js` و`display-prefs.js`، مع الحفاظ الكامل على أولوية الاستئناف القديمة وتنقل `#g1_lesson*` وبيانات `localStorage` وعزل الصف الخامس.  
**نقطة الاستعادة:** وسم Git `pre-step-f-backup` (عند الالتزام `ccafae8`) ونسخة احتياطية للملفات المعدّلة في مجلد النسخ الاحتياطي للمرحلة F.

---

## 1. نطاق التغيير والملفات المعدّلة

| الملف | الدور والتغيير المنفّذ | القياس |
|---|---|---|
| `js/grade1/core/lesson-registry.js` | سجل مركزي `window.G1LessonRegistry` (`__isSharedService: true`) يضم تعريف الدروس الثلاثة الحالية، وحقل `resumePriority` (`300/200/100`) لحفظ أولوية `L1 -> L3 -> L2`، و`getTotalSlides()` الديناميكي، وقابلية `register`/`unregister` والمخازن | `278` سطراً |
| `js/core/state.js` | مصنع عام `window.getGrade1LessonStore(lessonKey)` مع إبقاء `getGrade1Lesson2Store` و`getGrade1Lesson3Store` وتوحيد `createDefaultGrade1State` و`serializeGrade1State` و`saveState` و`loadState` و`hasSavedProgress` دون حدود `15/14/10` | `537` سطراً |
| `js/lesson1/story-and-playground.js` | تعميم `updateViewDom()` عبر `G1LessonRegistry.isGrade1ViewMode` وإظهار/إخفاء حاويات الصف الأول ديناميكياً | تعديل دالة `updateViewDom` |
| `js/lesson1/map-and-nav.js` | تعميم `getGrade1OverviewData` باستخدام `reg.getTotalSlides(entry)` و`resumePriority`، و`closeActiveGrade1Lessons` و`openGrade1Lesson`/`closeGrade1Lesson`، والقائمة الجانبية، و`buildUnifiedCatalogModel` (تفعيل بطاقة أي درس مسجل مثل `g1_u0_l4` ديناميكياً)، وزر الاستئناف الديناميكي في الكتالوج، ومنتقي الدروس، و`resetAll` | `3403` أسطر |
| `js/main.js` | استبدال 3 فروع توجيه URL و3 فروع استعادة محفوظة ببحث ديناميكي في `G1LessonRegistry` مع حد أعلى `getTotalSlides(entry)` | `401` سطراً |
| `js/features/display-prefs.js` | دعم `#g1_lesson*` و`g1_u0_l*` في `applyHashRoute` و`history.pushState({ g1View })` و`popstate` و`hashchange` مع منع فتح الصف الخامس أو تكرار `openGrade1Lesson` عند التفعيل المسبق | `227` سطراً |
| `index.html` | تحميل `lesson-registry.js` قبل `state.js` وتحديث وسوم `?v=20261201p` | تحديث التحميل والتخزين المؤقت |
| `tests/grade1-registry-f.mjs` | اختبار التكافؤ البصري، وأولوية `L1->L3->L2`، وحفظ الحالة والـfallback، وتفعيل بطاقة وزر استئناف `g1_u0_l4` ديناميكياً (`getTotalSlides()=14`)، ومسارات `#g1_lesson2`/`hashchange`/Back/Forward | ملف اختبار جديد (`4 / 4`) |

---

## 2. نتائج التحقق والقياسات الفعلية

### 2.1 خط الأساس قبل التعديل
- `tests/grade1-registry-f.mjs --mode=before`: **2 / 2 passed** (`F_BEFORE_EXIT=0`).

### 2.2 الفحوص الساكنة والبناء بعد آخر تعديل
- `node --check` على `lesson-registry.js` و`state.js` و`story-and-playground.js` و`map-and-nav.js` و`main.js` و`display-prefs.js` و`tests/grade1-registry-f.mjs`: **Exit 0** (`SYNTAX=0`).
- `check_no_emoji.py` على الملفات المعدّلة وإضافات `git diff` لـ `map-and-nav.js`: **Exit 0** (`EMOJI_CORE=0`, `EMOJI_MAP_ADDED=0`). (السطر الموجود مسبقاً `2972` في `map-and-nav.js` الخاص بالصف الخامس لم يُمس).
- `npm run build` (`npx tsc --noEmit`): **Exit 0**.
- `npm run lint` (`npx tsc --noEmit`): **Exit 0**.

### 2.3 اختبارات التراجع والتكافؤ البصري (Playwright)
| المجموعة الاختبارية | النتيجة | الملاحظات والأرقام المقاسة |
|---|---|---|
| `tests/grade1-registry-f.mjs --mode=after` | **4 / 4 passed** | `f-g1-u0-360=0%`, `f-grades-1280=0%`, `f-g5-sections-390=0%`؛ أولوية `u0Lesson3` قبل `u0Lesson2`؛ حفظ `localStorage` ومخزن fallback؛ تفعيل بطاقة `g1_u0_l4` الفعلية (`1 / 14 شاشة`) وزر الاستئناف الديناميكي؛ وتوجيه `#g1_lesson2`/`hashchange`/Back/Forward دون تكرار أو فتح الصف الخامس |
| `tests/grade1-baseline.mjs` | **6 / 6 passed** | الكتالوج، L1، L2، L3، والتنقل مع الصف الخامس |
| `tests/grade1-chrome-a1.mjs` | **PASS (Exit 0)** | أقصى فرق بكسل `0.0001%` عبر 8 شاشات (`0%` في 7 شاشات) |
| `tests/grade1-digit-tracer-a2.mjs` | **7 / 7 passed** | اختبارات كتابة الأرقام في L3 وL2 |
| `tests/grade1-lifecycle-a3.mjs` | **6 / 6 passed** | دورة الحياة والمؤقتات والعودة للخريطة و`Escape` و`popstate` |
| `tests/grade1-audio-b1.mjs` | **7 / 7 passed** | خدمة الصوت المشتركة وWeb Audio وSpeechSynthesis |
| `tests/grade1-digit-tracer-b2.mjs` | **6 / 6 passed** | `110` متجه تقييم وجميع أنشطة الكتابة الـ 15 |
| `tests/grade1-topbar-c1.mjs --mode=after` | **6 / 6 passed** | أقصى فرق `0.0004%` عبر 6 لقطات وحالات الحدود والتجاوز |
| `tests/grade1-feedback-c2.mjs --mode=after` | **5 / 5 passed** | `0%` فارق بكسل عبر 6 لقطات |
| `tests/grade1-timer-bag-c3.mjs --mode=after` | **4 / 4 passed** | `0%` فارق بكسل وإغلاق نظيف دون تسريب |
| `tests/grade1-shared-engine-d1.mjs --mode=after` | **3 / 3 passed** | L3 على `G1SharedEngine` وفارق `0%` |
| `tests/grade1-shared-engine-d2.mjs --mode=after` | **3 / 3 passed** | L2 على `G1SharedEngine` وفارق `0%` |
| `tests/grade1-shared-engine-e.mjs --mode=after` | **3 / 3 passed** | L1 على `G1SharedEngine` وأقصى فرق `0.0022%` |

### 2.4 فحص الجوال وRTL (`verify_mobile_rtl.mjs`)
- `http://127.0.0.1:4173/index.html?view=g1_u0_l1`: **Exit 0** عبر القياسات الستة (`rtlOk: true`, `overflowPx: 0`, `smallTargetsCount: 0`, `occludedCount: 0`, `errors: []`).
- `http://127.0.0.1:4173/index.html?view=g1_u0_l2`: **Exit 0** عبر القياسات الستة (`rtlOk: true`, `overflowPx: 0`, `smallTargetsCount: 0`, `occludedCount: 0`, `errors: []`).
- `http://127.0.0.1:4173/index.html?view=g1_u0_l3`: **Exit 0** عبر القياسات الستة (`rtlOk: true`, `overflowPx: 0`, `smallTargetsCount: 0`, `occludedCount: 0`, `errors: []`).
- `http://127.0.0.1:4173/index.html?view=g1_u0_sections`: **Exit 0** عبر القياسات الستة (`rtlOk: true`, `overflowPx: 0`, `smallTargetsCount: 0`, `errors: []`).

---

## 3. خلاصة القبول والانتقال

اجتازت المرحلة **F** جميع بوابات المراجعة والاختبار بالكامل (`PASS`). الملف [grade1-refactor-F-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-F-report.md) محدّث ومعتمد، وننتقل الآن إلى **المرحلة G** (استخراج بطاقات الأعداد المشتركة `G1NumberCards` وبنود التدقيق المتبقية في مجموعتي A وD).
