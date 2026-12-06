/* ==========================================================================
   Grade 1 Unit 0 Lesson 4: Visual Assets & Digit '0' Definition
   Textbook Source: Jordanian Grade 1 Student Book, Unit 0 Lesson 4 (pp. 14-15)
   - Registers canonical digit '0' in G1DigitDefinitions (counter-clockwise from top-right).
   - Provides storybook SVGs using CSS custom properties only, zero emoji,
     hit rings (.g1n-hit-ring), and >= 80x80 SVG hit areas for >= 44px mobile touch.
   ========================================================================== */

(function attachG1ZeroArt(global) {
  /* Register textbook-faithful '0' handwriting spec (Student Book p. 14 diagram) */
  if (global.G1DigitDefinitions && typeof global.G1DigitDefinitions.register === 'function') {
    global.G1DigitDefinitions.register('0', {
      word: 'صِفْرٌ',
      wordPlain: 'صفر',
      d: 'M 144 58 C 136 50, 128 48, 120 48 C 90 48, 72 78, 72 120 C 72 162, 90 192, 120 192 C 150 192, 168 162, 168 120 C 168 92, 159 70, 146 60',
      start: { x: 144, y: 58 },
      arrows: [
        { x: 82, y: 160, angle: 56 },
        { x: 160, y: 80, angle: -112 }
      ],
      waypoints: [
        { x: 144, y: 58 },
        { x: 118, y: 48 },
        { x: 82, y: 74 },
        { x: 72, y: 120 },
        { x: 84, y: 168 },
        { x: 120, y: 192 },
        { x: 154, y: 168 },
        { x: 168, y: 120 },
        { x: 156, y: 80 }
      ],
      minLength: 265,
      shortLength: 60,
      demoDuration: 1850,
      independentBounds: { minSpanY: 58, minSpanX: 34 },
      corridor: {
        guided: { hitRadius: 36, corridorRadius: 46 },
        faded: { hitRadius: 42, corridorRadius: 54 },
        singleOnTrackMin: 0.52,
        singleCoverageMin: 0.65,
        singleLengthRatio: 0.6
      }
    });
  }

  function renderTextbookZeroSVG(opts) {
    if (
      global.G1N123Art &&
      typeof global.G1N123Art.renderTextbookNumeralSVG === 'function' &&
      global.G1DigitDefinitions &&
      global.G1DigitDefinitions.has('0')
    ) {
      return global.G1N123Art.renderTextbookNumeralSVG('0', opts);
    }
    const spec =
      (global.G1DigitDefinitions && global.G1DigitDefinitions.get('0')) || {
        d: 'M 144 58 C 136 50, 128 48, 120 48 C 90 48, 72 78, 72 120 C 72 162, 90 192, 120 192 C 150 192, 168 162, 168 120 C 168 92, 159 70, 146 60'
      };
    const cls = (opts && opts.className) || 'g1n-big-flashcard-svg';
    const strokeColor = (opts && opts.strokeColor) || 'var(--g1-ink)';
    return (
      '<svg class="' +
      cls +
      '" viewBox="0 0 240 240" aria-hidden="true">' +
      '<line x1="20" y1="46" x2="220" y2="46" stroke="var(--g1n-guide-line)" stroke-width="2"/>' +
      '<line x1="20" y1="120" x2="220" y2="120" stroke="var(--g1n-guide-mid)" stroke-width="2" stroke-dasharray="7 6"/>' +
      '<line x1="20" y1="194" x2="220" y2="194" stroke="var(--g1n-guide-line)" stroke-width="2"/>' +
      '<path d="' +
      spec.d +
      '" fill="none" stroke="' +
      strokeColor +
      '" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
    );
  }

  function renderAntSVG(speaking) {
    if (global.G1N123Art && typeof global.G1N123Art.renderAntMascotSVG === 'function') {
      return global.G1N123Art.renderAntMascotSVG({ speaking: Boolean(speaking) });
    }
    return (
      '<svg class="g1n-ant-svg" viewBox="0 0 180 180" width="96" height="96" role="img" aria-label="النملة المرشدة">' +
      '<circle cx="90" cy="64" r="24" fill="var(--g1-monkey-fur-light)" stroke="var(--g1-ink)" stroke-width="2.5"/>' +
      '<ellipse cx="90" cy="118" rx="22" ry="28" fill="var(--g1-monkey-fur)" stroke="var(--g1-ink)" stroke-width="2.5"/>' +
      '</svg>'
    );
  }

  function renderRedAppleArtwork(opts) {
    const hideShadow = Boolean(opts && opts.hideShadow);
    return (
      '<g aria-hidden="true">' +
      (hideShadow ? '' : '<ellipse cx="0" cy="16" rx="18" ry="5" fill="var(--g1-art-shadow)"/>') +
      '<path d="M-2 -18 C-2 -26, 4 -30, 8 -29" fill="none" stroke="var(--g1-art-bark)" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M3 -22 Q16 -30 20 -18 Q10 -12 3 -22 Z" fill="var(--g1-art-leaf-mid)" stroke="var(--g1-art-leaf-dark)" stroke-width="1.3"/>' +
      '<path d="M0 -18 C-16 -22, -23 -8, -19 8 C-15 21, -5 24, 0 21 C5 24, 15 21, 19 8 C23 -8, 16 -22, 0 -18 Z" fill="url(#g1z-apple-grad)" stroke="var(--g1z-apple-deep)" stroke-width="2"/>' +
      '<ellipse cx="-7" cy="-6" rx="4.5" ry="7" transform="rotate(-18 -7 -6)" fill="var(--g1z-apple-hi)" opacity="0.72"/>' +
      '</g>'
    );
  }

  function renderWovenBasket(cx, cy, scale, emptyGlow) {
    const s = scale || 1;
    return (
      '<g transform="translate(' +
      cx +
      ' ' +
      cy +
      ') scale(' +
      s +
      ')" aria-hidden="true">' +
      '<ellipse cx="0" cy="48" rx="68" ry="12" fill="var(--g1-art-shadow)"/>' +
      (emptyGlow
        ? '<ellipse cx="0" cy="-14" rx="58" ry="18" fill="var(--g1-primary-wash)" stroke="var(--g1-primary)" stroke-width="2.5" stroke-dasharray="6 4"/>'
        : '') +
      '<path d="M-64 -20 C-68 28, -42 46, 0 46 C42 46, 68 28, 64 -20 Z" fill="url(#g1z-basket-grad)" stroke="var(--g1z-basket-deep)" stroke-width="2.5"/>' +
      '<path d="M-56 0 H56 M-48 18 H48 M-36 33 H36" fill="none" stroke="var(--g1z-basket-deep)" stroke-width="2" opacity="0.58"/>' +
      '<path d="M-36 -18 L-28 42 M-14 -18 L-10 45 M14 -18 L10 45 M36 -18 L28 42" fill="none" stroke="var(--g1z-basket-deep)" stroke-width="1.8" opacity="0.48"/>' +
      '<ellipse cx="0" cy="-20" rx="66" ry="14" fill="var(--g1z-basket-deep)" opacity="0.78"/>' +
      '<ellipse cx="0" cy="-20" rx="68" ry="13" fill="none" stroke="var(--g1z-basket-rim)" stroke-width="6"/>' +
      '<ellipse cx="0" cy="-20" rx="68" ry="13" fill="none" stroke="var(--g1z-basket-deep)" stroke-width="2"/>' +
      '<path d="M-68 -24 C-78 -36, -68 -48, -56 -38" fill="none" stroke="var(--g1z-basket-deep)" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M68 -24 C78 -36, 68 -48, 56 -38" fill="none" stroke="var(--g1z-basket-deep)" stroke-width="4" stroke-linecap="round"/>' +
      '</g>'
    );
  }

  function renderLayeredBasketGroup(opts) {
    const o = opts && typeof opts === 'object' ? opts : {};
    const dropClass = o.dropClass || 'g1z-drop-basket';
    const dropZoneAttr = o.dropZoneAttr || 'basket';
    const ariaLabel = o.ariaLabel || 'السلة الجانبية';
    const ready = Boolean(o.ready);
    const done = Boolean(o.done);
    const settledMarkup = o.settledMarkup || '';
    const subLabel = o.subLabel || '';

    return (
      '<g class="' +
      dropClass +
      ' g1n-svg-hit" data-drop-zone="' +
      dropZoneAttr +
      '" data-hover="false" data-ready="' +
      String(ready) +
      '" data-done="' +
      String(done) +
      '"' +
      (done ? ' aria-disabled="true"' : ' tabindex="0"') +
      ' role="button" aria-label="' +
      ariaLabel +
      '">' +
      '<rect x="272" y="58" width="156" height="130" rx="20" fill="transparent"/>' +
      '<rect class="g1n-hit-ring" x="272" y="58" width="156" height="130" rx="20" fill="transparent" stroke="transparent" stroke-width="3" opacity="0" pointer-events="none"/>' +
      '<ellipse cx="350" cy="178" rx="68" ry="12" fill="var(--g1-art-shadow)" pointer-events="none"/>' +
      '<ellipse class="g1z-basket-halo" cx="350" cy="112" rx="66" ry="16" fill="var(--g1-primary-wash)" stroke="var(--g1-primary)" stroke-width="2.6" stroke-dasharray="7 5" opacity="0" pointer-events="none"/>' +
      '<g id="g1z-basket-spring">' +
      /* Back Interior & Handles (items fall cleanly inside this interior cavity) */
      '<g id="g1z-basket-back" aria-hidden="true">' +
      '<path d="M 284 109 C 274 96, 284 84, 296 94" fill="none" stroke="var(--g1z-basket-deep)" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M 416 109 C 426 96, 416 84, 404 94" fill="none" stroke="var(--g1z-basket-deep)" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M 288 112 Q 350 92 412 112 L 400 156 Q 350 172 300 156 Z" fill="url(#g1z-basket-inside-grad)" stroke="var(--g1z-basket-deep)" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M 289 112 Q 350 95 411 112" fill="none" stroke="var(--g1z-basket-rim)" stroke-width="4.5" stroke-linecap="round" opacity="0.82"/>' +
      '</g>' +
      /* Active & Settled Items Layer inside Basket Cavity */
      '<g id="g1z-basket-items-layer">' +
      settledMarkup +
      '</g>' +
      '<g id="g1z-basket-splash-layer" pointer-events="none"></g>' +
      /* Woven Front Basket Body (overlaps bottom of dropped items cleanly) */
      '<g id="g1z-basket-front" pointer-events="none" aria-hidden="true">' +
      '<path d="M 286 112 Q 350 132 414 112 C 412 156, 388 176, 350 176 C 312 176, 288 156, 286 112 Z" fill="url(#g1z-basket-grad)" stroke="var(--g1z-basket-deep)" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M 294 134 Q 350 150 406 134 M 302 153 Q 350 166 398 153 M 316 167 Q 350 175 384 167" fill="none" stroke="var(--g1z-basket-deep)" stroke-width="2" opacity="0.54"/>' +
      '<path d="M 314 119 L 321 171 M 336 123 L 340 175 M 364 123 L 360 175 M 386 119 L 379 171" fill="none" stroke="var(--g1z-basket-deep)" stroke-width="1.8" opacity="0.46"/>' +
      '<path d="M 285 112 Q 350 133 415 112" fill="none" stroke="var(--g1z-basket-deep)" stroke-width="7.5" stroke-linecap="round"/>' +
      '<path d="M 285 112 Q 350 133 415 112" fill="none" stroke="var(--g1z-basket-rim)" stroke-width="4.2" stroke-linecap="round" stroke-dasharray="9 6"/>' +
      (subLabel
        ? '<rect x="308" y="143" width="84" height="20" rx="9" fill="var(--g1-surface)" stroke="var(--g1z-basket-deep)" stroke-width="1.6"/>' +
          '<text x="350" y="157" text-anchor="middle" font-family="var(--g1-font-body)" font-size="11" font-weight="800" fill="var(--g1-ink)">' +
          subLabel +
          '</text>'
        : '') +
      '</g>' +
      '</g>' +
      '</g>'
    );
  }

  const WARMUP_APPLES_META = {
    basketCx: 350,
    basketPivotY: 148,
    basketScale: 0.78,
    mouthY: 112,
    leftWall: 304,
    rightWall: 396,
    bowlFloorY(x) {
      const dx = (x - 350) / 52;
      return 122 - dx * dx * 4.5;
    },
    items: [
      { id: 'a1', plateX: 112, plateY: 118, basketX: 331, basketY: 118, restRot: -9, label: 'التفاحة الأولى' },
      { id: 'a2', plateX: 204, plateY: 118, basketX: 370, basketY: 118, restRot: 8, label: 'التفاحة الثانية' }
    ]
  };

  /* Slide 1: Warm-up plate with 2 removable apples -> layered spring-mounted woven basket */
  function renderWarmupPlateScene(removedIds, selectedId, staticSettled) {
    const removedSet = new Set(removedIds || []);
    const allApples = WARMUP_APPLES_META.items;
    const plateEmpty = removedSet.size === 2;
    const showSettledInHtml = staticSettled !== false;

    const plateShadowsMarkup = allApples
      .map((ap) => {
        if (removedSet.has(ap.id)) return '';
        const isSel = selectedId === ap.id;
        return (
          '<ellipse class="g1z-plate-shadow" data-plate-shadow="' +
          ap.id +
          '" data-lifted="' +
          String(isSel) +
          '" cx="' +
          ap.plateX +
          '" cy="' +
          (ap.plateY + 21) +
          '" rx="20" ry="6" fill="var(--g1-art-shadow)" aria-hidden="true"/>'
        );
      })
      .join('');

    const plateApplesMarkup = allApples
      .map((ap) => {
        if (removedSet.has(ap.id)) return '';
        const isSel = selectedId === ap.id;
        const liftY = isSel ? ap.plateY - 6 : ap.plateY;
        return (
          '<g class="g1z-drag-item g1n-svg-hit" data-item-id="' +
          ap.id +
          '" data-selected="' +
          String(isSel) +
          '" transform="translate(' +
          ap.plateX +
          ' ' +
          liftY +
          ')" tabindex="0" role="button" aria-label="' +
          ap.label +
          ': اسحبها أو اضغط لإخراجها إلى السلة" aria-pressed="' +
          String(isSel) +
          '">' +
          '<circle cx="0" cy="0" r="41" fill="transparent"/>' +
          '<circle class="g1n-hit-ring" cx="0" cy="0" r="41" fill="transparent" stroke="transparent" stroke-width="3" opacity="0" pointer-events="none"/>' +
          renderRedAppleArtwork({ hideShadow: true }) +
          '</g>'
        );
      })
      .join('');

    const settledApplesMarkup = showSettledInHtml
      ? allApples
          .filter((ap) => removedSet.has(ap.id))
          .map(
            (ap) =>
              '<g data-settled-item="' +
              ap.id +
              '" transform="translate(' +
              ap.basketX +
              ' ' +
              ap.basketY +
              ') scale(' +
              WARMUP_APPLES_META.basketScale +
              ') rotate(' +
              ap.restRot +
              ')">' +
              renderRedAppleArtwork({ hideShadow: true }) +
              '</g>'
          )
          .join('')
      : '';

    return (
      '<svg class="g1z-scene-svg" id="g1z-warmup-svg" data-draggable="true" viewBox="24 -10 416 226" role="group" aria-label="طبق فيه تفاحتان وبجانبه سلة جانبية لإخراجهما حتى يصبح عدد التفاح في الطبق صفراً">' +
      '<defs>' +
      '<radialGradient id="g1z-apple-grad" cx="35%" cy="30%" r="70%">' +
      '<stop offset="0%" stop-color="var(--g1z-apple-hi)"/>' +
      '<stop offset="55%" stop-color="var(--g1z-apple-red)"/>' +
      '<stop offset="100%" stop-color="var(--g1z-apple-deep)"/>' +
      '</radialGradient>' +
      '<linearGradient id="g1z-basket-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1z-basket-light)"/>' +
      '<stop offset="60%" stop-color="var(--g1z-basket-mid)"/>' +
      '<stop offset="100%" stop-color="var(--g1z-basket-deep)"/>' +
      '</linearGradient>' +
      '<linearGradient id="g1z-basket-inside-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1z-basket-inside-top)"/>' +
      '<stop offset="100%" stop-color="var(--g1z-basket-inside-bot)"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<rect x="-500" y="-600" width="1460" height="820" fill="var(--g1-room-wall-top)"/>' +
      '<rect x="-500" y="148" width="1460" height="700" fill="var(--g1-room-floor-top)"/>' +
      '<g transform="translate(158 148)" aria-hidden="true">' +
      '<ellipse cx="0" cy="18" rx="110" ry="22" fill="var(--g1-art-shadow)"/>' +
      '<ellipse id="g1z-warmup-plate-rim" cx="0" cy="8" rx="106" ry="28" fill="var(--g1-surface)" stroke="' +
      (plateEmpty ? 'var(--g1-primary)' : 'var(--g1-border-strong)') +
      '" stroke-width="3"/>' +
      '<ellipse id="g1z-warmup-plate-inner" cx="0" cy="8" rx="78" ry="18" fill="none" stroke="var(--g1-border)" stroke-width="2" stroke-dasharray="' +
      (plateEmpty ? '6 4' : 'none') +
      '"/>' +
      '</g>' +
      renderLayeredBasketGroup({
        dropClass: 'g1z-drop-basket',
        dropZoneAttr: 'basket',
        ariaLabel: 'السلة الجانبية: ضع التفاح هنا لإفراغ الطبق',
        ready: Boolean(selectedId) && !plateEmpty,
        settledMarkup: settledApplesMarkup
      }) +
      '<g id="g1z-warmup-plate-apples">' +
      plateShadowsMarkup +
      plateApplesMarkup +
      '</g>' +
      '</svg>'
    );
  }

  /* Slide 2: Textbook p.14 "أستكشف: كم تفاحة في السلة؟" */
  function renderExploreBasketScene(showComparison) {
    return (
      '<svg class="g1z-scene-svg" viewBox="' +
      (showComparison ? '20 -12 420 214' : '90 -14 280 206') +
      '" role="img" aria-label="سلة منسوجة فارغة تماماً لا توجد فيها أي تفاحة">' +
      '<defs>' +
      '<linearGradient id="g1z-basket-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1z-basket-light)"/>' +
      '<stop offset="60%" stop-color="var(--g1z-basket-mid)"/>' +
      '<stop offset="100%" stop-color="var(--g1z-basket-deep)"/>' +
      '</linearGradient>' +
      '<radialGradient id="g1z-apple-grad" cx="35%" cy="30%" r="70%">' +
      '<stop offset="0%" stop-color="var(--g1z-apple-hi)"/>' +
      '<stop offset="55%" stop-color="var(--g1z-apple-red)"/>' +
      '<stop offset="100%" stop-color="var(--g1z-apple-deep)"/>' +
      '</radialGradient>' +
      '</defs>' +
      '<rect x="-500" y="-600" width="1460" height="810" fill="var(--g1-art-sky-bot)"/>' +
      '<rect x="-500" y="142" width="1460" height="700" fill="var(--g1-room-floor-top)"/>' +
      (showComparison
        ? '<g transform="translate(115 112)">' +
          renderWovenBasket(0, 14, 0.78, false) +
          '<g transform="translate(0 -14) scale(0.84)">' +
          renderRedAppleArtwork() +
          '</g>' +
          '<text x="0" y="-56" text-anchor="middle" font-family="var(--g1-font-body)" font-size="14" font-weight="800" fill="var(--g1-ink)" aria-hidden="true">سلة فيها 1</text>' +
          '</g>' +
          '<g transform="translate(328 112)">' +
          renderWovenBasket(0, 14, 0.9, true) +
          '<text x="0" y="-56" text-anchor="middle" font-family="var(--g1-font-body)" font-size="14" font-weight="800" fill="var(--g1-success-ink)" aria-hidden="true">فارغة = 0</text>' +
          '</g>'
        : renderWovenBasket(230, 118, 1.18, false)) +
      '</svg>'
    );
  }

  const BIRD_PERCH_SLOTS = {
    3: [
      { id: 'b1', x: 274, y: 120, delay: '0ms' },
      { id: 'b2', x: 316, y: 119, delay: '260ms' },
      { id: 'b3', x: 358, y: 120, delay: '520ms' }
    ],
    2: [
      { id: 'b2', x: 294, y: 119, delay: '120ms' },
      { id: 'b3', x: 340, y: 120, delay: '400ms' }
    ],
    1: [{ id: 'b3', x: 316, y: 119, delay: '180ms' }],
    0: []
  };

  function renderProSongbirdSVG(opts) {
    const o = opts && typeof opts === 'object' ? opts : {};
    const cx = Number(o.x) || 0;
    const cy = Number(o.y) || 0;
    const scale = typeof o.scale === 'number' ? o.scale : 1.18;
    const facingLeft = o.facingLeft !== false;
    const dirSx = facingLeft ? 1 : -1;
    const delay = o.delay || '0ms';
    const isFlying = Boolean(o.flying);
    const idAttr = o.id ? ' data-perch-bird="' + o.id + '"' : '';

    return (
      '<g class="g1z-bird-wrap"' +
      idAttr +
      ' data-flying="' +
      String(isFlying) +
      '" transform="translate(' +
      cx +
      ' ' +
      cy +
      ') scale(' +
      scale +
      ')" style="--g1z-bird-delay:' +
      delay +
      ';" aria-hidden="true">' +
      '<g class="g1z-bird-idle">' +
      '<g transform="scale(' +
      dirSx +
      ' 1)">' +
      /* Dainty perched claws gripping the branch (hidden cleanly during flight) */
      '<g class="g1z-bird-feet" stroke="var(--g1-bird-beak-dark)" stroke-width="1.6" stroke-linecap="round" fill="none">' +
      '<path d="M-3 10 L-4 14 M-6 14 L-1 14"/>' +
      '<path d="M4 10 L3 14 M1 14 L6 14"/>' +
      '</g>' +
      /* Articulated fanned tail feathers */
      '<g class="g1z-bird-tail">' +
      '<path d="M9 3 L21 -4 C23 -2, 22 2, 16 6 Z" fill="var(--g1z-bird-wing)" stroke="var(--g1z-cage-wire)" stroke-width="1.3" stroke-linejoin="round"/>' +
      '<path d="M8 6 L19 5 C20 8, 17 11, 10 9 Z" fill="var(--g1z-bird-sky)" stroke="var(--g1z-cage-wire)" stroke-width="1.2" stroke-linejoin="round"/>' +
      '</g>' +
      /* Plump sculpted bird body + expressive head crown crest */
      '<path d="M-2 -18 C-10 -18, -14 -12, -13 -5 C-14 3, -9 12, 1 12 C10 12, 14 5, 12 -3 C10 -9, 6 -13, 2 -16 C5 -19, 4 -22, 0 -20 C-1 -19, -1 -18, -2 -18 Z" fill="url(#g1z-bird-body-grad)" stroke="var(--g1z-cage-wire)" stroke-width="1.5" stroke-linejoin="round"/>' +
      /* Warm creamy breast patch */
      '<path d="M-11 -3 C-12 5, -7 10, 1 10 C3 10, 4 7, 1 3 C-3 -2, -8 -5, -11 -3 Z" fill="var(--g1z-bird-belly)" opacity="0.92"/>' +
      /* Cheerful two-part tangerine beak */
      '<path d="M-13 -9 L-21 -7 L-13 -4 Z" fill="var(--g1-bird-beak)" stroke="var(--g1-bird-beak-dark)" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<path d="M-13 -5 L-18 -4.5 L-13 -2.8 Z" fill="var(--g1-bird-beak-dark)"/>' +
      /* Expressive storybook eye + catchlight + soft cheek blush */
      '<ellipse cx="-4.8" cy="-5.5" rx="3" ry="1.8" fill="var(--g1z-bird-cheek)" opacity="0.58"/>' +
      '<circle cx="-8.2" cy="-9.2" r="2.7" fill="var(--g1-ink)"/>' +
      '<circle cx="-9.1" cy="-10.1" r="1" fill="var(--g1-surface)"/>' +
      /* Articulated scalloped shoulder wing */
      '<g class="g1z-bird-wing-group">' +
      '<path d="M-2 -1 C5 -3, 12 0, 14 6 C11 10, 3 10, -3 6 C-5 3, -4 0, -2 -1 Z" fill="url(#g1z-bird-wing-grad)" stroke="var(--g1z-cage-wire)" stroke-width="1.35" stroke-linejoin="round"/>' +
      '<path d="M1 2 Q7 2 10 6" fill="none" stroke="var(--g1z-bird-hi)" stroke-width="1.3" stroke-linecap="round" opacity="0.85"/>' +
      '</g>' +
      '</g>' +
      '</g>' +
      '</g>'
    );
  }

  /* Slide 3: Textbook p.14 "أتعلم: كم عصفوراً في القفص؟" - Single Hero Cage 3 -> 2 -> 1 -> 0 */
  function renderBirdcagesScene(activeStep) {
    const step = Math.max(0, Math.min(3, Number(activeStep) || 0));
    const birdCount = Math.max(0, 3 - step);
    const doorOpen = step > 0;
    const cageCx = 316;
    const doorPivotX = 244;
    const doorPivotY = 82;
    const doorTransform = doorOpen ? 'rotate(66 ' + doorPivotX + ' ' + doorPivotY + ')' : '';

    const backBarOffsets = [-54, -36, -18, 0, 18, 36, 54];
    const backBars = backBarOffsets
      .map(
        (dx) =>
          '<line x1="' +
          (cageCx + dx) +
          '" y1="42" x2="' +
          (cageCx + dx) +
          '" y2="164" stroke="var(--g1z-cage-wire)" stroke-width="1.8" opacity="0.34"/>'
      )
      .join('');

    const frontBarOffsets = [-36, 0, 36, 54];
    const frontBars = frontBarOffsets
      .map(
        (dx) =>
          '<line x1="' +
          (cageCx + dx) +
          '" y1="42" x2="' +
          (cageCx + dx) +
          '" y2="164" stroke="var(--g1z-cage-wire)" stroke-width="1.9" opacity="0.72"/>'
      )
      .join('');

    const slots = BIRD_PERCH_SLOTS[birdCount] || [];
    const perchedHtml = slots.map((sp) => renderProSongbirdSVG(sp)).join('');

    return (
      '<svg class="g1z-scene-svg" id="g1z-cages-svg" viewBox="20 -8 400 210" role="img" aria-label="قفص عصافير كبير فيه ' +
      String(birdCount) +
      ' من العصافير، يطير عصفور في كل خطوة حتى يبقى صفر">' +
      '<defs>' +
      '<linearGradient id="g1z-sky-grad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="176">' +
      '<stop offset="0%" stop-color="var(--g1-art-sky-top)"/>' +
      '<stop offset="72%" stop-color="var(--g1-art-sky-mid)"/>' +
      '<stop offset="100%" stop-color="var(--g1-surface)"/>' +
      '</linearGradient>' +
      '<linearGradient id="g1z-bird-body-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1z-bird-hi)"/>' +
      '<stop offset="56%" stop-color="var(--g1z-bird-sky)"/>' +
      '<stop offset="100%" stop-color="var(--g1z-bird-wing)"/>' +
      '</linearGradient>' +
      '<linearGradient id="g1z-bird-wing-grad" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1z-bird-sky)"/>' +
      '<stop offset="100%" stop-color="var(--g1z-bird-wing)"/>' +
      '</linearGradient>' +
      '</defs>' +
      /* Bright Open Sky & Garden Windowsill Horizon */
      '<rect x="-500" y="-600" width="1460" height="606" fill="var(--g1-art-sky-top)"/>' +
      '<rect x="-500" y="0" width="1460" height="206" fill="url(#g1z-sky-grad)"/>' +
      '<g opacity="0.78" aria-hidden="true">' +
      '<path d="M44 58 Q54 44 70 48 Q82 38 96 48 Q108 46 112 58 Q116 68 102 70 L50 70 Q38 68 44 58 Z" fill="var(--g1-surface)"/>' +
      '<path d="M136 36 Q143 26 156 29 Q165 22 174 30 Q183 30 185 38 Q186 46 175 47 L141 47 Q131 45 136 36 Z" fill="var(--g1-surface)" opacity="0.82"/>' +
      '</g>' +
      '<path d="M-500 164 Q115 152 225 166 L960 166 L960 900 L-500 900 Z" fill="var(--g1-room-floor-top)"/>' +
      '<rect x="-500" y="168" width="1460" height="700" fill="var(--g1-surface)" opacity="0.72"/>' +
      /* Outer leafy branch accent on the left sky freedom side */
      '<g aria-hidden="true">' +
      '<path d="M-4 176 Q46 154 96 164" fill="none" stroke="var(--g1-art-bark)" stroke-width="5.5" stroke-linecap="round"/>' +
      '<path d="M36 161 Q26 144 46 142 Q56 154 36 161 Z" fill="var(--g1-art-leaf-mid)" stroke="var(--g1-art-leaf-dark)" stroke-width="1.2"/>' +
      '<path d="M68 158 Q62 142 82 142 Q88 154 68 158 Z" fill="var(--g1-art-leaf-mid)" stroke="var(--g1-art-leaf-dark)" stroke-width="1.2"/>' +
      '</g>' +
      /* Cage table shadow */
      '<ellipse cx="316" cy="184" rx="84" ry="11" fill="var(--g1-art-shadow)" aria-hidden="true"/>' +
      /* Grand Hanging Single Birdcage */
      '<g id="g1z-single-cage" data-bird-count="' +
      String(birdCount) +
      '">' +
      '<g id="g1z-cage-sway">' +
      '<circle cx="316" cy="18" r="8" fill="none" stroke="var(--g1z-cage-base)" stroke-width="3.6"/>' +
      '<line x1="316" y1="26" x2="316" y2="34" stroke="var(--g1z-cage-wire)" stroke-width="3"/>' +
      /* Arched cage backdrop & inner vertical bars */
      '<path d="M244 82 C244 20, 388 20, 388 82 L388 164 L244 164 Z" fill="var(--g1z-cage-interior)" stroke="var(--g1z-cage-wire)" stroke-width="2.6" stroke-linejoin="round"/>' +
      backBars +
      /* Wooden Perch Rod inside cage */
      '<rect x="256" y="131" width="120" height="7" rx="3.5" fill="var(--g1-art-bark)" stroke="var(--g1z-cage-wire)" stroke-width="1.4"/>' +
      '<circle cx="256" cy="134.5" r="4.5" fill="var(--g1z-basket-light)" stroke="var(--g1z-cage-wire)" stroke-width="1.2"/>' +
      '<circle cx="376" cy="134.5" r="4.5" fill="var(--g1z-basket-light)" stroke="var(--g1z-cage-wire)" stroke-width="1.2"/>' +
      /* Perched Birds inside the cage */
      '<g id="g1z-cage-perch-birds">' +
      perchedHtml +
      '</g>' +
      /* Front delicate bars (open on left doorway y=82..148) */
      '<g id="g1z-cage-front-wires" pointer-events="none">' +
      frontBars +
      '<path d="M244 82 L388 82" fill="none" stroke="var(--g1z-cage-wire)" stroke-width="2.4" opacity="0.65"/>' +
      '</g>' +
      /* Hinged Spring Door on left side of cage */
      '<g id="g1z-cage-door" transform="' +
      doorTransform +
      '" aria-hidden="true">' +
      '<rect x="242" y="82" width="14" height="54" rx="4" fill="var(--g1-primary-wash)" stroke="var(--g1z-cage-wire)" stroke-width="2.2" opacity="0.88"/>' +
      '<line x1="249" y1="84" x2="249" y2="134" stroke="var(--g1z-cage-wire)" stroke-width="1.5"/>' +
      '<circle cx="253" cy="110" r="2.8" fill="var(--g1z-cage-base)" stroke="var(--g1z-cage-wire)" stroke-width="1.1"/>' +
      '</g>' +
      /* Warm Wooden Base & Clear Count Badge Plaque */
      '<rect x="238" y="160" width="156" height="18" rx="6" fill="var(--g1z-cage-base)" stroke="var(--g1z-cage-wire)" stroke-width="2.4"/>' +
      '<rect x="294" y="156" width="44" height="32" rx="10" fill="var(--g1-surface)" stroke="' +
      (birdCount === 0 ? 'var(--g1-primary)' : 'var(--g1z-cage-wire)') +
      '" stroke-width="2.4"/>' +
      '<text id="g1z-cage-count-num" x="316" y="179" text-anchor="middle" font-family="var(--g1-font-num)" font-size="21" font-weight="900" fill="' +
      (birdCount === 0 ? 'var(--g1-primary)' : 'var(--g1-ink)') +
      '">' +
      String(birdCount) +
      '</text>' +
      '</g>' +
      '</g>' +
      /* Foreground Sky Flight & Feather Sparkles Layer (flies out cleanly in front of cage rim!) */
      '<g id="g1z-birds-sky-layer" aria-hidden="true"></g>' +
      '<g id="g1z-birds-fx-layer" pointer-events="none" aria-hidden="true"></g>' +
      '</svg>'
    );
  }

  function renderBallSVG(colorIdx) {
    const fill = colorIdx === 0 ? 'var(--g1-primary)' : 'var(--g1z-orange-main)';
    const hi = colorIdx === 0 ? 'var(--g1-art-leaf-highlight)' : 'var(--g1z-orange-hi)';
    const shade = colorIdx === 0 ? 'var(--g1-success-ink)' : 'var(--g1z-orange-deep)';
    return (
      '<g aria-hidden="true">' +
      '<circle cx="0" cy="0" r="19" fill="' +
      fill +
      '" stroke="var(--g1-ink)" stroke-width="2"/>' +
      '<path d="M-12 10 Q0 18 14 8" fill="none" stroke="' +
      shade +
      '" stroke-width="3.5" stroke-linecap="round" opacity="0.34"/>' +
      '<ellipse cx="-6" cy="-7" rx="5.5" ry="4" transform="rotate(-20 -6 -7)" fill="' +
      hi +
      '" opacity="0.82"/>' +
      '</g>'
    );
  }

  const BALLS_VESSEL_META = {
    basketCx: 350,
    basketPivotY: 148,
    basketScale: 0.78,
    mouthY: 112,
    leftWall: 304,
    rightWall: 396,
    bowlFloorY(x) {
      const dx = (x - 350) / 52;
      return 112 - dx * dx * 4;
    },
    items: [
      { id: 'b1', colorIdx: 0, plateX: 114, plateY: 110, basketX: 331, basketY: 111, restRot: -9, label: 'الكرة الأولى' },
      { id: 'b2', colorIdx: 1, plateX: 198, plateY: 110, basketX: 370, basketY: 111, restRot: 8, label: 'الكرة الثانية' }
    ]
  };

  /* Slide 5: Textbook p.14 "أتحدث" - Layered Bowl + Slide 1 Layered Basket & Physics */
  function renderTwoBallsBowlScene(removedIds, selectedId, staticSettled) {
    const removedSet = new Set(removedIds || []);
    const balls = BALLS_VESSEL_META.items;
    const isBowlEmpty = removedSet.size === 2;
    const showSettledInHtml = staticSettled !== false;

    const bowlShadowsMarkup = balls
      .map((b) => {
        if (removedSet.has(b.id)) return '';
        const isSel = selectedId === b.id;
        return (
          '<ellipse class="g1z-plate-shadow" data-plate-shadow="' +
          b.id +
          '" data-lifted="' +
          String(isSel) +
          '" cx="' +
          b.plateX +
          '" cy="' +
          (b.plateY + 18) +
          '" rx="18" ry="5.5" fill="var(--g1-art-shadow)" aria-hidden="true"/>'
        );
      })
      .join('');

    const ballMarkup = balls
      .map((b) => {
        if (removedSet.has(b.id)) return '';
        const isSel = selectedId === b.id;
        const liftY = isSel ? b.plateY - 6 : b.plateY;
        return (
          '<g class="g1z-drag-item g1n-svg-hit" data-item-id="' +
          b.id +
          '" data-selected="' +
          String(isSel) +
          '" transform="translate(' +
          b.plateX +
          ' ' +
          liftY +
          ')" tabindex="0" role="button" aria-label="' +
          b.label +
          ': اسحبها أو اضغط لإخراجها إلى السلة" aria-pressed="' +
          String(isSel) +
          '">' +
          '<circle cx="0" cy="0" r="41" fill="transparent"/>' +
          '<circle class="g1n-hit-ring" cx="0" cy="0" r="41" fill="transparent" stroke="transparent" stroke-width="3" opacity="0" pointer-events="none"/>' +
          renderBallSVG(b.colorIdx) +
          '</g>'
        );
      })
      .join('');

    const settledBallsMarkup = showSettledInHtml
      ? balls
          .filter((b) => removedSet.has(b.id))
          .map(
            (b) =>
              '<g data-settled-item="' +
              b.id +
              '" transform="translate(' +
              b.basketX +
              ' ' +
              b.basketY +
              ') scale(' +
              BALLS_VESSEL_META.basketScale +
              ') rotate(' +
              b.restRot +
              ')">' +
              renderBallSVG(b.colorIdx) +
              '</g>'
          )
          .join('')
      : '';

    return (
      '<svg class="g1z-scene-svg" id="g1z-talk-svg" data-draggable="true" viewBox="42 26 390 172" role="group" aria-label="وعاء فيه كرتان وبجانبه سلة جانبية لإخراج الكرات حتى يصبح العدد صفراً">' +
      '<defs>' +
      '<linearGradient id="g1z-basket-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1z-basket-light)"/>' +
      '<stop offset="60%" stop-color="var(--g1z-basket-mid)"/>' +
      '<stop offset="100%" stop-color="var(--g1z-basket-deep)"/>' +
      '</linearGradient>' +
      '<linearGradient id="g1z-basket-inside-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1z-basket-inside-top)"/>' +
      '<stop offset="100%" stop-color="var(--g1z-basket-inside-bot)"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<rect x="-500" y="-600" width="1460" height="820" fill="var(--g1-room-wall-top)"/>' +
      '<rect x="-500" y="148" width="1460" height="700" fill="var(--g1-room-floor-top)"/>' +
      /* Left 3D Layered Plum Bowl ("في وعاء كرتان") */
      '<ellipse cx="156" cy="182" rx="74" ry="12" fill="var(--g1-art-shadow)" aria-hidden="true"/>' +
      '<g aria-hidden="true">' +
      '<ellipse cx="156" cy="122" rx="90" ry="18" fill="var(--g1z-bowl-plum-deep)" stroke="var(--g1z-bowl-plum-deep)" stroke-width="2"/>' +
      '<ellipse cx="156" cy="121" rx="84" ry="14" fill="var(--g1z-bowl-plum-hi)" opacity="0.28"/>' +
      '</g>' +
      '<g id="g1z-talk-bowl-items">' +
      bowlShadowsMarkup +
      ballMarkup +
      '</g>' +
      /* Overlapping Lower Bowl Front Wall (non-blocking pointer-events so balls stay effortless to grab) */
      '<g pointer-events="none" aria-hidden="true">' +
      '<path d="M68 122 Q156 142 244 122 C240 168, 206 184, 156 184 C106 184, 72 168, 68 122 Z" fill="var(--g1z-bowl-plum)" stroke="var(--g1z-bowl-plum-deep)" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M88 136 C92 160, 108 172, 122 175" fill="none" stroke="var(--g1z-bowl-plum-hi)" stroke-width="6" stroke-linecap="round" opacity="0.45"/>' +
      '<path d="M65 122 Q156 143 247 122" fill="none" stroke="var(--g1z-bowl-plum-hi)" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M65 122 Q156 143 247 122" fill="none" stroke="var(--g1z-bowl-plum-deep)" stroke-width="2" stroke-linecap="round"/>' +
      '<text id="g1z-talk-bowl-empty-text" x="156" y="164" text-anchor="middle" font-family="var(--g1-font-body)" font-size="13" font-weight="800" fill="#ffffff" opacity="' +
      (isBowlEmpty ? '1' : '0') +
      '">الوعاء فارغ</text>' +
      '</g>' +
      /* Right Target Container: Slide 1 Shared Layered Woven Basket + Spring Cradle */
      renderLayeredBasketGroup({
        dropClass: 'g1z-drop-tray',
        dropZoneAttr: 'tray',
        ariaLabel: 'خارج الوعاء: سلة إخراج الكرات',
        ready: Boolean(selectedId) && !isBowlEmpty,
        done: isBowlEmpty,
        settledMarkup: settledBallsMarkup,
        subLabel: 'خارج الوعاء'
      }) +
      '</svg>'
    );
  }

  /* Slide 6 Contrast Card Icons (Large Layered 3D Woven Baskets) */
  function renderContrastGroupMiniSVG(kind, count, showHelper) {
    const idKey = String(kind || 'basket').replace(/[^a-z0-9_-]/gi, '') + '-' + String(count || 0);
    const bgId = 'g1z-s6-bg-' + idKey;
    const inId = 'g1z-s6-in-' + idKey;
    const fruitGradId = 'g1z-s6-fr-' + idKey;

    function renderMiniApple(x, y, rot) {
      return (
        '<g transform="translate(' +
        x +
        ' ' +
        y +
        ') rotate(' +
        rot +
        ') scale(1.06)" aria-hidden="true">' +
        '<path d="M-2 -18 C-2 -26, 4 -30, 8 -29" fill="none" stroke="var(--g1-art-bark)" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M3 -22 Q16 -30 20 -18 Q10 -12 3 -22 Z" fill="var(--g1-art-leaf-mid)" stroke="var(--g1-art-leaf-dark)" stroke-width="1.3"/>' +
        '<path d="M0 -18 C-16 -22, -23 -8, -19 8 C-15 21, -5 24, 0 21 C5 24, 15 21, 19 8 C23 -8, 16 -22, 0 -18 Z" fill="url(#' +
        fruitGradId +
        ')" stroke="var(--g1z-apple-deep)" stroke-width="2"/>' +
        '<ellipse cx="-7" cy="-6" rx="4.5" ry="7" transform="rotate(-18 -7 -6)" fill="var(--g1z-apple-hi)" opacity="0.72"/>' +
        '</g>'
      );
    }

    function renderMiniOrange(x, y, rot, scale) {
      const s = scale || 1;
      return (
        '<g transform="translate(' +
        x +
        ' ' +
        y +
        ') rotate(' +
        rot +
        ') scale(' +
        s +
        ')" aria-hidden="true">' +
        '<circle cx="0" cy="0" r="19" fill="url(#' +
        fruitGradId +
        ')" stroke="var(--g1z-orange-deep)" stroke-width="2"/>' +
        '<circle cx="-6" cy="-6" r="5.5" fill="var(--g1z-orange-hi)" opacity="0.76"/>' +
        '<path d="M2 -19 Q12 -27 19 -18 Q9 -13 2 -19 Z" fill="var(--g1-art-leaf-mid)" stroke="var(--g1-art-leaf-dark)" stroke-width="1.2"/>' +
        '</g>'
      );
    }

    let fruitsMarkup = '';
    if (count === 2 && kind === 'berries') {
      fruitsMarkup = renderMiniApple(66, 48, -8) + renderMiniApple(118, 48, 8);
    } else if (count === 3 && kind === 'oranges') {
      fruitsMarkup = renderMiniOrange(92, 39, 0, 0.96) + renderMiniOrange(60, 50, -8, 1) + renderMiniOrange(124, 50, 8, 1);
    }

    const defsFruit =
      kind === 'berries'
        ? '<radialGradient id="' +
          fruitGradId +
          '" cx="35%" cy="30%" r="70%">' +
          '<stop offset="0%" stop-color="var(--g1z-apple-hi)"/>' +
          '<stop offset="55%" stop-color="var(--g1z-apple-red)"/>' +
          '<stop offset="100%" stop-color="var(--g1z-apple-deep)"/>' +
          '</radialGradient>'
        : '<radialGradient id="' +
          fruitGradId +
          '" cx="35%" cy="28%" r="72%">' +
          '<stop offset="0%" stop-color="var(--g1z-orange-hi)"/>' +
          '<stop offset="55%" stop-color="var(--g1z-orange-main)"/>' +
          '<stop offset="100%" stop-color="var(--g1z-orange-deep)"/>' +
          '</radialGradient>';

    return (
      '<svg class="g1z-pic-svg" width="184" height="120" viewBox="0 0 184 120" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="' +
      bgId +
      '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1z-basket-light)"/>' +
      '<stop offset="60%" stop-color="var(--g1z-basket-mid)"/>' +
      '<stop offset="100%" stop-color="var(--g1z-basket-deep)"/>' +
      '</linearGradient>' +
      '<linearGradient id="' +
      inId +
      '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1z-basket-inside-top)"/>' +
      '<stop offset="100%" stop-color="var(--g1z-basket-inside-bot)"/>' +
      '</linearGradient>' +
      defsFruit +
      '</defs>' +
      '<ellipse cx="92" cy="109" rx="64" ry="8.5" fill="var(--g1-art-shadow)"/>' +
      /* Side Woven Handles & Deep Hollow Interior */
      '<path d="M 24 57 C 13 43, 24 29, 36 42" fill="none" stroke="var(--g1z-basket-deep)" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M 160 57 C 171 43, 160 29, 148 42" fill="none" stroke="var(--g1z-basket-deep)" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M 28 57 Q 92 37 156 57 L 142 97 Q 92 109 42 97 Z" fill="url(#' +
      inId +
      ')" stroke="var(--g1z-basket-deep)" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M 29 57 Q 92 40 155 57" fill="none" stroke="var(--g1z-basket-rim)" stroke-width="4" stroke-linecap="round" opacity="0.82"/>' +
      (count === 0 && showHelper
        ? '<ellipse cx="92" cy="56" rx="50" ry="11" fill="var(--g1-primary-wash)" stroke="var(--g1-primary)" stroke-width="2.2" stroke-dasharray="6 4"/>'
        : '') +
      fruitsMarkup +
      /* Layered Woven Front Wall & Braided Rim */
      '<path d="M 26 57 Q 92 75 158 57 C 155 95, 132 108, 92 108 C 52 108, 29 95, 26 57 Z" fill="url(#' +
      bgId +
      ')" stroke="var(--g1z-basket-deep)" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M 34 75 Q 92 90 150 75 M 41 91 Q 92 103 143 91" fill="none" stroke="var(--g1z-basket-deep)" stroke-width="2" opacity="0.54"/>' +
      '<path d="M 55 63 L 62 104 M 78 67 L 82 107 M 106 67 L 102 107 M 129 63 L 122 104" fill="none" stroke="var(--g1z-basket-deep)" stroke-width="1.8" opacity="0.46"/>' +
      '<path d="M 25 57 Q 92 76 159 57" fill="none" stroke="var(--g1z-basket-deep)" stroke-width="7.2" stroke-linecap="round"/>' +
      '<path d="M 25 57 Q 92 76 159 57" fill="none" stroke="var(--g1z-basket-rim)" stroke-width="4" stroke-linecap="round" stroke-dasharray="9 6"/>' +
      '</svg>'
    );
  }

  function renderTapBadgeMarkup(bx, by, userNum, helperNum, rad) {
    const shownNum = userNum > 0 ? userNum : helperNum > 0 ? helperNum : 0;
    const isUser = userNum > 0;
    const source = isUser ? 'user' : helperNum > 0 ? 'helper' : 'none';
    const r = rad || 12;
    return (
      '<g transform="translate(' +
      bx +
      ' ' +
      by +
      ')" pointer-events="none" aria-hidden="true">' +
      '<g class="g1z-tap-badge" data-count-badge="true" data-visible="' +
      String(shownNum > 0) +
      '" data-source="' +
      source +
      '">' +
      '<circle data-count-badge-circle="true" cx="0" cy="0" r="' +
      r +
      '" fill="' +
      (isUser ? 'var(--g1-primary)' : 'var(--g1-surface)') +
      '" stroke="' +
      (isUser ? 'var(--g1-surface)' : 'var(--g1-primary)') +
      '" stroke-width="2.4"/>' +
      '<text data-count-badge-text="true" x="0" y="' +
      (r * 0.36).toFixed(1) +
      '" text-anchor="middle" font-family="var(--g1-font-num)" font-size="' +
      Math.round(r * 1.12) +
      '" font-weight="900" fill="' +
      (isUser ? 'var(--g1-ink-on-primary)' : 'var(--g1-ink)') +
      '">' +
      (shownNum > 0 ? String(shownNum) : '') +
      '</text>' +
      '</g>' +
      '</g>'
    );
  }

  /* Slides 7 & 8: Textbook p.15 Check 1 (0 oranges) & Check 2 (4 oranges) */
  function renderOrangeBowlScene(count, showHelperNumbers, tappedIds) {
    const tappedList = Array.isArray(tappedIds) ? tappedIds : [];
    const orangesData =
      count === 4
        ? [
            { id: 'o1', x: 143, y: 74, n: 1, label: 'البرتقالة الأولى' },
            { id: 'o2', x: 201, y: 68, n: 2, label: 'البرتقالة الثانية' },
            { id: 'o3', x: 259, y: 68, n: 3, label: 'البرتقالة الثالثة' },
            { id: 'o4', x: 317, y: 74, n: 4, label: 'البرتقالة الرابعة' }
          ]
        : [];
    const orangesSvg = orangesData
      .map((o) => {
        const idx = tappedList.indexOf(o.id);
        const userNum = idx >= 0 ? idx + 1 : 0;
        const helperNum = showHelperNumbers ? o.n : 0;
        return (
          '<g class="g1n-svg-hit g1z-count-item" data-count-item="' +
          o.id +
          '" data-count-label="' +
          o.label +
          '" data-helper-num="' +
          helperNum +
          '" data-counted="' +
          String(userNum > 0) +
          '" tabindex="0" role="button" aria-pressed="' +
          String(userNum > 0) +
          '" aria-label="' +
          (userNum > 0 ? o.label + ' — مرقّم ' + userNum : o.label + ': اضغط لوضع الرقم فوقه') +
          '" transform="translate(' +
          o.x +
          ' ' +
          o.y +
          ')">' +
          '<rect x="-27.5" y="-33" width="55" height="55" rx="22" fill="transparent"/>' +
          '<rect class="g1n-hit-ring" x="-27.5" y="-33" width="55" height="55" rx="22" fill="transparent" stroke="transparent" stroke-width="3" opacity="0" pointer-events="none"/>' +
          '<circle cx="0" cy="0" r="22" fill="var(--g1z-orange-main)" stroke="var(--g1z-orange-deep)" stroke-width="2.2"/>' +
          '<circle cx="-6.5" cy="-6.5" r="6.5" fill="var(--g1z-orange-hi)" opacity="0.74"/>' +
          '<path d="M2 -22 Q13 -30 20 -20 Q10 -15 2 -22 Z" fill="var(--g1-art-leaf-mid)" stroke="var(--g1-art-leaf-dark)" stroke-width="1.2"/>' +
          renderTapBadgeMarkup(0, -28, userNum, helperNum, 12.5) +
          '</g>'
        );
      })
      .join('');

    return (
      '<svg class="g1z-scene-svg" viewBox="70 20 320 132" role="' +
      (count > 0 ? 'group' : 'img') +
      '" aria-label="' +
      (count === 0 ? 'وعاء برتقال فارغ تماماً لا يحتوي على أي برتقالة' : 'وعاء فيه 4 حبات برتقال، اضغط على كل برتقالة لترقيمها') +
      '">' +
      '<rect x="-500" y="-600" width="1460" height="714" fill="var(--g1-surface)"/>' +
      '<rect x="-500" y="114" width="1460" height="700" fill="var(--g1-room-floor-top)"/>' +
      '<ellipse cx="230" cy="144" rx="92" ry="6.5" fill="var(--g1-art-shadow)" aria-hidden="true"/>' +
      orangesSvg +
      '<g transform="translate(230 86)" aria-hidden="true" pointer-events="none">' +
      (count === 0 && showHelperNumbers
        ? '<ellipse cx="0" cy="-2" rx="102" ry="14" fill="var(--g1-primary-wash)" stroke="var(--g1-primary)" stroke-width="2.5" stroke-dasharray="6 4"/>'
        : '') +
      '<path d="M-118 -2 C-112 42, -62 56, 0 56 C62 56, 112 42, 118 -2 Z" fill="var(--g1z-bowl-plum)" stroke="var(--g1z-bowl-plum-deep)" stroke-width="2.5"/>' +
      '<path d="M-92 6 C-88 32, -64 44, -48 48" fill="none" stroke="var(--g1z-bowl-plum-hi)" stroke-width="6.5" stroke-linecap="round" opacity="0.5"/>' +
      '<rect x="-126" y="-8" width="252" height="10" rx="5" fill="var(--g1z-bowl-plum-hi)" stroke="var(--g1z-bowl-plum-deep)" stroke-width="2"/>' +
      '</g>' +
      '</svg>'
    );
  }

  /* Slides 9 & 10: Textbook p.15 Check 3 (1 fish) & Check 4 (0 fish) */
  function renderFishbowlScene(count, showHelperHighlight, tappedIds) {
    const tappedList = Array.isArray(tappedIds) ? tappedIds : [];
    const fishUserNum = tappedList.indexOf('f1') >= 0 ? tappedList.indexOf('f1') + 1 : 0;
    const fishHelperNum = showHelperHighlight ? 1 : 0;
    const fishSvg =
      count === 1
        ? '<g class="g1n-svg-hit g1z-count-item" data-count-item="f1" data-count-label="السمكة" data-helper-num="' +
          fishHelperNum +
          '" data-counted="' +
          String(fishUserNum > 0) +
          '" tabindex="0" role="button" aria-pressed="' +
          String(fishUserNum > 0) +
          '" aria-label="' +
          (fishUserNum > 0 ? 'السمكة — مرقّمة ' + fishUserNum : 'السمكة: اضغط لوضع الرقم فوقها') +
          '" transform="translate(226 108)">' +
          '<rect x="-34" y="-42" width="74" height="72" rx="28" fill="transparent"/>' +
          '<rect class="g1n-hit-ring" x="-34" y="-42" width="74" height="72" rx="28" fill="transparent" stroke="transparent" stroke-width="3" opacity="0" pointer-events="none"/>' +
          '<g class="g1z-fish-swim">' +
          /* Upper Dorsal & Lower Ventral Fins */
          '<path d="M-7 -13 C-1 -25, 12 -23, 14 -11 Q5 -13 -7 -13 Z" fill="url(#g1z-fish-fin-grad)" stroke="var(--g1z-fish-deep)" stroke-width="1.6" stroke-linejoin="round"/>' +
          '<path d="M-1 13 C3 22, 11 21, 10 12 Z" fill="url(#g1z-fish-fin-grad)" stroke="var(--g1z-fish-deep)" stroke-width="1.4" stroke-linejoin="round"/>' +
          /* Swishing Forked Veil Tail */
          '<g class="g1z-fish-tail">' +
          '<path d="M18 -2 C28 -17, 42 -15, 36 -2 C40 0, 40 0, 36 2 C42 15, 28 17, 18 2 Z" fill="url(#g1z-fish-fin-grad)" stroke="var(--g1z-fish-deep)" stroke-width="1.7" stroke-linejoin="round"/>' +
          '<path d="M22 -1 Q31 -7 35 -9 M22 1 Q31 7 35 9" fill="none" stroke="var(--g1z-fish-deep)" stroke-width="1.1" stroke-linecap="round" opacity="0.45"/>' +
          '</g>' +
          /* Sculpted Plump Fish Body & Decorative Markings */
          '<path d="M-24 1 C-22 -14, -6 -17, 9 -13 C18 -10, 22 -4, 22 0 C22 4, 18 10, 9 13 C-6 17, -22 14, -24 1 Z" fill="url(#g1z-fish-body-grad)" stroke="var(--g1z-fish-deep)" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M-5 -13.5 Q1 0 -5 13.5" fill="none" stroke="var(--g1-surface)" stroke-width="4.2" stroke-linecap="round" opacity="0.88"/>' +
          '<path d="M-5 -13.5 Q1 0 -5 13.5" fill="none" stroke="var(--g1z-fish-deep)" stroke-width="0.9" opacity="0.35"/>' +
          '<path d="M10 -10.5 Q14 0 10 10.5" fill="none" stroke="var(--g1-surface)" stroke-width="3" stroke-linecap="round" opacity="0.78"/>' +
          '<ellipse cx="-8" cy="-7.5" rx="8.5" ry="3.4" transform="rotate(-10 -8 -7.5)" fill="var(--g1z-fish-hi)" opacity="0.65"/>' +
          /* Friendly Storybook Eye, Cheek & Smile */
          '<circle cx="-13.5" cy="-3" r="4.4" fill="var(--g1-surface)" stroke="var(--g1z-fish-deep)" stroke-width="1.2"/>' +
          '<circle cx="-14.6" cy="-3" r="2.2" fill="var(--g1-ink)"/>' +
          '<circle cx="-15.5" cy="-4.1" r="0.9" fill="var(--g1-surface)"/>' +
          '<ellipse cx="-13.5" cy="4.2" rx="2.8" ry="1.6" fill="var(--g1z-bird-cheek)" opacity="0.72"/>' +
          '<path d="M-21.5 3.6 Q-17.8 7 -14 4.4" fill="none" stroke="var(--g1z-fish-deep)" stroke-width="1.4" stroke-linecap="round"/>' +
          /* Fluttering Side Pectoral Fin */
          '<g class="g1z-fish-pectoral">' +
          '<path d="M-2 2 C5 -1, 10 7, 1 11 C-3 12, -5 6, -2 2 Z" fill="url(#g1z-fish-fin-grad)" stroke="var(--g1z-fish-deep)" stroke-width="1.4" stroke-linejoin="round"/>' +
          '</g>' +
          renderTapBadgeMarkup(0, -32, fishUserNum, fishHelperNum, 13) +
          '</g>' +
          '</g>'
        : '';

    const bubblesSvg =
      count === 1
        ? '<g pointer-events="none" aria-hidden="true">' +
          '<circle class="g1z-fish-bubble g1z-fish-bubble-1" cx="195" cy="96" r="3" fill="var(--g1-surface)" stroke="var(--g1z-fish-rim)" stroke-width="1.3" opacity="0.82"/>' +
          '<circle class="g1z-fish-bubble g1z-fish-bubble-2" cx="201" cy="86" r="2.1" fill="var(--g1-surface)" stroke="var(--g1z-fish-rim)" stroke-width="1.2" opacity="0.76"/>' +
          '<circle class="g1z-fish-bubble g1z-fish-bubble-3" cx="191" cy="78" r="3.6" fill="var(--g1-surface)" stroke="var(--g1z-fish-rim)" stroke-width="1.3" opacity="0.72"/>' +
          '</g>'
        : '';

    return (
      '<svg class="g1z-scene-svg" viewBox="112 18 236 158" role="' +
      (count > 0 ? 'group' : 'img') +
      '" aria-label="' +
      (count === 1 ? 'حوض سمك زجاجي فيه سمكة واحدة تسبح، اضغط على السمكة لترقيمها' : 'حوض سمك زجاجي فارغ تماماً لا توجد فيه أي سمكة') +
      '">' +
      '<defs>' +
      '<radialGradient id="g1z-fish-body-grad" cx="32%" cy="30%" r="72%">' +
      '<stop offset="0%" stop-color="var(--g1z-fish-hi)"/>' +
      '<stop offset="52%" stop-color="var(--g1z-fish-body)"/>' +
      '<stop offset="100%" stop-color="var(--g1z-fish-deep)"/>' +
      '</radialGradient>' +
      '<linearGradient id="g1z-fish-fin-grad" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1z-orange-hi)"/>' +
      '<stop offset="100%" stop-color="var(--g1z-fish-body)"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<rect x="-500" y="-600" width="1460" height="740" fill="var(--g1-surface)"/>' +
      '<rect x="-500" y="140" width="1460" height="700" fill="var(--g1-room-floor-top)"/>' +
      '<g transform="translate(230 98)" aria-hidden="true">' +
      '<ellipse cx="0" cy="70" rx="54" ry="6" fill="var(--g1-art-shadow)"/>' +
      '<circle cx="0" cy="0" r="72" fill="var(--g1z-fish-glass)" stroke="' +
      (showHelperHighlight ? 'var(--g1-primary)' : 'var(--g1z-fish-rim)') +
      '" stroke-width="' +
      (showHelperHighlight ? '4' : '3') +
      '"/>' +
      '<path d="M-66 4 C-58 44, -32 68, 0 68 C32 68, 58 44, 66 4 Z" fill="var(--g1z-fish-water)"/>' +
      '<path d="M-64 4 Q0 10 64 4" fill="none" stroke="var(--g1z-fish-rim)" stroke-width="1.8" opacity="0.72"/>' +
      /* Gentle Aquarium Seagrass & Smooth Floor Pebbles */
      '<g class="g1z-plant-sway">' +
      '<path d="M-38 61 Q-44 43 -34 29 Q-30 45 -33 61 Z" fill="var(--g1-art-leaf-mid)" stroke="var(--g1-art-leaf-dark)" stroke-width="1.1"/>' +
      '<path d="M-30 62 Q-25 46 -32 34 Q-33 49 -27 62 Z" fill="var(--g1-art-leaf-light)" stroke="var(--g1-art-leaf-dark)" stroke-width="1"/>' +
      '</g>' +
      '<ellipse cx="-20" cy="60" rx="7" ry="3.2" fill="var(--g1z-basket-light)" stroke="var(--g1z-basket-deep)" stroke-width="1"/>' +
      '<ellipse cx="-4" cy="61" rx="6" ry="2.8" fill="var(--g1z-basket-mid)" stroke="var(--g1z-basket-deep)" stroke-width="1"/>' +
      '<ellipse cx="14" cy="60" rx="7.5" ry="3.1" fill="var(--g1z-basket-light)" stroke="var(--g1z-basket-deep)" stroke-width="1"/>' +
      '<path d="M-50 -36 C-60 -15, -60 8, -48 26" fill="none" stroke="var(--g1-surface)" stroke-width="4.5" stroke-linecap="round" opacity="0.65"/>' +
      '<ellipse cx="0" cy="-61" rx="52" ry="10.5" fill="var(--g1-surface)" stroke="var(--g1z-fish-rim)" stroke-width="3"/>' +
      '<rect x="-42" y="61" width="84" height="10" rx="4" fill="var(--g1z-fish-rim)"/>' +
      '</g>' +
      bubblesSvg +
      fishSvg +
      '</svg>'
    );
  }

  /* Slide 11: Textbook p.15 Problem 5 Peach Branches (counts: b0=1, b1=0, b2=2, b3=5) */
  function renderPeachArtwork(r, gradId) {
    const s = ((r || 14) / 14).toFixed(2);
    const gid = gradId || 'g1z-peach-grad';
    return (
      '<g transform="scale(' +
      s +
      ')" aria-hidden="true">' +
      '<path d="M0 -13 C0 -17, 2 -19, 4 -19" fill="none" stroke="var(--g1-art-bark-dark)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M1 -15 Q10 -22 15 -14 Q7 -10 1 -15 Z" fill="var(--g1-art-leaf-mid)" stroke="var(--g1-art-leaf-dark)" stroke-width="1.1"/>' +
      '<path d="M0 -14 Q-7 -20 -11 -14 Q-5 -11 0 -14 Z" fill="var(--g1-art-leaf-light)" stroke="var(--g1-art-leaf-dark)" stroke-width="1"/>' +
      '<path d="M0 -12 C-7 -15, -15 -9, -15 1 C-15 10, -7 15, 0 14 C7 15, 15 10, 15 1 C15 -9, 7 -15, 0 -12 Z" fill="url(#' +
      gid +
      ')" stroke="var(--g1z-peach-deep)" stroke-width="1.9" stroke-linejoin="round"/>' +
      '<path d="M1 -10 Q-2.5 0 0 11" fill="none" stroke="var(--g1z-peach-deep)" stroke-width="1.3" stroke-linecap="round" opacity="0.34"/>' +
      '<ellipse cx="-5.5" cy="-4.5" rx="4.2" ry="2.8" transform="rotate(-24 -5.5 -4.5)" fill="var(--g1z-peach-hi)" opacity="0.78"/>' +
      '</g>'
    );
  }

  function renderPeachTreeLeafCluster(cx, cy, rot) {
    return (
      '<g class="g1z-bough-leaf" transform="translate(' +
      cx +
      ' ' +
      cy +
      ') rotate(' +
      (rot || 0) +
      ')" aria-hidden="true">' +
      '<path d="M0 0 Q9 -11 19 -1 Q9 7 0 0 Z" fill="var(--g1-art-leaf-mid)" stroke="var(--g1-art-leaf-dark)" stroke-width="1.1"/>' +
      '<path d="M2 -0.5 Q10 -4 15 -1" fill="none" stroke="var(--g1-art-leaf-highlight)" stroke-width="1" stroke-linecap="round" opacity="0.75"/>' +
      '</g>'
    );
  }

  function renderPeachTreeScene(activeBranchIdx, showHelperNumbers, tappedIds, showFullTree) {
    const idx = Number(activeBranchIdx) || 0;
    const tappedList = Array.isArray(tappedIds) ? tappedIds : [];
    const fullView = Boolean(showFullTree);

    const viewBoxes = {
      0: '426 12 184 96',
      1: '360 94 230 96',
      2: '300 12 186 96',
      3: '24 12 296 96'
    };
    const frames = [
      { x: 454, y: 24, w: 108, h: 68 },
      { x: 386, y: 108, w: 178, h: 52 },
      { x: 312, y: 20, w: 132, h: 68 },
      { x: 34, y: 18, w: 274, h: 78 }
    ];
    const peachesByBranch = {
      0: [{ id: 'p0_1', x: 508, y: 66, stemTopY: 42, n: 1, delay: '0ms', label: 'حبة الخوخ الوحيدة' }],
      1: [],
      2: [
        { id: 'p2_1', x: 346, y: 62, stemTopY: 44, n: 1, delay: '0ms', label: 'حبة الخوخ الأولى' },
        { id: 'p2_2', x: 406, y: 58, stemTopY: 34, n: 2, delay: '320ms', label: 'حبة الخوخ الثانية' }
      ],
      3: [
        { id: 'p3_1', x: 64, y: 64, stemTopY: 34, n: 1, delay: '0ms', label: 'حبة الخوخ الأولى' },
        { id: 'p3_2', x: 118, y: 58, stemTopY: 28, n: 2, delay: '240ms', label: 'حبة الخوخ الثانية' },
        { id: 'p3_3', x: 172, y: 66, stemTopY: 30, n: 3, delay: '480ms', label: 'حبة الخوخ الثالثة' },
        { id: 'p3_4', x: 226, y: 64, stemTopY: 40, n: 4, delay: '720ms', label: 'حبة الخوخ الرابعة' },
        { id: 'p3_5', x: 280, y: 74, stemTopY: 56, n: 5, delay: '960ms', label: 'حبة الخوخ الخامسة' }
      ]
    };

    const fr = frames[idx] || frames[0];
    const vb = fullView ? '18 0 584 188' : viewBoxes[idx] || viewBoxes[0];

    const stemsHtml = [0, 1, 2, 3]
      .map((bIdx) =>
        (peachesByBranch[bIdx] || [])
          .map(
            (p) =>
              '<path d="M' +
              p.x +
              ' ' +
              p.stemTopY +
              ' Q' +
              (p.x - 1) +
              ' ' +
              Math.round((p.stemTopY + p.y - 14) / 2) +
              ' ' +
              p.x +
              ' ' +
              (p.y - 13) +
              '" stroke="var(--g1-art-bark-dark)" stroke-width="3.2" stroke-linecap="round"/>'
          )
          .join('')
      )
      .join('');

    const branchesHtml = [0, 1, 2, 3]
      .map((bIdx) => {
        const list = peachesByBranch[bIdx] || [];
        const isActive = !fullView && bIdx === idx;
        return list
          .map((p) => {
            if (!isActive) {
              if (!fullView) return '';
              return (
                '<g transform="translate(' +
                p.x +
                ' ' +
                p.y +
                ')" aria-hidden="true">' +
                '<g class="g1z-peach-sway" style="--g1z-peach-delay:' +
                (p.delay || '0ms') +
                ';">' +
                renderPeachArtwork(13) +
                '</g>' +
                '</g>'
              );
            }
            const tIdx = tappedList.indexOf(p.id);
            const userNum = tIdx >= 0 ? tIdx + 1 : 0;
            const helperNum = showHelperNumbers ? p.n : 0;
            return (
              '<g class="g1n-svg-hit g1z-count-item" data-count-item="' +
              p.id +
              '" data-count-label="' +
              p.label +
              '" data-helper-num="' +
              helperNum +
              '" data-counted="' +
              String(userNum > 0) +
              '" tabindex="0" role="button" aria-pressed="' +
              String(userNum > 0) +
              '" aria-label="' +
              (userNum > 0 ? p.label + ' — مرقّمة ' + userNum : p.label + ': اضغط لوضع الرقم فوقها') +
              '" transform="translate(' +
              p.x +
              ' ' +
              p.y +
              ')">' +
              '<rect x="-25" y="-24" width="50" height="50" rx="22" fill="transparent"/>' +
              '<rect class="g1n-hit-ring" x="-25" y="-24" width="50" height="50" rx="22" fill="transparent" stroke="transparent" stroke-width="3" opacity="0" pointer-events="none"/>' +
              '<g class="g1z-peach-sway" style="--g1z-peach-delay:' +
              (p.delay || '0ms') +
              ';">' +
              renderPeachArtwork(14) +
              '</g>' +
              renderTapBadgeMarkup(0, -4, userNum, helperNum, 11.5) +
              '</g>'
            );
          })
          .join('');
      })
      .join('');

    return (
      '<svg class="g1z-scene-svg" viewBox="' +
      vb +
      '" role="group" aria-label="شجرة خوخ بأربعة أغصان: اضغط على حبات الخوخ في الغصن المحدد لترقيمها">' +
      '<defs>' +
      '<linearGradient id="g1z-peach-sky-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1-art-sky-top)"/>' +
      '<stop offset="100%" stop-color="var(--g1-art-sky-mid)"/>' +
      '</linearGradient>' +
      '<radialGradient id="g1z-peach-grad" cx="34%" cy="28%" r="72%">' +
      '<stop offset="0%" stop-color="var(--g1z-peach-hi)"/>' +
      '<stop offset="56%" stop-color="var(--g1z-peach-body)"/>' +
      '<stop offset="100%" stop-color="var(--g1z-peach-deep)"/>' +
      '</radialGradient>' +
      '</defs>' +
      /* Calm Serene Sky & Clean Meadow Ground (Zero Overlapping Clutter) */
      '<rect x="-500" y="-600" width="1700" height="1406" fill="url(#g1z-peach-sky-grad)"/>' +
      '<rect x="-500" y="154" width="1700" height="700" fill="var(--g1-art-grass-top)"/>' +
      '<ellipse cx="312" cy="179" rx="58" ry="7" fill="var(--g1-art-shadow)" aria-hidden="true"/>' +
      /* Unified Soft Canopy Silhouette (Single Cohesive Crown in Full View Only) */
      (fullView
        ? '<path class="g1z-canopy-sway" d="M32 68 C22 30, 74 12, 134 18 C178 4, 248 6, 294 22 C348 4, 434 10, 474 28 C530 16, 586 38, 576 74 C570 98, 520 102, 472 90 C414 96, 354 88, 308 82 C242 94, 152 94, 82 88 C44 92, 34 84, 32 68 Z" fill="var(--g1-art-hill-far)" stroke="var(--g1-art-hill-near)" stroke-width="2" opacity="0.72" aria-hidden="true"/>'
        : '') +
      /* Clean Minimal Dotted Active-Branch Frame */
      (fullView
        ? ''
        : '<rect x="' +
          fr.x +
          '" y="' +
          fr.y +
          '" width="' +
          fr.w +
          '" height="' +
          fr.h +
          '" rx="24" fill="var(--g1-surface)" fill-opacity="0.44" stroke="var(--g1-primary)" stroke-width="2" stroke-dasharray="6 4"/>') +
      /* Organic Arched 4-Branch Wooden Tree (No Matchstick Posts) */
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<g stroke="var(--g1-art-bark-dark)">' +
      '<path d="M294 178 Q312 165 330 178" stroke-width="11"/>' +
      '<path d="M312 178 Q309 128 312 76" stroke-width="19"/>' +
      '<path d="M312 76 C255 44, 155 24, 44 36" stroke-width="12"/>' +
      '<path d="M312 76 Q360 34 434 32" stroke-width="10"/>' +
      '<path d="M312 76 Q435 52 564 34" stroke-width="10.5"/>' +
      '<path d="M312 96 Q442 142 568 128" stroke-width="10"/>' +
      '</g>' +
      '<g stroke="var(--g1-art-bark)">' +
      '<path d="M296 178 Q312 166 328 178" stroke-width="7.5"/>' +
      '<path d="M312 178 Q309 128 312 76" stroke-width="14.5"/>' +
      '<path d="M312 76 C255 44, 155 24, 44 36" stroke-width="8.8"/>' +
      '<path d="M312 76 Q360 34 434 32" stroke-width="7"/>' +
      '<path d="M312 76 Q435 52 564 34" stroke-width="7.5"/>' +
      '<path d="M312 96 Q442 142 568 128" stroke-width="7"/>' +
      '</g>' +
      '<g stroke="var(--g1-art-branch-top)" opacity="0.65">' +
      '<path d="M308 168 Q306 128 309 82" stroke-width="3"/>' +
      '<path d="M308 73 C252 41, 154 21, 48 33" stroke-width="2.3"/>' +
      '<path d="M314 73 Q360 31 430 29" stroke-width="2"/>' +
      '<path d="M314 73 Q435 49 560 31" stroke-width="2"/>' +
      '<path d="M314 93 Q442 139 564 125" stroke-width="2"/>' +
      '</g>' +
      stemsHtml +
      '</g>' +
      '<ellipse cx="311" cy="134" rx="3" ry="5.5" fill="var(--g1-art-bark-dark)" opacity="0.45" aria-hidden="true"/>' +
      /* Clean Veined Accent Leaves Along Branch Tips */
      renderPeachTreeLeafCluster(44, 35, -162) +
      renderPeachTreeLeafCluster(152, 27, -26) +
      renderPeachTreeLeafCluster(434, 31, -18) +
      renderPeachTreeLeafCluster(556, 33, -20) +
      renderPeachTreeLeafCluster(426, 127, -28) +
      renderPeachTreeLeafCluster(506, 134, -22) +
      renderPeachTreeLeafCluster(566, 126, -14) +
      branchesHtml +
      '</svg>'
    );
  }

  /* Slide 12: Independent exit ticket (noHints) - realistic open empty desk pencil pouch */
  function renderPencilPouchScene() {
    return (
      '<svg class="g1z-scene-svg" viewBox="70 16 320 156" role="img" aria-label="حقيبة أقلام مفتوحة بسحّاب وفارغة تماماً على الطاولة لا يوجد بداخلها أي قلم">' +
      '<defs>' +
      '<linearGradient id="g1z-pouch-body-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1z-pouch-hi)"/>' +
      '<stop offset="28%" stop-color="var(--g1z-pouch-blue)"/>' +
      '<stop offset="100%" stop-color="var(--g1z-pouch-deep)"/>' +
      '</linearGradient>' +
      '<linearGradient id="g1z-pouch-inside-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1-canvas-warm)"/>' +
      '<stop offset="100%" stop-color="var(--g1-surface)"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<rect x="-500" y="-600" width="1460" height="726" fill="var(--g1-room-wall-top)"/>' +
      '<rect x="-500" y="114" width="1460" height="700" fill="var(--g1-room-floor-top)"/>' +
      '<g aria-hidden="true">' +
      /* Desk Shadow */
      '<ellipse cx="230" cy="145" rx="116" ry="11" fill="var(--g1-art-shadow)"/>' +
      /* Side Woven Wrist Carry Loop on Left */
      '<path d="M124 94 C98 88, 96 122, 126 118" fill="none" stroke="var(--g1z-pouch-deep)" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M124 94 C101 89, 99 121, 126 118" fill="none" stroke="var(--g1z-pouch-blue)" stroke-width="4" stroke-linecap="round"/>' +
      /* Back Rim & Wide-Open Empty Interior Cavity */
      '<path d="M122 82 Q230 48 338 82 L332 104 Q230 116 128 104 Z" fill="var(--g1z-pouch-deep)" stroke="var(--g1z-pouch-deep)" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M130 82 Q230 56 330 82 Q230 100 130 82 Z" fill="url(#g1z-pouch-inside-grad)" stroke="var(--g1z-pouch-deep)" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M150 82 Q230 68 310 82" fill="none" stroke="var(--g1-border-strong)" stroke-width="1.4" opacity="0.65"/>' +
      /* Upper Opened Zipper Teeth Track */
      '<path d="M125 80 Q230 53 335 80" fill="none" stroke="var(--g1z-cage-base)" stroke-width="4.5" stroke-linecap="round"/>' +
      '<path d="M128 80 Q230 54 332 80" fill="none" stroke="var(--g1z-pouch-deep)" stroke-width="2.2" stroke-dasharray="3 3" opacity="0.55"/>' +
      /* Soft Sculpted 3D Fabric Front Body */
      '<path d="M120 82 Q230 102 340 82 L335 126 C333 139, 316 144, 230 144 C144 144, 127 139, 125 126 Z" fill="url(#g1z-pouch-body-grad)" stroke="var(--g1z-pouch-deep)" stroke-width="2.6" stroke-linejoin="round"/>' +
      /* Lower Opened Zipper Teeth Track Along Front Lip */
      '<path d="M124 83 Q230 102 336 83" fill="none" stroke="var(--g1z-cage-base)" stroke-width="4.5" stroke-linecap="round"/>' +
      '<path d="M127 83 Q230 101 333 83" fill="none" stroke="var(--g1z-pouch-deep)" stroke-width="2.2" stroke-dasharray="3 3" opacity="0.55"/>' +
      /* Stitched Seam Trim & Fabric Highlight */
      '<path d="M133 93 Q230 109 327 93" fill="none" stroke="var(--g1z-pouch-hi)" stroke-width="1.6" stroke-dasharray="5 4" opacity="0.72"/>' +
      '<path d="M136 132 Q230 140 324 132" fill="none" stroke="var(--g1z-pouch-hi)" stroke-width="1.6" stroke-dasharray="5 4" opacity="0.55"/>' +
      '<path d="M134 98 C134 112, 136 126, 142 132" fill="none" stroke="var(--g1-surface)" stroke-width="3" stroke-linecap="round" opacity="0.34"/>' +
      /* Clean Blank Label Patch on Front (zero misleading pencil icon) */
      '<rect x="196" y="109" width="68" height="20" rx="6" fill="var(--g1-surface)" stroke="var(--g1z-pouch-deep)" stroke-width="1.6"/>' +
      '<line x1="208" y1="116" x2="252" y2="116" stroke="var(--g1-border-strong)" stroke-width="1.5" stroke-linecap="round"/>' +
      '<line x1="214" y1="122" x2="246" y2="122" stroke="var(--g1-border-strong)" stroke-width="1.5" stroke-linecap="round"/>' +
      /* Metallic Zipper Slider & Dangling Pull Tab on Right */
      '<rect x="331" y="76" width="12" height="10" rx="3" fill="var(--g1z-cage-base)" stroke="var(--g1z-pouch-deep)" stroke-width="1.8"/>' +
      '<path d="M341 84 L350 97 C352 101, 345 105, 342 100 L337 87 Z" fill="var(--g1z-cage-base)" stroke="var(--g1z-pouch-deep)" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<circle cx="345" cy="96" r="1.6" fill="var(--g1z-pouch-deep)"/>' +
      '</g>' +
      '</svg>'
    );
  }

  /* Slide 13: Textbook p.15 Home Activity house illustration */
  function renderHomeActivityScene() {
    return (
      '<svg class="g1z-scene-svg" viewBox="80 -22 300 162" role="img" aria-label="منزل دافئ للنشاط المنزلي مع سؤال ما عدد الأسود في بيتنا">' +
      '<rect x="-500" y="-600" width="1460" height="732" fill="var(--g1-art-sky-top)"/>' +
      '<rect x="-500" y="98" width="1460" height="700" fill="var(--g1-art-grass-top)"/>' +
      '<g opacity="0.82" aria-hidden="true">' +
      '<path d="M108 18 Q116 6 128 10 Q138 2 148 11 Q158 10 160 20 L110 20 Z" fill="var(--g1-surface)"/>' +
      '<path d="M294 26 Q302 15 314 19 Q323 12 332 20 Q340 19 342 28 L296 28 Z" fill="var(--g1-surface)"/>' +
      '</g>' +
      '<g transform="translate(230 62) scale(1.12)" aria-hidden="true">' +
      '<ellipse cx="0" cy="46" rx="74" ry="10" fill="var(--g1-art-shadow)"/>' +
      '<rect x="-66" y="-22" width="132" height="68" rx="6" fill="var(--g1z-house-wall)" stroke="var(--g1-ink)" stroke-width="2.4"/>' +
      '<polygon points="-78,-20 0,-66 78,-20" fill="var(--g1z-house-roof)" stroke="var(--g1-ink)" stroke-width="2.4"/>' +
      '<rect x="-18" y="8" width="36" height="38" rx="4" fill="var(--g1z-house-door)" stroke="var(--g1-ink)" stroke-width="2"/>' +
      '<rect x="30" y="-4" width="24" height="24" rx="4" fill="var(--g1z-house-win)" stroke="var(--g1-ink)" stroke-width="2"/>' +
      '<rect x="-54" y="-4" width="24" height="24" rx="4" fill="var(--g1z-house-win)" stroke="var(--g1-ink)" stroke-width="2"/>' +
      '</g>' +
      '</svg>'
    );
  }

  global.G1ZeroArt = {
    WARMUP_APPLES_META,
    BALLS_VESSEL_META,
    BIRD_PERCH_SLOTS,
    renderLayeredBasketGroup,
    renderRedAppleArtwork,
    renderBallSVG,
    renderProSongbirdSVG,
    renderTextbookZeroSVG,
    renderAntSVG,
    renderWarmupPlateScene,
    renderExploreBasketScene,
    renderBirdcagesScene,
    renderTwoBallsBowlScene,
    renderContrastGroupMiniSVG,
    renderOrangeBowlScene,
    renderFishbowlScene,
    renderPeachTreeScene,
    renderPencilPouchScene,
    renderHomeActivityScene
  };
})(window);
