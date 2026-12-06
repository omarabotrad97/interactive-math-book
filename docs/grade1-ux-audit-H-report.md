# تقرير تدقيق المرحلة H: جودة تجربة الطالب وإمكانية الوصول والأداء (قبل الدرس الرابع)

- **الحالة النهائية:** **CONDITIONAL PASS** (نجاح تقني شامل عبر بوابات المتصفح والوصولية والأداء على جميع الـ42 شاشة × 6 مقاسات، مع بقاء قبول الأجهزة الحقيقية معلقاً/مشروطاً بفحص الصوت الفيزيائي على الهواتف والأجهزة اللوحية الفعلية وحسم التوصيات التصميمية لأهداف SVG التناسبية `< 44px` على الشاشات الضيقة).
- **النطاق:** الدروس الثلاثة للصف الأول (`L1 = 16` شريحة، `L2 = 15` شريحة، `L3 = 11` شريحة؛ إجمالي `42` شاشة تفاعلية + شاشة خريطة الصف الأول) عبر `6` مقاسات شاشة (`320x568`, `360x640`, `375x667`, `390x844`, `768x1024`, `1280x800`).
- **الالتزام بالقيود:** لم يتم البدء بالمرحلة I أو الدرس الرابع، ولم يُدفع أي تعديل إلى GitHub.

---

## 1. الحماية والمزامنة ونقاط الاستعادة الدقيقة قبل H (H.0)

