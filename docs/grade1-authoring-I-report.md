# تقرير المرحلة I: معيار إنتاج دروس الصف الأول، النموذج المرجعي غير المنشور، واختبارات العقد

- **الحالة النهائية:** **PASS** (اعتماد تقني كامل للمعيار التنفيذي، والنموذج المرجعي التجريبي داخل `tests/`، واختبارات العقد عبر المصفوفة كاملة في بيئة المتصفح الآلي؛ مع الإبقاء على حدود الواقعية التالية دون ادعاء اختبار غير منفّذ: الاختبار الفيزيائي لصوت الأجهزة الحقيقية ما زال معلّقاً لقائمة الفحص اليدوية، والنموذج التجريبي في `tests/` ليس درساً فعلياً في المنهج ولن يُنشر).
- **الالتزام بالقيود:** لم يبدأ تنفيذ المرحلة J أو الدرس الرابع الفعلي (`g1_u0_l4`)، ولم يُدفع أي تغيير إلى GitHub، ولم يُعدّل أي ملف إنتاجي مركزي (`index.html`, `js/core/*`, `js/grade1/core/*`, `js/lesson*`, `styles/*`).

---

## 1. المزامنة والحماية قبل التنفيذ وعزل التعديلات (I.0)

1. نُفّذ بروتوكول المزامنة مع GitHub وفق `AGENTS.md` (`git fetch origin`, `git rev-list --left-right --count HEAD...origin/main -> 0 0`).
2. حُفظت نسخة احتياطية مستقلة لما قبل المرحلة I في:
   `C:\Users\user\.gemini\antigravity\brain\da0a4134-04e8-4e8d-952d-593827c49c34\scratch\pre-i-backup\`
   (تشمل `index.html`, `docs/`, `tests/`, `js/grade1/`).
3. تأكيد عدم تعديل أي ملف إنتاجي أو مركزي في المرحلة I: تقتصر مخرجات المرحلة I على أربعة ملفات توثيق واختبار فقط:
   - [grade1-lesson-authoring-standard.md](file:///c:/Dev/BOOK/docs/grade1-lesson-authoring-standard.md)
   - [grade1-reference-lesson-sample.js](file:///c:/Dev/BOOK/tests/grade1-reference-lesson-sample.js)
   - [grade1-authoring-contract-i.mjs](file:///c:/Dev/BOOK/tests/grade1-authoring-contract-i.mjs)
   - [grade1-authoring-I-report.md](file:///c:/Dev/BOOK/docs/grade1-authoring-I-report.md)
4. تأكيد عدم التسرب في الموقع الحي قبل أي حقن اختباري (`I.1`):
   - مفاتيح السجل الحية في `G1LessonRegistry.list()` هي فقط `["u0Lesson1", "u0Lesson2", "u0Lesson3"]`.
   - العنصر الحقيقي `.duo-lesson-row[data-curriculum-id="g1_u0_l4"]` موجود ويحمل الفئة `is-upcoming` بدون `is-available` (`l4UpcomingBefore = true`, `u0Lesson4StoreExistsBefore = false`).
   - الرقم `'6'` غير موجود في `G1DigitDefinitions` والحاوية `#g1-ref-sample-view` غير موجودة في DOM الإنتاجي.

---

## 2. مخرجات المرحلة I ومواءمتها مع مراجعة Work و`AGENTS.md`

### 2.1 وثيقة المعيار التنفيذي (`docs/grade1-lesson-authoring-standard.md`)
- توثق ترتيب تحميل CSS/JS الدقيق (وبالذات تحميل `lesson-registry.js` قبل `state.js`)، وعقد ربط `body[data-view="<viewMode>"]` في CSS عند إضافة درس فعلي لاحقاً في المرحلة J.
- تحدّد بيان `G1LessonRegistry.register(...)`, وخيارات `G1SharedEngine.create(...)`, وكائن السياق `ctx`, وجميع المكونات المشتركة (`G1NumberCards`, `G1DigitDefinitions`, `G1DigitTracer`, `G1Audio`, `G1EngineChrome`, `G1TopbarSync`, `G1FeedbackPresenter`, `G1TimerBag`).
- تفرض خطة تربوية متدرجة وسقالات `AGENTS.md` القسم 3 بحرفيتها:
  - محاولة 1 نظيفة بمساحة مستقلة مع زر مساعدة اختياري.
  - الخطأ 1 يفتح المساعد البصري تلقائياً مع رسالة تشخيصية واضحة ويحفظ `assisted: true` و`visualHelperOpen: true` فوراً ليصمد عند الاستئناف.
  - الخطأ 2+ يكشف `3–4` بطاقات اختيار مرشدة عبر `G1NumberCards` بجانب المساعد البصري المفتوح.
  - تذكرة الخروج (`noHints: true`) تمنع فتح أي مساعد بصري أو خيارات مرشدة عند ارتكاب خطأ.
