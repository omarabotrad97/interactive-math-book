---
name: book-motion
description: >-
  Design purposeful, interruptible educational animations in BOOK with strict
  SVG wrapper separation, stationary interactive counting states, G1TimerBag
  and requestAnimationFrame teardown, prefers-reduced-motion parity, and reuse
  of shared Grade 1 interaction controllers.
---

# الحركة الفيزيائية والتفاعلية المنضبطة في BOOK (`book-motion`)

مهارة متخصصة لتنظيم الحركة التعليمية داخل مشاهد مشروع **BOOK** بحيث تخدم الفهم التربوي، ولا تربك الطالب أثناء العدّ أو التفاعل، وتلتزم بتفكيك طبقات التحويل في SVG وإدارة الذاكرة والمؤقتات بشكل آمن عبر جميع الدروس.

---

## متى تُستخدم هذه المهارة

- عند إضافة حركة دخول لعناصر قابلة للعدّ (مثل دخول السيارات، تحليق النجوم، أو سقوط المكعبات).
- عند ربط شارات العدّ أو التكبير الفردي بعناصر SVG.
- عند تنفيذ سحب وإفلات فيزيائي أو ردود فعل تفاعلية تتطلب `requestAnimationFrame` أو مؤقتات `setTimeout`.

---

## خطوات التنفيذ

1. **حدّد الغرض التربوي وبداية ونهاية الحركة بوضوح:**
   - للدخول: أعطِ العنصر مساراً قصيراً (مثلاً حركة انزلاق `~550ms`–`620ms` مع دوران عجلات السيارة المتوافق فيزيائياً مع المسافة `theta = (dx / r) * (180 / Math.PI)`).
   - **قاعدة الثبات أثناء العدّ:** بمجرد انتهاء حركة الدخول تتوقف جميع العناصر تماماً قبل بدء العدّ؛ وعند لمس عنصر لعدّه يبقى في موضعه ولا يهرب من تحت إصبع الطفل.

2. **افصل غلاف التموضع في SVG عن الغلاف المتحرك أو المتكبّر:**
   - ضع `transform="translate(x y)"` على الغلاف الخارجي `<g>` للتموضع الثابت (مثال: موضع الشارة `<g transform="translate(26 -22)">`).
   - ضع حركة CSS (`scale(...)`) أو دوران العجلة أو التكبير التفاعلي على غلاف داخلي منفصل `<g class="g1p-count-badge">` مع `transform-box: fill-box; transform-origin: center;`.
   - بدون هذا الفصل، سيكسر تحريك CSS قيمة `translate(x y)` في SVG ويدفع الشارة إلى `(0, 0)`.

3. **حافظ على ثبات DOM أثناء الحركة ولا تستبدل `stageEl.innerHTML`:**
   - أثناء عمل `requestAnimationFrame` أو أثناء العدّ، حدّث الشارات (`data-visible`، `textContent`) والعداد وسمات `aria-*` موضعياً (`syncInPlace`) دون إعادة بناء شجرة SVG كاملة.

4. **نظّف المؤقتات و`requestAnimationFrame` عند المغادرة أو الإعادة:**
   - مرّر كل `setTimeout` و`requestAnimationFrame` والمستمعات عبر `G1TimerBag` (`bag.setTimeout`، `bag.requestAnimationFrame`، `bag.on`، `bag.addCleanup`).
   - أضف متغيّر حراسة `disposed` يُفعّل عند `reset()` أو الخروج من الشاشة بحيث يتوقف أي إطار `RAF` فوريّاً إذا غادر الطفل أثناء دخول السيارات، وعند العودة يبدأ الدخول بنظافة دون تداخل حلقتين.