1. تم فحص `AGENTS.md` وملف مهارة `.agents/skills/mobile-first-education/SKILL.md` وتقارير المراحل `A1` إلى `G` (`docs/grade1-refactor-G-report.md`, `docs/grade1-refactor-FINAL-report.md`).
2. تنفيذ بروتوكول المزامنة مع GitHub (`git fetch origin`, `git status -sb`, `git rev-list --left-right --count HEAD...origin/main` -> `0 0`).
3. **ملاحظة التوثيق الدقيقة لنقطة الاستعادة:**
   - الوسم `pre-step-h-backup` يشير إلى الالتزام المتتبع `ccafae8` (`git ls-tree pre-step-h-backup` يحتوي `index.html` بحالة ما قبل التعديلات المحلية فقط ولا يتضمن ملفات `js/grade1/` غير المتتبعة `untracked`).
   - لذلك، تم حفظ استعادة H الحقيقية والمعزولة خارج Git داخل المجلد `C:\Users\user\.gemini\antigravity\brain\da0a4134-04e8-4e8d-952d-593827c49c34\scratch\pre-h-backup\`:
     - `index.html`: نسخة ما قبل H الحرفية المأخوذة مباشرة قبل تعديلات H (`SHA256: 010892CA19918B831A8CB36C5AE8202DE173C4B9F69CA2F977ABCE7469F16E67`)، والفارق الوحيد مقابل النسخة الحالية (`B5BAA5A949B9C07123BDD6EF86493481B21276F12176F8C39F83CA7DBFF3CB2B`) محصور في السطرين `1156` و`1161` (`?v=20261201e->f`, `?v=20261201q->r`).
     - `js\grade1\u0-lesson2\art-assets.js` (`SHA256: 843D6B14EBB7C19649C254C53C7D6617C8BEB88DB3C95F5163D9302D8891702F`): أعيد بناؤها بعكس سطري `.g1n-hit-ring` المضافين حصراً في H مقابل النسخة الحية (`4999D99DF2D1AB2FC98710F06FA05E735ECE01BC21C029B8EAAD793213ABCB4C`)، وتم إثبات انحصار `git diff --no-index` في هذين السطرين فقط.
     - `js\grade1\u0-lesson3\templates-part1.js` (`SHA256: AB422A06FD39E5A869CED8048BFA200968C82E1274F95887E36E753F25EBE300`): أعيد بناؤها بعكس تعديل `aria-label` والمسافة في `renderOralStep` (السطور `1009-1020`) فقط مقابل النسخة الحية (`503D727443851E2B87819EA3CA42DD50B07C2A70B56399EC2716422F019A1038`) مع التحقق مقابل نسخة ما قبل G (`pre-g-backup`).
     - ملف البصمات الكامل: `C:\Users\user\.gemini\antigravity\brain\da0a4134-04e8-4e8d-952d-593827c49c34\scratch\pre-h-backup\MANIFEST.sha256.txt`.
4. تجهيز أداة الفحص الآلي [grade1-ux-audit-h.mjs](file:///c:/Dev/BOOK/tests/grade1-ux-audit-h.mjs) مع محرك `axe-core` المحلي (`node_modules/axe-core/axe.js`) والتشغيل أولاً بوضع `--mode=audit` ثم بوضع `--mode=after` مع حفظ كامل صفوف المصفوفة (`252` صفاً في `perScreenDetails`) وتفعيل تحققات `assert` الصارمة في `--mode=after`، مع إبقاء الملاحظات غير المانعة مسجلة بوضوح دون إخفاء.
   - ملف الأدلة قبل الإصلاح: `C:\Users\user\.gemini\antigravity\brain\da0a4134-04e8-4e8d-952d-593827c49c34\scratch\h-audit\audit-evidence-audit.json`
   - ملف الأدلة النهائي بعد الإصلاح (`252` صفاً): `C:\Users\user\.gemini\antigravity\brain\da0a4134-04e8-4e8d-952d-593827c49c34\scratch\h-audit\audit-evidence-after.json`

---

## 2. مصفوفة التدقيق الشاملة (42 شاشة × 6 مقاسات = 252 فحصاً)

| المحور المقاس | قبل الإصلاح (`--mode=audit`) | بعد الإصلاح (`--mode=after`) | الملاحظة |
|---|---|---|---|
| مطابقة المسار والوحدة ورقم الشريحة (`identity`) | `0` إخفاق من `252` | `0` إخفاق من `252` | تحقّق صارم من `body.dataset.view` وظهور الحاوية الصحيحة والشارة `X / total` |
| اتجاه RTL وسلامة العرض بدون التفاف مقطوع | `0` خلل | `0` خلل | `dir="rtl"` مفعل ومستقر على جميع المقاسات |
| التمرير العرضي (`horizontalOverflow > 0`) | `0` من `252` | `0` من `252` | `overflowPx = 0` في كل الدروس والشاشات |
| أهداف اللمس HTML `< 44px` | `0` من `252` | `0` من `252` | جميع أزرار الـ HTML وبطاقات الأعداد وD-pad تتجاوز `44px` |
| أهداف اللمس داخل `<svg>` `< 44px` | `10` حالات شاشة/مقاس | `10` حالات شاشة/مقاس | حصر الحالات التناسبية في تصغير `viewBox` (مفصّلة في البند 5) |
| تداخل عناصر HTML التفاعلية (`overlap`) | `0` من `252` | `0` من `252` | لا يوجد أي تداخل بين الأزرار أو العناصر |
| قص النصوص (`clipping`) | `0` من `252` | `0` من `252` | جميع الأزرار والبطاقات كاملة الظهور |
| وصول زر الإجراء الرئيسي (`CTA`) | `0` إخفاق من `252` | `0` إخفاق من `252` | الأزرار غير مخفية ولا مقصوصة ولا مغطاة |
| التمرير الطويل (`scrollHeight > 1.35x vh`) | `0` من `252` | `0` من `252` | جميع الشاشات مضبوطة ضمن ارتفاع الشاشة التعليمي المركّز |
| عزل الأرقام ثنائية الاتجاه `<bdi>` على `320px` | `0` مخالفة | `0` مخالفة | الأرقام العربية/الإنجليزية محاطة بـ `<bdi dir="ltr">` |
| فحص التكبير `125%` (`zoom125`) على `320px` | `0` overflow | `0` overflow | شاشات L1/L2/L3 النموذجية بلا أي قص أو تمرير عرضي |
| حوار `<dialog>` المقفل (`g1_u0_l5` + `#prefs-dialog`) | `fitsViewport=true, overflow=0` | `fitsViewport=true, overflow=0` | `Escape` يغلق الحوار أولاً ولا يخرج من الدرس إلا بعد إغلاق الحوار |
| أخطاء وقت التشغيل (`pageerror` / `console.error` / `404`) | `0` | `0` | سجل نظيف تماماً |

---

## 3. الأعطال التقنية المؤكدة التي تم اكتشافها وإصلاحها فقط

