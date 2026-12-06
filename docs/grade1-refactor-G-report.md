# تقرير المرحلة G: بطاقات الأعداد المشتركة وبنود التدقيق المتبقية

**الحالة النهائية:** PASS  
**المستهدف:** استخراج مكون بطاقات الأعداد المشترك `G1NumberCards` لتوحيد `renderNumCardsHtml` (الدرس 2) و`renderNumCardsHtml3` (الدرس 3) مع ترميز آمن لجميع الخيارات والقيم المخصصة (`ariaLabel`, `btnClass`, `n`, `state`, `word.plain`)، وإنهاء بنود التدقيق المتبقية في مجموعتي A وD (توحيد `getArabicVoices` واختيار الصوت عبر `utils.js` و`audio-voice.js` مع حفظ أولوية اختيار الصوت ذاتها عند تشغيل `G1Audio` منفرداً دون `utils.js`).  
**نقطة الاستعادة:** وسم Git `pre-step-g-backup` (عند الالتزام `ccafae8`) ونسخة احتياطية للملفات المعدّلة في مجلد النسخ الاحتياطي للمرحلة G.

---

## 1. نطاق التغيير والملفات المعدّلة

| الملف | الوصف | القياس / الأثر |
|---|---|---|
| `js/grade1/core/number-cards.js` | مكون مشترك `window.G1NumberCards` (`__isSharedService: true`) مع `DEFAULT_WORDS` للأعداد `0..10` و`escapeHtml()` و`sanitizeClassList()` و`getWord()` و`renderHtml()` الآمن للسمات والنصوص مع تطابق HTML القديم حرفياً | `98` سطراً |
| `js/grade1/u0-lesson2/templates-part1.js` | تفويض `renderNumCardsHtml` إلى `G1NumberCards.renderHtml(..., { words: NUM_WORDS })` | `1379` سطراً |
| `js/grade1/u0-lesson3/templates-part1.js` | تفويض `renderNumCardsHtml3` إلى `G1NumberCards.renderHtml(..., { words: NUM_WORDS_3 })` | `1093` سطراً |
| `js/core/utils.js` | استخراج `window.getArabicVoices()` وتوسيع `window.pickArabicVoice(opts)` لدعم `{ preferNatural: true }` (عبر `G1Audio.selectNaturalArabicVoice`) مع الإبقاء التام على التسجيل الافتراضي للصف الخامس | `784` سطراً |
| `js/grade1/core/audio-voice.js` | استخراج `selectNaturalArabicVoice(arVoices)` وتصديرها على `G1Audio` مع إعادة استخدام `global.getArabicVoices()` عند توفرها وحفظ ترتيب الأولوية ذي المستويات الخمسة (`Natural ar-JO/SA` -> `ar-JO` -> `ar-SA` -> `Natural` -> `arVoices[0]`) عند التشغيل المستقل دون `utils.js` | `661` سطراً |
| `index.html` | إضافة `<script defer src="js/grade1/core/number-cards.js?v=20261201r">` وتحديث وسوم `?v=20261201r` | تحديث التحميل والتخزين المؤقت |
| `tests/grade1-shared-cards-g.mjs` | اختبار التكافؤ البصري لبطاقات الأعداد (3 شاشات)، وتطابق HTML القديم حرفياً، واختبار حقن نصوص وسمات خاصة، واختبار أولوية الصوت للصفين، والتحقق من تشغيل `G1Audio` منفرداً مع حذف `pickArabicVoice` وبدونه عبر `/solo-audio-test.html` | ملف اختبار جديد (`3 / 3`) |

---

## 2. تغطية بنود التدقيق في المجموعتين A وD

