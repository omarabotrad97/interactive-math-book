# تقرير المرحلة K: مكتبة الأنشطة التفاعلية المشتركة القابلة لإعادة الاستخدام للصف الأول (`js/grade1/activities/`)

- **الحالة:** مكتمل عند بوابة المرحلة `K` وجاهز لمراجعة الاعتماد (لم يبدأ تنفيذ الدرس الخامس الحقيقي `g1_u0_l5` ولا المرحلة `L`، وبقي `g1_u0_l5` مقفلاً في الإنتاج، ولم يُدفع أي تعديل إلى GitHub `origin/main`).
- **الهدف:** استخراج أقل قدر فعلي مفيد من أنماط التفاعل المكررة والمثبتة في الصف الأول إلى مكتبة أنشطة مشتركة مرنة تسرّع تأليف الدروس القادمة (`L5–L7+`) مع الحفاظ التام (`0%` فرق بصري، و`100%` تطابق DOM/ARIA/سلوكي/صوتي) على جميع الدروس الحالية (`L1–L4`).

---

## 1. قرار الاستخراج المحدود بناءً على تدقيق التكرار (`K0`)

أظهر فحص جميع ملفات `js/grade1/` أن:
1. الدروس `L1` (`16` شاشة) و`L2` (`15` شاشة، `3,901` سطراً عبر القوالب) و`L3` (`11` شاشة، `2,591` سطراً عبر القوالب) تعتمد على محاكيات فيزيائية وحركات مرتبطة مباشرة بمشاهدها ومحكومة بمقارنات بكسل صارمة (`A1, C3, D1, D2, E, H`)، لذا تُركت سليمة دون أي تعديل (`96 / 100` ملف مطابق حرفياً ببصمة `SHA-256`).
2. تركز التكرار المباشر ذو العائد العالي للدروس القادمة (`L5–L7`) في ثلاثة محاور تفاعلية واضحة داخل الدرس 4 (`1,948` سطراً في قوالبه):
   - **`G1SvgDragDrop` (`js/grade1/activities/svg-drag-drop.js`):** منطق سحب/إفلات المؤشر عبر `setPointerCapture` + النقر المتتالي (Tap-then-Tap) + لوحة المفاتيح (`Enter`/`Space` مع تمرير `viaKeyboard` لصون التركيز) والتنظيف التلقائي عبر `bag` أو `destroy()`. كان معزولاً في `attachRemoveInteraction` (`S1, S5`).
   - **`G1WriteStage` (`js/grade1/activities/write-stage.js`):** إدارة مرحلة الكتابة عبر `G1DigitTracer.mount`، ربط حبر القلم بزر CTA، التقييم والخطأ المنطوق، تتبع `usedHelp`، التنظيف المتكرر الآمن (`cleanup()`)، وضمان عدم إرجاع زر «التالي» إلى «تحقّق» بعد مسح اللوحة عقب النجاح (`isSolved()`). كان مكرراً في `4` مواضع (`createZeroCounterActivitySlide`, `S4`, `S11`, `S13`)؛ مع بقاء خوارزميات `G1DigitTracer` كما هي كلياً.
   - **`G1CountScaffoldActivity` (`js/grade1/activities/count-scaffold-activity.js`):** يضم `createScaffoldController` (محاولة 1 نظيفة بقرص عدّ ذهني، خطأ 1 فتح تلقائي للمساعد البصري وحفظ `assisted=true` فوراً عند التحديث `F5`، خطأ 2+ كشف `3–4` بطاقات `G1NumberCards`، وفرض `noHints: true` الصارم) إضافة لمصنع `createCountAndWriteSlide` المنتقل اختيارياً إلى `G1WriteStage` مع قاموس كلمات `0..10` (`DEFAULT_NUM_WORDS`) الجاهز لدروس `L5–L7`. كان مطبقاً في `createZeroCounterActivitySlide` ومكرراً كلياً داخل فروع الشجرة في `S11`.

---

## 2. جرد الملفات والانخفاض المَقاس في الأسطر وبصمات التحقق (`SHA-256`)

### 2.1 المكتبة الجديدة والملفات المعدّلة والمقارنة المَقاسة قبل `K` وبعدها