### 3.1 مخالفة WCAG 2.5.3 `label-content-name-mismatch` في `L3 S5`
- **الاكتشاف قبل الإصلاح (`axe-core`):** فحص `43` هدفاً (الخريطة + 42 شاشة) كشف عن مخالفة واحدة حقيقية (`serious`) على `button[data-oral-card="4"]` و`button[data-oral-card="5"]` في شاشة الدرس الثالث 5 (`js/grade1/u0-lesson3/templates-part1.js`, `renderOralStep`):
  - النص المرئي داخل الزر كان `<bdi dir="ltr">4</bdi><small>أَرْبَعَةٌ</small>` بينما سمة `aria-label` كانت `"استمع واقرأ العدد 4 (أربعة)"` (من دون مسافة بين الرقم والكلمة ومع حذف التشكيل ووجود قوسين)، مما كسر مطابقة الاسم الوصولي للنص المرئي في معيار WCAG 2.5.3.
- **الإصلاح المحدود:** تحديث السطور `1009-1020` في `js/grade1/u0-lesson3/templates-part1.js` لتوحيد الصياغة بين `aria-label` والنص المرئي مع الحفاظ الكامل على التخطيط العمودي لـ `.g1n-num-card` (`inline-flex; flex-direction: column`) والرسومات والنطق:
  - `'aria-label="استمع واقرأ العدد ' + d + ' ' + NUM_WORDS_3[d].ar + '"><bdi dir="ltr">' + d + '</bdi> <small>' + NUM_WORDS_3[d].ar + '</small></button>'`
- **التحقق قبل/بعد:**
  - `axe-core` انخفض من `1` مخالفة (`0` false-positive) إلى `0` مخالفة عبر جميع الشاشات الـ43.
  - فرق البكسل في اللقطة `after-l3-s5-modern-390.png` مقارنة بلقطة ما قبل الإصلاح: `0 px` (`0%`).

### 3.2 فقدان حلقة التركيز المرئية (`:focus-visible`) على منطقتي إفلات تفاعليتين داخل SVG في الدرس الثاني
- **الاكتشاف قبل الإصلاح:** عند التنقل بمفتاح `Tab` عبر عناصر SVG ذات `tabindex="0" role="button"` (التي تعطّل `outline` الافتراضي عبر `.g1n-svg-hit { outline: none; }`)، وُجد عنصران في `js/grade1/u0-lesson2/art-assets.js` يفتقران تماماً إلى عنصر `.g1n-hit-ring` وقاعدة `:focus-visible`:
  1. `#g1n-cord-zone` (السطر `699` - خيط العقد في الشرائح `4, 5, 6`).
  2. `#g1n-basket-drop` (السطر `1287` - سلة التمثيل في الشرائح `12, 13, 14`).
  - جميع العناصر التفاعلية الأخرى في `L1` (حلقة `.g1-*-focus-ring` بعد انتقال `opacity` لمدة `150ms`) و`L2` و`L3` كانت تعرض حلقة التركيز بشكل سليم.
- **الإصلاح المحدود:** إضافة مستطيل `.g1n-hit-ring` شفاف ومحايد للمؤشر (`fill="transparent" stroke="transparent" stroke-width="3" opacity="0" pointer-events="none"`) داخل `#g1n-cord-zone` و`#g1n-basket-drop` في `js/grade1/u0-lesson2/art-assets.js` ليستجيب تلقائياً للقاعدة الموحّدة `.g1n-svg-hit:focus-visible .g1n-hit-ring`, بالإضافة إلى تحديث معرّف التخزين المؤقت `?v=` في `index.html`.
- **التحقق قبل/بعد:**
  - فحص لوحة المفاتيح عبر `7` مسارات (`l1`, `l1-s16`, `l2`, `l2-s4`, `l2-s12`, `l3`, `l3-s9`): انخفضت الدروس/الشاشات الناقصة من `2` (`l2-s4`, `l2-s12`) إلى `0`.
  - فرق البكسل في الحالة الساكنة: `after-l2-s4-android-360.png = 0%` و`after-l2-s12-android-360.png = 0%`.
  - التحقق البصري المباشر في لقطتي التركيز (`verify-focus-cord-zone.png` و`verify-focus-basket-drop.png`) أكد ظهور إطار التركيز الزمردي الكامل حول المنطقتين دون أي قص أو تداخل.