بعد اكتمال المرحلة **G** أُغلقت بنود مجموعتي `A` و`D` الموثقة في [grade1-engine-audit.md](file:///c:/Dev/BOOK/docs/grade1-engine-audit.md):
- **A.1 وD.3 (`ICONS`):** موحدة في `G1EngineChrome.getIcons` (A1) ومتوارثة عبر `G1SharedEngine`.
- **A.2 وD.2 (`$` المحلي):** مستبدل بـ `G1EngineChrome.byId` وبمحرك `G1SharedEngine` (A1, D1, D2, E).
- **A.3 وD.1 (`syncMuteUI` و`#g1-mute-label` والصوت):** موحدة في `G1EngineChrome.createSpeechController` و`G1Audio` (A1, B1) مع أمان اختياري لـ `#g1-mute-label`.
- **A.4 (`syncTopbar`):** موحدة في `G1TopbarSync` بوضعَي `positional` و`completion` (C1).
- **A.5 (`getSvgPoint` و`renderNumCardsHtml`):** `getSvgPoint` موحدة في `G1EngineChrome`، وبطاقات الأعداد موحدة وآمنة في `G1NumberCards` (G).
- **A.6 (`close`):** موحدة في `G1SharedEngine` (D1, D2, E).
- **D.4 (`pickArabicVoice`):** موحدة مع الحفاظ على استراتيجية الصف الأول سواء مع `utils.js` أو في التشغيل المستقل لـ `G1Audio`، وحفظ استراتيجية الصف الخامس دون أي تغيير (G).
- **D.5 وD.6 (`getProgress` و`stepDots`):** مدارة عبر `G1SharedEngine` و`G1LessonRegistry` و`getGrade1OverviewData()` دون كسر الواجهات الخلفية (D1..F).

---

## 3. نتائج التحقق والقياسات الفعلية

### 3.1 خط الأساس قبل التعديل
- `tests/grade1-shared-cards-g.mjs --mode=before`: **2 / 2 passed** (`G_BEFORE_EXIT=0`).

### 3.2 الفحوص الساكنة والبناء بعد آخر تعديل
- `node --check` على `number-cards.js`, `audio-voice.js`, `utils.js`, و`tests/grade1-shared-cards-g.mjs`: **Exit 0** (`SYNTAX=0`).
- `check_no_emoji.py`: **Exit 0** (`Scanned 4 file(s). OK: no emoji in UI output or taste files.`).
- `npm run build` (`npx tsc --noEmit`): **Exit 0**.
- `npm run lint` (`npx tsc --noEmit`): **Exit 0**.

### 3.3 اختبارات التراجع والتكافؤ البصري (Playwright بعد آخر تعديل)
| المجموعة الاختبارية | النتيجة | الملاحظات والأرقام المقاسة |
|---|---|---|
| `tests/grade1-shared-cards-g.mjs --mode=after` | **3 / 3 passed** | `g-l2-s1-wrong-360=0%`, `g-l3-s5-selected-390=0%`, `g-l2-s7-cards-320=0%`؛ تطابق حرفي لـ HTML بطاقات L2/L3؛ سلامة الترميز (`injectedElements=0`)؛ حفظ أولوية الصوت للصفين وفي التشغيل المستقل دون `utils.js` |
| `tests/grade1-baseline.mjs` | **6 / 6 passed** | الكتالوج، L1، L2، L3، والتنقل مع الصف الخامس |
| `tests/grade1-chrome-a1.mjs` | **PASS (Exit 0)** | أقصى فرق بكسل `0.0004%` عبر 8 شاشات (`0%` في 6 شاشات) |
| `tests/grade1-digit-tracer-a2.mjs` | **7 / 7 passed** | اختبارات كتابة الأرقام في L3 وL2 |
| `tests/grade1-lifecycle-a3.mjs` | **6 / 6 passed** | دورة الحياة والمؤقتات والعودة للخريطة و`Escape` و`popstate` |
| `tests/grade1-audio-b1.mjs` | **7 / 7 passed** | خدمة الصوت المشتركة وWeb Audio وSpeechSynthesis |
| `tests/grade1-digit-tracer-b2.mjs` | **6 / 6 passed** | `110` متجه تقييم وجميع أنشطة الكتابة الـ 15 |
| `tests/grade1-topbar-c1.mjs --mode=after` | **6 / 6 passed** | أقصى فرق `0.0017%` عبر 6 لقطات وحالات الحدود والتجاوز |
| `tests/grade1-feedback-c2.mjs --mode=after` | **5 / 5 passed** | `0%` فارق بكسل عبر 6 لقطات |
| `tests/grade1-timer-bag-c3.mjs --mode=after` | **4 / 4 passed** | أقصى فرق `0.0017%` وإغلاق نظيف دون تسريب |
| `tests/grade1-shared-engine-d1.mjs --mode=after` | **3 / 3 passed** | L3 على `G1SharedEngine` وفارق `0%` |
| `tests/grade1-shared-engine-d2.mjs --mode=after` | **3 / 3 passed** | L2 على `G1SharedEngine` وفارق `0%` |
| `tests/grade1-shared-engine-e.mjs --mode=after` | **3 / 3 passed** | L1 على `G1SharedEngine` وأقصى فرق `0.0004%` |
| `tests/grade1-registry-f.mjs --mode=after` | **4 / 4 passed** | السجل المركزي والبطاقة الفعلية والاستئناف ومسارات `#g1_lesson*` بفارق `0%` |

### 3.4 فحص الجوال وRTL (`verify_mobile_rtl.mjs`)
- `http://127.0.0.1:4173/index.html?view=g1_u0_l1`: **Exit 0** عبر القياسات الستة (`rtlOk: true`, `overflowPx: 0`, `smallTargetsCount: 0`, `occludedCount: 0`, `errors: []`).
- `http://127.0.0.1:4173/index.html?view=g1_u0_l2`: **Exit 0** عبر القياسات الستة (`rtlOk: true`, `overflowPx: 0`, `smallTargetsCount: 0`, `occludedCount: 0`, `errors: []`).
- `http://127.0.0.1:4173/index.html?view=g1_u0_l3`: **Exit 0** عبر القياسات الستة (`rtlOk: true`, `overflowPx: 0`, `smallTargetsCount: 0`, `occludedCount: 0`, `errors: []`).
- `http://127.0.0.1:4173/index.html?view=g1_u0_sections`: **Exit 0** عبر القياسات الستة (`rtlOk: true`, `overflowPx: 0`, `smallTargetsCount: 0`, `errors: []`).

---

## 4. خلاصة القبول

اجتازت المرحلة **G** جميع بوابات التحقق والمراجعة النهائية بالكامل (`PASS`)، وبذلك تكتمل جميع مراحل خطة توحيد محركات الصف الأول (`A1` إلى `G`) في التقرير الختامي الشامل [grade1-refactor-FINAL-report.md](file:///c:/Dev/BOOK/docs/grade1-refactor-FINAL-report.md).
