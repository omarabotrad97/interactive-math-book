/* ==========================================================================
   Grade 1 Unit 0 Lesson 5: الأعداد: 6، 7، 8 — Art & Digit Stroke Registry
   - Registers textbook-accurate stroke paths for '6', '7', '8' via G1DigitDefinitions
     without modifying core evaluation logic or prior numerals 0..5.
   - Pure SVG storybook illustrations using defined CSS tokens and per-instance
     unique gradient/clipPath IDs (zero black fallback highlights, zero emoji).
   - Outer <g transform="translate(...)"> separated from inner animated/scaled <g>.
   ========================================================================== */

(function attachG1Numbers678Art(global) {
  'use strict';

  const DIGIT_SPECS_678 = {
    6: {
      word: 'سِتَّةٌ',
      wordPlain: 'ستة',
      /* Starts top-right (blue dot), curves up-left to top line, down left spine,
         around lower loop and inward to close on spine — never flipped for RTL */
      d: 'M 152 68 C 142 50, 128 48, 118 48 C 86 48, 72 86, 72 134 C 72 174, 92 194, 120 194 C 148 194, 166 172, 166 146 C 166 122, 146 110, 120 110 C 96 110, 80 122, 74 138',
      start: { x: 152, y: 68 },
      arrows: [{ x: 74, y: 118, angle: 92 }],
      waypoints: [
        { x: 150, y: 68 },
        { x: 120, y: 48 },
        { x: 78, y: 92 },
        { x: 73, y: 140 },
        { x: 118, y: 193 },
        { x: 164, y: 150 },
        { x: 122, y: 112 },
        { x: 78, y: 136 }
      ],
      minLength: 270,
      demoDuration: 2000,
      independentBounds: { minSpanY: 64, minSpanX: 34 }
    },
    7: {
      word: 'سَبْعَةٌ',
      wordPlain: 'سبعة',
      /* Textbook p. 16: top-left dot -> right along top rule -> diagonal down-left */
      d: 'M 72 48 L 168 48 L 96 194',
      start: { x: 72, y: 48 },
      arrows: [
        { x: 152, y: 48, angle: 0 },
        { x: 108, y: 170, angle: 116 }
      ],
      waypoints: [
        { x: 74, y: 48 },
        { x: 120, y: 48 },
        { x: 164, y: 48 },
        { x: 146, y: 84 },
        { x: 128, y: 120 },
        { x: 112, y: 154 },
        { x: 97, y: 190 }
      ],
      minLength: 215,
      demoDuration: 1850,
      independentBounds: { minSpanY: 64, minSpanX: 34 }
    },
    8: {
      word: 'ثَمانِيَةٌ',
      wordPlain: 'ثمانية',
      /* Textbook p. 16: upper-right dot -> counter-clockwise over top -> center down-right
         around bottom loop (leftward bottom arrow) -> up through center closing to dot */
      d: 'M 154 70 C 148 52, 134 48, 118 48 C 94 48, 80 64, 80 82 C 80 100, 102 108, 120 118 C 142 130, 164 138, 164 160 C 164 182, 144 194, 120 194 C 96 194, 76 180, 76 158 C 76 138, 98 128, 120 118 C 140 108, 160 96, 156 74',
      start: { x: 154, y: 70 },
      arrows: [
        { x: 96, y: 102, angle: 32 },
        { x: 116, y: 194, angle: 180 },
        { x: 158, y: 92, angle: -74 }
      ],
      waypoints: [
        { x: 150, y: 66 },
        { x: 118, y: 48 },
        { x: 82, y: 80 },
        { x: 120, y: 118 },
        { x: 162, y: 158 },
        { x: 120, y: 193 },
        { x: 78, y: 158 },
        { x: 120, y: 118 },
        { x: 154, y: 80 }
      ],
      minLength: 320,
      demoDuration: 2350,
      independentBounds: { minSpanY: 70, minSpanX: 34 }
    }
  };

  function ensureDigitDefinitions() {
    const Reg = global.G1DigitDefinitions;
    if (!Reg || typeof Reg.register !== 'function') return;
    Object.keys(DIGIT_SPECS_678).forEach((k) => {
      if (typeof Reg.has === 'function' && !Reg.has(k)) {
        Reg.register(k, DIGIT_SPECS_678[k]);
      }
    });
  }

  ensureDigitDefinitions();

  let uidCounter = 0;
  function nextUid(prefix) {
    uidCounter += 1;
    return 'g1n5-' + prefix + '-' + uidCounter;
  }

  /* Exact Textbook p. 16 Mixed Car Matrix (3 rows x 7 columns, L -> R):
     Red = 6, Green = 7, Blue = 8 */
  const CAR_ROWS = [
    ['red', 'red', 'blue', 'red', 'green', 'blue', 'blue'],
    ['blue', 'red', 'green', 'green', 'green', 'blue', 'red'],
    ['red', 'blue', 'blue', 'green', 'blue', 'green', 'green']
  ];

  const CAR_COLOR_META = {
    red: {
      ar: 'حمراء',
      fillMain: 'var(--g1n5-car-red)',
      fillHi: 'var(--g1n5-car-red-hi)',
      fillDeep: 'var(--g1n5-car-red-deep)',
      stripe: 'var(--g1n5-car-red-stripe)',
      total: 6
    },
    green: {
      ar: 'خضراء',
      fillMain: 'var(--g1n5-car-green)',
      fillHi: 'var(--g1n5-car-green-hi)',
      fillDeep: 'var(--g1n5-car-green-deep)',
      stripe: 'var(--g1n5-car-green-stripe)',
      total: 7
    },
    blue: {
      ar: 'زرقاء',
      fillMain: 'var(--g1n5-car-blue)',
      fillHi: 'var(--g1n5-car-blue-hi)',
      fillDeep: 'var(--g1n5-car-blue-deep)',
      stripe: 'var(--g1n5-car-blue-stripe)',
      total: 8
    }
  };

  const ALL_CARS = [];
  for (let r = 0; r < CAR_ROWS.length; r += 1) {
    for (let c = 0; c < CAR_ROWS[r].length; c += 1) {
      ALL_CARS.push({
        id: 'car_r' + (r + 1) + '_c' + (c + 1),
        row: r,
        col: c,
        color: CAR_ROWS[r][c]
      });
    }
  }

  function buildCountBadgeMarkup(num, cx, cy) {
    const visible = Number(num) > 0;
    return (
      '<g transform="translate(' +
      cx +
      ' ' +
      cy +
      ')" pointer-events="none">' +
      '<g class="g1n5-count-badge" data-count-badge="true" data-visible="' +
      String(visible) +
      '">' +
      '<circle class="g1n5-count-badge-circle" cx="0" cy="0" r="11" fill="var(--g1-primary)" stroke="var(--g1-surface)" stroke-width="2.2"/>' +
      '<text class="g1n5-count-badge-text" x="0" y="4.2" text-anchor="middle" font-size="13" font-weight="900" font-family="var(--g1-font-num)" fill="var(--g1-ink-on-primary)">' +
      (visible ? String(num) : '') +
      '</text>' +
      '</g>' +
      '</g>'
    );
  }

  function renderCarBodyDefSvg(idPrefix, colorKey, scaleVal) {
    const meta = CAR_COLOR_META[colorKey] || CAR_COLOR_META.red;
    const bodyGradId = idPrefix + '-body';
    const glassGradId = idPrefix + '-glass';
    const sc = typeof scaleVal === 'number' ? scaleVal : 1;

    /* Distinct colorblind-friendly detail trim per vehicle color */
    const motif =
      colorKey === 'red'
        ? '<path d="M -21 1 L 23 1" stroke="' + meta.stripe + '" stroke-width="2.1" stroke-linecap="round" opacity="0.92"/>' +
          '<path d="M -14 4 L 16 4" stroke="' + meta.stripe + '" stroke-width="1.3" stroke-linecap="round" opacity="0.72"/>'
        : colorKey === 'green'
          ? '<path d="M -5 -20 L 12 -20" stroke="' + meta.fillDeep + '" stroke-width="2.6" stroke-linecap="round"/>' +
            '<circle cx="1" cy="-21.2" r="1.4" fill="' + meta.stripe + '"/>' +
            '<circle cx="8" cy="-21.2" r="1.4" fill="' + meta.stripe + '"/>'
          : '<circle cx="4" cy="0.5" r="2.4" fill="' + meta.stripe + '"/><circle cx="12" cy="0.5" r="2.4" fill="' + meta.stripe + '"/>' +
            '<path d="M -20 -1 Q -12 -3 -5 -1" fill="none" stroke="' + meta.stripe + '" stroke-width="1.5" stroke-linecap="round" opacity="0.82"/>';

    const defs =
      '<linearGradient id="' + bodyGradId + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
      '<stop offset="0%" stop-color="' + meta.fillHi + '"/>' +
      '<stop offset="42%" stop-color="' + meta.fillMain + '"/>' +
      '<stop offset="100%" stop-color="' + meta.fillDeep + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + glassGradId + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="var(--g1n5-car-glass-top)"/>' +
      '<stop offset="100%" stop-color="var(--g1n5-car-glass-bot)"/>' +
      '</linearGradient>';

    const wheelMarkup =
      '<g class="g1n5-car-wheel-rot">' +
      '<circle cx="0" cy="0" r="6.8" fill="var(--g1n5-car-tire)"/>' +
      '<circle cx="0" cy="0" r="3.6" fill="var(--g1n5-car-rim)"/>' +
      '<circle cx="0" cy="0" r="1.3" fill="var(--g1n5-car-tire)"/>' +
      '<line x1="-2.9" y1="0" x2="-1.5" y2="0" stroke="var(--g1n5-car-tire)" stroke-width="1.1" stroke-linecap="round"/>' +
      '<line x1="1.5" y1="0" x2="2.9" y2="0" stroke="var(--g1n5-car-tire)" stroke-width="1.1" stroke-linecap="round"/>' +
      '<line x1="0" y1="-2.9" x2="0" y2="-1.5" stroke="var(--g1n5-car-tire)" stroke-width="1.1" stroke-linecap="round"/>' +
      '<line x1="0" y1="1.5" x2="0" y2="2.9" stroke="var(--g1n5-car-tire)" stroke-width="1.1" stroke-linecap="round"/>' +
      '</g>';

    const body =
      '<g class="g1n5-car-art" transform="scale(' + sc + ')">' +
      /* Sporty rear spoiler */
      '<path d="M 21 -6 L 28 -11 L 30.5 -8.5 L 25.5 -2.5 Z" fill="' + meta.fillDeep + '" stroke="' + meta.fillDeep + '" stroke-width="1" stroke-linejoin="round"/>' +
      /* Lower chassis + rounded cabin silhouette facing left */
      '<path d="M -27 8 Q -29 -3 -16.5 -5 L -5 -17.5 Q 2 -20.5 15 -17.5 L 23.5 -7 Q 28.5 -5 28.5 4 L 27.5 8 Z" ' +
      'fill="url(#' + bodyGradId + ')" stroke="' + meta.fillDeep + '" stroke-width="1.7" stroke-linejoin="round"/>' +
      /* Subtle hood sunlight highlight */
      '<path d="M -23 -2 Q -18 -4 -14 -4" fill="none" stroke="' + meta.fillHi + '" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/>' +
      /* Cabin glass with diagonal glare */
      '<path d="M -13 -5 L -3.5 -14.8 L 12 -14.8 L 19 -5 Z" fill="url(#' + glassGradId + ')" stroke="' + meta.fillDeep + '" stroke-width="1.25" stroke-linejoin="round"/>' +
      '<path d="M -9 -6.5 L -2.5 -13.4 L 0.2 -13.4 L -5.5 -6.5 Z" fill="var(--g1-surface)" opacity="0.58"/>' +
      '<line x1="3.5" y1="-14.8" x2="3.5" y2="-5" stroke="' + meta.fillDeep + '" stroke-width="1.5"/>' +
      /* Door seam & handle + front/rear bumpers */
      '<path d="M 3.5 -4.5 L 3.5 6.5" stroke="' + meta.fillDeep + '" stroke-width="1" opacity="0.55"/>' +
      '<rect x="6" y="-2.2" width="3.8" height="1.6" rx="0.8" fill="' + meta.fillDeep + '" opacity="0.72"/>' +
      '<rect x="-29.5" y="4.5" width="5" height="3.2" rx="1.4" fill="var(--g1n5-car-rim)" stroke="' + meta.fillDeep + '" stroke-width="0.9"/>' +
      '<rect x="24.5" y="4.5" width="4.8" height="3.2" rx="1.4" fill="var(--g1n5-car-rim)" stroke="' + meta.fillDeep + '" stroke-width="0.9"/>' +
      /* Headlight & taillight */
      '<ellipse cx="-25.5" cy="1.5" rx="3.1" ry="2.2" fill="var(--g1n5-car-headlight)" stroke="' + meta.fillDeep + '" stroke-width="0.9"/>' +
      '<rect x="24.8" y="-1.5" width="3.4" height="4.2" rx="1.2" fill="var(--g1n5-car-taillight)"/>' +
      motif +
      /* Wheel wells */
      '<path d="M -22.5 8.5 A 7.6 7.6 0 0 1 -7.5 8.5 Z" fill="' + meta.fillDeep + '" opacity="0.55"/>' +
      '<path d="M 7.5 8.5 A 7.6 7.6 0 0 1 22.5 8.5 Z" fill="' + meta.fillDeep + '" opacity="0.55"/>' +
      /* Wheels: rotated counter-clockwise cleanly during entry transition */
      '<g class="g1n5-car-wheel-wrap" transform="translate(-15 10)">' + wheelMarkup + '</g>' +
      '<g class="g1n5-car-wheel-wrap" transform="translate(15 10)">' + wheelMarkup + '</g>' +
      '</g>';

    return { defs, body };
  }

  function renderCarTileMarkup(opts) {
    const o = opts || {};
    const car = o.car;
    const countNum = o.countNum || 0;
    const isCounted = countNum > 0;
    const showHelperHalo = Boolean(o.showHelperHalo);
    const uid = nextUid(car.id);
    const meta = CAR_COLOR_META[car.color] || CAR_COLOR_META.red;
    const art = renderCarBodyDefSvg(uid, car.color, o.carScale || 1);

    const hitW = o.hitW || 72;
    const hitH = o.hitH || 60;
    const ringPad = 3;

    const ariaTxt = isCounted
      ? 'سيارة ' + meta.ar + '، مرقّمة ' + String(countNum)
      : 'سيارة ' + meta.ar + ': اضغط للعد';

    return {
      defs: art.defs,
      markup:
        '<g class="g1n5-car-slot" transform="translate(' + o.x + ' ' + o.y + ')">' +
        /* Contact shadow kept stationary under moving body */
        '<ellipse cx="0" cy="' + (o.shadowY || 17) + '" rx="' + (o.shadowRx || 26) + '" ry="4.5" fill="var(--g1n5-road-shadow)"/>' +
        '<g class="g1n5-car-btn g1n-svg-hit" data-car-id="' + car.id + '" data-car-color="' + car.color + '" ' +
        'data-counted="' + String(isCounted) + '" tabindex="0" role="button" aria-pressed="' + String(isCounted) + '" aria-label="' + ariaTxt + '">' +
        '<rect class="g1n5-hit-area" x="' + (-hitW / 2) + '" y="' + (-hitH / 2) + '" width="' + hitW + '" height="' + hitH + '" rx="12" fill="transparent"/>' +
        '<rect class="g1n-hit-ring" x="' + (-hitW / 2 + ringPad) + '" y="' + (-hitH / 2 + ringPad) + '" width="' + (hitW - ringPad * 2) + '" height="' + (hitH - ringPad * 2) + '" rx="11" fill="transparent" stroke="transparent" stroke-width="2.6" opacity="0" pointer-events="none"/>' +
        (showHelperHalo && !isCounted
          ? '<rect class="g1n5-helper-car-ring" x="' + (-hitW / 2 + 4) + '" y="' + (-hitH / 2 + 4) + '" width="' + (hitW - 8) + '" height="' + (hitH - 8) + '" rx="10" fill="none" stroke="var(--g1-hint-glow)" stroke-width="2.4" stroke-dasharray="5 3"/>'
          : '') +
        '<g class="g1n5-car-entry-wrap">' +
        '<g class="g1n5-car-inner">' +
        art.body +
        '</g>' +
        '</g>' +
        buildCountBadgeMarkup(countNum, o.badgeX || 23, o.badgeY || -21) +
        '</g>' +
        '</g>'
    };
  }

  /**
   * Standalone responsive car SVG for unified 3/4/7-column mixed card tiles.
   * Compatible with G1CountScaffoldActivity.attachTapToCount badge attributes.
   */
  function renderSingleCarTileSvg(opts) {
    const o = opts || {};
    const car = o.car || { id: 'car', color: 'red' };
    const countNum = Number(o.countNum) || 0;
    const isCounted = countNum > 0;
    const showHelperHalo = Boolean(o.showHelperHalo);
    const uid = nextUid(car.id || 'tile');
    const art = renderCarBodyDefSvg(uid, car.color, 1);
    const badgeNum = isCounted ? String(countNum) : '';

    return (
      '<svg class="g1n5-car-svg" viewBox="-40 -31 82 54" aria-hidden="true">' +
      '<defs>' +
      art.defs +
      '</defs>' +
      '<rect class="g1n5-helper-car-ring" x="-36" y="-27" width="74" height="50" rx="11" fill="none" stroke="var(--g1-hint-glow)" stroke-width="2.4" stroke-dasharray="5 3" opacity="' +
      (showHelperHalo && !isCounted ? '1' : '0') +
      '"/>' +
      '<ellipse cx="0" cy="17" rx="27" ry="4.4" fill="var(--g1n5-road-shadow)"/>' +
      '<g class="g1n5-car-entry-wrap">' +
      '<g class="g1n5-car-inner">' +
      art.body +
      '</g>' +
      '</g>' +
      '<g transform="translate(27 -17)" pointer-events="none">' +
      '<g class="g1n5-count-badge" data-count-badge="true" data-source="' +
      (isCounted ? 'user' : 'none') +
      '" data-visible="' +
      String(isCounted) +
      '">' +
      '<circle class="g1n5-count-badge-circle" data-count-badge-circle="true" cx="0" cy="0" r="11" fill="var(--g1-primary)" stroke="var(--g1-surface)" stroke-width="2.2"/>' +
      '<text class="g1n5-count-badge-text" data-count-badge-text="true" x="0" y="4.2" text-anchor="middle" font-size="13" font-weight="900" font-family="var(--g1-font-num)" fill="var(--g1-ink-on-primary)">' +
      badgeNum +
      '</text>' +
      '</g>' +
      '</g>' +
      '</svg>'
    );
  }

  /**
   * Compact 3x7 mixed overview SVG for phone top preview bar (all 21 cars intact).
   */
  function renderCarsPreviewSvg(opts) {
    const o = opts || {};
    const targetColor = o.targetColor || 'red';
    const countedIds = Array.isArray(o.countedIds) ? o.countedIds : [];
    const activeRow = Number(o.activeRow) || 0;
    const defsParts = [];
    const itemsParts = [];

    for (let r = 0; r < CAR_ROWS.length; r += 1) {
      const laneY = 14 + r * 23;
      const isRowActive = r === activeRow;
      itemsParts.push(
        '<g class="g1n5-preview-row" data-preview-row="' + r + '" style="cursor:pointer">' +
        '<rect x="6" y="' + (laneY - 10) + '" width="332" height="20" rx="6" ' +
        'fill="' + (isRowActive ? 'var(--g1-primary-wash)' : 'var(--g1n5-road-lane)') + '" ' +
        'stroke="' + (isRowActive ? 'var(--g1-primary)' : 'var(--g1n5-road-line)') + '" ' +
        'stroke-width="' + (isRowActive ? '1.8' : '1') + '"/>' +
        '<text x="326" y="' + (laneY + 3.5) + '" text-anchor="middle" font-size="10" font-weight="800" fill="' +
        (isRowActive ? 'var(--g1-primary-active)' : 'var(--g1-ink-muted)') + '">' + String(r + 1) + '</text>'
      );
      for (let c = 0; c < CAR_ROWS[r].length; c += 1) {
        const cx = 28 + c * 46;
        const color = CAR_ROWS[r][c];
        const carId = 'car_r' + (r + 1) + '_c' + (c + 1);
        const countIdx = countedIds.indexOf(carId);
        const isCounted = countIdx >= 0;
        const uid = nextUid('pv_' + carId);
        const art = renderCarBodyDefSvg(uid, color, 0.48);
        defsParts.push(art.defs);
        itemsParts.push(
          '<g transform="translate(' + cx + ' ' + laneY + ')" opacity="' + (isCounted ? '1' : color === targetColor ? '0.96' : '0.82') + '">' +
          art.body +
          (isCounted
            ? '<circle cx="10" cy="-7" r="5.5" fill="var(--g1-primary)" stroke="var(--g1-surface)" stroke-width="1.2"/>' +
              '<text x="10" y="-4.4" text-anchor="middle" font-size="8" font-weight="900" fill="var(--g1-ink-on-primary)">' +
              String(countIdx + 1) +
              '</text>'
            : '') +
          '</g>'
        );
      }
      itemsParts.push('</g>');
    }

    return (
      '<svg class="g1n5-preview-svg" viewBox="0 0 344 74" aria-label="معاينة كاملة لمشهد السيارات الثلاثة صفوف (21 سيارة)">' +
      '<defs>' + defsParts.join('') + '</defs>' +
      itemsParts.join('') +
      '</svg>'
    );
  }

  /**
   * Phone Single-Row Interactive Cars SVG: keeps ALL 7 cars in exact textbook L->R
   * order redistributed cleanly into 4 top + 3 bottom (>= 51px hit target at 320px).
   */
  function renderCarsSingleRowSvg(opts) {
    const o = opts || {};
    const rowIdx = Math.max(0, Math.min(2, Number(o.rowIdx) || 0));
    const targetColor = o.targetColor || 'red';
    const countedIds = Array.isArray(o.countedIds) ? o.countedIds : [];
    const helperOpen = Boolean(o.helperOpen);

    const coords = [
      { x: 46, y: 34 },
      { x: 130, y: 34 },
      { x: 214, y: 34 },
      { x: 298, y: 34 },
      { x: 88, y: 100 },
      { x: 172, y: 100 },
      { x: 256, y: 100 }
    ];

    const defs = [];
    const carsMarkup = [];
    const rowColors = CAR_ROWS[rowIdx];
    for (let c = 0; c < rowColors.length; c += 1) {
      const car = ALL_CARS[rowIdx * 7 + c];
      const idx = countedIds.indexOf(car.id);
      const countNum = idx >= 0 ? idx + 1 : 0;
      const tile = renderCarTileMarkup({
        car,
        x: coords[c].x,
        y: coords[c].y,
        countNum,
        showHelperHalo: helperOpen && car.color === targetColor && countNum === 0,
        carScale: 0.9,
        hitW: 72,
        hitH: 54,
        badgeX: 22,
        badgeY: -17,
        shadowY: 15,
        shadowRx: 24
      });
      defs.push(tile.defs);
      carsMarkup.push(tile.markup);
    }

    return (
      '<svg class="g1n5-cars-row-svg" viewBox="0 0 344 136" role="group" aria-label="سيارات الصف ' +
      String(rowIdx + 1) +
      ' للعد التفاعلي">' +
      '<defs>' + defs.join('') + '</defs>' +
      '<rect x="4" y="4" width="336" height="60" rx="13" fill="var(--g1n5-road-lane)" stroke="var(--g1n5-road-line)" stroke-width="1.2"/>' +
      '<rect x="4" y="69" width="336" height="63" rx="13" fill="var(--g1n5-road-lane)" stroke="var(--g1n5-road-line)" stroke-width="1.2"/>' +
      carsMarkup.join('') +
      '</svg>'
    );
  }

  /**
   * Tablet & Desktop Interactive 3x7 Mixed Cars SVG (>= 768px progressive enhancement).
   */
  function renderCarsDesktopSvg(opts) {
    const o = opts || {};
    const targetColor = o.targetColor || 'red';
    const countedIds = Array.isArray(o.countedIds) ? o.countedIds : [];
    const helperOpen = Boolean(o.helperOpen);

    const defs = [];
    const laneBg = [];
    const carsMarkup = [];

    for (let r = 0; r < CAR_ROWS.length; r += 1) {
      const cy = 48 + r * 72;
      laneBg.push(
        '<rect x="10" y="' + (cy - 31) + '" width="620" height="60" rx="14" fill="var(--g1n5-road-lane)" stroke="var(--g1n5-road-line)" stroke-width="1.2"/>'
      );
      for (let c = 0; c < CAR_ROWS[r].length; c += 1) {
        const cx = 62 + c * 86;
        const car = ALL_CARS[r * 7 + c];
        const idx = countedIds.indexOf(car.id);
        const countNum = idx >= 0 ? idx + 1 : 0;
        const tile = renderCarTileMarkup({
          car,
          x: cx,
          y: cy,
          countNum,
          showHelperHalo: helperOpen && car.color === targetColor && countNum === 0,
          carScale: 1,
          hitW: 72,
          hitH: 58,
          badgeX: 24,
          badgeY: -20,
          shadowY: 16,
          shadowRx: 26
        });
        defs.push(tile.defs);
        carsMarkup.push(tile.markup);
      }
    }

    return (
      '<svg class="g1n5-cars-desktop-svg" viewBox="0 0 640 240" role="group" aria-label="مشهد السيارات الثلاثة صفوف المختلط">' +
      '<defs>' + defs.join('') + '</defs>' +
      laneBg.join('') +
      carsMarkup.join('') +
      '</svg>'
    );
  }

  /* ========================================================================
     Smiling Boy Face Art + 6-Slot Grid (Textbook p. 17 Problem 4: 2 + 4 = 6)
     ======================================================================== */
  function renderBoyFaceSvgMarkup(uidPrefix, scaleVal) {
    const sc = typeof scaleVal === 'number' ? scaleVal : 1;
    const skinId = uidPrefix + '-skin';
    const hairId = uidPrefix + '-hair';
    const shirtId = uidPrefix + '-shirt';
    const defs =
      '<radialGradient id="' + skinId + '" cx="40%" cy="34%" r="68%">' +
      '<stop offset="0%" stop-color="var(--g1n5-skin-hi)"/>' +
      '<stop offset="72%" stop-color="var(--g1n5-skin-mid)"/>' +
      '<stop offset="100%" stop-color="var(--g1n5-skin-deep)"/>' +
      '</radialGradient>' +
      '<linearGradient id="' + hairId + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
      '<stop offset="0%" stop-color="var(--g1n5-hair-hi)"/>' +
      '<stop offset="55%" stop-color="var(--g1n5-hair-mid)"/>' +
      '<stop offset="100%" stop-color="var(--g1n5-hair-deep)"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + shirtId + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
      '<stop offset="0%" stop-color="var(--g1n5-mug-hi)"/>' +
      '<stop offset="100%" stop-color="var(--g1n5-mug-mid)"/>' +
      '</linearGradient>';

    const body =
      '<g transform="scale(' + sc + ')">' +
      /* Soft shirt collar shoulders */
      '<path d="M -14 25 Q -10 19 0 19 Q 10 19 14 25 Z" fill="url(#' + shirtId + ')" stroke="var(--g1n5-mug-deep)" stroke-width="1.2"/>' +
      '<rect x="-4" y="17" width="8" height="5" rx="3" fill="var(--g1n5-skin-mid)"/>' +
      /* Ears with inner curve */
      '<circle cx="-22.5" cy="2" r="4.8" fill="var(--g1n5-skin-mid)" stroke="var(--g1n5-hair-deep)" stroke-width="1.3"/>' +
      '<circle cx="22.5" cy="2" r="4.8" fill="var(--g1n5-skin-mid)" stroke="var(--g1n5-hair-deep)" stroke-width="1.3"/>' +
      '<path d="M -23.5 0.5 Q -21 2 -23.5 3.8" fill="none" stroke="var(--g1n5-skin-deep)" stroke-width="1.1" stroke-linecap="round"/>' +
      '<path d="M 23.5 0.5 Q 21 2 23.5 3.8" fill="none" stroke="var(--g1n5-skin-deep)" stroke-width="1.1" stroke-linecap="round"/>' +
      /* Head */
      '<ellipse cx="0" cy="2" rx="21.5" ry="20.5" fill="url(#' + skinId + ')" stroke="var(--g1n5-hair-deep)" stroke-width="1.5"/>' +
      /* Chestnut brown tousled hair matching textbook boy illustration */
      '<path d="M -21.5 -3 Q -24.5 -18 -12.5 -21.5 L -14.5 -26.5 Q -4.5 -22 1 -28 Q 7 -22 15.5 -26.5 L 14.5 -20.5 Q 23.5 -16.5 21.5 -2.5 Q 16.5 -9.5 8.5 -7.5 Q 1 -13.5 -7 -7.5 Q -16.5 -9.5 -21.5 -3 Z" ' +
      'fill="url(#' + hairId + ')" stroke="var(--g1n5-hair-deep)" stroke-width="1.3" stroke-linejoin="round"/>' +
      '<path d="M -11 -18 Q -3 -21 5 -18" fill="none" stroke="var(--g1n5-hair-hi)" stroke-width="1.6" stroke-linecap="round" opacity="0.82"/>' +
      /* Expressive eyebrows, bright eyes with catchlights, cheeks & smile */
      '<path d="M -11 -6.2 Q -7.5 -8.5 -4.2 -6.2" fill="none" stroke="var(--g1n5-hair-deep)" stroke-width="1.3" stroke-linecap="round"/>' +
      '<path d="M 4.2 -6.2 Q 7.5 -8.5 11 -6.2" fill="none" stroke="var(--g1n5-hair-deep)" stroke-width="1.3" stroke-linecap="round"/>' +
      '<circle cx="-7.5" cy="-1" r="3.5" fill="var(--g1-surface)" stroke="var(--g1n5-eye-ink)" stroke-width="1.1"/>' +
      '<circle cx="7.5" cy="-1" r="3.5" fill="var(--g1-surface)" stroke="var(--g1n5-eye-ink)" stroke-width="1.1"/>' +
      '<circle cx="-7.2" cy="-1.4" r="1.8" fill="var(--g1n5-eye-ink)"/>' +
      '<circle cx="7.2" cy="-1.4" r="1.8" fill="var(--g1n5-eye-ink)"/>' +
      '<circle cx="-7.9" cy="-2.2" r="0.7" fill="var(--g1-surface)"/>' +
      '<circle cx="6.5" cy="-2.2" r="0.7" fill="var(--g1-surface)"/>' +
      '<ellipse cx="-13" cy="6.2" rx="4.2" ry="2.5" fill="var(--g1n5-cheek-pink)" opacity="0.68"/>' +
      '<ellipse cx="13" cy="6.2" rx="4.2" ry="2.5" fill="var(--g1n5-cheek-pink)" opacity="0.68"/>' +
      '<path d="M -1.5 4.8 Q 0 6.5 1.5 4.8" fill="none" stroke="var(--g1n5-hair-deep)" stroke-width="1.3" stroke-linecap="round"/>' +
      '<path d="M -8.5 9.8 Q 0 16.5 8.5 9.8" fill="none" stroke="var(--g1n5-hair-deep)" stroke-width="1.9" stroke-linecap="round"/>' +
      '</g>';

    return { defs, body };
  }

  function renderFacesGridVariant(cfg) {
    const filledSlots = Array.isArray(cfg.filledSlots) ? cfg.filledSlots : [0, 1];
    const lastSettledSlot = typeof cfg.lastSettledSlot === 'number' ? cfg.lastSettledSlot : -1;
    const selectedFace = cfg.selectedFace || null;
    const awaiting = filledSlots.length < 6;
    const defs = [];
    const slotMarkup = [];

    for (let i = 0; i < 6; i += 1) {
      const box = cfg.slotBoxes[i];
      const cx = box.x + box.w / 2;
      const cy = box.y + box.h / 2;
      const isFilled = filledSlots.indexOf(i) >= 0;
      const isPrefab = i < 2;
      const isJustLanded = i === lastSettledSlot;

      let faceHtml = '';
      if (isFilled) {
        const fUid = nextUid('face_s' + i);
        const f = renderBoyFaceSvgMarkup(fUid, cfg.faceScale);
        defs.push(f.defs);
        faceHtml =
          '<g class="g1n5-face-placed-pos" transform="translate(' + cx + ' ' + cy + ')">' +
          '<g class="g1n5-face-settled" data-just-landed="' + String(isJustLanded) + '">' +
          f.body +
          '</g></g>';
      }

      const emptyCue =
        !isFilled
          ? '<circle cx="' + cx + '" cy="' + cy + '" r="17" fill="var(--g1-surface-soft)" opacity="0.65"/>' +
            '<circle cx="' + cx + '" cy="' + cy + '" r="17" fill="none" stroke="var(--g1n5-slot-border)" stroke-width="1.5" stroke-dasharray="3 3"/>' +
            '<path d="M ' + (cx - 5) + ' ' + cy + ' L ' + (cx + 5) + ' ' + cy + ' M ' + cx + ' ' + (cy - 5) + ' L ' + cx + ' ' + (cy + 5) + '" stroke="var(--g1n5-slot-border)" stroke-width="1.8" stroke-linecap="round"/>'
          : '';

      const aria = isFilled
        ? 'الخانة ' + String(i + 1) + ': ممتلئة بوجه'
        : 'الخانة ' + String(i + 1) + ' فارغة: اضغط أو أفلت وجهاً هنا';

      slotMarkup.push(
        '<g class="g1n5-face-slot' + (!isFilled ? ' g1n-svg-hit' : '') + '" ' +
        'data-face-slot="' + String(i) + '" ' +
        'data-prefab="' + String(isPrefab) + '" ' +
        'data-filled="' + String(isFilled) + '" ' +
        'data-awaiting="' + String(!isFilled && awaiting) + '" ' +
        'data-drop-zone="' + (!isFilled ? 'slot-' + i : '') + '" ' +
        (!isFilled ? 'tabindex="0" role="button" ' : 'aria-disabled="true" ') +
        'aria-label="' + aria + '">' +
        '<rect class="g1n5-slot-bg" x="' + box.x + '" y="' + box.y + '" width="' + box.w + '" height="' + box.h + '" rx="12" ' +
        'fill="' + (isFilled ? (isPrefab ? 'var(--g1n5-slot-filled-bg)' : 'var(--g1-success-bg)') : 'var(--g1n5-slot-frame)') + '" ' +
        'stroke="' + (isFilled ? (isPrefab ? 'var(--g1-border-strong)' : 'var(--g1-success-border)') : 'var(--g1n5-slot-border)') + '" stroke-width="1.8"/>' +
        (!isFilled
          ? '<rect class="g1n5-slot-halo" x="' + (box.x + 3) + '" y="' + (box.y + 3) + '" width="' + (box.w - 6) + '" height="' + (box.h - 6) + '" rx="9.5" ' +
            'fill="none" stroke="var(--g1n5-slot-active)" stroke-width="2" stroke-dasharray="5 4"/>'
          : '') +
        '<rect class="g1n-hit-ring" x="' + (box.x + 2) + '" y="' + (box.y + 2) + '" width="' + (box.w - 4) + '" height="' + (box.h - 4) + '" rx="10" fill="transparent" stroke="transparent" stroke-width="3" opacity="0" pointer-events="none"/>' +
        emptyCue +
        faceHtml +
        '<circle cx="' + (box.x + 12) + '" cy="' + (box.y + 12) + '" r="7.5" fill="var(--g1-surface)" stroke="var(--g1-border-subtle)" stroke-width="1"/>' +
        '<text x="' + (box.x + 12) + '" y="' + (box.y + 15.2) + '" text-anchor="middle" font-size="10" font-weight="800" fill="var(--g1-ink-muted)">' +
        String(i + 1) +
        '</text>' +
        '</g>'
      );
    }

    const remainingCount = Math.max(0, 6 - filledSlots.length);
    const tokenUid = nextUid('trayface');
    const tokArt = renderBoyFaceSvgMarkup(tokenUid, cfg.faceScale);
    defs.push(tokArt.defs);

    const tokenId = 'face_token_' + filledSlots.length;
    const isSel = selectedFace === tokenId;
    const stackLayer = remainingCount > 1
      ? '<circle cx="' + (cfg.tray.tokenX + 6) + '" cy="' + (cfg.tray.cy + 4) + '" r="25" fill="var(--g1-surface)" stroke="var(--g1-border-subtle)" stroke-width="1.5" opacity="0.85"/>'
      : '';

    const trayHtml = awaiting
      ? '<g class="g1n5-face-tray">' +
        '<rect x="' + cfg.tray.x + '" y="' + cfg.tray.y + '" width="' + cfg.tray.w + '" height="' + cfg.tray.h + '" rx="16" ' +
        'fill="var(--g1n5-face-tray-bg)" stroke="var(--g1-border-strong)" stroke-width="1.8"/>' +
        stackLayer +
        '<text x="' + (cfg.tray.cx + cfg.trayLabelOffset) + '" y="' + (cfg.tray.cy + 5) + '" text-anchor="middle" font-size="13.5" font-weight="800" fill="var(--g1-ink)">' +
        'الوجوه المتبقية: ' + String(remainingCount) +
        '</text>' +
        '<g class="g1n5-face-token g1n-svg-hit" data-face-token="' + tokenId + '" ' +
        'data-selected="' + String(isSel) + '" ' +
        'transform="translate(' + cfg.tray.tokenX + ' ' + cfg.tray.cy + ')" ' +
        'tabindex="0" role="button" aria-pressed="' + String(isSel) + '" ' +
        'aria-label="وجه ضاحك للإضافة: اسحب إلى خانة فارغة أو اضغط للاختيار">' +
        '<circle cx="0" cy="0" r="36" fill="transparent"/>' +
        '<circle class="g1n-hit-ring" cx="0" cy="0" r="33" fill="transparent" stroke="transparent" stroke-width="3" opacity="0" pointer-events="none"/>' +
        '<g class="g1n5-face-token-inner">' +
        '<circle cx="0" cy="2" r="28" fill="var(--g1-surface)" stroke="' + (isSel ? 'var(--g1-primary)' : 'var(--g1-border-strong)') + '" stroke-width="2.4"/>' +
        tokArt.body +
        '</g>' +
        '</g>' +
        '</g>'
      : '<g class="g1n5-face-tray">' +
        '<rect x="' + cfg.tray.x + '" y="' + cfg.tray.y + '" width="' + cfg.tray.w + '" height="' + cfg.tray.h + '" rx="16" ' +
        'fill="var(--g1-success-bg)" stroke="var(--g1-success-border)" stroke-width="2"/>' +
        '<text x="' + cfg.tray.cx + '" y="' + (cfg.tray.cy + 5) + '" text-anchor="middle" font-size="14" font-weight="800" fill="var(--g1-success-ink)">' +
        'اكتملت جميع الخانات الست (2 + 4 = 6)' +
        '</text>' +
        '</g>';

    return (
      '<svg class="g1n5-faces-svg ' + cfg.variantClass + '" viewBox="' + cfg.viewBox + '" role="group" aria-label="شبكة الخانات الست لإضافة الوجوه">' +
      '<defs>' + defs.join('') + '</defs>' +
      slotMarkup.join('') +
      trayHtml +
      '</svg>'
    );
  }

  function renderFacesProblemSvg(opts) {
    const o = opts || {};
    const mobileBoxes = [
      { x: 18, y: 12, w: 94, h: 76 },
      { x: 121, y: 12, w: 94, h: 76 },
      { x: 224, y: 12, w: 94, h: 76 },
      { x: 18, y: 96, w: 94, h: 76 },
      { x: 121, y: 96, w: 94, h: 76 },
      { x: 224, y: 96, w: 94, h: 76 }
    ];
    const desktopBoxes = [];
    for (let i = 0; i < 6; i += 1) {
      desktopBoxes.push({ x: 22 + i * 100, y: 16, w: 92, h: 88 });
    }

    const mobileHtml = renderFacesGridVariant({
      variantClass: 'g1n5-faces-svg--mobile',
      viewBox: '0 0 336 266',
      slotBoxes: mobileBoxes,
      faceScale: 0.92,
      filledSlots: o.filledSlots,
      lastSettledSlot: o.lastSettledSlot,
      selectedFace: o.selectedFace,
      trayLabelOffset: 54,
      tray: { x: 18, y: 184, w: 300, h: 72, cx: 168, cy: 220, tokenX: 90 }
    });

    const desktopHtml = renderFacesGridVariant({
      variantClass: 'g1n5-faces-svg--desktop',
      viewBox: '0 0 640 212',
      slotBoxes: desktopBoxes,
      faceScale: 1,
      filledSlots: o.filledSlots,
      lastSettledSlot: o.lastSettledSlot,
      selectedFace: o.selectedFace,
      trayLabelOffset: 74,
      tray: { x: 110, y: 120, w: 420, h: 78, cx: 320, cy: 159, tokenX: 214 }
    });

    return {
      mobileHtml,
      desktopHtml
    };
  }

  /* ========================================================================
     Remaining Lesson 5 Scenes (Warmup 5+1, Stars 6/7/8, Fruits, Mastery, Home)
     ======================================================================== */
  function renderCubeSvg(uid, isAdded, x, y, skipPosWrap, scaleVal) {
    const topCol = isAdded ? 'var(--g1n5-cube-new-top)' : 'var(--g1n5-cube-top)';
    const hi = isAdded ? 'var(--g1n5-cube-new-hi)' : 'var(--g1n5-cube-hi)';
    const mid = isAdded ? 'var(--g1n5-cube-new-mid)' : 'var(--g1n5-cube-mid)';
    const deep = isAdded ? 'var(--g1n5-cube-new-deep)' : 'var(--g1n5-cube-deep)';
    const frontGid = uid + '-cf';
    const sideGid = uid + '-cs';
    const topGid = uid + '-ct';
    const sc = typeof scaleVal === 'number' ? scaleVal : 1;
    const bodyCore =
      '<ellipse class="g1n5-cube-shadow" cx="2" cy="19" rx="17" ry="4" fill="var(--g1n5-road-shadow)"/>' +
      '<g class="g1n5-cube-inner">' +
      '<g transform="scale(' + sc + ')">' +
      /* Right receding 3D face */
      '<polygon points="10,-9 19,-16 19,9 10,16" fill="url(#' + sideGid + ')" stroke="' + deep + '" stroke-width="1.5" stroke-linejoin="round"/>' +
      /* Top sunlit 3D face */
      '<polygon points="-16,-9 -7,-16 19,-16 10,-9" fill="url(#' + topGid + ')" stroke="' + deep + '" stroke-width="1.5" stroke-linejoin="round"/>' +
      /* Front face with beveled gloss & tactile emblem */
      '<rect x="-16" y="-9" width="26" height="25" rx="2.5" fill="url(#' + frontGid + ')" stroke="' + deep + '" stroke-width="1.5"/>' +
      '<line x1="-14.5" y1="-7.5" x2="8.5" y2="-7.5" stroke="var(--g1-surface)" stroke-width="1.2" stroke-linecap="round" opacity="0.72"/>' +
      '<rect x="-12" y="-3" width="4.8" height="14" rx="2.4" fill="var(--g1-surface)" opacity="0.34"/>' +
      '<circle cx="1" cy="4" r="3" fill="var(--g1-surface)" opacity="0.46"/>' +
      /* Raised 3D cylindrical connector stud on top face */
      '<path d="M -4 -13 L -4 -16.2 A 5.5 2.3 0 0 0 7 -16.2 L 7 -13 A 5.5 2.3 0 0 1 -4 -13 Z" fill="' + mid + '" stroke="' + deep + '" stroke-width="1.1"/>' +
      '<ellipse cx="1.5" cy="-16.2" rx="5.5" ry="2.3" fill="' + topCol + '" stroke="' + deep + '" stroke-width="1.1"/>' +
      '<ellipse cx="0" cy="-16.6" rx="2.2" ry="0.9" fill="var(--g1-surface)" opacity="0.78"/>' +
      '</g>' +
      '</g>';

    return {
      defs:
        '<linearGradient id="' + frontGid + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
        '<stop offset="0%" stop-color="' + hi + '"/>' +
        '<stop offset="65%" stop-color="' + mid + '"/>' +
        '<stop offset="100%" stop-color="' + deep + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + sideGid + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
        '<stop offset="0%" stop-color="' + mid + '"/>' +
        '<stop offset="100%" stop-color="' + deep + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + topGid + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
        '<stop offset="0%" stop-color="var(--g1-surface)"/>' +
        '<stop offset="55%" stop-color="' + topCol + '"/>' +
        '<stop offset="100%" stop-color="' + hi + '"/>' +
        '</linearGradient>',
      bodyCore,
      body: skipPosWrap
        ? bodyCore
        : '<g class="g1n5-cube-item" transform="translate(' + x + ' ' + y + ')">' + bodyCore + '</g>'
    };
  }

  function renderWarmupSceneSvg(opts) {
    const o = opts || {};
    const addedSixth = Boolean(o.addedSixth);
    const selected = Boolean(o.selected);
    const defs = [];
    const cubes = [];
    const trayCoords = [
      { x: 46, y: 54 },
      { x: 94, y: 54 },
      { x: 142, y: 54 },
      { x: 190, y: 54 },
      { x: 238, y: 54 }
    ];
    for (let i = 0; i < trayCoords.length; i += 1) {
      const uid = nextUid('wu_' + i);
      const c = renderCubeSvg(uid, false, trayCoords[i].x, trayCoords[i].y, true, 0.94);
      defs.push(c.defs);
      cubes.push(
        '<g class="g1n5-wu-amber" data-amber-idx="' + String(i) + '" transform="translate(' + trayCoords[i].x + ' ' + trayCoords[i].y + ')">' +
        c.bodyCore +
        '</g>'
      );
    }

    const sixthPos = addedSixth ? { x: 138, y: 112 } : { x: 298, y: 106 };
    const uid6 = nextUid('wu_6');
    const c6 = renderCubeSvg(uid6, true, sixthPos.x, sixthPos.y, true, 1);
    defs.push(c6.defs);

    const trayDropArea = !addedSixth
      ? '<g id="g1n5-warmup-drop-zone" class="g1n5-warmup-drop g1n-svg-hit" data-drop-zone="warmup-tray" ' +
        'tabindex="0" role="button" aria-label="صينية المجموعة: اسحب المكعب الأخضر وأفلته هنا أو اضغط للوضع">' +
        '<rect x="14" y="16" width="248" height="130" rx="16" fill="transparent"/>' +
        '<rect class="g1n-hit-ring" x="18" y="20" width="240" height="122" rx="14" fill="transparent" stroke="transparent" stroke-width="3" opacity="0" pointer-events="none"/>' +
        '<rect id="g1n5-warmup-slot-cue" class="g1n5-warmup-slot-cue" x="115" y="88" width="46" height="44" rx="11" fill="var(--g1-surface)" opacity="0.62" stroke="var(--g1n5-cube-new-mid)" stroke-width="2" stroke-dasharray="5 4"/>' +
        '<path id="g1n5-warmup-slot-plus" d="M 132 110 L 144 110 M 138 104 L 138 116" stroke="var(--g1n5-cube-new-deep)" stroke-width="2" stroke-linecap="round" opacity="0.78" pointer-events="none"/>' +
        '</g>'
      : '';

    const coasterPad =
      '<ellipse cx="298" cy="127" rx="26" ry="7" fill="var(--g1n5-table-wood)" stroke="var(--g1n5-table-line)" stroke-width="1.4"/>';

    const sixthInteractive = !addedSixth
      ? '<g id="g1n5-warmup-sixth-pos" class="g1n5-warmup-sixth g1n-svg-hit" data-warmup-add="true" ' +
        'data-selected="' + String(selected) + '" ' +
        'transform="translate(' + sixthPos.x + ' ' + sixthPos.y + ')" tabindex="0" role="button" aria-pressed="' + String(selected) + '" ' +
        'aria-label="مكعب سادس إضافي: اسحبه إلى الصينية أو اضغط لاختياره">' +
        '<circle cx="0" cy="0" r="30" fill="transparent"/>' +
        '<rect class="g1n-hit-ring" x="-24" y="-24" width="48" height="48" rx="12" fill="transparent" stroke="transparent" stroke-width="3" opacity="0" pointer-events="none"/>' +
        c6.bodyCore +
        '</g>'
      : '<g id="g1n5-warmup-sixth-pos" class="g1n5-warmup-settled" transform="translate(' + sixthPos.x + ' ' + sixthPos.y + ')">' +
        c6.bodyCore +
        '</g>';

    return (
      '<svg class="g1n5-warmup-svg" viewBox="0 0 344 160" role="group" aria-label="' +
      (addedSixth ? 'خمسة مكعبات أُضيف إليها واحد فأصبحت ستة' : 'خمسة مكعبات في الصينية ومكعب واحد خارجها') +
      '">' +
      '<defs>' + defs.join('') + '</defs>' +
      /* Warm wood tabletop backdrop + coaster */
      '<rect x="6" y="106" width="332" height="48" rx="14" fill="var(--g1n5-table-wood)" stroke="var(--g1n5-table-line)" stroke-width="1.2"/>' +
      coasterPad +
      /* Spring-cradled 3D oak tray + 5 existing cubes + drop slot */
      '<g id="g1n5-warmup-tray-cradle">' +
      '<rect x="14" y="16" width="248" height="130" rx="16" fill="var(--g1n5-tray-wood)" stroke="var(--g1n5-tray-rim)" stroke-width="2.4"/>' +
      '<rect x="20" y="22" width="236" height="114" rx="12" fill="var(--g1-surface)" opacity="0.34"/>' +
      trayDropArea +
      cubes.join('') +
      '</g>' +
      /* Movable 6th 3D cube */
      sixthInteractive +
      /* Beveled front rim lip in front of tray bottom */
      '<g id="g1n5-warmup-tray-front" pointer-events="none">' +
      '<path d="M 14 134 L 262 134 L 262 137 Q 262 146 252 146 L 24 146 Q 14 146 14 137 Z" fill="var(--g1n5-tray-front)" stroke="var(--g1n5-tray-rim)" stroke-width="1.8"/>' +
      '<line x1="28" y1="138" x2="248" y2="138" stroke="var(--g1-surface)" stroke-width="1.3" stroke-linecap="round" opacity="0.45"/>' +
      '</g>' +
      '<g id="g1n5-warmup-sparks" pointer-events="none"></g>' +
      '</svg>'
    );
  }

  function renderStarSceneSvg(cfg) {
    const count = cfg.count;
    const color = cfg.color || 'blue';
    const tappedIds = Array.isArray(cfg.tappedIds) ? cfg.tappedIds : [];
    const helperOpen = Boolean(cfg.helperOpen);
    const fillMain = 'var(--g1n5-star-' + color + ')';
    const fillHi = 'var(--g1n5-star-' + color + '-hi)';
    const fillDeep = 'var(--g1n5-star-' + color + '-deep)';

    const coords =
      count === 6
        ? [
            { x: 76, y: 49 },
            { x: 172, y: 49 },
            { x: 268, y: 49 },
            { x: 76, y: 112 },
            { x: 172, y: 112 },
            { x: 268, y: 112 }
          ]
        : count === 7
          ? [
              { x: 94, y: 48 },
              { x: 172, y: 48 },
              { x: 250, y: 48 },
              { x: 56, y: 112 },
              { x: 133, y: 112 },
              { x: 211, y: 112 },
              { x: 288, y: 112 }
            ]
          : [
              { x: 56, y: 49 },
              { x: 133, y: 49 },
              { x: 211, y: 49 },
              { x: 288, y: 49 },
              { x: 56, y: 112 },
              { x: 133, y: 112 },
              { x: 211, y: 112 },
              { x: 288, y: 112 }
            ];

    const defs = [];
    const stars = [];
    for (let i = 0; i < count; i += 1) {
      const id = 'star_' + count + '_' + (i + 1);
      const tIdx = tappedIds.indexOf(id);
      const userNum = tIdx >= 0 ? tIdx + 1 : 0;
      const helperNum = helperOpen && userNum === 0 ? i + 1 : 0;
      const uid = nextUid(id);
      defs.push(
        '<linearGradient id="' + uid + '" x1="15%" y1="0%" x2="85%" y2="100%">' +
        '<stop offset="0%" stop-color="' + fillHi + '"/>' +
        '<stop offset="56%" stop-color="' + fillMain + '"/>' +
        '<stop offset="100%" stop-color="' + fillDeep + '"/>' +
        '</linearGradient>'
      );
      const pos = coords[i];
      const badgeNum = userNum > 0 ? userNum : helperNum;
      const source = userNum > 0 ? 'user' : helperNum > 0 ? 'helper' : 'none';
      stars.push(
        '<g transform="translate(' + pos.x + ' ' + pos.y + ')">' +
        '<ellipse cx="0" cy="21" rx="14" ry="3.2" fill="var(--g1n5-road-shadow)"/>' +
        '<g class="g1n5-count-hit g1n-svg-hit" data-count-item="' + id + '" data-helper-num="' + String(helperNum) + '" ' +
        'data-count-label="نجمة رقم ' + String(i + 1) + '" data-counted="' + String(userNum > 0) + '" tabindex="0" role="button" aria-pressed="' + String(userNum > 0) + '">' +
        '<circle cx="0" cy="0" r="28" fill="transparent"/>' +
        '<circle class="g1n-hit-ring" cx="0" cy="0" r="26" fill="transparent" stroke="transparent" stroke-width="2.6" opacity="0" pointer-events="none"/>' +
        '<g class="g1n5-item-anim">' +
        '<polygon points="0,-22 6,-7 22,-7 9,3 14,19 0,10 -14,19 -9,3 -22,-7 -6,-7" ' +
        'fill="url(#' + uid + ')" stroke="' + fillDeep + '" stroke-width="1.6" stroke-linejoin="round"/>' +
        /* Faceted 3D star highlights + glint */
        '<polygon points="0,-20 0,0 -6,-7" fill="var(--g1n5-star-facet-hi)"/>' +
        '<polygon points="0,0 20,-7 9,3" fill="var(--g1n5-star-facet-hi)"/>' +
        '<polygon points="0,0 -14,18 -9,3" fill="var(--g1n5-star-facet-lo)"/>' +
        '<circle cx="-4" cy="-9" r="1.8" fill="var(--g1-surface)" opacity="0.82"/>' +
        '</g>' +
        '<g transform="translate(18 -18)" pointer-events="none">' +
        '<g class="g1n5-count-badge" data-count-badge="true" data-visible="' + String(badgeNum > 0) + '" data-source="' + source + '">' +
        '<circle data-count-badge-circle="true" cx="0" cy="0" r="10.5" fill="' + (source === 'user' ? 'var(--g1-primary)' : 'var(--g1-surface)') + '" stroke="' + (source === 'user' ? 'var(--g1-surface)' : 'var(--g1-primary)') + '" stroke-width="2"/>' +
        '<text data-count-badge-text="true" x="0" y="4" text-anchor="middle" font-size="12" font-weight="900" font-family="var(--g1-font-num)" fill="' + (source === 'user' ? 'var(--g1-ink-on-primary)' : 'var(--g1-ink)') + '">' + (badgeNum > 0 ? String(badgeNum) : '') + '</text>' +
        '</g>' +
        '</g>' +
        '</g>' +
        '</g>'
      );
    }

    return (
      '<svg class="g1z-scene-svg" viewBox="0 0 344 156" aria-label="لوحة النجوم: عددها ' + String(count) + '">' +
      '<defs>' + defs.join('') + '</defs>' +
      '<rect x="6" y="8" width="332" height="140" rx="18" fill="var(--g1n5-card-cream)" stroke="var(--g1n5-card-cream-border)" stroke-width="2"/>' +
      '<rect x="12" y="14" width="320" height="128" rx="13" fill="var(--g1-surface)" opacity="0.28"/>' +
      stars.join('') +
      '</svg>'
    );
  }

  function renderFruitUnit(kind, uid, idx) {
    if (kind === 'apple') {
      const gid = uid + '-ap';
      return {
        defs:
          '<radialGradient id="' + gid + '" cx="34%" cy="28%" r="72%">' +
          '<stop offset="0%" stop-color="var(--g1n5-apple-top)"/>' +
          '<stop offset="62%" stop-color="var(--g1n5-apple-mid)"/>' +
          '<stop offset="100%" stop-color="var(--g1n5-apple-deep)"/>' +
          '</radialGradient>',
        body:
          '<g class="g1n5-item-anim">' +
          '<path d="M 0 -13 C -12 -18, -20 -8, -18 5 C -16 17, -6 21, 0 18 C 6 21, 16 17, 18 5 C 20 -8, 12 -18, 0 -13 Z" fill="url(#' + gid + ')" stroke="var(--g1n5-apple-deep)" stroke-width="1.4"/>' +
          '<path d="M -5 -12 Q 0 -9 5 -12" fill="none" stroke="var(--g1n5-apple-deep)" stroke-width="1.2" opacity="0.65" stroke-linecap="round"/>' +
          '<ellipse cx="-7" cy="-5" rx="3.4" ry="6.2" transform="rotate(-18 -7 -5)" fill="var(--g1n5-apple-shine)" opacity="0.78"/>' +
          '<circle cx="-4" cy="3" r="1.7" fill="var(--g1n5-apple-shine)" opacity="0.65"/>' +
          '<path d="M -1.5 18 Q 0 19.5 1.5 18" fill="none" stroke="var(--g1n5-stem-brown)" stroke-width="1.4" stroke-linecap="round"/>' +
          '<path d="M 0 -12.5 Q 1 -20 4.5 -23" fill="none" stroke="var(--g1n5-stem-brown)" stroke-width="2.5" stroke-linecap="round"/>' +
          '<path d="M 2 -17 Q 12 -23 15 -14 Q 8 -10 2 -17 Z" fill="var(--g1n5-leaf-hi)" stroke="var(--g1n5-leaf-mid)" stroke-width="1"/>' +
          '<path d="M 3.5 -16.5 Q 8.5 -17.5 12 -15" fill="none" stroke="var(--g1n5-leaf-mid)" stroke-width="0.9" opacity="0.8"/>' +
          '</g>'
      };
    }
    if (kind === 'banana') {
      const gid = uid + '-bn';
      const tilt = idx % 2 === 0 ? -4 : 5;
      return {
        defs:
          '<linearGradient id="' + gid + '" x1="15%" y1="0%" x2="85%" y2="100%">' +
          '<stop offset="0%" stop-color="var(--g1n5-banana-hi)"/>' +
          '<stop offset="58%" stop-color="var(--g1n5-banana-mid)"/>' +
          '<stop offset="100%" stop-color="var(--g1n5-banana-deep)"/>' +
          '</linearGradient>',
        body:
          '<g class="g1n5-item-anim" transform="rotate(' + String(tilt) + ')">' +
          /* Natural curved storybook banana silhouette */
          '<path d="M -8 -18 Q -3 -18 -1 -14 C 12 -6 14 9 -6 20 Q -12 22 -13 18 C 3 9 2 -5 -9 -14 Z" ' +
          'fill="url(#' + gid + ')" stroke="var(--g1n5-banana-deep)" stroke-width="1.5" stroke-linejoin="round"/>' +
          /* Longitudinal peel ridge & glossy top curve */
          '<path d="M -3 -12 C 6 -4 7 9 -8 17" fill="none" stroke="var(--g1-surface)" stroke-width="1.6" stroke-linecap="round" opacity="0.62"/>' +
          '<path d="M 1 -10 C 8 -2 8 8 -4 16" fill="none" stroke="var(--g1n5-banana-deep)" stroke-width="1" stroke-linecap="round" opacity="0.45"/>' +
          /* Stalk neck & blossom tip */
          '<path d="M -10 -15 L -12 -20 L -7 -21 L -5 -16 Z" fill="var(--g1n5-stem-brown)" stroke="var(--g1n5-banana-deep)" stroke-width="0.9" stroke-linejoin="round"/>' +
          '<circle cx="-11.5" cy="19.5" r="2" fill="var(--g1n5-stem-brown)"/>' +
          '</g>'
      };
    }
    const gid = uid + '-ch';
    return {
      defs:
        '<radialGradient id="' + gid + '" cx="34%" cy="30%" r="72%">' +
        '<stop offset="0%" stop-color="var(--g1n5-cherry-hi)"/>' +
        '<stop offset="52%" stop-color="var(--g1n5-cherry-mid)"/>' +
        '<stop offset="100%" stop-color="var(--g1n5-cherry-deep)"/>' +
        '</radialGradient>',
      body:
        '<g class="g1n5-item-anim">' +
        /* Curved organic cherry stem + veined leaf */
        '<path d="M 0 -5 Q 4 -17 12 -24" fill="none" stroke="var(--g1n5-stem-brown)" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path d="M 11 -22 Q 20 -24 21 -15 Q 14 -12 11 -22 Z" fill="var(--g1n5-leaf-hi)" stroke="var(--g1n5-leaf-mid)" stroke-width="1"/>' +
        '<path d="M 12 -20 Q 16 -19 18 -17" fill="none" stroke="var(--g1n5-leaf-mid)" stroke-width="0.9"/>' +
        /* Plump dimpled cherry body */
        '<path d="M 0 -6 C -9 -10, -16 -2, -14 8 C -12 17, -4 20, 0 18 C 4 20, 12 17, 14 8 C 16 -2, 9 -10, 0 -6 Z" ' +
        'fill="url(#' + gid + ')" stroke="var(--g1n5-cherry-deep)" stroke-width="1.4"/>' +
        '<ellipse cx="-5.5" cy="1" rx="3" ry="4.6" transform="rotate(-22 -5.5 1)" fill="var(--g1-surface)" opacity="0.68"/>' +
        '<circle cx="-2.5" cy="7.5" r="1.4" fill="var(--g1-surface)" opacity="0.52"/>' +
        '</g>'
    };
  }

  function renderFruitSceneSvg(cfg) {
    const kind = cfg.kind || 'apple';
    const count = cfg.count || 7;
    const labelNoun = cfg.labelNoun || 'عنصر';
    const tappedIds = Array.isArray(cfg.tappedIds) ? cfg.tappedIds : [];
    const helperOpen = Boolean(cfg.helperOpen);

    const coords =
      count === 7
        ? [
            { x: 52, y: 42 },
            { x: 132, y: 42 },
            { x: 212, y: 42 },
            { x: 292, y: 42 },
            { x: 92, y: 108 },
            { x: 172, y: 108 },
            { x: 252, y: 108 }
          ]
        : count === 8
          ? [
              { x: 52, y: 42 },
              { x: 132, y: 42 },
              { x: 212, y: 42 },
              { x: 292, y: 42 },
              { x: 52, y: 108 },
              { x: 132, y: 108 },
              { x: 212, y: 108 },
              { x: 292, y: 108 }
            ]
          : [
              { x: 46, y: 44 },
              { x: 97, y: 104 },
              { x: 148, y: 44 },
              { x: 198, y: 104 },
              { x: 249, y: 44 },
              { x: 299, y: 104 }
            ];

    const defs = [];
    const items = [];
    for (let i = 0; i < count; i += 1) {
      const id = kind + '_' + (i + 1);
      const tIdx = tappedIds.indexOf(id);
      const userNum = tIdx >= 0 ? tIdx + 1 : 0;
      const helperNum = helperOpen && userNum === 0 ? i + 1 : 0;
      const uid = nextUid(id);
      const art = renderFruitUnit(kind, uid, i);
      defs.push(art.defs);
      const badgeNum = userNum > 0 ? userNum : helperNum;
      const source = userNum > 0 ? 'user' : helperNum > 0 ? 'helper' : 'none';
      items.push(
        '<g transform="translate(' + coords[i].x + ' ' + coords[i].y + ')">' +
        '<ellipse cx="0" cy="21" rx="13" ry="3.2" fill="var(--g1n5-road-shadow)"/>' +
        '<g class="g1n5-count-hit g1n-svg-hit" data-count-item="' + id + '" data-helper-num="' + String(helperNum) + '" ' +
        'data-count-label="' + labelNoun + ' ' + String(i + 1) + '" data-counted="' + String(userNum > 0) + '" tabindex="0" role="button" aria-pressed="' + String(userNum > 0) + '">' +
        '<rect x="-28" y="-28" width="56" height="56" rx="12" fill="transparent"/>' +
        '<rect class="g1n-hit-ring" x="-25" y="-25" width="50" height="50" rx="11" fill="transparent" stroke="transparent" stroke-width="2.6" opacity="0" pointer-events="none"/>' +
        art.body +
        '<g transform="translate(15 -18)" pointer-events="none">' +
        '<g class="g1n5-count-badge" data-count-badge="true" data-visible="' + String(badgeNum > 0) + '" data-source="' + source + '">' +
        '<circle data-count-badge-circle="true" cx="0" cy="0" r="10.5" fill="' + (source === 'user' ? 'var(--g1-primary)' : 'var(--g1-surface)') + '" stroke="' + (source === 'user' ? 'var(--g1-surface)' : 'var(--g1-primary)') + '" stroke-width="2"/>' +
        '<text data-count-badge-text="true" x="0" y="4" text-anchor="middle" font-size="12" font-weight="900" font-family="var(--g1-font-num)" fill="' + (source === 'user' ? 'var(--g1-ink-on-primary)' : 'var(--g1-ink)') + '">' + (badgeNum > 0 ? String(badgeNum) : '') + '</text>' +
        '</g>' +
        '</g>' +
        '</g>' +
        '</g>'
      );
    }

    return (
      '<svg class="g1z-scene-svg" viewBox="0 0 344 154" aria-label="صورة ' + labelNoun + ': عدّ العناصر">' +
      '<defs>' + defs.join('') + '</defs>' +
      '<rect x="6" y="8" width="332" height="138" rx="18" fill="var(--g1-surface)" stroke="var(--g1-border-subtle)" stroke-width="1.8"/>' +
      '<rect x="12" y="106" width="320" height="34" rx="11" fill="var(--g1n5-table-wood)" opacity="0.58"/>' +
      items.join('') +
      '</svg>'
    );
  }

  function renderMasterySceneSvg(count, objectKind) {
    const defs = [];
    const items = [];
    const coords =
      count === 6
        ? [
            { x: 76, y: 49 },
            { x: 172, y: 49 },
            { x: 268, y: 49 },
            { x: 76, y: 111 },
            { x: 172, y: 111 },
            { x: 268, y: 111 }
          ]
        : count === 7
          ? [
              { x: 72, y: 48 },
              { x: 140, y: 48 },
              { x: 208, y: 48 },
              { x: 276, y: 48 },
              { x: 104, y: 111 },
              { x: 172, y: 111 },
              { x: 240, y: 111 }
            ]
          : [
              { x: 64, y: 48 },
              { x: 136, y: 48 },
              { x: 208, y: 48 },
              { x: 280, y: 48 },
              { x: 64, y: 111 },
              { x: 136, y: 111 },
              { x: 208, y: 111 },
              { x: 280, y: 111 }
            ];

    for (let i = 0; i < count; i += 1) {
      const pos = coords[i];
      const uid = nextUid('mast_' + count + '_' + i);
      if (objectKind === 'mug') {
        const gid = uid + '-mug';
        defs.push(
          '<linearGradient id="' + gid + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="var(--g1n5-mug-hi)"/>' +
          '<stop offset="62%" stop-color="var(--g1n5-mug-mid)"/>' +
          '<stop offset="100%" stop-color="var(--g1n5-mug-deep)"/>' +
          '</linearGradient>'
        );
        items.push(
          '<g transform="translate(' + pos.x + ' ' + pos.y + ')">' +
          '<ellipse cx="0" cy="19" rx="17" ry="3.6" fill="var(--g1n5-road-shadow)"/>' +
          '<path d="M 11 -7 C 21 -7, 21 9, 11 9" fill="none" stroke="var(--g1n5-mug-deep)" stroke-width="3.4" stroke-linecap="round"/>' +
          '<path d="M 11 -7 C 19 -7, 19 9, 11 9" fill="none" stroke="var(--g1n5-mug-hi)" stroke-width="1.2" stroke-linecap="round"/>' +
          '<rect x="-14" y="-14" width="26" height="30" rx="6" fill="url(#' + gid + ')" stroke="var(--g1n5-mug-deep)" stroke-width="1.6"/>' +
          '<rect x="-12" y="-1" width="22" height="4.5" rx="1.5" fill="var(--g1-surface)" opacity="0.35"/>' +
          '<ellipse cx="-1" cy="-14" rx="13" ry="3.8" fill="var(--g1-surface)" stroke="var(--g1n5-mug-deep)" stroke-width="1.4"/>' +
          '<ellipse cx="-1" cy="-13.6" rx="9.5" ry="2.2" fill="var(--g1n5-mug-tea)"/>' +
          '<path d="M -4 -19 Q -6 -22 -3 -25" fill="none" stroke="var(--g1n5-steam-soft)" stroke-width="1.6" stroke-linecap="round"/>' +
          '<path d="M 3 -19 Q 5 -22 2 -25" fill="none" stroke="var(--g1n5-steam-soft)" stroke-width="1.6" stroke-linecap="round"/>' +
          '</g>'
        );
      } else if (objectKind === 'book') {
        const gid = uid + '-bk';
        defs.push(
          '<linearGradient id="' + gid + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="var(--g1n5-book-hi)"/>' +
          '<stop offset="60%" stop-color="var(--g1n5-book-mid)"/>' +
          '<stop offset="100%" stop-color="var(--g1n5-book-deep)"/>' +
          '</linearGradient>'
        );
        items.push(
          '<g transform="translate(' + pos.x + ' ' + pos.y + ')">' +
          '<ellipse cx="0" cy="20" rx="17" ry="3.5" fill="var(--g1n5-road-shadow)"/>' +
          /* Bookmark ribbon peeking at bottom */
          '<path d="M 3 14 L 3 22 L 6 19.5 L 9 22 L 9 14 Z" fill="var(--g1n5-book-ribbon)" stroke="var(--g1n5-book-deep)" stroke-width="0.9"/>' +
          /* Back cover + white page block */
          '<rect x="-13" y="-17" width="28" height="33" rx="4" fill="var(--g1n5-book-pages)" stroke="var(--g1n5-book-deep)" stroke-width="1.4"/>' +
          '<line x1="-8" y1="-14" x2="12" y2="-14" stroke="var(--g1n5-table-line)" stroke-width="1.1"/>' +
          /* Front hardcover + spine */
          '<rect x="-15" y="-14" width="28" height="31" rx="4" fill="url(#' + gid + ')" stroke="var(--g1n5-book-deep)" stroke-width="1.5"/>' +
          '<rect x="-15" y="-14" width="6.2" height="31" rx="2.2" fill="var(--g1n5-book-deep)"/>' +
          '<rect x="-5" y="-8" width="13.5" height="9" rx="2.5" fill="var(--g1n5-book-pages)" stroke="var(--g1n5-book-ribbon)" stroke-width="1"/>' +
          '<line x1="-2" y1="-3.5" x2="5.5" y2="-3.5" stroke="var(--g1n5-book-deep)" stroke-width="1.2" stroke-linecap="round"/>' +
          '</g>'
        );
      } else {
        const c = renderCubeSvg(uid + '-mc', true, pos.x, pos.y, false, 0.88);
        defs.push(c.defs);
        items.push(c.body);
      }
    }

    return (
      '<svg class="g1z-scene-svg" viewBox="0 0 344 154" aria-label="مشهد التقييم المستقل">' +
      '<defs>' + defs.join('') + '</defs>' +
      '<rect x="6" y="8" width="332" height="138" rx="18" fill="var(--g1-surface-soft)" stroke="var(--g1-border-subtle)" stroke-width="1.8"/>' +
      '<rect x="12" y="108" width="320" height="32" rx="11" fill="var(--g1n5-table-wood)" opacity="0.52"/>' +
      items.join('') +
      '</svg>'
    );
  }

  function renderHomeHouseSvg(numVal) {
    return (
      '<svg class="g1z-scene-svg" viewBox="0 0 300 124" aria-label="نشاط منزلي للعدد ' + String(numVal) + '">' +
      '<rect x="6" y="6" width="288" height="112" rx="18" fill="var(--g1n5-sky-soft)" stroke="var(--g1-border-subtle)" stroke-width="1.6"/>' +
      '<path d="M 8 92 Q 150 86 292 92 L 292 108 Q 292 116 284 116 L 16 116 Q 8 116 8 108 Z" fill="var(--g1n5-table-wood)"/>' +
      /* Storybook Home Cottage with chimney & animated smoke puffs */
      '<g transform="translate(80 64)">' +
      '<ellipse cx="0" cy="36" rx="38" ry="5" fill="var(--g1n5-road-shadow)"/>' +
      '<rect x="-22" y="-36" width="11" height="20" rx="2" fill="var(--g1n5-home-roof-deep)" stroke="var(--g1n5-home-door)" stroke-width="1.3"/>' +
      '<circle class="g1n5-smoke-puff" cx="-16.5" cy="-42" r="4" fill="var(--g1-surface)" opacity="0.72"/>' +
      '<circle class="g1n5-smoke-puff" cx="-12" cy="-49" r="5" fill="var(--g1-surface)" opacity="0.52"/>' +
      '<rect x="-30" y="-8" width="60" height="42" rx="5" fill="var(--g1n5-home-wall)" stroke="var(--g1n5-home-door)" stroke-width="1.8"/>' +
      '<polygon points="-37,-7 0,-36 37,-7" fill="var(--g1n5-home-roof)" stroke="var(--g1n5-home-roof-deep)" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M -8 34 L -8 14 Q 0 8 8 14 L 8 34 Z" fill="var(--g1n5-home-door)"/>' +
      '<circle cx="4" cy="23" r="1.6" fill="var(--g1n5-home-knob)"/>' +
      '<rect x="14" y="3" width="11" height="11" rx="2.5" fill="var(--g1n5-home-win)" stroke="var(--g1n5-home-door)" stroke-width="1.3"/>' +
      '<line x1="19.5" y1="3" x2="19.5" y2="14" stroke="var(--g1n5-home-door)" stroke-width="1"/>' +
      '<line x1="14" y1="8.5" x2="25" y2="8.5" stroke="var(--g1n5-home-door)" stroke-width="1"/>' +
      '<rect x="-25" y="3" width="11" height="11" rx="2.5" fill="var(--g1n5-home-win)" stroke="var(--g1n5-home-door)" stroke-width="1.3"/>' +
      '<circle cx="-32" cy="30" r="7.5" fill="var(--g1n5-home-bush)" stroke="var(--g1n5-home-bush-deep)" stroke-width="1.2"/>' +
      '<circle cx="32" cy="30" r="7" fill="var(--g1n5-home-bush)" stroke="var(--g1n5-home-bush-deep)" stroke-width="1.2"/>' +
      '</g>' +
      '<g transform="translate(212 62)">' +
      '<rect x="-46" y="-28" width="92" height="58" rx="16" fill="var(--g1-surface)" stroke="var(--g1-primary-border)" stroke-width="2.2"/>' +
      '<text x="0" y="15" text-anchor="middle" font-size="38" font-weight="900" font-family="var(--g1-font-num)" fill="var(--g1-primary)">' +
      String(numVal) +
      '</text>' +
      '</g>' +
      '</svg>'
    );
  }

  function renderSoundWaveSvg() {
    return (
      '<svg class="g1n5-sound-svg" viewBox="0 0 64 56" aria-hidden="true">' +
      '<circle cx="24" cy="28" r="20" fill="var(--g1-primary-wash)" stroke="var(--g1-primary-border)" stroke-width="1.6"/>' +
      '<path d="M 15 24 L 21 24 L 29 17 L 29 39 L 21 32 L 15 32 Z" fill="var(--g1-primary)"/>' +
      '<path class="g1n5-wave-arc" d="M 35 22 Q 40 28 35 34" fill="none" stroke="var(--g1-primary)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path class="g1n5-wave-arc" d="M 41 17 Q 48 28 41 39" fill="none" stroke="var(--g1-primary)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path class="g1n5-wave-arc" d="M 47 13 Q 56 28 47 43" fill="none" stroke="var(--g1-primary)" stroke-width="2.2" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  global.G1Lesson5Art = {
    CAR_ROWS,
    CAR_COLOR_META,
    ALL_CARS,
    DIGIT_SPECS_678,
    ensureDigitDefinitions,
    renderCarsPreviewSvg,
    renderCarsSingleRowSvg,
    renderCarsDesktopSvg,
    renderSingleCarTileSvg,
    renderFacesProblemSvg,
    renderWarmupSceneSvg,
    renderStarSceneSvg,
    renderFruitSceneSvg,
    renderMasterySceneSvg,
    renderHomeHouseSvg,
    renderSoundWaveSvg
  };
})(window);