### 3.3 التحقق من ثبات التفاعل والسقالات التربوية (Pedagogical Flow Check)
- **L1 (`g1_u0_l1`):** اللمس الخاطئ (`#g1-monkey-ground`) يعرض تلميحاً هادئاً (`hint`)، واللمس الصحيح (`#g1-monkey-branch`) يحقق النجاح (`correct`) ويظهر صف المتابعة/الإعادة، وإعادة المحاولة (`#g1-retry-btn`) تصفر الحالة (`idle`).
- **L2 (`g1_u0_l2`):**
  - السحب الفعلي بالفأرة (`mouse.move` خطي للفراشة الصفراء إلى الزهرة في `S1`) أنجح الهبوط (`dragLandedCount = 1`)، والبديل باللمس (`tapFallbackWorks = true`) يعمل كذلك.
  - سقالات الخطأ على `S1`: الخطأ الأول (`choice 2`) يضع `aria-invalid="true"` وتلميح `hint`، والخطأ الثاني (`choice 3`) يشغّل التوجيه البصري للزهور (`data-pulse="true"`) ويسجل الإنجاز عند التصحيح بـ `{ status: "completed_assisted", assisted: true, independent: false }` في `slideRecords.g1_n123_s01_bf_yellow`.
  - الاستقلالية في التقييم الختامي: في `S8` و`S15` (`noHints`) يظهر لوح `DigitTracer` دون نقاط إرشاد تلقائية (`guideCount = 0`)، وإعادة تحميل الصفحة `F5` تستعيد الشاشة `15 / 15` (`lastSlideIndex = 14`).
- **L3 (`g1_u0_l3`):**
  - لمس الزهرة الحمراء الخطأ في `S1` يعطي تنبيهاً لونياً (`l3WrongColorHintTone = "hint"`)، وسحب الزهرة الصفراء بالفأرة نحو المزهرية ينجح (`dragPlacedCount = 1`).
  - الاستقلالية في `S8` (`guideCount = 0`) واستعادة الشاشة بعد `F5` تحافظ على `8 / 11`.

---

## 4. الأداء ودورة حياة الصوت المحاكاة

### 4.1 قياسات الأداء في Chromium (Viewport `390x844` - إعادة التحقق المستقلة)
- `coldTotalMs`: `138 ms` (`domContentLoadedMs: 135 ms`, `loadEventMs: 136 ms`).
- `CLS (Cumulative Layout Shift)`: `0`.
- `domNodeCount`: `2390` عقدة في صفحة التطبيق الموحدة.
- `openL1Ms`: `323 ms`، و`slideSwitchMs`: `73 ms`.

### 4.2 دورة حياة الصوت المحاكاة (`Headless Chromium Speech/Audio Spy`)
> تنبيه منهجي: النتائج التالية تقيس دورة حياة JavaScript لـ `speechSynthesis` و`G1Audio` و`AudioContext` داخل Chromium بمساعدة متجسّس اختباري (`installSpeechAudioSpy`)، ولا تمثل تشغيل سماعات هاتف أو جهاز لوحي فعلي.
- النقر على زر التحدث أثناء الكتم يلغي الكتم ويشغّل النطق (`unmutedOnSpeak = true`, `spokenAfterSpeak = 3`).
- الانتقال المباشر بين الدروس (`L1 -> L2 -> Map`) يغلق الدرس السابق تماماً ويمنع أي تسريب صوتي أو مؤقتات متأخرة (`l1ClosedOnSwitch = true`, `l2OpenOnSwitch = true`, `allClosedOnMap = true`).

### 4.3 قائمة التحقق اليدوي للصوت على الأجهزة الحقيقية (Manual Real-Device Audio Acceptance Checklist)
نظراً لكون التشغيل الفيزيائي للصوت يعتمد على عتاد الجهاز ونظام التشغيل:
1. اختبار على **iPhone (iOS Safari)**: التحقق من مفتاح الصامت الجانبي (`Silent/Ring switch`)، وفك قفل `AudioContext` عند أول لمسة فعلية لبطاقة الدرس أو زر «استمع»، وسماع النطق العربي بوضوح دون تقطيع أو تداخل بعد النقر السريع أو العودة للخريطة.
2. اختبار على **Android (Chrome)**: التحقق من توفر حزمة الصوت العربي (`ar-SA` أو `ar-JO` في محرك TTS النظامي) وعدم كتم المؤثرات أثناء تسلسل خطوات `DigitTracer`.
3. اختبار على **سماعات الرأس/Bluetooth** عند الإيقاف المؤقت للشاشة أو التبديل بين التطبيقات ثم العودة للتطبيق: التأكد من استمرار عمل زر «استمع» والانتقال بين الشرائح دون تعليق `speechSynthesis`.