- توثق دروس المرحلة H: أهداف اللمس SVG/HTML `>= 44px` على `320px`, وجوب `.g1n-hit-ring` لحلقات `:focus-visible`, قاعدة WCAG 2.5.3 للبطاقات وعناصر SVG ذات النصوص, بدائل اللمس ولوحة المفاتيح, وحدود التحقق الآلي مع قائمة فحص الأجهزة الحقيقية.

### 2.2 النموذج المرجعي غير المنشور واختبار العقد القابل للتكرار (`tests/`)
- النموذج المرجعي في [grade1-reference-lesson-sample.js](file:///c:/Dev/BOOK/tests/grade1-reference-lesson-sample.js) (4 شاشات غير منشورة: استكشاف تفاعلي بمرحلتين + كتابة `'6'` موجهة `guided` + كتابة `'6'` مستقلة `noHints: true` + شاشة قراءة وإنهاء) يُحقن داخل المتصفح فقط أثناء الاختبار ويُزال بالكامل عبر `teardown()`.
- **إثبات السقالات والتخزين والفصل (`I.2`):**
  - إخفاء مرحلة الإجابة قبل إتمام نقل الكرة، والمحاولة 1 نظيفة (`visualHelper = 0`, `diagBox = 0`, `chips = 0`).
  - الخطأ 1 يفتح `#g1rs-visual-helper[data-open="true"]` و`#g1rs-diag-box[data-open="true"]` مع بقاء عدد الخيارات `0` وحفظ `assisted = true` و`visualHelperOpen = true` في `localStorage` فوراً.
  - الخطأ 2 يكشف `4` خيارات `G1NumberCards` (`[0, 1, 2, 3]`) وتبقى ظاهرة مع المساعد البصري بعد إعادة التحميل `F5` قبل الحل، ثم ينتهي الحل بتسجيل `status = "completed_assisted"`.
  - في شريحة `noHints: true` (`Slide 3`): ارتكاب خطأين فعليين بالسحب القصير/خارج المسار أظهر التلميح الهادئ دون فتح المساعد البصري (`count = 0`) أو كشف دليل الكتابة (`opacity = 0`) أو بطاقات الخيارات (`count = 0`).
  - مسبار دورة الحياة (`G1TimerBag` + `G1Audio`): التحقق من عدم تنفيذ أي `setTimeout` أو `RAF` أو مستمع `resize` بعد مغادرة الشريحة (`timeoutFired=1`, `rafTicks=47`, `resizeHits=0`, `cleanupCount=1` ثابتة بعد الانتقال)، وزيادة عداد `speechSynthesis.cancel()` عند الانتقال والخروج (`cancelsAfterNav = 15`, `isSpeaking = false`).
- **إثبات المصفوفة الكاملة والتفاعل والوصولية وعزل الصف الخامس (`I.3`):**
  - **24 فحص مصفوفة (`4` شاشات × `6` مقاسات: `320x568`, `360x640`, `375x667`, `390x844`, `768x1024`, `1280x800`):** جميع الصفوف الـ24 محفوظة في JSON (`identityOk`, `rtlOk`, `overflowPx=0`, `scrollRatio<=1.35`, `smallHtmlCount=0`, `smallSvgCount=0`, `overlapCount=0`, `clippedCount=0`, `ctaOk=true`).
  - فحص فتح الخطأ الثاني (`4` بطاقات + المساعد البصري) على `320x568`: `chipCount=4`, `minChipPx=48`, `overlapCount=0`, `overflowPx=0`, `scrollRatio=1`.
  - فحص التكبير `125%` على `320x568`: `overflowPx=0`, `clipped=0` على الشاشات المختبرة.
  - فحص التفاعل البديل الحقيقي: السحب بالفأرة، اللمس المتسلسل (`Tap-then-Tap`)، لوحة المفاتيح (`Tab` عبر `11` هدفاً بما فيها `.g1n-hit-ring` داخل SVG، `Space`، `Enter`، `ArrowLeft`/`ArrowRight`، و`Escape` للخروج).
  - فحص `axe-core` عبر الشاشات الـ4: `0` مخالفات.
  - التنظيف التام وفتح الدروس الفعلية: بعد `teardown()` تعود مفاتيح السجل إلى `["u0Lesson1","u0Lesson2","u0Lesson3"]` ويُفتح الدرس الأول (`G1PositionLesson`) ثم يُفتح **الدرس الأول للصف الخامس** فعلياً (`#duo-grade-btn-grade5 -> #duo-unit-btn-g5_u1 -> lesson1 -> #duo-lesson-wrap`) بنجاح دون أخطاء (`g5Lesson1Opened = true`).
  - قابلية التشغيل من أي جهاز: يقبل الاختبار `BOOK_AUDIT_DIR` ويعتمد افتراضياً على مجلد النظام المؤقت `os.tmpdir()/book-stage-i-contract`. تم إثبات التشغيلين بالوضعين:
    - الافتراضي: `C:\Users\user\AppData\Local\Temp\book-stage-i-contract\authoring-contract-evidence.json`
    - المخصص (`BOOK_AUDIT_DIR`): `C:\Users\user\.gemini\antigravity\brain\da0a4134-04e8-4e8d-952d-593827c49c34\scratch\i-contract\authoring-contract-evidence.json`

---

## 3. مصفوفة التحقق الشاملة الفعلية بعد آخر تعديل (`task-2126`)

| البوابة / الحزمة | النتيجة المقاسة بعد آخر تعديل |
|---|---|
| `node tests/grade1-authoring-contract-i.mjs` (الافتراضي + `BOOK_AUDIT_DIR`) | **`3 / 3 passed` (`matrix24 = 24` صفاً، `0` أخطاء، `axe = 0`, `g5Opened = true`)** |
| `node tests/grade1-ux-audit-h.mjs --mode=after` | **`H_AFTER_STRICT_ASSERTIONS_PASSED=1` (`252` صفاً، `axe = 43/43` بـ`0` مخالفات، `:focus-visible = 7/7`، ويبقى قبول الصوت الفيزيائي للأجهزة الحقيقية ومقترح أهداف SVG `<44px` الـ10 مسجلاً بوضوح كـ `CONDITIONAL`)** |
| `node tests/grade1-baseline.mjs` | **`6 / 6 passed`** |
| `node tests/grade1-chrome-a1.mjs` | **PASS** (كامل فحوصات DOM/ARIA والصور، أقصى فرق بكسل `0.0006%`) |
| `node tests/grade1-digit-tracer-a2.mjs` | **`7 / 7 passed`** |
| `node tests/grade1-lifecycle-a3.mjs` | **`6 / 6 passed`** |
| `node tests/grade1-audio-b1.mjs` | **`7 / 7 passed`** |
| `node tests/grade1-digit-tracer-b2.mjs` | **`6 / 6 passed`** |
| `node tests/grade1-topbar-c1.mjs` | **`6 / 6 passed`** |
| `node tests/grade1-feedback-c2.mjs` | **`5 / 5 passed`** |
| `node tests/grade1-timer-bag-c3.mjs` | **`4 / 4 passed`** |
| `node tests/grade1-shared-engine-d1.mjs` | **`3 / 3 passed`** |
| `node tests/grade1-shared-engine-d2.mjs` | **`3 / 3 passed`** |
| `node tests/grade1-shared-engine-e.mjs` | **`3 / 3 passed`** |
| `node tests/grade1-registry-f.mjs` | **`4 / 4 passed`** |
| `node tests/grade1-shared-cards-g.mjs` | **`3 / 3 passed`** |
| `npm run build` و`npm run lint` (`tsc --noEmit`) | **Exit 0** لكليهما |
| `verify_mobile_rtl.mjs` (`g1_u0_l1`, `l2`, `l3`, `g1_u0_sections`) | **`rtlOk = true, overflowPx = 0, errors = []` في الجميع** (مع بقاء ملاحظة شريط `.bottom-tabs` على خريطة الوحدات أسفل `1280px` غير مانعة كما وُثّقت في H) |
| `check_no_emoji.py` و`node --check` | **Exit 0** (`no emoji` في جميع الملفات الجديدة والمعدلة و`js/grade1`) |

---

## 4. حدود التحقق والتوقف عند I
1. التحقق الصوتي في الاختبارات الحالية يعتمد على محاكاة متجسّس Chromium للـ Web Speech API و`G1Audio` (`audioLifecycleSimulated`)، ولا يدّعي التحقق الفيزيائي من سماعات الهاتف/Bluetooth/وضع الصامت في iOS/Android.
2. ملفات المرحلة I تقتصر على التوثيق والاختبارات، ولم يُعدّل أي ملف مركزي أو تُضف أي بيانات درس حقيقي إلى الموقع المنشور.
3. التوقّف الآن عند نهاية المرحلة I بانتظار اعتماد المشرف (`ChatGPT Work` / المستخدم) قبل الانتقال إلى المرحلة J وتأليف الدرس الرابع الفعلي.