| المسار | قبل `K` (الأسطر / الحجم) | بعد `K` (الأسطر / الحجم) | الفارق والوظيفة | بصمة `SHA-256` الحالية |
|---|---|---|---|---|
| `js/grade1/activities/svg-drag-drop.js` | غير موجود | `213` سطراً (`7,294` بايت) | وحدة جديدة: السحب/اللمس/الكيبورد على أي `SVG` | `C22A395BC3DCD58A150C6FAC254A8DA361DAB6D92202BA5F88DD8E48854A4D01` |
| `js/grade1/activities/write-stage.js` | غير موجود | `127` سطراً (`4,405` بايت) | وحدة جديدة: دورة حياة `G1DigitTracer` والـ CTA والصوت | `2AB6C0CE755E4CD016F8D1A171E000859462A1C35724AC289537AD2B9CB364A8` |
| `js/grade1/activities/count-scaffold-activity.js` | غير موجود | `507` أسطر (`19,506` بايت) | وحدة جديدة: السقالات (`createScaffoldController`) + `createCountAndWriteSlide` | `3C57A890C30597F62734FE10BEE7803B180EC4259DB53FA32B8A10CD2E378DEE` |
| `js/grade1/u0-lesson4/templates-part1.js` | `1,232` سطراً (`48,778` B) | `718` سطراً (`29,924` B) | **-514 سطراً (-41.7%)**؛ اعتماد مباشر في `S1, S4, S5` + واجهات توافق للمصنع و`S2` | `8094594573CEDD8167F5BD0C376037AEB86FF30BB6E5A0914EE234F37B4DA0E9` |
| `js/grade1/u0-lesson4/templates-part2.js` | `716` سطراً (`30,481` B) | `586` سطراً (`25,511` B) | **-130 سطراً (-18.2%)**؛ تبني `S11` (فروع الخوخ عدّاً وكتابةً) و`S13 Stage 1` للوحدتين | `B624D777C0FC159AC1C05E10BCAF5B34BE5124AB3FB5AABC155F0F57BABB9A96` |
| `index.html` | `1,248` سطراً (`129,483` B) | `1,251` سطراً (`129,734` B) | ربط 3 أوسمة `<script defer>` لوحدات `activities/*.js` بعد `core/` وقبل الدروس | `B876866A3E98380557561EC29BD7E65252C06E5618F69B0F00E0163250B3B6CA` |
| `docs/grade1-lesson-authoring-standard.md` | `280` سطراً (`26,243` B) | `313` سطراً (`30,305` B) | توثيق API الوحدات الثلاث وأمثلة تأليف جاهزة لدروس `L5–L7` في §4 و§5.3 و§7.1 | `2A048999739FBD29C5AE41DE28A25B02B3C0A437C04FAF980DB66BA5B1C99CCE` |
| `tests/grade1-shared-activities-k.mjs` | غير موجود | `964` سطراً (`43,746` B) | مجموعة اختبار المرحلة `K` المخصصة (تطابق بصري/DOM + تبنٍ حقيقي + وحدة + درس مستقبلي معزول) | `EBBA93B647C7F21451BF3CA600B8B765B1BCFE9C5EE20A63AAFD721F2D49435D` |

- **إجمالي الحذف المباشر من قوالب الدرس 4 وحدها:** **`644` سطراً** (`1,948 -> 1,304`، بنسبة تقليص **`33.1%`**) مع قابلية إعادة الاستخدام الكاملة عبر وحدات `847` سطراً للدروس التالية.

### 2.2 التبني الفعلي في الإنتاج والمثال التجريبي المعزول
1. **`G1SvgDragDrop`:** متبنى فعلياً في **`S1`** (`l4_warmup_remove` بسلة التفاح) وفي **`S5`** (`l4_talk_two_balls` بصينية الكرات)، مع إبقاء `attachRemoveInteraction` واجهة توافق، وتجربة معزولة بمحددات مخصصة (`.demo-token` / `.demo-tray` و`isDropped`).
2. **`G1WriteStage`:** متبنى فعلياً في **`S4`** (`guided` `'0'`)، **`S7–S10`** (`faded` `'0','4','1'` عبر `createCountAndWriteSlide`)، **`S11`** (`faded` `'1','0','2','5'`)، و**`S13 Stage 1`** (`independent` `'0'` مع `primaryMode: 'finish'`).
3. **`G1CountScaffoldActivity`:** متبنى فعلياً عبر `createCountAndWriteSlide` في **`S2, S7, S8, S9, S10, S12`** (`noHints: true`)، وعبر `createScaffoldController` في **`S11`** (`4` فروع متسلسلة مع `resetStepState()` وحفظ `assisted`)، إضافة لنموذج تجريبي معزول للعدد **`6`** (`minVal: 0, maxVal: 10`, `DEFAULT_NUM_WORDS[6] = سِتَّةٌ`) حُذف نظيفاً بعد الاختبار.