---

## 5. الملاحظات والمقترحات التصميمية المعلّقة (تتطلب موافقة قبل التنفيذ)

لم تُعدّل هذه النقاط حفاظاً على قاعدة عدم تغيير الرسومات أو التخطيط أو التجربة التصميمية بدون موافقة:

1. **مقاييس لمس SVG التناسبية على الشاشات الضيقة جدا (`320px` و`< 44px` في SVG `viewBox`):**
   - تم رصد `10` حالات شاشة/مقاس تحتوي عناصر SVG تفاعلية أصغر من `43.5px` بسبب التناسب الفيزيائي لصندوق `viewBox` في الارتفاع الضيق لـ `320x568` (أو بطاقات الاتجاه المدمجة في `L1 S16`):
     - `l1-s10-compact-320`: `#g1-table-chick` (`73 x 35.9 px`).
     - `l1-s15-compact-320`: `#g1-talk-bird-behind` و`#g1-talk-bird-front` (`39.4 x 38.8 px`).
     - `l1-s16` على `320 / 360 / 375 / 390 px`: بطاقات `#g1-home-tag-*` (`43.7 x 20.2 px` إلى `68.5 x 31.6 px`) و`#g1-home-monkey` (`26.6 x 31 px` على `320px`).
     - `l2-s12 / s13 / s14` على `320px` فقط: `#g1n-tray-item-0..4` (`32.6 x 32.6 px`؛ تباعد المراكز عرضياً يضيق عن `44px` على `320px` بينما تتوفر أزرار HTML الكبيرة «إسقاط في السلة» بديلاً).
     - `l3-s9` على `320px` فقط: `#g1n3-apple-ga0..5` (`42.6 x 42.6 px`).
   - **المقترح للاعتماد مستقبلاً:** إما إضافة أزرار HTML اتجاهية صريحة بديلة في `L1 S16` (تتجاوز `44px`) أو رفع الحد الأدنى لنسبة ارتفاع مسرح SVG / تقليل عدد الأعمدة الأفقية للأغراض على الشاشات `< 360px` بموافقة المصمم التربوي.
2. **شريط التنقل السفلي على خريطة الوحدات (`g1_u0_sections` فقط):**
   - أظهر فحص `verify_mobile_rtl.mjs` على الخريطة القابلة للتمرير `g1_u0_sections` تقاطعاً بصرياً طبيعياً لحظة التحميل (`scroll=0`) بين شريط `.bottom-tabs` الثابت و`1-2` بطاقة درس أسفل الشاشة (`320px..768px`)، مع اختفاء التداخل تماماً عند الـ `1280px` وغياب أي حجب داخل الدروس الثلاثة نفسها (`occludedCount = 0`).
   - **المقترح:** زيادة الحاشية السفلية لـ `#duolingo-map` أو تقليل ارتفاع `.bottom-tabs` في شاشات `< 768px` في مرحلة لاحقة بموافقة صريحة.
3. **دعم اختصار لوحة المفاتيح (`Enter`/`Space`) المباشر فوق `#g1n-cord-zone`:**
   - حالياً كل صدفة تضع نفسها بالـ `Enter`/`Space` مباشرة، بينما `#g1n-cord-zone` يملك `click` و`.g1n-hit-ring`؛ يمكن مستقبلاً إضافة `keydown` على `#g1n-cord-zone` لتأكيد إسقاط أي صدفة محددة أو إرجاع/هزّ الخيط بلوحة المفاتيح.

---

## 6. نتائج التحقق النهائي الكامل بعد آخر تعديل

تم تشغيل جميع بوابات التحقق بعد آخر تعديل دون أي تجاوز أو استثناء:

| الحزمة / البوابة | النتيجة المقاسة |
|---|---|
| `node tests/grade1-ux-audit-h.mjs --mode=after` | خروج `0` مع `H_AFTER_STRICT_ASSERTIONS_PASSED=1`؛ `perScreenDetails = 252` صفاً؛ `axe-core` `43/43` (`0` مخالفات)؛ تركيز لوحة المفاتيح `7/7` (`0` نقص)؛ `0` أخطاء |
| `node tests/grade1-baseline.mjs` | `6 / 6 passed` |
| `node tests/grade1-chrome-a1.mjs` | كامل اختبارات الوحدة و`DOM/ARIA` وفروق البكسل (`0%` إلى `0.005%`) ناجحة |
| `node tests/grade1-digit-tracer-a2.mjs` | `7 / 7 passed` |
| `node tests/grade1-lifecycle-a3.mjs` | `6 / 6 passed` |
| `node tests/grade1-audio-b1.mjs` | `7 / 7 passed` |
| `node tests/grade1-digit-tracer-b2.mjs` | `6 / 6 passed` |
| `node tests/grade1-topbar-c1.mjs` | `6 / 6 passed` |
| `node tests/grade1-feedback-c2.mjs` | `5 / 5 passed` |
| `node tests/grade1-timer-bag-c3.mjs` | `4 / 4 passed` |
| `node tests/grade1-shared-engine-d1.mjs` | `3 / 3 passed` |
| `node tests/grade1-shared-engine-d2.mjs` | `3 / 3 passed` |
| `node tests/grade1-shared-engine-e.mjs` | `3 / 3 passed` |
| `node tests/grade1-registry-f.mjs` | `4 / 4 passed` |
| `node tests/grade1-shared-cards-g.mjs` | `3 / 3 passed` |
| `npm run build` (`tsc --noEmit`) | نجاح (خروج `0`) |
| `npm run lint` (`tsc --noEmit`) | نجاح (خروج `0`) |
| `verify_mobile_rtl.mjs` على `g1_u0_l1`, `g1_u0_l2`, `g1_u0_l3` | نجاح تام عبر كل المقاسات الستة (`rtlOk=true, overflowPx=0, smallTargets=0, occluded=0`) |
| `verify_mobile_rtl.mjs` على `g1_u0_sections` | `rtlOk=true, overflowPx=0, smallTargets=0` (مع رصد تداخل `.bottom-tabs` على صفوف القائمة أسفل الشاشة كما وُثّق في البند 5) |
| `check_no_emoji.py` على كامل `js/grade1` والملفات المعدلة | خروج `0` (`no emoji`) |
| الخادم المحلي `http://127.0.0.1:4173/` | نشط ويعيد `200 OK` |

---

## 7. الملفات المضافة والمعدّلة في المرحلة H وآلية التراجع الآمن (دون المساس بـ A1–G)

- **الملفات المعدّلة (تقنية محدودة):**
  - `js/grade1/u0-lesson2/art-assets.js`
  - `js/grade1/u0-lesson3/templates-part1.js`
  - `index.html` (تحديث معرّف `?v=` للملفين فقط)
- **الملفات الجديدة:**
  - `tests/grade1-ux-audit-h.mjs`
  - `docs/grade1-ux-audit-H-report.md`
- **تراجع آمن للمرحلة H فقط من نسخ `scratch\pre-h-backup` (تُمنع أوامر `git checkout` أو `rm` على المسارات الحية حتى لا تُحذف تعديلات `A1–G` غير المتتبعة):**
  ```powershell
  $bak = "C:\Users\user\.gemini\antigravity\brain\da0a4134-04e8-4e8d-952d-593827c49c34\scratch\pre-h-backup"
  Copy-Item "$bak\index.html" "c:\Dev\BOOK\index.html" -Force
  Copy-Item "$bak\js\grade1\u0-lesson2\art-assets.js" "c:\Dev\BOOK\js\grade1\u0-lesson2\art-assets.js" -Force
  Copy-Item "$bak\js\grade1\u0-lesson3\templates-part1.js" "c:\Dev\BOOK\js\grade1\u0-lesson3\templates-part1.js" -Force
  # وإذا رُغب بإزالة ملفات المرحلة H الجديدة فقط بعد مراجعتها، تُنقل للأرشيف بدلاً من الحذف القسري.
  ```