5. **التزم بـ `prefers-reduced-motion: reduce`:**
   - افحص `window.matchMedia('(prefers-reduced-motion: reduce)').matches` قبل إطلاق حركة الدخول:
     - عند التفعيل، تجاوز `requestAnimationFrame` وضع العناصر في الحالة النهائية المستقرة مباشرةً (`entrySettled = true`)، مع الإبقاء التام على شارات العدّ والتغذية الراجعة.

6. **استفد من مكوّنات التفاعل المشتركة أولاً:**
   - استخدم `G1CountScaffoldActivity.attachTapToCount` للعدّ باللمس ولوحة المفاتيح وتحديث الشارات.
   - استخدم `G1CountScaffoldActivity.createScaffoldController` لإدارة العداد (`0`..`max`) وسقالة الخطأ ذات المستويين (`Error 1` مساعد بصري + `Error 2` بطاقات `G1NumberCards`).
   - استخدم `G1SvgDragDrop` لأنشطة السحب والوضع، و`G1Audio` / `speakNow` مع إيقاف النطق عند المغادرة.

---

## مثال تطبيقي من مشروع BOOK

المرجع: [js/grade1/u0-lesson5/cars-explore-preview.js](../../../js/grade1/u0-lesson5/cars-explore-preview.js) و[js/grade1/activities/count-scaffold-activity.js](../../../js/grade1/activities/count-scaffold-activity.js).

```javascript
/* 1. فصل غلاف تموضع الشارة عن عنصر التكبير في SVG */
const badgeSvg =
  '<g transform="translate(26 -22)" pointer-events="none">' +
  '  <g class="g1p-badge-inner" data-count-badge="true" data-visible="false">' +
  '    <circle data-count-badge-circle="true" cx="0" cy="0" r="11.5" .../>' +
  '    <text data-count-badge-text="true" x="0" y="4.2" ...></text>' +
  '  </g>' +
  '</g>';

/* 2. دوران العجلات متوافقاً مع المسافة في حركة الدخول وإلغاؤه النظيف عند الخروج */
function startCarsEntry(svgRoots, bag, onSettled) {
  if (isReducedMotion()) {
    onSettled();
    return;
  }
  const travel = 26;
  const wheelR = 6.8;
  let stopped = false;
  bag.addCleanup(() => { stopped = true; });
  const t0 = performance.now();
  function frame(now) {
    if (stopped) return;
    const p = Math.min(1, (now - t0) / 580);
    const curDx = travel * (1 - (1 - Math.pow(1 - p, 3)));
    const rotDeg = (curDx / wheelR) * (180 / Math.PI); // يتناقص مع السير يساراً
    /* تحريك الغلاف الداخلي فقط مع بقاء الظل ثابتاً */
    if (p < 1) bag.requestAnimationFrame(frame);
    else onSettled();
  }
  bag.requestAnimationFrame(frame);
}
```

---

## معايير القبول القابلة للفحص

1. **تطابق دوران العجلات مع اتجاه المسار:** في سيارات تواجه اليسار، تتناقص زاوية الدوران أثناء السير نحو اليسار وتنتهي عند `0deg` دون إزاحات متبقية.
2. **ثبات العناصر أثناء العدّ:** بعد انتهاء الدخول، تحافظ السيارات على إحداثيات ثابتة عند اللمس المتكرر أو السريع ولا تختفي الشارات في الزاوية `(0, 0)`.
3. **مغادرة آمنة منتصف الحركة:** الخروج أثناء حركة الدخول ثم العودة يسجّل `0` أخطاء كونسول، ويُنهي حلقة `RAF` السابقة فوراً دون تضاعف أو تجمّد التفاعل.
4. **تقليل الحركة:** تفعيل `emulateMedia({ reducedMotion: 'reduce' })` يستقر بالمشهد فوراً مع بقاء العدّ التفاعلي والشارات فعّالة بالكامل.
5. **أصالة المكونات:** إتمام التفاعل عبر `G1CountScaffoldActivity.attachTapToCount` و`G1TimerBag` و`G1Audio` بدون نسخ منطق المحرك.