### 2.3 النسخة الاحتياطية لما قبل K والاستعادة الآمنة
حُفظت لقطة كاملة (`100` ملف مع `MANIFEST.sha256.txt`) في:
`C:\Users\user\.gemini\antigravity\brain\da0a4134-04e8-4e8d-952d-593827c49c34\scratch\pre-k-backup\`
- بصمات `pre-k-backup`:
  - `index.html`: `0088F5C1484F53ADCE374BD0F83BD48F61987EDA059BAA11C4233F48FC2A8F55`
  - `docs\grade1-lesson-authoring-standard.md`: `5E4003E7905839EB7E993A726EFDC70305932BFB8A1E72BBDA3EA3AE61FF4BB0`
  - `grade1\u0-lesson4\templates-part1.js`: `2858F8038F35E44E5B7E0435BEF800211048B1B22E78BDF3030A0EE5B8D89360`
  - `grade1\u0-lesson4\templates-part2.js`: `FE8BAA6B6AE2766A1C449E26DC4FC1463BEEA033191303F004EF94A4A52E67EC`
- نتيجة التحقق من سلامة بقية الملفات: **`PRE_K_CHECK_UNCHANGED=96`** من أصل `100` ملف دون أي تغيير (`L1–L3`, النواة `core/*`, الأنماط `styles/*`, وبقية الاختبارات).
- **لاستعادة ما قبل المرحلة K بأمان (دون `git checkout`/`git clean` على المسارات غير المتتبعة):** انسخ الملفات الأربعة أعلاه من `pre-k-backup` إلى مساراتها الحية وأزل مجلد `js\grade1\activities\` و`tests\grade1-shared-activities-k.mjs` و`docs\grade1-shared-activities-K-report.md`.

---

## 3. نتائج التحقق الكاملة بعد آخر تعديل (`TOTAL_FAILURES=0`)

نُفّذت الحزمة الكاملة عبر جميع المسارات الـ `18` إضافة إلى بوابات البناء والـ TypeScript ومنع الإيموجي و`verify_mobile_rtl.mjs`:

| المسار / البوابة | الحالة (`EXIT`) | القياسات الفعلية المرصودة |
|---|---|---|
| `node tests/grade1-shared-activities-k.mjs` | **نجح (`EXIT=0`, `STAGE_K_ALL_PASSED=1`)** | `PARITY_ROWS=48` (`8` شاشات متأثرة × `6` مقاسات `320..1280` مطابقة 100% للقطات ما قبل K)؛ `PIXEL_DIFFS_CHECKED=16` (`compact-320` + `desktop-1280`) بفرق **`MAX_PIXEL_DIFF_PCT=0`** (`0.0003%` في التشغيل المنفصل الأول)؛ اختبار كافة المتبنين (`S1, S2, S4, S5, S7, S11, S12, S13`) شاملة إبقاء زر «التالي» بعد مسح `S4` ومقاومة `noHints` في `S12`؛ اختبار التنظيف وإيقاف الصوت والمثال التجريبي المعزول `'6'` بـ `0` مخالفات `axe-core` وأهداف لمس `>= 44px` وبقاء `g1_u0_l5` مقفلاً في الإنتاج. الدليل: `%TEMP%\book-stage-k-audit\stage-k-verification.json`. |
| `node tests/grade1-lesson4-j.mjs` | **نجح (`EXIT=0`, `STAGE_J_ALL_PASSED=1`)** | `MATRIX_ROWS=78`, `SCREENSHOTS=18`, `0` مخالفات `axe-core`, `0` قص أو تمرير عرضي عبر الشاشات والحالات الديناميكية. |
| `node tests/grade1-authoring-contract-i.mjs` | **نجح (`EXIT=0`, `3 / 3`)** | مصفوفة `24` صفاً، `0` أخطاء `axe-core`، وسلامة سقالات الخطأ 1/2 و`noHints`. |
| `node tests/grade1-ux-audit-h.mjs --mode=after` | **نجح (`EXIT=0`)** | مصفوفة `252` صفاً (`L1–L3 × 6`), `0` مخالفات `axe-core`, `H_AFTER_STRICT_ASSERTIONS_PASSED=1`. |
| `baseline` + `A1`..`G` (`14` مجموعة) | **نجحت كلها (`EXIT=0`)** | `baseline` (`6/6`), `A1` (`0%–0.0055%`), `A2` (`7/7`), `A3` (`6/6`), `B1` (`7/7`), `B2` (`6/6`), `C1` (`6/6`), `C2` (`5/5`), `C3` (`4/4`), `D1` (`3/3`), `D2` (`3/3`), `E` (`3/3`), `F` (`4/4`), `G` (`3/3`). |
| `npm run build` و`npm run lint` | **نجحت (`EXIT=0`)** | `npx tsc --noEmit` دون أخطاء. |
| `check_no_emoji.py` | **نجحت (`EXIT=0`)** | فحص `js/grade1/activities` و`js/grade1/u0-lesson4` و`docs/grade1-lesson-authoring-standard.md` و`tests/grade1-shared-activities-k.mjs` (`9` ملفات، `0` إيموجي) + تقرير المرحلة K. |
| `verify_mobile_rtl.mjs` على `127.0.0.1:4173` | **نجحت (`EXIT=0`)** | `g1_u0_l1..l4`: `rtlOk=true`, `overflowPx=0`, `smallTargetsCount=0`, `occludedCount=0` عبر المقاسات الستة؛ و`g1_u0_sections`: `EXIT=0` مع استمرار الملاحظة السابقة للشريط السفلي على الخريطة. |

---

## 4. الحدود الصادقة والحالة التشغيلية

1. تم فحص المخرجات بصرياً عبر لقطات مرحلة K (`after-compact-320-s11.png`, `after-compact-320-s13.png`) وتوثيق النطق عبر محاكي Web Speech / Web Audio في Chromium؛ ولا تزال اختبارات الأجهزة الفيزيائية الميدانية (`iOS/Android/Bluetooth`) بنداً يدوياً قبل النشر العام.
2. الخادم المحلي `http://127.0.0.1:4173/` ما زال عاملاً (`LIVE_STATUS=200`) لمراجعة الاعتماد، ولم يُدفع أي التزام إلى GitHub (`0	0` مقارنةً مع `origin/main`).
