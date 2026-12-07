/* ==========================================================================
   Grade 1 Unit 0 Lesson 5 — Isolated Cars Explore Prototype (Preview Only)
   Skills Applied: book-illustration, book-motion, book-mobile-rtl
   - URL Preview Routes: ?view=g1_u0_l5_cars_preview or #g1_u0_l5_cars_preview
   - Preserves exact Page 16 3x7 matrix (6 red, 7 green, 8 blue = 21 cars)
   - Sequential prompts: Red (6) -> Green (7) -> Blue (8), starting from 0 each
   - Reuses G1CountScaffoldActivity (attachTapToCount + createScaffoldController),
     G1TimerBag, G1FeedbackPresenter, G1EngineChrome, and G1Audio.
   - Completely isolated from production g1_u0_l5 & G1LessonRegistry.
   ========================================================================== */

(function attachG1L5CarsPreview(global) {
  'use strict';

  const PREVIEW_VIEW_MODE = 'g1_l5_cars_preview';
  const STORAGE_KEY = 'book_g1_l5_cars_preview_v1';

  /* Exact Textbook p. 16 Mixed Car Matrix (3 rows x 7 columns, L -> R):
     Red = 6, Green = 7, Blue = 8 -> Total = 21 */
  const CAR_ROWS = Object.freeze([
    ['red', 'red', 'blue', 'red', 'green', 'blue', 'blue'],
    ['blue', 'red', 'green', 'green', 'green', 'blue', 'red'],
    ['red', 'blue', 'blue', 'green', 'blue', 'green', 'green']
  ]);

  const CAR_COLOR_META = Object.freeze({
    red: {
      ar: 'حمراء',
      fillMain: 'var(--g1p-car-red)',
      fillHi: 'var(--g1p-car-red-hi)',
      fillDeep: 'var(--g1p-car-red-deep)',
      stripe: 'var(--g1p-car-red-stripe)',
      total: 6,
      choiceOrder: [5, 6, 7]
    },
    green: {
      ar: 'خضراء',
      fillMain: 'var(--g1p-car-green)',
      fillHi: 'var(--g1p-car-green-hi)',
      fillDeep: 'var(--g1p-car-green-deep)',
      stripe: 'var(--g1p-car-green-stripe)',
      total: 7,
      choiceOrder: [6, 7, 8]
    },
    blue: {
      ar: 'زرقاء',
      fillMain: 'var(--g1p-car-blue)',
      fillHi: 'var(--g1p-car-blue-hi)',
      fillDeep: 'var(--g1p-car-blue-deep)',
      stripe: 'var(--g1p-car-blue-stripe)',
      total: 8,
      choiceOrder: [7, 8, 9]
    }
  });

  const WARMUP_CARS = Object.freeze([
    { id: 'warm_1', color: 'red' },
    { id: 'warm_2', color: 'blue' },
    { id: 'warm_3', color: 'red' }
  ]);

  const WARMUP_STEPS = Object.freeze([
    {
      narration: '«أَبْحَثُ عَنِ السَّيّاراتِ الْحَمْراءِ» — أَتْرُكُ الزَّرْقاءَ في الْوَسَطِ.',
      speech: 'أبحث عن السيارات الحمراء',
      feedback: 'لاحظ: نبحث عن السيارات الحمراء فقط، ونترك السيارة الزرقاء.',
      ctaLabel: 'عُدَّ الأولى',
      countedIds: []
    },
    {
      narration: '«واحِدَةٌ» — نَضَعُ <bdi dir="ltr">1</bdi> فَوْقَ السَّيّارَةِ الْحَمْراءِ الأولى.',
      speech: 'واحدة',
      feedback: 'أشرنا إلى السيارة الحمراء الأولى: واحدة (1).',
      ctaLabel: 'عُدَّ الثّانِيَةَ',
      countedIds: ['warm_1']
    },
    {
      narration: '«اثْنَتانِ» — هُنا سَيّارَتانِ حَمْراوانِ (<bdi dir="ltr">2</bdi>)!',
      speech: 'اثنتان! هنا سيارتان حمراوان',
      feedback: 'هنا سيارتان حمراوان! الآن أنت مستعدّ لعدّ السيارات في صورة الكتاب.',
      ctaLabel: 'أَبْدَأُ أَسْتَكْشِفُ',
      countedIds: ['warm_1', 'warm_3']
    }
  ]);

  const QUESTION_STEPS = Object.freeze([
    {
      id: 'q_red',
      color: 'red',
      targetCount: 6,
      prompt: 'كَمْ سَيّارَةً حَمْراءَ في الصّورَةِ؟',
      speakPrompt: 'كم سيارة حمراء في الصورة؟',
      nextLabel: 'التالي: السيارات الخضراء'
    },
    {
      id: 'q_green',
      color: 'green',
      targetCount: 7,
      prompt: 'كَمْ سَيّارَةً خَضْراءَ في الصّورَةِ؟',
      speakPrompt: 'كم سيارة خضراء في الصورة؟',
      nextLabel: 'التالي: السيارات الزرقاء'
    },
    {
      id: 'q_blue',
      color: 'blue',
      targetCount: 8,
      prompt: 'كَمْ سَيّارَةً زَرْقاءَ في الصّورَةِ؟',
      speakPrompt: 'كم سيارة زرقاء في الصورة؟',
      nextLabel: 'عرض النتيجة'
    }
  ]);

  const NUMBER_WORDS = Object.freeze({
    0: { ar: 'صِفْرٌ', plain: 'صفر' },
    1: { ar: 'واحِدٌ', plain: 'واحد' },
    2: { ar: 'اثْنانِ', plain: 'اثنان' },
    3: { ar: 'ثَلاثَةٌ', plain: 'ثلاثة' },
    4: { ar: 'أَرْبَعَةٌ', plain: 'أربعة' },
    5: { ar: 'خَمْسَةٌ', plain: 'خمسة' },
    6: { ar: 'سِتَّةٌ', plain: 'ستة' },
    7: { ar: 'سَبْعَةٌ', plain: 'سبعة' },
    8: { ar: 'ثَمانِيَةٌ', plain: 'ثمانية' },
    9: { ar: 'تِسْعَةٌ', plain: 'تسعة' },
    10: { ar: 'عَشَرَةٌ', plain: 'عشرة' }
  });

  const ALL_CARS = [];
  for (let r = 0; r < CAR_ROWS.length; r += 1) {
    for (let c = 0; c < CAR_ROWS[r].length; c += 1) {
      ALL_CARS.push({
        index: r * 7 + c,
        id: 'car_r' + (r + 1) + '_c' + (c + 1),
        row: r,
        col: c,
        color: CAR_ROWS[r][c]
      });
    }
  }

  let uidSeq = 0;
  function nextUid(prefix) {
    uidSeq += 1;
    return 'g1p-' + prefix + '-' + uidSeq;
  }

  function isReducedMotion() {
    return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /**
   * Canonical reusable SVG car renderer parameterized by color key & unique IDs.
   * Implements book-illustration & book-motion rules:
   * - Unified left-facing perspective, top-left glare, readable cabin glass, 2 wheels
   * - Unique per-instance gradient IDs
   * - Stationary shadow separated from moving entry group
   * - Outer translate wrapper separated from inner scaled badge
   */
  function renderCarTileSvg(opts) {
    const o = opts || {};
    const car = o.car || ALL_CARS[0];
    const colorKey = car.color || 'red';
    const meta = CAR_COLOR_META[colorKey] || CAR_COLOR_META.red;
    const countNum = Number(o.countNum) || 0;
    const isCounted = countNum > 0;
    const showBadge = Boolean(o.showBadge !== false);
    const showHelperHalo = Boolean(o.showHelperHalo);
    const uid = nextUid(car.id || colorKey);
    const bodyGradId = uid + '-body';
    const glassGradId = uid + '-glass';

    /* Non-color pattern cue per vehicle family */
    const motif =
      colorKey === 'red'
        ? '<path d="M -21 1 L 23 1" stroke="' + meta.stripe + '" stroke-width="2.1" stroke-linecap="round" opacity="0.92"/>' +
          '<path d="M -14 4 L 16 4" stroke="' + meta.stripe + '" stroke-width="1.3" stroke-linecap="round" opacity="0.72"/>'
        : colorKey === 'green'
          ? '<path d="M -5 -20 L 12 -20" stroke="' + meta.fillDeep + '" stroke-width="2.6" stroke-linecap="round"/>' +
            '<circle cx="1" cy="-21.2" r="1.4" fill="' + meta.stripe + '"/>' +
            '<circle cx="8" cy="-21.2" r="1.4" fill="' + meta.stripe + '"/>'
          : '<circle cx="4" cy="0.5" r="2.4" fill="' + meta.stripe + '"/><circle cx="12" cy="0.5" r="2.4" fill="' + meta.stripe + '"/>' +
            '<path d="M -20 -1 Q -12 -3 -5 -1" fill="none" stroke="' + meta.stripe + '" stroke-width="1.5" stroke-linecap="round" opacity="0.84"/>';

    const wheelMarkup =
      '<g class="g1p-car-wheel-rot">' +
      '<circle cx="0" cy="0" r="6.8" fill="var(--g1p-car-tire)"/>' +
      '<circle cx="0" cy="0" r="3.6" fill="var(--g1p-car-rim)"/>' +
      '<circle cx="0" cy="0" r="1.3" fill="var(--g1p-car-tire)"/>' +
      '<line x1="-2.9" y1="0" x2="-1.5" y2="0" stroke="var(--g1p-car-tire)" stroke-width="1.1" stroke-linecap="round"/>' +
      '<line x1="1.5" y1="0" x2="2.9" y2="0" stroke="var(--g1p-car-tire)" stroke-width="1.1" stroke-linecap="round"/>' +
      '<line x1="0" y1="-2.9" x2="0" y2="-1.5" stroke="var(--g1p-car-tire)" stroke-width="1.1" stroke-linecap="round"/>' +
      '<line x1="0" y1="1.5" x2="0" y2="2.9" stroke="var(--g1p-car-tire)" stroke-width="1.1" stroke-linecap="round"/>' +
      '</g>';

    const defs =
      '<defs>' +
      '<linearGradient id="' + bodyGradId + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
      '<stop offset="0%" stop-color="' + meta.fillHi + '"/>' +
      '<stop offset="44%" stop-color="' + meta.fillMain + '"/>' +
      '<stop offset="100%" stop-color="' + meta.fillDeep + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + glassGradId + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="var(--g1p-car-glass-top)"/>' +
      '<stop offset="100%" stop-color="var(--g1p-car-glass-bot)"/>' +
      '</linearGradient>' +
      '</defs>';

    const badgeSvg = showBadge
      ? '<g transform="translate(24 -21)" pointer-events="none">' +
        '<g class="g1p-count-badge" data-count-badge="true" data-visible="' +
        String(isCounted) +
        '" data-source="' +
        (isCounted ? 'user' : 'none') +
        '">' +
        '<circle data-count-badge-circle="true" cx="0" cy="0" r="11.5" fill="var(--g1-primary)" stroke="var(--g1-surface)" stroke-width="2.2"/>' +
        '<text data-count-badge-text="true" x="0" y="4.3" text-anchor="middle" font-size="13" font-weight="900" font-family="var(--g1-font-num)" fill="var(--g1-ink-on-primary)">' +
        (isCounted ? String(countNum) : '') +
        '</text>' +
        '</g>' +
        '</g>'
      : '';

    const haloSvg =
      '<rect class="g1p-helper-ring" x="-36" y="-27" width="74" height="50" rx="11" fill="none" stroke="var(--g1-hint-glow)" stroke-width="2.4" stroke-dasharray="5 3" opacity="' +
      (showHelperHalo && !isCounted ? '1' : '0') +
      '" pointer-events="none"/>';

    const carArt =
      '<g class="g1p-car-entry-wrap">' +
      '<g class="g1p-car-art">' +
      '<path d="M 21 -6 L 28 -11 L 30.5 -8.5 L 25.5 -2.5 Z" fill="' + meta.fillDeep + '" stroke="' + meta.fillDeep + '" stroke-width="1" stroke-linejoin="round"/>' +
      '<path d="M -27 8 Q -29 -3 -16.5 -5 L -5 -17.5 Q 2 -20.5 15 -17.5 L 23.5 -7 Q 28.5 -5 28.5 4 L 27.5 8 Z" fill="url(#' + bodyGradId + ')" stroke="' + meta.fillDeep + '" stroke-width="1.7" stroke-linejoin="round"/>' +
      '<path d="M -23 -2 Q -18 -4 -14 -4" fill="none" stroke="' + meta.fillHi + '" stroke-width="1.6" stroke-linecap="round" opacity="0.88"/>' +
      '<path d="M -13 -5 L -3.5 -14.8 L 12 -14.8 L 19 -5 Z" fill="url(#' + glassGradId + ')" stroke="' + meta.fillDeep + '" stroke-width="1.25" stroke-linejoin="round"/>' +
      '<path d="M -9 -6.5 L -2.5 -13.4 L 0.2 -13.4 L -5.5 -6.5 Z" fill="var(--g1-surface)" opacity="0.62"/>' +
      '<line x1="3.5" y1="-14.8" x2="3.5" y2="-5" stroke="' + meta.fillDeep + '" stroke-width="1.5"/>' +
      '<path d="M 3.5 -4.5 L 3.5 6.5" stroke="' + meta.fillDeep + '" stroke-width="1" opacity="0.55"/>' +
      '<rect x="6" y="-2.2" width="3.8" height="1.6" rx="0.8" fill="' + meta.fillDeep + '" opacity="0.72"/>' +
      '<rect x="-29.5" y="4.5" width="5" height="3.2" rx="1.4" fill="var(--g1p-car-rim)" stroke="' + meta.fillDeep + '" stroke-width="0.9"/>' +
      '<rect x="24.5" y="4.5" width="4.8" height="3.2" rx="1.4" fill="var(--g1p-car-rim)" stroke="' + meta.fillDeep + '" stroke-width="0.9"/>' +
      '<ellipse cx="-25.5" cy="1.5" rx="3.1" ry="2.2" fill="var(--g1p-car-headlight)" stroke="' + meta.fillDeep + '" stroke-width="0.9"/>' +
      '<rect x="24.8" y="-1.5" width="3.4" height="4.2" rx="1.2" fill="var(--g1p-car-taillight)"/>' +
      motif +
      '<path d="M -22.5 8.5 A 7.6 7.6 0 0 1 -7.5 8.5 Z" fill="' + meta.fillDeep + '" opacity="0.55"/>' +
      '<path d="M 7.5 8.5 A 7.6 7.6 0 0 1 22.5 8.5 Z" fill="' + meta.fillDeep + '" opacity="0.55"/>' +
      '<g transform="translate(-15 10)">' + wheelMarkup + '</g>' +
      '<g transform="translate(15 10)">' + wheelMarkup + '</g>' +
      '</g>' +
      '</g>';

    return (
      '<svg class="' +
      (o.svgClass || 'g1p-car-svg') +
      '" viewBox="-40 -34 82 58" aria-hidden="true">' +
      defs +
      haloSvg +
      '<ellipse class="g1p-car-shadow" cx="0" cy="17" rx="27" ry="4.4" fill="var(--g1p-road-shadow)"/>' +
      carArt +
      badgeSvg +
      '</svg>'
    );
  }

  function createDefaultStore() {
    return {
      stepIdx: -1,
      warmupSub: 0,
      completedSteps: {},
      slideRecords: {
        q_red: { status: 'not_started', assisted: false, data: { pickedVal: 0, errCount: 0, tappedIds: [] } },
        q_green: { status: 'not_started', assisted: false, data: { pickedVal: 0, errCount: 0, tappedIds: [] } },
        q_blue: { status: 'not_started', assisted: false, data: { pickedVal: 0, errCount: 0, tappedIds: [] } }
      }
    };
  }

  function loadStore() {
    const base = createDefaultStore();
    try {
      const raw = global.sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      const idx = Number(parsed.stepIdx);
      base.stepIdx = Number.isInteger(idx) && idx >= -1 && idx <= 3 ? idx : -1;
      const wSub = Number(parsed.warmupSub);
      base.warmupSub = Number.isInteger(wSub) && wSub >= 0 && wSub <= 2 ? wSub : 0;
      if (parsed.completedSteps && typeof parsed.completedSteps === 'object') {
        base.completedSteps = parsed.completedSteps;
      }
      if (parsed.slideRecords && typeof parsed.slideRecords === 'object') {
        Object.keys(base.slideRecords).forEach((k) => {
          if (parsed.slideRecords[k] && typeof parsed.slideRecords[k] === 'object') {
            base.slideRecords[k] = parsed.slideRecords[k];
          }
        });
      }
      return base;
    } catch (_) {
      return base;
    }
  }

  function saveStore(store) {
    try {
      global.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (_) {
      /* Ignore storage quota errors in restricted frames */
    }
  }

  let opened = false;
  let chromeBag = null;
  let bag = null;
  let presenter = null;
  let tapCtrl = null;
  let scaffold = null;
  let store = loadStore();
  let entrySettled = false;
  let wrongColorTaps = 0;
  let returnFocusAfterError = false;
  let returnViewInfo = { mapSubView: 'g1_u0_sections', lesson5: false };
  let activeOnExit = null;

  function byId(id) {
    return global.document ? global.document.getElementById(id) : null;
  }

  function stopSpeech() {
    if (global.G1Audio && typeof global.G1Audio.stopSpeech === 'function') {
      global.G1Audio.stopSpeech();
    } else if (typeof global.stopSpeech === 'function') {
      global.stopSpeech();
    }
  }

  function speakNow(text) {
    if (global.G1Audio && typeof global.G1Audio.speakNow === 'function') {
      global.G1Audio.speakNow(text);
    }
  }

  function speakAuto(text) {
    if (global.G1Audio && typeof global.G1Audio.speakAuto === 'function') {
      global.G1Audio.speakAuto(text);
    }
  }

  function playPop() {
    if (global.G1Audio && typeof global.G1Audio.playPop === 'function') global.G1Audio.playPop();
  }

  function playHint() {
    if (global.G1Audio && typeof global.G1Audio.playHint === 'function') global.G1Audio.playHint();
  }

  function playSuccess() {
    if (global.G1Audio && typeof global.G1Audio.playSuccess === 'function') global.G1Audio.playSuccess();
  }

  function syncMuteUI() {
    const muted = global.G1Audio && typeof global.G1Audio.isMuted === 'function' ? global.G1Audio.isMuted() : false;
    const btn = byId('g1p-mute-btn');
    const icon = byId('g1p-mute-icon');
    const I = (global.G1EngineChrome && global.G1EngineChrome.ICONS) || { speaker: '', muted: '' };
    if (btn) {
      btn.setAttribute('aria-pressed', String(muted));
      btn.setAttribute('aria-label', muted ? 'تشغيل الصوت' : 'كتم الصوت');
    }
    if (icon) icon.innerHTML = muted ? I.muted : I.speaker;
  }

  function syncHeaderUI() {
    const fill = byId('g1p-progress-fill');
    const track = byId('g1p-progress-track');
    const badge = byId('g1p-slide-badge');
    if (store.stepIdx < 0) {
      if (fill) fill.style.width = '12%';
      if (track) track.setAttribute('aria-valuenow', '12');
      if (badge) badge.textContent = 'تمهيد';
      syncMuteUI();
      return;
    }
    const doneSteps = Math.min(3, Math.max(0, store.stepIdx));
    const stepNum = store.stepIdx >= 3 ? 3 : store.stepIdx + 1;
    const pct = store.stepIdx >= 3 ? 100 : Math.round(((doneSteps + (store.completedSteps[QUESTION_STEPS[store.stepIdx].id] ? 1 : 0)) / 3) * 100);
    if (fill) fill.style.width = Math.max(12, pct) + '%';
    if (track) track.setAttribute('aria-valuenow', String(pct));
    if (badge) badge.innerHTML = '<bdi dir="ltr">' + String(stepNum) + ' / 3</bdi>';
    syncMuteUI();
  }

  function currentStep() {
    return store.stepIdx >= 0 && store.stepIdx < 3 ? QUESTION_STEPS[store.stepIdx] : null;
  }

  function createStepCtx(step) {
    return {
      getSlideRecord() {
        return store.slideRecords[step.id] || null;
      },
      saveSlideState(payload) {
        const rec = store.slideRecords[step.id] || { status: 'in_progress', assisted: false, data: {} };
        rec.data = Object.assign({}, rec.data || {}, payload || {});
        if (payload && payload.assisted) rec.assisted = true;
        if (rec.status === 'not_started') rec.status = 'in_progress';
        store.slideRecords[step.id] = rec;
        saveStore(store);
      },
      playPop,
      playHint,
      speakNow
    };
  }

  function runCarsEntryAnimation(gridEl) {
    const roadCard = byId('g1p-cars-road');
    if (isReducedMotion() || !gridEl) {
      entrySettled = true;
      if (roadCard) roadCard.setAttribute('data-entering', 'false');
      if (tapCtrl) tapCtrl.sync();
      return;
    }

    entrySettled = false;
    if (roadCard) roadCard.setAttribute('data-entering', 'true');
    const entryWraps = Array.from(gridEl.querySelectorAll('.g1p-car-entry-wrap'));
    const wheelRots = Array.from(gridEl.querySelectorAll('.g1p-car-wheel-rot'));
    if (!entryWraps.length) {
      entrySettled = true;
      if (roadCard) roadCard.setAttribute('data-entering', 'false');
      return;
    }

    const travelPx = 22;
    const wheelRadius = 6.8;
    const durationMs = 580;
    const startMs = global.performance ? global.performance.now() : Date.now();
    let cancelled = false;

    bag.addCleanup(() => {
      cancelled = true;
      for (let i = 0; i < entryWraps.length; i += 1) entryWraps[i].removeAttribute('transform');
      for (let j = 0; j < wheelRots.length; j += 1) wheelRots[j].removeAttribute('transform');
    });

    function frame(now) {
      if (cancelled || !opened) return;
      const elapsed = Math.max(0, (now || Date.now()) - startMs);
      const raw = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - raw, 3);
      const curDx = travelPx * (1 - eased);
      const rotDeg = (curDx / wheelRadius) * (180 / Math.PI);

      for (let i = 0; i < entryWraps.length; i += 1) {
        entryWraps[i].setAttribute('transform', 'translate(' + curDx.toFixed(1) + ' 0)');
      }
      for (let j = 0; j < wheelRots.length; j += 1) {
        wheelRots[j].setAttribute('transform', 'rotate(' + rotDeg.toFixed(1) + ')');
      }

      if (raw < 1) {
        bag.requestAnimationFrame(frame);
      } else {
        entrySettled = true;
        if (roadCard) roadCard.setAttribute('data-entering', 'false');
        for (let i = 0; i < entryWraps.length; i += 1) {
          entryWraps[i].removeAttribute('transform');
        }
        for (let j = 0; j < wheelRots.length; j += 1) {
          wheelRots[j].removeAttribute('transform');
        }
        if (tapCtrl) tapCtrl.sync();
        const step = currentStep();
        if (step && !store.completedSteps[step.id]) {
          const meta = CAR_COLOR_META[step.color];
          setFeedback('idle', 'اضغط على كل سيارة ' + meta.ar + ' لعدّها، ثم تحقّق.');
        }
      }
    }

    bag.requestAnimationFrame(frame);
  }

  function setFeedback(tone, text) {
    if (presenter) {
      presenter.setFeedback(tone, text, { speak: false });
    }
  }

  function syncPrimaryAction(opts) {
    const btn = byId('g1p-primary-btn');
    if (!btn) return;
    btn.setAttribute('data-mode', opts.mode || 'check');
    btn.textContent = opts.label || 'تحقّق';
    btn.disabled = Boolean(opts.disabled);
    btn.onclick = typeof opts.onClick === 'function' ? opts.onClick : null;
  }

  function getCurrentTappedIds() {
    const step = currentStep();
    if (!step) return [];
    const rec = store.slideRecords[step.id];
    const list = rec && rec.data && Array.isArray(rec.data.tappedIds) ? rec.data.tappedIds : [];
    return list;
  }

  function setCurrentTappedIds(nextIds) {
    const step = currentStep();
    if (!step) return;
    const rec = store.slideRecords[step.id] || { status: 'in_progress', assisted: false, data: {} };
    rec.data = Object.assign({}, rec.data || {}, {
      tappedIds: nextIds.slice(),
      pickedVal: nextIds.length
    });
    store.slideRecords[step.id] = rec;
    saveStore(store);
  }

  function syncCountsInPlace() {
    const step = currentStep();
    if (!step) return;
    const tapped = getCurrentTappedIds();
    const numEl = byId('g1p-cars-tapped-num');
    if (numEl) numEl.textContent = String(tapped.length);
    const readout = byId('g1z-dial-readout-' + step.id);
    if (readout && scaffold) {
      readout.textContent = '';
      const bdi = global.document.createElement('bdi');
      bdi.setAttribute('dir', 'ltr');
      bdi.textContent = String(scaffold.state.pickedVal);
      readout.appendChild(bdi);
      readout.setAttribute('aria-label', 'العدد المختار ' + String(scaffold.state.pickedVal));
    }
    if (scaffold) {
      const solved = Boolean(store.completedSteps[step.id]);
      const minus = byId('g1z-dial-minus-' + step.id);
      const plus = byId('g1z-dial-plus-' + step.id);
      if (minus) minus.disabled = solved || scaffold.state.pickedVal <= 0;
      if (plus) plus.disabled = solved || scaffold.state.pickedVal >= 10;
    }
    syncHelperVisualsInPlace();
  }

  function syncHelperVisualsInPlace() {
    const step = currentStep();
    const stageEl = byId('g1p-stage');
    if (!step || !stageEl || !scaffold) return;
    const tapped = getCurrentTappedIds();
    const helperOpen = Boolean(scaffold.state.visualHelperOpen);

    stageEl.querySelectorAll('.g1p-car-tile').forEach((tile) => {
      const carId = tile.getAttribute('data-car-id');
      const color = tile.getAttribute('data-car-color');
      const isHighlight = helperOpen && color === step.color && tapped.indexOf(carId) < 0;
      tile.classList.toggle('is-helper-target', isHighlight);
      const ring = tile.querySelector('.g1p-helper-ring');
      if (ring) ring.setAttribute('opacity', isHighlight ? '1' : '0');
    });
  }

  function renderEntryDock(step) {
    const entrySlot = byId('g1p-entry-slot');
    if (!entrySlot || !scaffold) return;
    const meta = CAR_COLOR_META[step.color];
    const tappedCount = getCurrentTappedIds().length;
    const isErr2 = Boolean(scaffold.state.guidedChoicesVisible);
    const helperTitle = isErr2
      ? 'عُدَّ السَّيّاراتِ الَّتي عَلَّمْتَها، ثُمَّ اخْتَرِ الْعَدَدَ.'
      : 'ابْحَثْ عَنْ سَيّارَةٍ ' + meta.ar + '، وَالمَسْها كَيْ تَتَذَكَّرَ أَنَّكَ عَدَدْتَها.';
    const helperTokens =
      '<span class="g1z-helper-token">عَدَدْتَ الآنَ: <bdi dir="ltr">' +
      String(tappedCount) +
      '</bdi></span>' +
      '<span class="g1z-helper-token"><span class="g1p-color-dot is-' +
      step.color +
      '" aria-hidden="true"></span><span>الْمَطْلوبُ: السَّيّاراتُ ال' +
      meta.ar +
      '</span></span>';

    const solved = Boolean(store.completedSteps[step.id]);
    entrySlot.innerHTML = scaffold.renderEntryHtml({
      locked: solved,
      helperTitle,
      helperTokens,
      choiceOrder: meta.choiceOrder
    });

    scaffold.bindEntryEvents(entrySlot, bag, {
      isLocked: () => Boolean(store.completedSteps[step.id]),
      onChange() {
        scaffold.persist();
      },
      onHelp() {
        scaffold.persist();
        syncHelperVisualsInPlace();
        setFeedback('hint', helperTitle);
        speakNow('أبرِزت السيارات ' + meta.ar + ' المتبقية');
      },
      onRender() {
        renderEntryDock(step);
        syncHelperVisualsInPlace();
      }
    });

    if (returnFocusAfterError && scaffold.state.guidedChoicesVisible) {
      returnFocusAfterError = false;
      const cardsDock = byId('g1z-guided-cards-' + step.id);
      if (cardsDock && typeof cardsDock.scrollIntoView === 'function') {
        cardsDock.scrollIntoView({ block: 'nearest', behavior: isReducedMotion() ? 'instant' : 'smooth' });
      }
    }
  }

  function renderWarmupStep(options) {
    const o = options || {};
    const subIdx = Math.max(0, Math.min(2, Number(store.warmupSub) || 0));
    const subSpec = WARMUP_STEPS[subIdx];
    entrySettled = true;

    const promptEl = byId('g1p-prompt');
    const statusRow = byId('g1p-status-row');
    const stageEl = byId('g1p-stage');

    if (promptEl) promptEl.innerHTML = 'مِثالٌ مَحْلولٌ: أَبْحَثُ عَنِ السَّيّاراتِ الْحَمْراءِ';
    if (statusRow) {
      statusRow.hidden = false;
      statusRow.innerHTML =
        '<span class="g1p-target-chip">' +
        '<span class="g1p-color-dot is-red" aria-hidden="true"></span>' +
        '<span>المطلوب: السيارات الحمراء</span>' +
        '</span>' +
        '<span class="g1p-count-pill">عَدَدْتَ: <bdi dir="ltr" id="g1p-warmup-count">' +
        String(subSpec.countedIds.length) +
        '</bdi></span>';
    }
    syncHeaderUI();

    if (stageEl) {
      const carsHtml = WARMUP_CARS.map((car) => {
        const idx = subSpec.countedIds.indexOf(car.id);
        const cNum = idx >= 0 ? idx + 1 : 0;
        const isFocus = cNum > 0;
        const isSkip = car.color === 'blue' && subIdx >= 1;
        const tagText = isFocus
          ? cNum === 1
            ? 'واحدة'
            : 'اثنتان'
          : car.color === 'blue' && subIdx >= 1
            ? 'زرقاء (نتركها)'
            : car.color === 'red'
              ? 'حمراء'
              : 'زرقاء';

        return (
          '<div class="g1p-warmup-slot' +
          (isFocus ? ' is-warmup-focus' : '') +
          (isSkip ? ' is-warmup-skip' : '') +
          '" data-warmup-car="' +
          car.id +
          '" data-car-color="' +
          car.color +
          '">' +
          renderCarTileSvg({ car, countNum: cNum, svgClass: 'g1p-car-svg' }) +
          '<span class="g1p-warmup-tag">' +
          tagText +
          '</span>' +
          '</div>'
        );
      }).join('');

      const dotsHtml = [0, 1, 2]
        .map(
          (i) =>
            '<span class="g1p-warmup-dot' +
            (i <= subIdx ? ' is-active' : '') +
            '" aria-hidden="true"></span>'
        )
        .join('');

      stageEl.innerHTML =
        '<div class="g1p-warmup-card" id="g1p-warmup-card">' +
        '<div class="g1p-warmup-grid" role="group" aria-label="تمهيد محلول: سيارتان حمراوان بينهما سيارة زرقاء">' +
        carsHtml +
        '</div>' +
        '<p class="g1p-warmup-narration" id="g1p-warmup-narration">' +
        subSpec.narration +
        '</p>' +
        '<div class="g1p-warmup-dots" aria-hidden="true">' +
        dotsHtml +
        '</div>' +
        '</div>';
      stageEl.scrollTop = 0;
      if (typeof global.scrollTo === 'function') global.scrollTo({ top: 0, behavior: 'instant' });
    }

    setFeedback('idle', subSpec.feedback);
    if (o.speakPrompt) {
      speakAuto(subSpec.speech);
    }

    syncPrimaryAction({
      mode: 'continue',
      label: subSpec.ctaLabel,
      disabled: false,
      onClick() {
        if (store.warmupSub < 2) {
          store.warmupSub += 1;
          saveStore(store);
          playPop();
          renderWarmupStep({ speakPrompt: true });
        } else {
          store.stepIdx = 0;
          saveStore(store);
          playPop();
          renderStep({ playEntry: true, speakPrompt: true });
        }
      }
    });
  }

  function renderCompletionView() {
    const promptEl = byId('g1p-prompt');
    const statusRow = byId('g1p-status-row');
    const stageEl = byId('g1p-stage');
    if (promptEl) promptEl.innerHTML = 'أَحْسَنْتَ! أَتْمَمْتَ عَدَّ جَمِيعِ السَّيّاراتِ في الشَّكْلِ:';
    if (statusRow) statusRow.hidden = true;
    syncHeaderUI();

    const cards = QUESTION_STEPS.map((st) => {
      const m = CAR_COLOR_META[st.color];
      return (
        '<div class="g1p-summary-item">' +
        '<span class="g1p-target-chip"><span class="g1p-color-dot is-' +
        st.color +
        '" aria-hidden="true"></span><span>السيارات ال' +
        m.ar +
        '</span></span>' +
        renderCarTileSvg({ car: { id: 'sum_' + st.color, color: st.color }, showBadge: false, svgClass: 'g1p-summary-car' }) +
        '<span class="g1p-summary-num"><bdi dir="ltr">' +
        String(st.targetCount) +
        '</bdi></span>' +
        '</div>'
      );
    }).join('');

    if (stageEl) {
      stageEl.innerHTML =
        '<div class="g1p-summary-card">' +
        '<h3 class="g1p-summary-title">رائع! المجموع: <bdi dir="ltr">6</bdi> حمراء · <bdi dir="ltr">7</bdi> خضراء · <bdi dir="ltr">8</bdi> زرقاء</h3>' +
        '<div class="g1p-summary-grid">' +
        cards +
        '</div>' +
        '<div class="g1p-summary-actions">' +
        '<button type="button" class="g1p-summary-btn" id="g1p-summary-replay">إعادة النشاط</button>' +
        '<button type="button" class="g1p-summary-btn" id="g1p-summary-exit">العودة إلى الدرس</button>' +
        '</div>' +
        '</div>';

      const replayBtn = byId('g1p-summary-replay');
      const exitBtn = byId('g1p-summary-exit');
      if (replayBtn) bag.on(replayBtn, 'click', () => reset(true));
      if (exitBtn) bag.on(exitBtn, 'click', () => close({ returnToLesson: true }));
    }

    setFeedback('correct', 'ممتاز! عدَدْتَ السيارات الحمراء والخضراء والزرقاء بنجاح.');
    speakAuto('ممتاز! أتممت عد السيارات الحمراء والخضراء والزرقاء بنجاح');
    syncPrimaryAction({
      mode: 'continue',
      label: 'إعادة النشاط',
      disabled: false,
      onClick: () => reset(true)
    });
  }

  function renderStep(options) {
    if (!opened) return;
    const o = options || {};
    if (bag) bag.reset();
    if (tapCtrl && typeof tapCtrl.destroy === 'function') {
      tapCtrl.destroy();
      tapCtrl = null;
    }

    if (store.stepIdx < 0) {
      renderWarmupStep(o);
      return;
    }

    const step = currentStep();
    if (!step) {
      renderCompletionView();
      return;
    }

    const meta = CAR_COLOR_META[step.color];
    const solved = Boolean(store.completedSteps[step.id]);
    const tappedIds = getCurrentTappedIds();
    const stepCtx = createStepCtx(step);

    scaffold = global.G1CountScaffoldActivity.createScaffoldController(stepCtx, {
      id: step.id,
      minVal: 0,
      maxVal: 10,
      choiceOrder: meta.choiceOrder,
      words: NUMBER_WORDS,
      helperTitle: 'ابْحَثْ عَنْ سَيّارَةٍ ' + meta.ar + '، وَالمَسْها كَيْ تَتَذَكَّرَ أَنَّكَ عَدَدْتَها.'
    });

    if (solved) {
      scaffold.state.pickedVal = step.targetCount;
    } else if (typeof scaffold.state.pickedVal !== 'number') {
      scaffold.state.pickedVal = tappedIds.length;
    }

    const promptEl = byId('g1p-prompt');
    const statusRow = byId('g1p-status-row');
    const stageEl = byId('g1p-stage');

    if (promptEl) promptEl.innerHTML = step.prompt;
    if (statusRow) {
      statusRow.hidden = false;
      statusRow.innerHTML =
        '<span class="g1p-target-chip">' +
        '<span class="g1p-color-dot is-' +
        step.color +
        '" aria-hidden="true"></span>' +
        '<span>المطلوب: السيارات ال' +
        meta.ar +
        '</span>' +
        '</span>' +
        '<span class="g1p-count-pill">عَدَدْتَ: <bdi dir="ltr" id="g1p-cars-tapped-num">' +
        String(tappedIds.length) +
        '</bdi></span>';
    }
    syncHeaderUI();

    const shouldAnimateEntry = Boolean(o.playEntry && !isReducedMotion());
    entrySettled = !shouldAnimateEntry;

    if (stageEl) {
      const carsHtml = ALL_CARS.map((car) => {
        const cIdx = tappedIds.indexOf(car.id);
        const cNum = cIdx >= 0 ? cIdx + 1 : 0;
        const cMeta = CAR_COLOR_META[car.color];
        const isHelperTarget = Boolean(scaffold.state.visualHelperOpen && car.color === step.color && cNum === 0);
        const ariaTxt =
          cNum > 0 ? 'سيارة ' + cMeta.ar + '، مرقّمة ' + String(cNum) : 'سيارة ' + cMeta.ar + ': اضغط للعد';

        return (
          '<button type="button" class="g1p-car-tile' +
          (isHelperTarget ? ' is-helper-target' : '') +
          '" data-count-item="' +
          car.id +
          '" data-car-id="' +
          car.id +
          '" data-car-index="' +
          String(car.index) +
          '" data-car-color="' +
          car.color +
          '" data-count-label="سيارة ' +
          cMeta.ar +
          '" data-counted="' +
          String(cNum > 0) +
          '" aria-pressed="' +
          String(cNum > 0) +
          '" aria-label="' +
          ariaTxt +
          '">' +
          renderCarTileSvg({
            car,
            countNum: cNum,
            showHelperHalo: isHelperTarget
          }) +
          '</button>'
        );
      }).join('');

      stageEl.innerHTML =
        '<div class="g1p-road-card" id="g1p-cars-road" data-entering="' +
        String(shouldAnimateEntry) +
        '">' +
        '<div class="g1p-cars-grid" id="g1p-cars-grid" role="group" aria-label="مشهد السيارات المختلطة (21 سيارة)">' +
        carsHtml +
        '</div>' +
        '</div>' +
        '<div class="g1p-entry-slot" id="g1p-entry-slot"></div>';
      stageEl.scrollTop = 0;
      if (typeof global.scrollTo === 'function') global.scrollTo({ top: 0, behavior: 'instant' });

      const gridEl = byId('g1p-cars-grid');
      if (gridEl && global.G1CountScaffoldActivity && typeof global.G1CountScaffoldActivity.attachTapToCount === 'function') {
        tapCtrl = global.G1CountScaffoldActivity.attachTapToCount(gridEl, {
          bag,
          ctx: stepCtx,
          words: NUMBER_WORDS,
          itemSelector: '.g1p-car-tile',
          idAttr: 'data-count-item',
          allowToggle: false,
          scrollGuardPx: 10,
          getTappedIds: getCurrentTappedIds,
          setTappedIds(nextIds) {
            setCurrentTappedIds(nextIds);
            scaffold.state.pickedVal = nextIds.length;
            scaffold.state.invalidCardVal = null;
          },
          isLocked: () => Boolean(store.completedSteps[step.id]) || !entrySettled,
          canCount(_id, el) {
            if (!entrySettled || store.completedSteps[step.id] || !el) return false;
            return el.getAttribute('data-car-color') === step.color;
          },
          formatAriaLabel(el, userNum) {
            const cKey = el.getAttribute('data-car-color');
            const cMeta = CAR_COLOR_META[cKey] || CAR_COLOR_META.red;
            return userNum > 0
              ? 'سيارة ' + cMeta.ar + '، مرقّمة ' + String(userNum)
              : 'سيارة ' + cMeta.ar + ': اضغط للعد';
          },
          onAlreadyCounted(_id, existingNum, el, viaKeyboard) {
            const msg = 'هذه السيارة ال' + meta.ar + ' مرقّمة مسبقًا برقم ' + String(existingNum) + '.';
            setFeedback('hint', msg);
            if (viaKeyboard && el) el.focus();
          },
          onRejected(_id, el, viaKeyboard) {
            const cKey = el ? el.getAttribute('data-car-color') : '';
            const wMeta = CAR_COLOR_META[cKey];
            wrongColorTaps += 1;
            if (el) {
              el.setAttribute('data-nudge', 'true');
              bag.setTimeout(() => {
                if (el) el.setAttribute('data-nudge', 'false');
              }, 420);
            }
            playHint();
            const kept = getCurrentTappedIds().length;
            const msg =
              'هٰذِهِ سَيّارَةٌ ' +
              (wMeta ? wMeta.ar : 'مختلفة') +
              '؛ ابْحَثْ عَنِ السَّيّاراتِ ال' +
              meta.ar +
              ' فَقَطْ (عَدَدْتَ ' +
              String(kept) +
              ').';
            setFeedback('hint', msg);
            speakNow(msg);
            if (viaKeyboard && el) el.focus();
          },
          onChange(nextList) {
            syncCountsInPlace();
            setFeedback(
              'idle',
              'عَدَدْتَ ' + String(nextList.length) + ' من السيارات ال' + meta.ar + ' — تابع العدّ أو اضغط تحقّق.'
            );
          }
        });
      }

      renderEntryDock(step);

      if (shouldAnimateEntry) {
        runCarsEntryAnimation(gridEl);
      }
    }

    if (o.speakPrompt) {
      speakAuto(step.speakPrompt);
    }

    if (solved) {
      setFeedback('correct', 'ممتاز! عدد السيارات ال' + meta.ar + ' هو ' + String(step.targetCount) + '.');
      syncPrimaryAction({
        mode: 'continue',
        label: step.nextLabel,
        disabled: false,
        onClick: advanceStep
      });
    } else {
      if (shouldAnimateEntry) {
        setFeedback('idle', 'تدخل السيارات إلى مواقفها الآن...');
      } else if (scaffold.state.errCount > 0 && scaffold.state.visualHelperOpen) {
        setFeedback(
          'hint',
          scaffold.state.guidedChoicesVisible
            ? 'عُدَّ السَّيّاراتِ الَّتي عَلَّمْتَها، ثُمَّ اخْتَرِ الْعَدَدَ.'
            : 'ابْحَثْ عَنْ سَيّارَةٍ ' + meta.ar + '. المَسْها كَيْ تَتَذَكَّرَ أَنَّكَ عَدَدْتَها.'
        );
      } else {
        setFeedback('idle', 'اضغط على كل سيارة ' + meta.ar + ' لعدّها، ثم تحقّق.');
      }
      syncPrimaryAction({
        mode: 'check',
        label: 'تحقّق',
        disabled: false,
        onClick: verifyStep
      });
    }
  }

  function verifyStep() {
    const step = currentStep();
    if (!step || !scaffold || store.completedSteps[step.id]) return;
    if (!entrySettled) {
      setFeedback('idle', 'انتظر لحظة حتى تتوقف السيارات في مواقفها...');
      return;
    }

    const meta = CAR_COLOR_META[step.color];
    const guess = scaffold.state.pickedVal;
    scaffold.submitGuess(step.targetCount, {
      onCorrect() {
        store.completedSteps[step.id] = true;
        const rec = store.slideRecords[step.id] || { status: 'completed_independent', assisted: false, data: {} };
        rec.status = scaffold.state.usedHelp ? 'completed_assisted' : 'completed_independent';
        store.slideRecords[step.id] = rec;
        scaffold.persist();
        saveStore(store);
        playSuccess();
        syncHeaderUI();
        renderEntryDock(step);
        const okMsg = 'ممتاز! عدد السيارات ال' + meta.ar + ' هو ' + String(step.targetCount) + '.';
        setFeedback('correct', okMsg);
        speakNow(okMsg);
        syncPrimaryAction({
          mode: 'continue',
          label: step.nextLabel,
          disabled: false,
          onClick: advanceStep
        });
      },
      onScaffoldError(_st, isErr2) {
        scaffold.persist();
        playHint();
        let diag;
        if (isErr2) {
          returnFocusAfterError = true;
          diag = 'عُدَّ السَّيّاراتِ الَّتي عَلَّمْتَها، ثُمَّ اخْتَرِ الْعَدَدَ.';
        } else if (guess < step.targetCount) {
          diag = 'ابْحَثْ عَنْ سَيّارَةٍ ' + meta.ar + '. المَسْها كَيْ تَتَذَكَّرَ أَنَّكَ عَدَدْتَها.';
        } else {
          diag = 'عُدَّ السَّيّاراتِ ال' + meta.ar + ' فَقَطْ، وَتَجَنَّبْ عَدَّ الْأَلْوانِ الْأُخْرى.';
        }
        renderEntryDock(step);
        syncHelperVisualsInPlace();
        setFeedback('hint', diag);
        speakNow(diag);
      }
    });
  }

  function advanceStep() {
    if (store.stepIdx < 3) {
      store.stepIdx += 1;
      saveStore(store);
      playPop();
      renderStep({ playEntry: false, speakPrompt: true });
    }
  }

  function reset(shouldSpeak) {
    stopSpeech();
    if (bag) bag.reset();
    wrongColorTaps = 0;
    store = createDefaultStore();
    saveStore(store);
    if (opened) {
      renderStep({ playEntry: true, speakPrompt: Boolean(shouldSpeak) });
    }
  }

  function bindChromeControls() {
    const exitBtn = byId('g1p-exit-btn');
    const resetBtn = byId('g1p-reset-btn');
    const speakBtn = byId('g1p-speak-btn');
    const muteBtn = byId('g1p-mute-btn');
    const listenClick = (el, handler) => {
      if (!el || typeof handler !== 'function') return;
      if (chromeBag && typeof chromeBag.on === 'function') {
        chromeBag.on(el, 'click', handler);
      } else {
        el.addEventListener('click', handler);
      }
    };
    listenClick(exitBtn, () => close({ returnToLesson: true }));
    listenClick(resetBtn, () => reset(true));
    listenClick(speakBtn, () => {
      if (global.G1Audio && typeof global.G1Audio.isMuted === 'function' && global.G1Audio.isMuted()) {
        if (typeof global.G1Audio.setMuted === 'function') global.G1Audio.setMuted(false);
        syncMuteUI();
      }
      if (store.stepIdx < 0) {
        const sub = WARMUP_STEPS[Math.max(0, Math.min(2, Number(store.warmupSub) || 0))];
        speakNow(sub ? sub.speech : 'أبحث عن السيارات الحمراء');
        return;
      }
      const st = currentStep();
      speakNow(st ? st.speakPrompt : 'أحسنت! أتممت عد السيارات');
    });
    listenClick(muteBtn, () => {
      if (global.G1Audio && typeof global.G1Audio.toggleMuted === 'function') {
        global.G1Audio.toggleMuted();
      }
      syncMuteUI();
    });
  }

  function getAppState() {
    try {
      return typeof state !== 'undefined' ? state : global.state || null;
    } catch (_) {
      return global.state || null;
    }
  }

  function open(opts) {
    const o = opts && typeof opts === 'object' ? opts : {};
    if (typeof global.closeActiveGrade1Lessons === 'function') {
      global.closeActiveGrade1Lessons();
    }
    activeOnExit = typeof o.onExit === 'function' ? o.onExit : null;
    stopSpeech();
    if (o.fresh) {
      store = createDefaultStore();
      if (o.skipWarmup) store.stepIdx = 0;
      saveStore(store);
    } else {
      store = loadStore();
      if (o.skipWarmup && store.stepIdx < 0) {
        store.stepIdx = 0;
        saveStore(store);
      }
    }
    const appState = getAppState();
    if (appState) {
      returnViewInfo = {
        mapSubView: appState.mapSubView || 'g1_u0_sections',
        lesson5: Boolean(o.fromLesson5)
      };
      appState.activeGrade = 'grade1';
      appState.mapSubView = 'g1_u0_sections';
      appState.viewMode = PREVIEW_VIEW_MODE;
    }
    if (typeof global.updateViewDom === 'function') {
      global.updateViewDom();
    } else if (global.document && global.document.body) {
      global.document.body.dataset.view = PREVIEW_VIEW_MODE;
    }

    const host = byId('g1-l5-cars-preview-view');
    if (host) host.hidden = false;
    global.document.title = 'معاينة أستكشف: السيارات · الدرس الخامس';

    chromeBag = global.G1TimerBag && typeof global.G1TimerBag.create === 'function' ? global.G1TimerBag.create() : null;
    bag = global.G1TimerBag && typeof global.G1TimerBag.create === 'function' ? global.G1TimerBag.create() : null;
    if (!bag || !chromeBag) return;
    if (global.document) {
      chromeBag.on(global.document, 'keydown', (e) => {
        if (!opened || e.key !== 'Escape' || e.defaultPrevented) return;
        if (global.document.querySelector('dialog[open]')) return;
        close({ returnToLesson: true });
      });
    }

    presenter =
      global.G1FeedbackPresenter && typeof global.G1FeedbackPresenter.createPresenter === 'function'
        ? global.G1FeedbackPresenter.createPresenter({
            feedbackId: 'g1p-feedback',
            textId: 'g1p-feedback-text',
            iconId: 'g1p-feedback-icon',
            animatePop: false,
            strictSpeak: false,
            updateSpeakText: false
          })
        : null;

    opened = true;
    bindChromeControls();
    renderStep({ playEntry: true, speakPrompt: o.speak !== false });
  }

  function close(opts) {
    const o = opts && typeof opts === 'object' ? opts : {};
    const appState = getAppState();
    if (!opened && (!appState || appState.viewMode !== PREVIEW_VIEW_MODE)) return;
    opened = false;
    entrySettled = false;
    stopSpeech();
    if (tapCtrl && typeof tapCtrl.destroy === 'function') {
      tapCtrl.destroy();
      tapCtrl = null;
    }
    if (bag) {
      bag.clear();
      bag = null;
    }
    if (chromeBag) {
      chromeBag.clear();
      chromeBag = null;
    }
    const host = byId('g1-l5-cars-preview-view');
    if (host) host.hidden = true;
    const exitCb = activeOnExit;
    activeOnExit = null;
    if (o.notifyExit !== false) {
      if (typeof exitCb === 'function') {
        exitCb();
      } else if (returnViewInfo.lesson5 && typeof global.openGrade1Lesson === 'function') {
        global.openGrade1Lesson('u0Lesson5', { slideIndex: 1, fromUserGesture: true });
      } else if (typeof global.showDuolingoMap === 'function') {
        global.showDuolingoMap(false);
      } else if (appState && typeof global.updateViewDom === 'function') {
        appState.viewMode = 'map';
        global.updateViewDom();
      }
    }
  }

  function getState() {
    const st = currentStep();
    return {
      opened,
      entrySettled,
      stepIdx: store.stepIdx,
      warmupSub: store.warmupSub,
      currentStepId: store.stepIdx < 0 ? 'warmup' : st ? st.id : 'done',
      targetColor: store.stepIdx < 0 ? 'red' : st ? st.color : null,
      targetCount: store.stepIdx < 0 ? 2 : st ? st.targetCount : null,
      tappedIds: getCurrentTappedIds().slice(),
      pickedVal: scaffold ? scaffold.state.pickedVal : 0,
      errCount: scaffold ? scaffold.state.errCount : 0,
      visualHelperOpen: scaffold ? scaffold.state.visualHelperOpen : false,
      guidedChoicesVisible: scaffold ? scaffold.state.guidedChoicesVisible : false,
      wrongColorTaps,
      completedSteps: Object.assign({}, store.completedSteps)
    };
  }

  global.G1L5CarsPreview = {
    PREVIEW_VIEW_MODE,
    WARMUP_CARS,
    CAR_ROWS,
    CAR_COLOR_META,
    ALL_CARS,
    renderCarTileSvg,
    open,
    close,
    reset,
    isOpen: () => opened,
    getState
  };
})(window);
