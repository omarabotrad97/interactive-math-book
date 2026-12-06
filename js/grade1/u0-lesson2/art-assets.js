/* ==========================================================================
   Storybook Cartoon SVG Art Library — Grade 1 Unit 0 Lesson 2 (الأعداد: 1، 2، 3)
   - Consistent warm storybook outlines, distinct shape/color cues (never color alone).
   - Programmatically independent countable elements so quantities are 100% exact.
   - Textbook-faithful educational numeral stroke paths for 1, 2, 3 (page 10).
   - Zero emoji anywhere.
   ========================================================================== */

(function attachG1N123Art(global) {
  /* Reuse shared canonical stroke definitions (1-5) without duplicating geometry data */
  const DIGIT_PATHS = (global.G1DigitDefinitions && global.G1DigitDefinitions.DIGIT_PATHS) || {};

  function renderTextbookNumeralSVG(digit, opts) {
    const spec = DIGIT_PATHS[digit] || DIGIT_PATHS[1];
    const sizeCls = (opts && opts.className) || 'g1n-big-flashcard-svg';
    const strokeColor = (opts && opts.strokeColor) || 'var(--g1-ink)';
    const showLines = Boolean(opts && opts.showLines);
    const linesHtml = showLines
      ? '<line x1="20" y1="46" x2="220" y2="46" stroke="var(--g1n-guide-line)" stroke-width="2"/>' +
        '<line x1="20" y1="120" x2="220" y2="120" stroke="var(--g1n-guide-mid)" stroke-width="2" stroke-dasharray="7 6"/>' +
        '<line x1="20" y1="194" x2="220" y2="194" stroke="var(--g1n-guide-line)" stroke-width="2"/>'
      : '';
    return (
      '<svg class="' +
      sizeCls +
      '" viewBox="0 0 240 240" aria-hidden="true">' +
      linesHtml +
      '<path d="' +
      spec.d +
      '" fill="none" stroke="' +
      strokeColor +
      '" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
    );
  }

  /* ========================================================================
     1. Butterfly Meadow Art (Screens 1-3, Textbook p. 10: 1 yellow, 2 blue, 3 red)
     Organic scalloped wings, warm gradients, cute eyes, and colorblind-safe patterns.
     ======================================================================== */
  function renderButterflyBody(colorKey) {
    const palettes = {
      yellow: {
        grad: 'url(#g1n-wing-yellow)',
        deep: 'var(--g1n-butterfly-yellow-deep)',
        accent: '#fff9d6',
        sheen: 'rgba(255, 255, 255, 0.45)',
        pattern: 'circles'
      },
      blue: {
        grad: 'url(#g1n-wing-blue)',
        deep: 'var(--g1n-butterfly-blue-deep)',
        accent: '#e3f3ff',
        sheen: 'rgba(255, 255, 255, 0.36)',
        pattern: 'stripes'
      },
      red: {
        grad: 'url(#g1n-wing-red)',
        deep: 'var(--g1n-butterfly-red-deep)',
        accent: '#ffe0db',
        sheen: 'rgba(255, 255, 255, 0.34)',
        pattern: 'diamonds'
      }
    };
    const p = palettes[colorKey] || palettes.yellow;

    function buildWingPattern(dir) {
      if (p.pattern === 'circles') {
        return (
          '<circle cx="' +
          dir * 19 +
          '" cy="-10" r="5.2" fill="' +
          p.accent +
          '" opacity="0.92"/>' +
          '<circle cx="' +
          dir * 25 +
          '" cy="-3" r="2.2" fill="' +
          p.accent +
          '" opacity="0.88"/>' +
          '<circle cx="' +
          dir * 14 +
          '" cy="11" r="3" fill="' +
          p.accent +
          '" opacity="0.9"/>'
        );
      }
      if (p.pattern === 'stripes') {
        return (
          '<path d="M' +
          dir * 9 +
          ' -9 Q' +
          dir * 19 +
          ' -14 ' +
          dir * 27 +
          ' -9" fill="none" stroke="' +
          p.accent +
          '" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M' +
          dir * 10 +
          ' -2 Q' +
          dir * 18 +
          ' -5 ' +
          dir * 24 +
          ' -1" fill="none" stroke="' +
          p.accent +
          '" stroke-width="2.4" stroke-linecap="round"/>' +
          '<path d="M' +
          dir * 8 +
          ' 11 Q' +
          dir * 14 +
          ' 15 ' +
          dir * 18 +
          ' 12" fill="none" stroke="' +
          p.accent +
          '" stroke-width="2.2" stroke-linecap="round"/>'
        );
      }
      const xA = dir * 18;
      const xB = dir * 13.5;
      const xC = dir * 22.5;
      const xH = dir * 13.5;
      return (
        '<polygon points="' +
        xA +
        ',-15 ' +
        xC +
        ',-9 ' +
        xA +
        ',-3 ' +
        xB +
        ',-9" fill="' +
        p.accent +
        '" opacity="0.92"/>' +
        '<polygon points="' +
        xH +
        ',7 ' +
        dir * 16.5 +
        ',11.5 ' +
        xH +
        ',16 ' +
        dir * 10.5 +
        ',11.5" fill="' +
        p.accent +
        '" opacity="0.9"/>'
      );
    }

    function buildSingleWing(dir) {
      const cls = dir < 0 ? 'g1n-butterfly-wing-l' : 'g1n-butterfly-wing-r';
      return (
        '<g class="' +
        cls +
        '">' +
        /* Lower hindwing lobe */
        '<path d="M ' +
        dir * 3 +
        ' 2 C ' +
        dir * 17 +
        ' 1, ' +
        dir * 26 +
        ' 8, ' +
        dir * 22 +
        ' 18 C ' +
        dir * 18 +
        ' 24, ' +
        dir * 7 +
        ' 22, ' +
        dir * 2 +
        ' 9 Z" fill="' +
        p.grad +
        '" stroke="' +
        p.deep +
        '" stroke-width="2.2" stroke-linejoin="round"/>' +
        /* Upper scalloped forewing */
        '<path d="M ' +
        dir * 2 +
        ' -3 C ' +
        dir * 9 +
        ' -23, ' +
        dir * 30 +
        ' -25, ' +
        dir * 33 +
        ' -12 C ' +
        dir * 35 +
        ' -2, ' +
        dir * 26 +
        ' 4, ' +
        dir * 4 +
        ' 4 Z" fill="' +
        p.grad +
        '" stroke="' +
        p.deep +
        '" stroke-width="2.3" stroke-linejoin="round"/>' +
        /* Wing sheen crescent */
        '<path d="M ' +
        dir * 8 +
        ' -15 C ' +
        dir * 15 +
        ' -19, ' +
        dir * 24 +
        ' -17, ' +
        dir * 27 +
        ' -11" fill="none" stroke="' +
        p.sheen +
        '" stroke-width="2.4" stroke-linecap="round"/>' +
        buildWingPattern(dir) +
        '</g>'
      );
    }

    return (
      '<ellipse class="g1n-bf-shadow" cx="0" cy="18" rx="13" ry="3.4" fill="var(--g1n-shadow-bf)"/>' +
      buildSingleWing(-1) +
      buildSingleWing(1) +
      /* Thorax & segmented abdomen */
      '<ellipse cx="0" cy="5" rx="4.2" ry="13" fill="var(--g1n-butterfly-body)"/>' +
      '<path d="M -3 3 Q 0 5 3 3 M -3.2 8 Q 0 10 3.2 8" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.2" stroke-linecap="round"/>' +
      '<ellipse cx="0" cy="-6" rx="5" ry="5.6" fill="var(--g1n-butterfly-body)"/>' +
      /* Expressive friendly face */
      '<circle cx="0" cy="-15.5" r="6.2" fill="var(--g1n-butterfly-body)"/>' +
      '<circle cx="-2.4" cy="-16.2" r="1.9" fill="#ffffff"/>' +
      '<circle cx="2.4" cy="-16.2" r="1.9" fill="#ffffff"/>' +
      '<circle cx="-2.2" cy="-16.2" r="1" fill="#1b1512"/>' +
      '<circle cx="2.6" cy="-16.2" r="1" fill="#1b1512"/>' +
      '<ellipse cx="-3.6" cy="-13.6" rx="1.4" ry="0.85" fill="var(--g1n-butterfly-cheek)" opacity="0.88"/>' +
      '<ellipse cx="3.6" cy="-13.6" rx="1.4" ry="0.85" fill="var(--g1n-butterfly-cheek)" opacity="0.88"/>' +
      '<path d="M -1.6 -12.8 Q 0 -11.4 1.6 -12.8" fill="none" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round" opacity="0.92"/>' +
      /* Curled antennae with tipped bulbs */
      '<path d="M -2.2 -20.5 Q -8 -30 -15 -26" fill="none" stroke="var(--g1n-butterfly-body)" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M 2.2 -20.5 Q 8 -30 15 -26" fill="none" stroke="var(--g1n-butterfly-body)" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="-15" cy="-26" r="2.2" fill="var(--g1n-butterfly-body)"/>' +
      '<circle cx="15" cy="-26" r="2.2" fill="var(--g1n-butterfly-body)"/>'
    );
  }

  function renderDaisyFlower(x, y, idx) {
    let backPetals = '';
    let frontPetals = '';
    for (let i = 0; i < 5; i += 1) {
      const ba = i * 72 + 36;
      const fa = i * 72;
      backPetals +=
        '<path d="M 0 -5 C -7.5 -17, -6.5 -32, 0 -33.5 C 6.5 -32, 7.5 -17, 0 -5 Z" transform="rotate(' +
        ba +
        ')" fill="var(--g1n-daisy-petal-back)" stroke="var(--g1n-daisy-stroke)" stroke-width="1.6"/>';
      frontPetals +=
        '<path d="M 0 -5 C -8 -17, -7 -33, 0 -34.5 C 7 -33, 8 -17, 0 -5 Z" transform="rotate(' +
        fa +
        ')" fill="var(--g1n-daisy-petal)" stroke="var(--g1n-daisy-stroke)" stroke-width="1.7"/>';
    }
    return (
      '<g class="g1n-flower-drop g1n-svg-hit g1n-interactive" data-flower-idx="' +
      idx +
      '" transform="translate(' +
      x +
      ' ' +
      y +
      ') scale(1.12)" tabindex="0" role="button" aria-label="زهرة ' +
      (idx + 1) +
      '">' +
      /* Stationary touch/invite halo & hit bounds outside breeze sway */
      '<circle class="g1n-flower-halo" cx="0" cy="0" r="45" fill="var(--g1n-daisy-halo)" stroke="var(--g1-primary-border)" stroke-width="2.5" stroke-dasharray="6 5" opacity="0"/>' +
      '<circle class="g1n-hit-ring" cx="0" cy="0" r="45" fill="transparent" stroke="transparent" stroke-width="3" opacity="0"/>' +
      /* Grounding meadow tuft around anchored stem base */
      '<path d="M -9 70 Q -5 61 -2 68 M 0 70 Q 1 59 4 68 M 9 70 Q 7 62 3 68" fill="none" stroke="var(--g1-art-leaf-dark)" stroke-width="2.4" stroke-linecap="round" opacity="0.65"/>' +
      /* Anchored lower stem + veined leaf blades */
      '<path d="M 0 69 Q -3.5 42 0 18" fill="none" stroke="var(--g1-art-leaf-dark)" stroke-width="5.8" stroke-linecap="round"/>' +
      '<path d="M -1 66 Q -4 44 -1 22" fill="none" stroke="var(--g1n-daisy-leaf-vein)" stroke-width="1.5" stroke-linecap="round" opacity="0.55"/>' +
      '<path d="M -1 49 C -12 48, -24 41, -24 33 C -15 32, -5 38, -1 47 Z" fill="var(--g1-art-leaf-mid)" stroke="var(--g1-art-leaf-dark)" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<path d="M -3 46 Q -13 40 -20 35" fill="none" stroke="var(--g1n-daisy-leaf-vein)" stroke-width="1.4" stroke-linecap="round"/>' +
      '<path d="M 0 47 C 11 46, 23 39, 23 31 C 14 30, 4 36, 0 45 Z" fill="var(--g1-art-leaf-mid)" stroke="var(--g1-art-leaf-dark)" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<path d="M 2 44 Q 12 38 19 33" fill="none" stroke="var(--g1n-daisy-leaf-vein)" stroke-width="1.4" stroke-linecap="round"/>' +
      /* Gently nodding upper neck + daisy blossom safely inside r=45 touch boundary */
      '<g class="g1n-flower-sway">' +
      '<path d="M 0 22 L 0 10" fill="none" stroke="var(--g1-art-leaf-dark)" stroke-width="5.6" stroke-linecap="round"/>' +
      '<g class="g1n-flower-bloom">' +
      backPetals +
      frontPetals +
      '<circle cx="0" cy="0" r="13.5" fill="url(#g1n-daisy-center-grad)" stroke="var(--g1n-daisy-center-deep)" stroke-width="2"/>' +
      '<circle cx="0" cy="0" r="9.2" fill="none" stroke="var(--g1n-daisy-center-deep)" stroke-width="1.4" stroke-dasharray="1.8 3.2" opacity="0.55"/>' +
      '<ellipse cx="-4" cy="-4.5" rx="4.2" ry="2.2" transform="rotate(-28 -4 -4.5)" fill="#ffffff" opacity="0.55"/>' +
      '</g>' +
      '</g>' +
      '<g class="g1n-flower-check" opacity="0" transform="translate(27 23)">' +
      '<circle cx="0" cy="0" r="12" fill="var(--g1-primary)" stroke="var(--g1-surface)" stroke-width="2.4"/>' +
      '<path d="M-5 0 L-1.5 3.8 L5.5 -4" fill="none" stroke="var(--g1-surface)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</g>' +
      '</g>'
    );
  }

  function renderMeadowMiniDaisy(x, y, s) {
    return (
      '<g transform="translate(' +
      x +
      ' ' +
      y +
      ') scale(' +
      s +
      ')" aria-hidden="true">' +
      '<line x1="0" y1="2" x2="0" y2="18" stroke="var(--g1-art-leaf-dark)" stroke-width="2.6" stroke-linecap="round" opacity="0.65"/>' +
      '<circle cx="0" cy="-7" r="4.6" fill="var(--g1n-meadow-mini-petal)"/>' +
      '<circle cx="6.6" cy="-2" r="4.6" fill="var(--g1n-meadow-mini-petal)"/>' +
      '<circle cx="4.2" cy="5.8" r="4.6" fill="var(--g1n-meadow-mini-petal)"/>' +
      '<circle cx="-4.2" cy="5.8" r="4.6" fill="var(--g1n-meadow-mini-petal)"/>' +
      '<circle cx="-6.6" cy="-2" r="4.6" fill="var(--g1n-meadow-mini-petal)"/>' +
      '<circle cx="0" cy="0" r="4.2" fill="var(--g1n-daisy-center)"/>' +
      '</g>'
    );
  }

  /* All 6 textbook butterflies in fixed, generous, portrait-balanced sky positions (0 0 420 430) */
  const MEADOW_BUTTERFLIES = [
    { id: 'bf-y1', color: 'yellow', label: 'فراشة صفراء', x: 210, y: 112 },
    { id: 'bf-b1', color: 'blue', label: 'فراشة زرقاء أولى', x: 76, y: 120 },
    { id: 'bf-b2', color: 'blue', label: 'فراشة زرقاء ثانية', x: 340, y: 214 },
    { id: 'bf-r1', color: 'red', label: 'فراشة حمراء أولى', x: 344, y: 120 },
    { id: 'bf-r2', color: 'red', label: 'فراشة حمراء ثانية', x: 84, y: 214 },
    { id: 'bf-r3', color: 'red', label: 'فراشة حمراء ثالثة', x: 214, y: 204 }
  ];

  const MEADOW_FLOWERS = [
    { idx: 0, x: 82, y: 340 },
    { idx: 1, x: 210, y: 344 },
    { idx: 2, x: 338, y: 340 }
  ];

  function renderButterflyMeadowScene(targetCount) {
    /* Show 3 consistent daisies across all 3 screens; child lands each target butterfly on any empty daisy. */
    const flowersHtml = MEADOW_FLOWERS.map((fl) => renderDaisyFlower(fl.x, fl.y, fl.idx)).join('');
    const butterfliesHtml = MEADOW_BUTTERFLIES.map((bf) => {
      return (
        '<g class="g1n-butterfly-group g1n-svg-hit g1n-interactive" id="' +
        bf.id +
        '" data-bf-id="' +
        bf.id +
        '" data-color="' +
        bf.color +
        '" data-home-x="' +
        bf.x +
        '" data-home-y="' +
        bf.y +
        '" data-landed="false" transform="translate(' +
        bf.x +
        ' ' +
        bf.y +
        ') scale(1.16)" tabindex="0" role="button" aria-label="' +
        bf.label +
        '">' +
        '<circle class="g1n-hit-ring" cx="0" cy="0" r="42" fill="transparent" stroke="transparent" stroke-width="3" opacity="0"/>' +
        '<g class="g1n-butterfly-motion">' +
        '<g class="g1n-butterfly-hover">' +
        renderButterflyBody(bf.color) +
        '</g>' +
        '</g>' +
        '</g>'
      );
    }).join('');

    const miniDaisiesHtml =
      renderMeadowMiniDaisy(24, 386, 0.72) +
      renderMeadowMiniDaisy(148, 396, 0.62) +
      renderMeadowMiniDaisy(274, 394, 0.65) +
      renderMeadowMiniDaisy(396, 386, 0.72) +
      renderMeadowMiniDaisy(142, 326, 0.45) +
      renderMeadowMiniDaisy(282, 326, 0.45);

    return (
      '<svg class="g1n-svg" id="g1n-meadow-svg" viewBox="0 0 420 430" preserveAspectRatio="xMidYMid meet" role="group" aria-label="حديقة فيها فراشة صفراء وفراشتان زرقاوان وثلاث فراشات حمراء وثلاث زهور">' +
      '<defs>' +
      '<linearGradient id="g1n-sky-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1-art-sky-top)"/>' +
      '<stop offset="68%" stop-color="var(--g1-art-sky-mid)"/>' +
      '<stop offset="100%" stop-color="var(--g1-art-sky-bot)"/>' +
      '</linearGradient>' +
      '<linearGradient id="g1n-grass-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1-art-grass-top)"/>' +
      '<stop offset="100%" stop-color="var(--g1-art-grass-bot)"/>' +
      '</linearGradient>' +
      '<linearGradient id="g1n-wing-yellow" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1n-butterfly-yellow-hi)"/>' +
      '<stop offset="55%" stop-color="var(--g1n-butterfly-yellow)"/>' +
      '<stop offset="100%" stop-color="var(--g1n-butterfly-yellow-deep)"/>' +
      '</linearGradient>' +
      '<linearGradient id="g1n-wing-blue" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1n-butterfly-blue-hi)"/>' +
      '<stop offset="55%" stop-color="var(--g1n-butterfly-blue)"/>' +
      '<stop offset="100%" stop-color="var(--g1n-butterfly-blue-deep)"/>' +
      '</linearGradient>' +
      '<linearGradient id="g1n-wing-red" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1n-butterfly-red-hi)"/>' +
      '<stop offset="55%" stop-color="var(--g1n-butterfly-red)"/>' +
      '<stop offset="100%" stop-color="var(--g1n-butterfly-red-deep)"/>' +
      '</linearGradient>' +
      '<radialGradient id="g1n-daisy-center-grad" cx="38%" cy="35%" r="65%">' +
      '<stop offset="0%" stop-color="var(--g1n-daisy-center-hi)"/>' +
      '<stop offset="65%" stop-color="var(--g1n-daisy-center)"/>' +
      '<stop offset="100%" stop-color="var(--g1n-daisy-center-deep)"/>' +
      '</radialGradient>' +
      '</defs>' +
      /* Seamless edge-to-edge sky backdrop */
      '<rect x="-900" y="-700" width="2400" height="1400" fill="url(#g1n-sky-grad)"/>' +
      '<circle cx="366" cy="56" r="30" fill="var(--g1-art-sun-halo)" opacity="0.88"/>' +
      '<circle cx="366" cy="56" r="18" fill="var(--g1-art-sun-core)"/>' +
      '<g class="g1n-cloud-drift" fill="var(--g1-art-cloud)" opacity="0.92">' +
      '<ellipse cx="94" cy="64" rx="34" ry="14"/><ellipse cx="120" cy="68" rx="22" ry="11"/><ellipse cx="70" cy="68" rx="20" ry="10"/>' +
      '<ellipse cx="268" cy="56" rx="36" ry="13"/><ellipse cx="298" cy="60" rx="22" ry="10"/>' +
      '</g>' +
      /* Seamless edge-to-edge hills & meadow grass */
      '<path d="M -900 306 Q -200 264 115 288 Q 260 302 420 282 Q 800 258 1500 300 L 1500 1400 L -900 1400 Z" fill="var(--g1-art-hill-far)"/>' +
      '<path d="M -900 326 Q -180 292 140 316 Q 290 328 420 310 Q 820 290 1500 326 L 1500 1400 L -900 1400 Z" fill="url(#g1n-grass-grad)"/>' +
      '<g fill="none" stroke="var(--g1-art-grass-tuft)" stroke-width="2.6" stroke-linecap="round" opacity="0.55" aria-hidden="true">' +
      '<path d="M 36 392 Q 32 380 26 374 M 36 392 Q 42 380 46 374"/>' +
      '<path d="M 148 408 Q 144 396 138 390 M 148 408 Q 154 396 158 390"/>' +
      '<path d="M 278 406 Q 274 394 268 388 M 278 406 Q 284 394 288 388"/>' +
      '<path d="M 386 394 Q 382 382 376 376 M 386 394 Q 392 382 396 376"/>' +
      '</g>' +
      miniDaisiesHtml +
      flowersHtml +
      butterfliesHtml +
      '</svg>'
    );
  }

  /* ========================================================================
     2. Seashell Necklace Art + Cord Curve Math (Screens 4-6, Textbook p. 10)
     1 red shell, 2 orange shells, 3 blue shells
     ======================================================================== */
  const CORD_META = {
    nodeCount: 17,
    leftX: 56,
    leftY: 42,
    rightX: 404,
    rightY: 42,
    segLen: 24.4,
    holeLocalY: -14,
    placedScale: 1.12,
    slotsByCount: {
      1: [8],
      2: [5, 11],
      3: [4, 8, 12]
    }
  };

  function computeEquilibriumCordNodes(count, placedCount) {
    const N = CORD_META.nodeCount;
    const slots = CORD_META.slotsByCount[count] || CORD_META.slotsByCount[1];
    const weightedSet = new Set(slots.slice(0, Math.max(0, placedCount || 0)));
    const nodes = [];
    for (let i = 0; i < N; i += 1) {
      const t = i / (N - 1);
      const x = CORD_META.leftX + (CORD_META.rightX - CORD_META.leftX) * t;
      const arch = Math.sin(Math.PI * t);
      const y = CORD_META.leftY + arch * 98;
      nodes.push({
        x,
        y,
        vx: 0,
        vy: 0,
        mass: weightedSet.has(i) ? 4.4 : 1.0
      });
    }
    /* Run quick offline relaxation so initial render starts in exact static equilibrium */
    const seg = CORD_META.segLen;
    for (let step = 0; step < 90; step += 1) {
      for (let i = 1; i < N - 1; i += 1) {
        nodes[i].vy = (nodes[i].vy + 0.42 * nodes[i].mass) * 0.82;
        nodes[i].vx *= 0.82;
        nodes[i].x += nodes[i].vx;
        nodes[i].y += nodes[i].vy;
      }
      for (let iter = 0; iter < 10; iter += 1) {
        nodes[0].x = CORD_META.leftX;
        nodes[0].y = CORD_META.leftY;
        nodes[N - 1].x = CORD_META.rightX;
        nodes[N - 1].y = CORD_META.rightY;
        for (let i = 0; i < N - 1; i += 1) {
          const a = nodes[i];
          const b = nodes[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          const diff = (dist - seg) / dist;
          const wA = i === 0 ? 0 : 1 / a.mass;
          const wB = i + 1 === N - 1 ? 0 : 1 / b.mass;
          const wSum = wA + wB;
          if (wSum <= 0) continue;
          const corrX = dx * diff;
          const corrY = dy * diff;
          if (i > 0) {
            a.x += corrX * (wA / wSum);
            a.y += corrY * (wA / wSum);
          }
          if (i + 1 < N - 1) {
            b.x -= corrX * (wB / wSum);
            b.y -= corrY * (wB / wSum);
          }
        }
      }
      for (let i = 1; i < N - 1; i += 1) {
        if (nodes[i].y > 172) nodes[i].y = 172;
      }
    }
    return nodes;
  }

  function buildCordSplinePath(nodes) {
    const N = nodes.length;
    if (N < 3) return '';
    const mid0x = (nodes[0].x + nodes[1].x) * 0.5;
    const mid0y = (nodes[0].y + nodes[1].y) * 0.5;
    let d = 'M ' + nodes[0].x.toFixed(1) + ' ' + nodes[0].y.toFixed(1) + ' L ' + mid0x.toFixed(1) + ' ' + mid0y.toFixed(1);
    for (let i = 1; i < N - 1; i += 1) {
      const mx = (nodes[i].x + nodes[i + 1].x) * 0.5;
      const my = (nodes[i].y + nodes[i + 1].y) * 0.5;
      d += ' Q ' + nodes[i].x.toFixed(1) + ' ' + nodes[i].y.toFixed(1) + ' ' + mx.toFixed(1) + ' ' + my.toFixed(1);
    }
    const last = nodes[N - 1];
    d += ' L ' + last.x.toFixed(1) + ' ' + last.y.toFixed(1);
    return d;
  }

  function getCordHoleGeometry(nodes, k) {
    const prevMidX = (nodes[k - 1].x + nodes[k].x) * 0.5;
    const prevMidY = (nodes[k - 1].y + nodes[k].y) * 0.5;
    const nextMidX = (nodes[k].x + nodes[k + 1].x) * 0.5;
    const nextMidY = (nodes[k].y + nodes[k + 1].y) * 0.5;
    const holeX = 0.25 * prevMidX + 0.5 * nodes[k].x + 0.25 * nextMidX;
    const holeY = 0.25 * prevMidY + 0.5 * nodes[k].y + 0.25 * nextMidY;
    const ctrlX = 0.5 * (nodes[k].x + nextMidX);
    const ctrlY = 0.5 * (nodes[k].y + nextMidY);
    const n2MidX = (nodes[k + 1].x + nodes[k + 2].x) * 0.5;
    const n2MidY = (nodes[k + 1].y + nodes[k + 2].y) * 0.5;
    const frontD =
      'M ' +
      holeX.toFixed(1) +
      ' ' +
      holeY.toFixed(1) +
      ' Q ' +
      ctrlX.toFixed(1) +
      ' ' +
      ctrlY.toFixed(1) +
      ' ' +
      nextMidX.toFixed(1) +
      ' ' +
      nextMidY.toFixed(1) +
      ' Q ' +
      nodes[k + 1].x.toFixed(1) +
      ' ' +
      nodes[k + 1].y.toFixed(1) +
      ' ' +
      n2MidX.toFixed(1) +
      ' ' +
      n2MidY.toFixed(1);
    return { holeX, holeY, frontD };
  }

  function renderShellBody(colorKey) {
    const pal = {
      red: {
        fill: 'var(--g1n-shell-red)',
        light: 'var(--g1n-shell-red-light)',
        deep: 'var(--g1n-shell-red-deep)'
      },
      orange: {
        fill: 'var(--g1n-shell-orange)',
        light: 'var(--g1n-shell-orange-light)',
        deep: 'var(--g1n-shell-orange-deep)'
      },
      blue: {
        fill: 'var(--g1n-shell-blue)',
        light: 'var(--g1n-shell-blue-light)',
        deep: 'var(--g1n-shell-blue-deep)'
      }
    }[colorKey] || {
      fill: 'var(--g1n-shell-red)',
      light: 'var(--g1n-shell-red-light)',
      deep: 'var(--g1n-shell-red-deep)'
    };

    return (
      /* Scalloped seashell silhouette */
      '<path d="M-33 -2 C-34 -18, -24 -27, -14 -30 C-7 -34, 7 -34, 14 -30 C24 -27, 34 -18, 33 -2 C30 14, 17 24, 11 29 L-11 29 C-17 24, -30 14, -33 -2 Z" fill="' +
      pal.fill +
      '" stroke="' +
      pal.deep +
      '" stroke-width="2.6" stroke-linejoin="round"/>' +
      /* Warm radial scallop ridges */
      '<path d="M-21 -23 Q-10 2 -6 26 M-9 -30 Q-3 0 -2 26 M9 -30 Q3 0 2 26 M21 -23 Q10 2 6 26" fill="none" stroke="' +
      pal.light +
      '" stroke-width="3" stroke-linecap="round"/>' +
      /* Subtle upper shell highlight */
      '<path d="M-19 -23 C-9 -29, 9 -29, 19 -23" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="2.4" stroke-linecap="round"/>' +
      /* Ribbed base hinge */
      '<path d="M-12 24 L12 24 L9 32 L-9 32 Z" fill="' +
      pal.deep +
      '"/>' +
      /* Drilled piercing hole centered at (0, -14) - visible once threaded onto cord */
      '<g class="g1n-shell-hole" transform="translate(0 ' +
      CORD_META.holeLocalY +
      ')">' +
      '<g class="g1n-shell-hole-pop">' +
      '<circle cx="0" cy="0" r="6.8" fill="var(--g1n-hole-rim)" stroke="' +
      pal.deep +
      '" stroke-width="1.2"/>' +
      '<circle cx="0" cy="0" r="4.5" fill="var(--g1n-hole-inner)"/>' +
      '</g>' +
      '</g>' +
      /* Radial pierce spark burst when shell hits cord */
      '<g transform="translate(0 ' +
      CORD_META.holeLocalY +
      ')">' +
      '<g class="g1n-pierce-burst">' +
      '<circle cx="0" cy="0" r="10.5" fill="none" stroke="var(--g1n-spark-gold)" stroke-width="2.4"/>' +
      '<path d="M0 -13 L0 -18 M0 13 L0 18 M-13 0 L-18 0 M13 0 L18 0" stroke="var(--g1n-spark-gold)" stroke-width="2.4" stroke-linecap="round"/>' +
      '</g>' +
      '</g>'
    );
  }

  function renderShellNecklaceScene(count, colorKey, placedIds) {
    const trayXs = count === 1 ? [230] : count === 2 ? [150, 310] : [100, 230, 360];
    const placedOrder = Array.isArray(placedIds) ? placedIds : [];
    const slots = CORD_META.slotsByCount[count] || CORD_META.slotsByCount[1];
    const initNodes = computeEquilibriumCordNodes(count, placedOrder.length);
    const cordD = buildCordSplinePath(initNodes);
    const holeOffset = Math.abs(CORD_META.holeLocalY) * CORD_META.placedScale;

    const shellsHtml = [];
    const frontSegmentsHtml = [];
    for (let i = 0; i < count; i += 1) {
      const id = 'shell-' + i;
      const placedIdx = placedOrder.indexOf(id);
      const isPlaced = placedIdx >= 0;
      const slotIdx = isPlaced ? placedIdx : i;
      const nodeIdx = slots[slotIdx] || slots[0];
      const geom = getCordHoleGeometry(initNodes, nodeIdx);
      const tf = isPlaced
        ? 'translate(' +
          geom.holeX.toFixed(1) +
          ' ' +
          geom.holeY.toFixed(1) +
          ') translate(0 ' +
          holeOffset.toFixed(2) +
          ') scale(' +
          CORD_META.placedScale +
          ')'
        : 'translate(' + trayXs[i] + ' 332) scale(1.26)';

      shellsHtml.push(
        '<g class="g1n-shell-item g1n-svg-hit g1n-interactive" data-shell-id="' +
          id +
          '" data-placed="' +
          String(isPlaced) +
          '" data-pierced="' +
          String(isPlaced) +
          '" data-slot-idx="' +
          (isPlaced ? String(placedIdx) : '') +
          '" transform="' +
          tf +
          '" tabindex="' +
          (isPlaced ? '-1' : '0') +
          '" role="button" aria-label="صدفة ' +
          (i + 1) +
          (isPlaced ? ' مثقوبة على الخيط' : '، المس لنقلها إلى الخيط') +
          '">' +
          '<circle class="g1n-hit-ring" cx="0" cy="0" r="46" fill="transparent" stroke="transparent" stroke-width="3" opacity="0"/>' +
          renderShellBody(colorKey) +
          '</g>'
      );

      frontSegmentsHtml.push(
        '<g class="g1n-cord-front-slot" data-front-slot="' +
          i +
          '" opacity="' +
          (isPlaced ? '1' : '0') +
          '">' +
          '<circle class="g1n-cord-hole-tip" cx="' +
          geom.holeX.toFixed(1) +
          '" cy="' +
          geom.holeY.toFixed(1) +
          '" r="3.9" fill="var(--g1n-cord)"/>' +
          '<path class="g1n-cord-front-rope" d="' +
          geom.frontD +
          '" fill="none" stroke="var(--g1n-cord)" stroke-width="8" stroke-linecap="butt"/>' +
          '<path class="g1n-cord-front-stitch" d="' +
          geom.frontD +
          '" fill="none" stroke="var(--g1n-cord-dark)" stroke-width="2" stroke-dasharray="6 8" opacity="0.52"/>' +
          '</g>'
      );
    }

    return (
      '<svg class="g1n-svg" id="g1n-shell-svg" viewBox="0 0 460 420" preserveAspectRatio="xMidYMid meet" role="group" aria-label="خيط العقد وصينية الأصداف">' +
      /* Seamless edge-to-edge soft sky & warm sand beach */
      '<rect x="-700" y="-500" width="1900" height="1400" fill="var(--g1-art-sky-mid)"/>' +
      '<path d="M -700 246 Q -120 220 140 242 Q 320 258 1300 236 L 1300 1300 L -700 1300 Z" fill="var(--g1-canvas-warm)"/>' +
      /* Interactive Necklace Cord Box & Back Cord Layer (passes behind shell left side) */
      '<g class="g1n-cord-zone g1n-svg-hit g1n-interactive" id="g1n-cord-zone" tabindex="0" role="button" aria-label="خيط العقد التفاعلي لوضع الأصداف">' +
      '<rect class="g1n-hit-ring" x="20" y="14" width="420" height="222" rx="28" fill="transparent" stroke="transparent" stroke-width="3" opacity="0" pointer-events="none"/>' +
      '<rect class="g1n-cord-card" x="24" y="18" width="412" height="214" rx="26" fill="var(--g1-surface)" stroke="var(--g1-border-subtle)" stroke-width="2.2"/>' +
      '<g id="g1n-cord-back-layer">' +
      '<path id="g1n-cord-back" d="' +
      cordD +
      '" fill="none" stroke="var(--g1n-cord)" stroke-width="8" stroke-linecap="round"/>' +
      '<path id="g1n-cord-back-stitch" d="' +
      cordD +
      '" fill="none" stroke="var(--g1n-cord-dark)" stroke-width="2" stroke-dasharray="6 8" opacity="0.5"/>' +
      '</g>' +
      '</g>' +
      /* Warm Sand Tray at bottom */
      '<rect x="26" y="252" width="408" height="150" rx="26" fill="var(--g1-surface)" stroke="var(--g1-border-strong)" stroke-width="2.2" opacity="0.78"/>' +
      '<g id="g1n-shells-layer">' +
      shellsHtml.join('') +
      '</g>' +
      /* Front Cord Layer (exits through each shell pierced hole & crosses right half) */
      '<g id="g1n-cord-front-layer">' +
      frontSegmentsHtml.join('') +
      '</g>' +
      /* Wooden Clasp Knots Anchors */
      '<circle cx="' +
      CORD_META.leftX +
      '" cy="' +
      CORD_META.leftY +
      '" r="9.5" fill="var(--g1n-cord-dark)" stroke="var(--g1n-hole-rim)" stroke-width="1.8"/>' +
      '<circle cx="' +
      CORD_META.rightX +
      '" cy="' +
      CORD_META.rightY +
      '" r="9.5" fill="var(--g1n-cord-dark)" stroke="var(--g1n-hole-rim)" stroke-width="1.8"/>' +
      '</svg>'
    );
  }

  /* ========================================================================
     3. Friendly Textbook Ant Mascot (Screen 7 — أتحدث, p. 10)
     ======================================================================== */
  function renderAntMascotSVG(opts) {
    const speaking = Boolean(opts && opts.speaking);
    return (
      '<svg class="g1n-ant-svg" data-speaking="' +
      String(speaking) +
      '" viewBox="0 0 180 180" width="144" height="144" role="img" aria-label="النملة المرشدة تحمل مكبّر الصوت">' +
      '<defs>' +
      '<radialGradient id="g1n-ant-abdomen-grad" cx="38%" cy="32%" r="70%">' +
      '<stop offset="0%" stop-color="var(--g1n-ant-belly)"/>' +
      '<stop offset="55%" stop-color="var(--g1n-ant-body)"/>' +
      '<stop offset="100%" stop-color="var(--g1n-ant-deep)"/>' +
      '</radialGradient>' +
      '<radialGradient id="g1n-ant-head-grad" cx="42%" cy="34%" r="68%">' +
      '<stop offset="0%" stop-color="var(--g1n-ant-belly)"/>' +
      '<stop offset="62%" stop-color="var(--g1n-ant-light)"/>' +
      '<stop offset="100%" stop-color="var(--g1n-ant-body)"/>' +
      '</radialGradient>' +
      '<linearGradient id="g1n-ant-mega-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1n-mega-hi)"/>' +
      '<stop offset="55%" stop-color="var(--g1n-mega-blue)"/>' +
      '<stop offset="100%" stop-color="var(--g1n-mega-dark)"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<ellipse class="g1n-ant-shadow" cx="104" cy="160" rx="40" ry="7" fill="var(--g1n-shadow-bf)"/>' +
      '<g class="g1n-ant-bob">' +
      /* Back jointed legs & grounded feet */
      '<g stroke="var(--g1n-ant-deep)" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" fill="none">' +
      '<path d="M98 122 L80 143 L74 157 L66 157"/>' +
      '<path d="M114 122 L129 144 L134 157 L142 157"/>' +
      '<path d="M116 102 L140 88 L150 74"/>' +
      '<circle cx="150" cy="73" r="3.6" fill="var(--g1n-ant-light)"/>' +
      '</g>' +
      /* Sculpted Gaster / Abdomen with glossy bands */
      '<ellipse cx="107" cy="129" rx="22" ry="18" fill="url(#g1n-ant-abdomen-grad)" stroke="var(--g1n-ant-deep)" stroke-width="2.4"/>' +
      '<path d="M89 124 Q107 132 125 124 M91 135 Q107 142 123 135" fill="none" stroke="var(--g1n-ant-stripe)" stroke-width="2.1" stroke-linecap="round" opacity="0.65"/>' +
      '<ellipse cx="99" cy="120" rx="6.5" ry="3.2" transform="rotate(-20 99 120)" fill="#ffffff" opacity="0.32"/>' +
      /* Thorax & Waist */
      '<ellipse cx="106" cy="100" rx="14.5" ry="12.5" fill="url(#g1n-ant-head-grad)" stroke="var(--g1n-ant-deep)" stroke-width="2.4"/>' +
      /* Animated Wiggling Antennae */
      '<g class="g1n-ant-antennae">' +
      '<path d="M96 42 Q86 20 75 23" fill="none" stroke="var(--g1n-ant-deep)" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M114 42 Q124 20 135 23" fill="none" stroke="var(--g1n-ant-deep)" stroke-width="3.2" stroke-linecap="round"/>' +
      '<circle cx="75" cy="23" r="4.4" fill="var(--g1n-ant-belly)" stroke="var(--g1n-ant-deep)" stroke-width="1.8"/>' +
      '<circle cx="135" cy="23" r="4.4" fill="var(--g1n-ant-belly)" stroke="var(--g1n-ant-deep)" stroke-width="1.8"/>' +
      '</g>' +
      /* Head, Friendly Brows, Blinking Eyes & Smile */
      '<circle cx="105" cy="64" r="24.5" fill="url(#g1n-ant-head-grad)" stroke="var(--g1n-ant-deep)" stroke-width="2.5"/>' +
      '<ellipse cx="96" cy="48" rx="9" ry="4" transform="rotate(-14 96 48)" fill="#ffffff" opacity="0.28"/>' +
      '<path d="M90 50 Q96 47 101 50 M109 50 Q114 47 120 50" fill="none" stroke="var(--g1n-ant-deep)" stroke-width="1.8" stroke-linecap="round"/>' +
      '<ellipse cx="96" cy="61" rx="6.2" ry="7.6" fill="#ffffff" stroke="var(--g1n-ant-deep)" stroke-width="1.6"/>' +
      '<ellipse cx="114" cy="61" rx="6.2" ry="7.6" fill="#ffffff" stroke="var(--g1n-ant-deep)" stroke-width="1.6"/>' +
      '<g transform="translate(95 61)"><g class="g1n-animal-blink">' +
      '<circle cx="0" cy="0" r="3.2" fill="var(--g1-ink)"/>' +
      '<circle cx="1.1" cy="-1.3" r="1.2" fill="#ffffff"/>' +
      '</g></g>' +
      '<g transform="translate(113 61)"><g class="g1n-animal-blink">' +
      '<circle cx="0" cy="0" r="3.2" fill="var(--g1-ink)"/>' +
      '<circle cx="1.1" cy="-1.3" r="1.2" fill="#ffffff"/>' +
      '</g></g>' +
      '<ellipse cx="89" cy="69" rx="4.2" ry="2.3" fill="var(--g1n-bird-blush)" opacity="0.72"/>' +
      '<ellipse cx="121" cy="69" rx="4.2" ry="2.3" fill="var(--g1n-bird-blush)" opacity="0.72"/>' +
      '<path d="M96 73 Q105 82 114 73" fill="none" stroke="var(--g1n-ant-deep)" stroke-width="2.5" stroke-linecap="round"/>' +
      /* Forearm Holding Glossy Megaphone + Animated Acoustic Sound Waves */
      '<path d="M94 98 L72 95" fill="none" stroke="var(--g1n-ant-deep)" stroke-width="3.8" stroke-linecap="round"/>' +
      '<g class="g1n-ant-mega" transform="translate(52 84) rotate(-14)">' +
      '<polygon points="18,-8 -16,-21 -16,21 18,8" fill="url(#g1n-ant-mega-grad)" stroke="var(--g1n-mega-dark)" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<ellipse cx="-16" cy="0" rx="5.4" ry="21" fill="var(--g1n-mega-rim)" stroke="var(--g1n-mega-dark)" stroke-width="2.2"/>' +
      '<ellipse cx="-16" cy="0" rx="2.4" ry="11" fill="var(--g1n-mega-dark)" opacity="0.28"/>' +
      '<rect x="13" y="4" width="6.5" height="14" rx="2.5" fill="var(--g1n-mega-dark)"/>' +
      '<path d="M-9 -9 L12 -4" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.5"/>' +
      '<path class="g1n-ant-wave g1n-ant-wave-1" d="M-26 -11 Q-34 0 -26 11" fill="none" stroke="var(--g1-primary)" stroke-width="3" stroke-linecap="round"/>' +
      '<path class="g1n-ant-wave g1n-ant-wave-2" d="M-34 -17 Q-45 0 -34 17" fill="none" stroke="var(--g1-primary)" stroke-width="2.6" stroke-linecap="round"/>' +
      '</g>' +
      '</g>' +
      '</svg>'
    );
  }

  /* ========================================================================
     4. Four Bird Species & Birdhouse (Screens 8-11 — أتحقق من فهمي, p. 11)
     Rich storybook contours, soft gradients, layered wings & tails, joyful animations.
     ======================================================================== */
  function renderBirdSprite(species) {
    if (species === 'pigeon') {
      return (
        '<ellipse class="g1n-bird-shadow" cx="2" cy="34" rx="17" ry="3.5" fill="var(--g1n-shadow-bf)"/>' +
        '<g class="g1n-bird-motion">' +
        /* Warm Coral-Rose Pigeon Legs & 3-toed Feet */
        '<path d="M-4 22 L-5 32 M-5 32 L-11 35 M-5 32 L-1 35 M7 22 L7 32 M7 32 L2 35 M7 32 L12 35" fill="none" stroke="var(--g1n-pigeon-feet-dark)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M-4 22 L-5 32 M-5 32 L-11 35 M-5 32 L-1 35 M7 22 L7 32 M7 32 L2 35 M7 32 L12 35" fill="none" stroke="var(--g1n-pigeon-feet)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        /* Multi-layered Fanned Tail with Classic Dark Band & Pale Tip */
        '<g class="g1n-bird-tail">' +
        '<path d="M-16 8 L-39 18 C-40 22, -33 26, -24 23 L-13 15 Z" fill="var(--g1n-pigeon-deep)"/>' +
        '<path d="M-17 11 L-36 24 C-33 28, -25 26, -18 20 L-11 16 Z" fill="var(--g1n-pigeon-light)" stroke="var(--g1n-pigeon-deep)" stroke-width="1.3"/>' +
        '<path d="M-32 19 L-28 24" stroke="var(--g1n-pigeon-deep)" stroke-width="2.4" stroke-linecap="round"/>' +
        '</g>' +
        /* Plump Organic Pigeon Body & Soft Breast */
        '<path d="M-22 10 C-24 -5, -6 -11, 9 -8 C 22 -5, 27 7, 22 17 C 16 25, -11 26, -22 10 Z" fill="url(#g1n-pigeon-grad)" stroke="var(--g1n-pigeon-deep)" stroke-width="2.2" stroke-linejoin="round"/>' +
        /* Iridescent Emerald-Violet Collar Sheen */
        '<path d="M6 -8 C16 -8, 24 -1, 22 7 C15 11, 7 8, 4 1 Z" fill="url(#g1n-pigeon-neck-grad)" opacity="0.58"/>' +
        '<path d="M2 17 C10 19, 17 15, 20 8" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.45"/>' +
        /* 3-Tier Folded Wing with 2 Dove Wingbars & Scalloped Feather Tips */
        '<g class="g1n-bird-wing">' +
        '<path d="M-17 6 C-15 -4, 3 -5, 11 3 C14 9, 6 16, -6 16 C-11 16, -14 14, -18 11 Z" fill="var(--g1n-pigeon-hi)" stroke="var(--g1n-pigeon-deep)" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<path d="M-13 9 Q-9 13 -4 11 Q1 14 6 10" fill="none" stroke="var(--g1n-pigeon-light)" stroke-width="1.6" stroke-linecap="round"/>' +
        '<path d="M-11 3.5 Q-2 1 6 5.5 M-12 8.5 Q-3 6 4 10" fill="none" stroke="var(--g1n-pigeon-deep)" stroke-width="2.2" stroke-linecap="round"/>' +
        '</g>' +
        /* Expressive Pigeon Head, Soft White Cere & Blinking Eye */
        '<g class="g1n-bird-head">' +
        '<path d="M5 -5 C7 -21, 24 -25, 27 -11 C28 -3, 21 3, 12 2 Z" fill="url(#g1n-pigeon-grad)" stroke="var(--g1n-pigeon-deep)" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M6 -2 C12 2, 20 1, 23 -4 C17 -7, 10 -6, 6 -2 Z" fill="url(#g1n-pigeon-neck-grad)" opacity="0.45"/>' +
        '<ellipse cx="24" cy="-12.5" rx="3.4" ry="2.4" fill="var(--g1n-pigeon-cere)" stroke="var(--g1n-pigeon-deep)" stroke-width="0.9"/>' +
        '<path d="M26 -13.2 L36.5 -9.5 L26 -6.4 Z" fill="var(--g1-bird-beak)" stroke="var(--g1-bird-beak-dark)" stroke-width="1.2" stroke-linejoin="round"/>' +
        '<g transform="translate(18 -13.5)"><g class="g1n-animal-blink">' +
        '<circle cx="0" cy="0" r="2.8" fill="var(--g1-ink)"/>' +
        '<circle cx="0.9" cy="-1" r="1.1" fill="#ffffff"/>' +
        '</g></g>' +
        '<ellipse cx="14.5" cy="-8.2" rx="3" ry="1.7" fill="var(--g1n-bird-blush)" opacity="0.62"/>' +
        '</g>' +
        '</g>'
      );
    }
    if (species === 'sparrow') {
      return (
        '<ellipse class="g1n-bird-shadow" cx="2" cy="33" rx="15.5" ry="3.2" fill="var(--g1n-shadow-bf)"/>' +
        '<g class="g1n-bird-motion">' +
        '<path d="M-4 22 L-4 32 M-4 32 L-9 34 M-4 32 L0 34 M6 22 L6 32 M6 32 L2 34 M6 32 L10 34" fill="none" stroke="var(--g1n-sparrow-deep)" stroke-width="2.4" stroke-linecap="round"/>' +
        '<g class="g1n-bird-tail">' +
        '<path d="M-16 6 L-37 -5 L-31 6 L-36 13 L-15 13 Z" fill="var(--g1n-sparrow-deep)"/>' +
        '<path d="M-17 9 L-33 10" stroke="var(--g1n-sparrow-light)" stroke-width="1.4" stroke-linecap="round"/>' +
        '</g>' +
        '<path d="M-20 8 C-21 -5, -4 -10, 9 -7 C21 -4, 24 8, 19 17 C13 24, -10 24, -20 8 Z" fill="url(#g1n-sparrow-grad)" stroke="var(--g1n-sparrow-deep)" stroke-width="2.2"/>' +
        '<path d="M2 5 C14 4, 21 12, 16 18 C9 23, -4 21, -7 14 C-4 9, -1 6, 2 5 Z" fill="var(--g1n-sparrow-belly)" opacity="0.92"/>' +
        '<path d="M12 -4 C17 -2, 20 2, 18 6 C14 5, 11 1, 12 -4 Z" fill="var(--g1n-sparrow-cap)" opacity="0.72"/>' +
        '<g class="g1n-bird-wing">' +
        '<path d="M-15 5 C-12 -3, 3 -3, 10 4 C12 9, 4 15, -7 14 C-13 13, -16 9, -15 5 Z" fill="var(--g1n-sparrow-light)" stroke="var(--g1n-sparrow-deep)" stroke-width="1.8"/>' +
        '<path d="M-9 4.5 Q-1 2.5 5 6.5 M-10 9 Q-2 7 3 10.5" fill="none" stroke="var(--g1n-sparrow-cap)" stroke-width="1.9" stroke-linecap="round"/>' +
        '</g>' +
        '<g class="g1n-bird-head">' +
        '<circle cx="14" cy="-10" r="11.5" fill="var(--g1n-sparrow-body)" stroke="var(--g1n-sparrow-deep)" stroke-width="2.2"/>' +
        '<ellipse cx="14.5" cy="-7" rx="6.5" ry="4.5" fill="var(--g1n-sparrow-belly)" opacity="0.75"/>' +
        '<path d="M5 -16 C9 -23, 20 -22, 24 -14 C17 -16, 10 -16, 5 -16 Z" fill="var(--g1n-sparrow-cap)"/>' +
        '<polygon points="24,-12 34.5,-8 24,-4.5" fill="var(--g1-bird-beak)" stroke="var(--g1-bird-beak-dark)" stroke-width="1.2" stroke-linejoin="round"/>' +
        '<g transform="translate(17 -11.5)"><g class="g1n-animal-blink">' +
        '<circle cx="0" cy="0" r="2.7" fill="var(--g1-ink)"/>' +
        '<circle cx="0.8" cy="-0.9" r="1" fill="#ffffff"/>' +
        '</g></g>' +
        '<ellipse cx="13.5" cy="-6.8" rx="2.9" ry="1.6" fill="var(--g1n-bird-blush)" opacity="0.65"/>' +
        '</g>' +
        '</g>'
      );
    }
    if (species === 'chick') {
      return (
        '<ellipse class="g1n-bird-shadow" cx="2" cy="35" rx="16.5" ry="3.4" fill="var(--g1n-shadow-bf)"/>' +
        '<g class="g1n-bird-motion">' +
        /* Cute Sturdier Chick Feet + Fluffy Ankle Down */
        '<path d="M-5 24 L-5 34 M-5 34 L-11 36 M-5 34 L1 36 M7 24 L7 34 M7 34 L2 36 M7 34 L12 36" fill="none" stroke="var(--g1-chick-beak)" stroke-width="2.8" stroke-linecap="round"/>' +
        '<ellipse cx="-5" cy="24" rx="4" ry="2.8" fill="var(--g1-chick-body-deep)"/>' +
        '<ellipse cx="7" cy="24" rx="4" ry="2.8" fill="var(--g1-chick-body-deep)"/>' +
        /* Fluffy Scalloped Tail Puff */
        '<g class="g1n-bird-tail">' +
        '<path d="M-15 6 Q-28 1 -23 10 Q-29 14 -17 17 Q-22 20 -13 18 Z" fill="var(--g1-chick-body-light)" stroke="var(--g1-chick-outline)" stroke-width="1.8" stroke-linejoin="round"/>' +
        '</g>' +
        /* Unified Fluffy Pear-Shaped Baby Chick Silhouette */
        '<path d="M-19 10 C-20 -3, -8 -10, 4 -9 C16 -8, 22 4, 19 15 C16 25, -14 27, -19 10 Z" fill="url(#g1n-chick-grad)" stroke="var(--g1-chick-outline)" stroke-width="2.2" stroke-linejoin="round"/>' +
        /* Cream-Butter Belly Highlight */
        '<ellipse cx="5" cy="12" rx="11" ry="9.5" fill="var(--g1-chick-belly)" opacity="0.86"/>' +
        /* Fluffy Scalloped Downy Wing */
        '<g class="g1n-bird-wing">' +
        '<path d="M-14 5 C-11 -2, 3 -1, 8 7 C9 11, 5 15, 0 14 Q-4 17 -8 14 Q-13 15 -14 10 Z" fill="var(--g1-chick-body-light)" stroke="var(--g1-chick-body-deep)" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<path d="M-9 6 Q-2 5 3 9" fill="none" stroke="var(--g1-chick-body-deep)" stroke-width="1.5" stroke-linecap="round"/>' +
        '</g>' +
        /* Fluffy Rounded Chick Head, Plume Tuft & Chirpy Beak */
        '<g class="g1n-bird-head">' +
        '<path d="M-1 -9 C-1 -24, 24 -25, 25 -9 C26 1, 15 5, 5 3 C1 2, -1 -3, -1 -9 Z" fill="url(#g1n-chick-grad)" stroke="var(--g1-chick-outline)" stroke-width="2.1"/>' +
        /* Rounded 3-Curl Soft Downy Crown Tuft */
        '<path d="M6 -20 C5 -29, 11 -31, 12 -22 C15 -29, 20 -26, 17 -19 Z" fill="var(--g1-chick-body-light)" stroke="var(--g1-chick-outline)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        /* Cheerful Open-Chirping Upper & Lower Beak */
        '<path d="M23 -12 L34 -9 L23 -6 Z" fill="var(--g1-chick-beak)" stroke="var(--g1-bird-beak-dark)" stroke-width="1.2" stroke-linejoin="round"/>' +
        '<path d="M23 -7 L31 -5 L23 -4 Z" fill="var(--g1-bird-beak-dark)"/>' +
        /* Glossy Sparkle Eye with Natural Blink */
        '<g transform="translate(15.5 -12.5)"><g class="g1n-animal-blink">' +
        '<circle cx="0" cy="0" r="3" fill="var(--g1-ink)"/>' +
        '<circle cx="1" cy="-1.1" r="1.15" fill="#ffffff"/>' +
        '<circle cx="-0.9" cy="1" r="0.55" fill="#ffffff"/>' +
        '</g></g>' +
        '<ellipse cx="11.5" cy="-6.8" rx="3.4" ry="2" fill="var(--g1n-bird-blush)" opacity="0.76"/>' +
        '</g>' +
        '</g>'
      );
    }
    /* Duck (بطة) — Seamless S-Curved Neck, White Collar, Teal Wing Speculum & Webbed Feet */
    return (
      '<ellipse class="g1n-bird-shadow" cx="0" cy="35" rx="19" ry="3.6" fill="var(--g1n-shadow-bf)"/>' +
      '<g class="g1n-bird-motion">' +
      /* Proper Wide Orange Webbed Duck Feet */
      '<path d="M-6 23 L-6 33 M6 23 L6 33" fill="none" stroke="var(--g1-bird-beak-dark)" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M-13 35 Q-6 31 1 35 Q-6 37 -13 35 Z M0 35 Q7 31 14 35 Q7 37 0 35 Z" fill="var(--g1-bird-beak)" stroke="var(--g1-bird-beak-dark)" stroke-width="1.3" stroke-linejoin="round"/>' +
      /* Cheerful Layered Tail + Curled Drake Feather */
      '<g class="g1n-bird-tail">' +
      '<path d="M-21 7 L-38 2 C-37 9, -31 14, -22 15 Z" fill="var(--g1n-duck-deep)"/>' +
      '<path d="M-23 5 C-31 -4, -23 -8, -20 -1 C-23 -3, -25 1, -21 6 Z" fill="var(--g1n-duck-deep)"/>' +
      '</g>' +
      /* Sculpted Plump Duck Body + Chestnut Breast + Smooth Taupe Belly */
      '<path d="M-24 10 C-26 -5, -6 -9, 10 -4 C22 -1, 26 9, 21 19 C14 26, -14 27, -24 10 Z" fill="url(#g1n-duck-body-grad)" stroke="var(--g1n-duck-deep)" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M4 -5 C16 -4, 24 6, 20 16 C13 21, 5 17, 3 6 Z" fill="var(--g1n-duck-chest)" opacity="0.92"/>' +
      '<path d="M-14 19 Q-2 23 11 19" fill="none" stroke="var(--g1n-duck-light)" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/>' +
      /* Sculpted Wing with Teal-Sapphire Speculum Mirror Patch */
      '<g class="g1n-bird-wing">' +
      '<path d="M-18 6 C-15 -2, 2 -2, 9 6 C11 12, 2 17, -10 16 C-16 15, -19 11, -18 6 Z" fill="var(--g1n-duck-light)" stroke="var(--g1n-duck-deep)" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M-13 9 C-9 5, -2 6, 1 11 C-3 14, -10 14, -13 9 Z" fill="var(--g1n-duck-speculum)" stroke="var(--g1n-duck-collar)" stroke-width="1.4"/>' +
      '<path d="M-4 4 Q2 5 6 9" fill="none" stroke="var(--g1n-duck-deep)" stroke-width="1.5" stroke-linecap="round"/>' +
      '</g>' +
      /* Seamless Emerald S-Neck + White Collar Ring + Sculpted Duck Head & Broad Bill */
      '<g class="g1n-bird-head">' +
      '<path d="M7 -1 C7 -8, 4 -12, 4 -16 C4 -25, 22 -26, 25 -15 C26 -8, 22 -4, 20 0 Z" fill="url(#g1n-duck-head-grad)" stroke="var(--g1-primary-depth)" stroke-width="2.1" stroke-linejoin="round"/>' +
      /* Clean Crisp White Collar Wrapping Neck Joint */
      '<path d="M6 -0.5 Q13.5 3 21 -0.5" fill="none" stroke="var(--g1n-duck-collar)" stroke-width="3.6" stroke-linecap="round"/>' +
      /* Broad Golden Duck Bill with Highlight & Smile */
      '<path d="M23 -15 L38 -12.5 Q37 -5.5 23 -8 Z" fill="var(--g1-bird-beak)" stroke="var(--g1-bird-beak-dark)" stroke-width="1.3" stroke-linejoin="round"/>' +
      '<path d="M25 -13.4 L34.5 -11.6" fill="none" stroke="var(--g1n-duck-bill-hi)" stroke-width="1.4" stroke-linecap="round"/>' +
      '<circle cx="31" cy="-12" r="0.9" fill="var(--g1-bird-beak-dark)"/>' +
      '<g transform="translate(17 -16)"><g class="g1n-animal-blink">' +
      '<circle cx="0" cy="0" r="2.8" fill="var(--g1-ink)"/>' +
      '<circle cx="0.9" cy="-1" r="1.1" fill="#ffffff"/>' +
      '</g></g>' +
      '<ellipse cx="13.8" cy="-10.2" rx="2.8" ry="1.6" fill="var(--g1n-bird-blush)" opacity="0.68"/>' +
      '</g>' +
      '</g>'
    );
  }

  const BIRD_SCENE_META = {
    houseX: 344,
    houseY: 200,
    dropCenterX: 344,
    dropCenterY: 236,
    dropRadius: 102,
    outsideScale: 1.14,
    houseScale: 0.86,
    outsideSlotsByCount: {
      1: [{ x: 118, y: 264 }],
      2: [
        { x: 82, y: 274 },
        { x: 178, y: 266 }
      ],
      3: [
        { x: 64, y: 280 },
        { x: 136, y: 218 },
        { x: 196, y: 278 }
      ]
    },
    houseSlotsByCount: {
      1: [{ x: 344, y: 256 }],
      2: [
        { x: 314, y: 256 },
        { x: 374, y: 256 }
      ],
      3: [
        { x: 312, y: 260 },
        { x: 376, y: 260 },
        { x: 344, y: 206 }
      ]
    }
  };

  function renderBirdsHouseScene(species, count, opts) {
    const houseLabel = opts && opts.houseLabel ? String(opts.houseLabel) : '؟';
    const celebrated = Boolean(opts && opts.celebrated);
    const movedIds = Array.isArray(opts && opts.movedIds) ? opts.movedIds : [];
    const pulseIdx = opts && typeof opts.pulseIdx === 'number' ? opts.pulseIdx : -1;

    const outsideSlots = BIRD_SCENE_META.outsideSlotsByCount[count] || BIRD_SCENE_META.outsideSlotsByCount[3];
    const houseSlots = BIRD_SCENE_META.houseSlotsByCount[count] || BIRD_SCENE_META.houseSlotsByCount[3];

    const birdsHtml = [];
    for (let i = 0; i < count; i += 1) {
      const birdId = 'bird-' + i;
      const movedOrderIdx = celebrated ? i : movedIds.indexOf(birdId);
      const inHouse = movedOrderIdx >= 0;
      const pos = inHouse
        ? houseSlots[movedOrderIdx] || houseSlots[0]
        : outsideSlots[i] || outsideSlots[0];
      const sc = inHouse ? BIRD_SCENE_META.houseScale : BIRD_SCENE_META.outsideScale;

      birdsHtml.push(
        '<g class="g1n-bird-item g1n-svg-hit g1n-interactive" id="g1n-' +
          birdId +
          '" data-bird-id="' +
          birdId +
          '" data-species="' +
          species +
          '" data-bird-idx="' +
          i +
          '" data-in-house="' +
          String(inHouse) +
          '" data-pulse="' +
          String(pulseIdx === i) +
          '" transform="translate(' +
          pos.x +
          ' ' +
          pos.y +
          ') scale(' +
          sc +
          ')" tabindex="' +
          (inHouse ? '-1' : '0') +
          '" role="button" aria-label="طائر ' +
          (i + 1) +
          (inHouse ? ' داخل البيت' : '، اسحبه أو المسه لنقله إلى البيت') +
          '">' +
          '<circle class="g1n-hit-ring" cx="0" cy="4" r="46" fill="transparent" stroke="transparent" stroke-width="3" opacity="0"/>' +
          '<g class="g1n-bird-body">' +
          renderBirdSprite(species) +
          '</g>' +
          '</g>'
      );
    }

    const houseBadgeFill = houseLabel === '؟' ? 'var(--g1-keyword-bg)' : 'var(--g1-success-bg)';
    const houseBadgeStroke = houseLabel === '؟' ? 'var(--g1-keyword-border)' : 'var(--g1-primary)';
    const gardenDaisies =
      renderMeadowMiniDaisy(28, 330, 0.56) +
      renderMeadowMiniDaisy(236, 338, 0.52) +
      renderMeadowMiniDaisy(432, 330, 0.56);

    return (
      '<svg class="g1n-svg" id="g1n-birds-svg" viewBox="0 0 460 360" preserveAspectRatio="xMidYMid meet" role="group" aria-label="مشهد الطيور بجانب بيتها">' +
      '<defs>' +
      '<linearGradient id="g1n-birds-sky-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1-art-sky-top)"/>' +
      '<stop offset="68%" stop-color="var(--g1-art-sky-mid)"/>' +
      '<stop offset="100%" stop-color="var(--g1-art-sky-bot)"/>' +
      '</linearGradient>' +
      '<linearGradient id="g1n-birds-grass-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1-art-grass-top)"/>' +
      '<stop offset="100%" stop-color="var(--g1-art-grass-bot)"/>' +
      '</linearGradient>' +
      '<linearGradient id="g1n-pigeon-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1n-pigeon-hi)"/>' +
      '<stop offset="58%" stop-color="var(--g1n-pigeon-body)"/>' +
      '<stop offset="100%" stop-color="var(--g1n-pigeon-deep)"/>' +
      '</linearGradient>' +
      '<linearGradient id="g1n-pigeon-neck-grad" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1n-pigeon-neck)"/>' +
      '<stop offset="100%" stop-color="var(--g1n-pigeon-irid)"/>' +
      '</linearGradient>' +
      '<linearGradient id="g1n-sparrow-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1n-sparrow-light)"/>' +
      '<stop offset="65%" stop-color="var(--g1n-sparrow-body)"/>' +
      '<stop offset="100%" stop-color="var(--g1n-sparrow-deep)"/>' +
      '</linearGradient>' +
      '<linearGradient id="g1n-chick-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1-chick-body-light)"/>' +
      '<stop offset="70%" stop-color="var(--g1-chick-body)"/>' +
      '<stop offset="100%" stop-color="var(--g1-chick-body-deep)"/>' +
      '</linearGradient>' +
      '<linearGradient id="g1n-duck-head-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1n-duck-head-hi)"/>' +
      '<stop offset="100%" stop-color="var(--g1n-duck-head)"/>' +
      '</linearGradient>' +
      '<linearGradient id="g1n-duck-body-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1n-duck-light)"/>' +
      '<stop offset="65%" stop-color="var(--g1n-duck-body)"/>' +
      '<stop offset="100%" stop-color="var(--g1n-duck-deep)"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<rect x="-700" y="-500" width="1900" height="1400" fill="url(#g1n-birds-sky-grad)"/>' +
      '<circle cx="90" cy="54" r="26" fill="var(--g1-art-sun-halo)" opacity="0.86"/>' +
      '<circle cx="90" cy="54" r="16" fill="var(--g1-art-sun-core)"/>' +
      '<g class="g1n-cloud-drift" fill="var(--g1-art-cloud)" opacity="0.9">' +
      '<ellipse cx="220" cy="52" rx="34" ry="13"/><ellipse cx="246" cy="56" rx="22" ry="10"/><ellipse cx="196" cy="56" rx="18" ry="9"/>' +
      '<ellipse cx="364" cy="64" rx="26" ry="10"/><ellipse cx="386" cy="67" rx="16" ry="8"/>' +
      '</g>' +
      '<path d="M -700 242 Q -100 208 220 228 T 1300 218 L 1300 1200 L -700 1200 Z" fill="var(--g1-art-hill-far)"/>' +
      '<path d="M -700 258 Q 140 232 340 252 T 1300 242 L 1300 1200 L -700 1200 Z" fill="url(#g1n-birds-grass-grad)"/>' +
      '<g fill="none" stroke="var(--g1-art-grass-tuft)" stroke-width="2.4" stroke-linecap="round" opacity="0.52" aria-hidden="true">' +
      '<path d="M 42 336 Q 38 326 32 321 M 42 336 Q 48 326 52 321"/>' +
      '<path d="M 244 342 Q 240 332 234 327 M 244 342 Q 250 332 254 327"/>' +
      '<path d="M 420 336 Q 416 326 410 321 M 420 336 Q 426 326 430 321"/>' +
      '</g>' +
      gardenDaisies +
      /* Cozy Open-Front Birdhouse with wooden perch & warm straw nest */
      '<g class="g1n-birdhouse-drop g1n-svg-hit g1n-interactive" id="g1n-birdhouse-drop" transform="translate(' +
      BIRD_SCENE_META.houseX +
      ' ' +
      BIRD_SCENE_META.houseY +
      ')" tabindex="0" role="button" aria-label="بيت الطيور لنقل الطيور إليه">' +
      '<rect class="g1n-house-halo" x="-86" y="-88" width="172" height="190" rx="26" fill="var(--g1n-daisy-halo)" stroke="var(--g1-primary-border)" stroke-width="2.6" stroke-dasharray="7 5" opacity="0"/>' +
      '<circle class="g1n-hit-ring" cx="0" cy="24" r="78" fill="transparent" stroke="transparent" stroke-width="3" opacity="0"/>' +
      '<g class="g1n-house-frame">' +
      /* Outer house timber body */
      '<rect x="-72" y="-26" width="144" height="118" rx="12" fill="var(--g1n-house-wall)" stroke="var(--g1n-house-door)" stroke-width="2.6"/>' +
      /* Open cozy room archway */
      '<path d="M -60 90 L -60 8 A 60 36 0 0 1 60 8 L 60 90 Z" fill="var(--g1n-house-interior)" stroke="var(--g1n-house-door)" stroke-width="2.2"/>' +
      '<path d="M -56 32 L 56 32 M -56 58 L 56 58" stroke="var(--g1n-house-interior-deep)" stroke-width="1.4" opacity="0.65"/>' +
      /* Upper wooden perch shelf for 3rd bird */
      '<rect x="-34" y="34" width="68" height="7" rx="3.5" fill="var(--g1n-house-perch)" stroke="var(--g1n-house-door)" stroke-width="1.2"/>' +
      /* Warm golden straw nest at bottom */
      '<ellipse cx="0" cy="83" rx="54" ry="11" fill="var(--g1n-house-straw)" stroke="var(--g1n-house-straw-deep)" stroke-width="1.8"/>' +
      '<path d="M -40 82 Q -22 76 -4 83 M 6 83 Q 24 76 42 82" fill="none" stroke="var(--g1n-house-straw-deep)" stroke-width="1.5" stroke-linecap="round"/>' +
      /* Sloped terracotta roof & gable number sign */
      '<polygon points="-84,-22 0,-86 84,-22" fill="var(--g1n-house-roof)" stroke="var(--g1n-house-roof-deep)" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<circle cx="0" cy="-48" r="21" fill="' +
      houseBadgeFill +
      '" stroke="' +
      houseBadgeStroke +
      '" stroke-width="2.8"/>' +
      '<text x="0" y="-40" text-anchor="middle" font-family="var(--g1-font-num)" font-size="24" font-weight="900" fill="var(--g1-ink)">' +
      houseLabel +
      '</text>' +
      '</g>' +
      '</g>' +
      birdsHtml.join('') +
      '</svg>'
    );
  }

  /* ========================================================================
     5. Stamp Icons & Interactive Basket Scene (Screens 12-14 — ZERO Emoji)
     ======================================================================== */
  function renderItemArtworkInner(kind) {
    if (kind === 'star') {
      return (
        '<polygon points="0,-17 4.8,-6.2 16.4,-4.6 8,3.4 10.2,15 0,9.4 -10.2,15 -8,3.4 -16.4,-4.6 -4.8,-6.2" fill="var(--g1n-stamp-star)" stroke="var(--g1n-stamp-star-deep)" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<polygon points="0,-13.5 3,-5.8 -4.5,-2.5" fill="var(--g1n-daisy-center-hi)" opacity="0.72"/>'
      );
    }
    if (kind === 'apple') {
      return (
        '<path d="M0 -8 C-9 -12, -16 -5, -14.5 5 C-13 14, -5.5 18, 0 16 C5.5 18, 13 14, 14.5 5 C16 -5, 9 -12, 0 -8 Z" fill="var(--g1n-stamp-apple)" stroke="var(--g1n-stamp-apple-deep)" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<ellipse cx="-5.5" cy="-1.5" rx="3.2" ry="5.5" transform="rotate(-18 -5.5 -1.5)" fill="var(--g1n-butterfly-red-hi)" opacity="0.58"/>' +
        '<path d="M0 -8 Q1.5 -14 4.5 -16.5" fill="none" stroke="var(--g1n-house-door)" stroke-width="2.6" stroke-linecap="round"/>' +
        '<ellipse cx="6.5" cy="-12.5" rx="5.2" ry="2.6" transform="rotate(-24 6.5 -12.5)" fill="var(--g1-art-leaf-mid)" stroke="var(--g1-art-leaf-dark)" stroke-width="1"/>'
      );
    }
    /* Flower item */
    return (
      '<circle cx="0" cy="-10" r="6" fill="var(--g1-flower-petal)" stroke="var(--g1-flower-stroke)" stroke-width="1.6"/>' +
      '<circle cx="9.2" cy="-3.2" r="6" fill="var(--g1-flower-petal)" stroke="var(--g1-flower-stroke)" stroke-width="1.6"/>' +
      '<circle cx="5.8" cy="8.2" r="6" fill="var(--g1-flower-petal)" stroke="var(--g1-flower-stroke)" stroke-width="1.6"/>' +
      '<circle cx="-5.8" cy="8.2" r="6" fill="var(--g1-flower-petal)" stroke="var(--g1-flower-stroke)" stroke-width="1.6"/>' +
      '<circle cx="-9.2" cy="-3.2" r="6" fill="var(--g1-flower-petal)" stroke="var(--g1-flower-stroke)" stroke-width="1.6"/>' +
      '<circle cx="0" cy="0" r="6.4" fill="var(--g1-flower-center)" stroke="var(--g1n-daisy-center-deep)" stroke-width="1.6"/>' +
      '<circle cx="-1.8" cy="-1.8" r="2" fill="var(--g1n-daisy-center-hi)" opacity="0.72"/>'
    );
  }

  function renderStampSVG(kind, size) {
    const s = size || 32;
    return (
      '<svg viewBox="-21 -21 42 42" width="' +
      s +
      '" height="' +
      s +
      '" aria-hidden="true">' +
      renderItemArtworkInner(kind) +
      '</svg>'
    );
  }

  const BASKET_SCENE_META = {
    viewBoxW: 460,
    viewBoxH: 320,
    trayCount: 5,
    trayY: 60,
    traySlots: [76, 153, 230, 307, 384],
    trayScale: 1.18,
    basketScale: 1.26,
    basketX: 230,
    basketPivotY: 254,
    leftWall: 124,
    rightWall: 336,
    mouthY: 196,
    dropRect: { minX: 78, maxX: 382, minY: 126, maxY: 312 },
    bowlFloorY(x) {
      const t = Math.max(-1, Math.min(1, (x - 230) / 106));
      return 202 - 14 * (t * t);
    }
  };

  function renderNumberBasketScene(opts) {
    const target = Number(opts && opts.target) || 1;
    const activeStamp = (opts && opts.activeStamp) || 'flower';
    const usedSlots = new Set(Array.isArray(opts && opts.usedSlots) ? opts.usedSlots : []);
    const solved = Boolean(opts && opts.solved);

    const trayItemsHtml = BASKET_SCENE_META.traySlots
      .map((sx, idx) => {
        const isUsed = usedSlots.has(idx);
        return (
          '<g class="g1n-tray-item g1n-svg-hit g1n-interactive" id="g1n-tray-item-' +
          idx +
          '" data-tray-slot="' +
          idx +
          '" data-used="' +
          String(isUsed) +
          '" data-selected="false" data-dragging="false" transform="translate(' +
          sx +
          ' ' +
          BASKET_SCENE_META.trayY +
          ') scale(' +
          BASKET_SCENE_META.trayScale +
          ')" tabindex="' +
          (isUsed || solved ? '-1' : '0') +
          '" role="button" aria-label="غرض ' +
          (idx + 1) +
          (isUsed ? ' داخل السلة' : '، اسحبه إلى السلة أو المسه') +
          '">' +
          '<circle class="g1n-tray-slot-ghost" cx="0" cy="0" r="19" fill="var(--g1n-shelf-slot)" stroke="var(--g1n-shelf-edge)" stroke-width="1.4" stroke-dasharray="4 3"/>' +
          '<circle class="g1n-hit-ring" cx="0" cy="0" r="30" fill="transparent" stroke="transparent" stroke-width="3" opacity="0"/>' +
          '<g class="g1n-tray-art">' +
          '<ellipse class="g1n-tray-shadow" cx="0" cy="18" rx="14" ry="3.2" fill="var(--g1n-shadow-bf)"/>' +
          renderItemArtworkInner(activeStamp) +
          '</g>' +
          '</g>'
        );
      })
      .join('');

    const badgeFill = solved ? 'var(--g1-success-bg)' : 'var(--g1n-table-head-bg)';
    const badgeStroke = solved ? 'var(--g1-primary)' : 'var(--g1n-table-head-border)';

    return (
      '<svg class="g1n-svg" id="g1n-basket-svg" viewBox="0 0 460 320" preserveAspectRatio="xMidYMid meet" role="group" aria-label="رف الأغراض وسلة التمثيل للعدد ' +
      target +
      '">' +
      '<defs>' +
      '<linearGradient id="g1n-basket-bg-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1n-table-active-bg)"/>' +
      '<stop offset="100%" stop-color="var(--g1n-table-cell-bg)"/>' +
      '</linearGradient>' +
      '<linearGradient id="g1n-basket-wicker-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1n-basket-wicker-hi)"/>' +
      '<stop offset="55%" stop-color="var(--g1n-basket-wicker)"/>' +
      '<stop offset="100%" stop-color="var(--g1n-basket-wicker-deep)"/>' +
      '</linearGradient>' +
      '<linearGradient id="g1n-basket-inside-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1n-basket-inside)"/>' +
      '<stop offset="100%" stop-color="var(--g1n-basket-inside-deep)"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<rect x="-700" y="-500" width="1900" height="1400" fill="url(#g1n-basket-bg-grad)"/>' +
      /* Wooden Shelf / Supply Platter at Top */
      '<rect x="24" y="16" width="412" height="86" rx="22" fill="var(--g1n-shelf-bg)" stroke="var(--g1n-shelf-edge)" stroke-width="2.6"/>' +
      '<rect x="34" y="24" width="392" height="70" rx="16" fill="var(--g1-surface)" opacity="0.52"/>' +
      trayItemsHtml +
      /* Subtle Curved Guide Hint between Shelf and Basket */
      '<path d="M 230 110 L 230 132 M 223 125 L 230 133 L 237 125" fill="none" stroke="var(--g1-primary-border)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.52"/>' +
      /* Interactive Spring-Mounted Woven Basket (#g1n-basket-drop) */
      '<g class="g1n-basket-drop g1n-svg-hit g1n-interactive" id="g1n-basket-drop" data-hover="false" data-ready="false" tabindex="0" role="button" aria-label="سلة العدد ' +
      target +
      '، اسحب الأغراض وضعها هنا">' +
      '<rect x="86" y="138" width="288" height="166" rx="28" fill="transparent"/>' +
      '<rect class="g1n-hit-ring" x="82" y="134" width="296" height="174" rx="32" fill="transparent" stroke="transparent" stroke-width="3" opacity="0" pointer-events="none"/>' +
      '<ellipse class="g1n-basket-floor-shadow" cx="230" cy="298" rx="116" ry="12" fill="var(--g1n-shadow-bf)" pointer-events="none"/>' +
      '<rect class="g1n-basket-halo" x="86" y="152" width="288" height="148" rx="34" fill="var(--g1n-daisy-halo)" stroke="var(--g1-primary-border)" stroke-width="2.6" stroke-dasharray="8 6" opacity="0" pointer-events="none"/>' +
      '<g id="g1n-basket-spring">' +
      /* Woven Carrying Handle Arch (behind items) */
      '<path d="M 118 206 C 118 122, 342 122, 342 206" fill="none" stroke="var(--g1n-basket-handle)" stroke-width="11" stroke-linecap="round" pointer-events="none"/>' +
      '<path d="M 118 206 C 118 122, 342 122, 342 206" fill="none" stroke="var(--g1n-basket-wicker-hi)" stroke-width="4" stroke-linecap="round" stroke-dasharray="10 8" opacity="0.72" pointer-events="none"/>' +
      /* Back Basket Interior Wall (items sit clearly in front of this!) */
      '<g id="g1n-basket-back">' +
      '<path d="M 96 208 Q 230 168 364 208 L 340 280 Q 230 296 120 280 Z" fill="url(#g1n-basket-inside-grad)" stroke="var(--g1n-basket-wicker-deep)" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M 100 208 Q 230 172 360 208" fill="none" stroke="var(--g1n-basket-rim)" stroke-width="6" stroke-linecap="round"/>' +
      '</g>' +
      /* Physics Objects Layer (rendered INSIDE basket mouth, always directly tappable!) */
      '<g id="g1n-basket-items-layer"></g>' +
      /* Splash Ripple Group on Impact */
      '<g id="g1n-basket-splash-layer" pointer-events="none"></g>' +
      /* Front Woven Basket Body & Low Curved Front Rim (non-blocking pointer-events!) */
      '<g id="g1n-basket-front" pointer-events="none">' +
      '<path d="M 96 208 Q 230 238 364 208 L 340 282 Q 230 302 120 282 Z" fill="url(#g1n-basket-wicker-grad)" stroke="var(--g1n-basket-wicker-deep)" stroke-width="2.6" stroke-linejoin="round"/>' +
      /* Woven Texture Strands */
      '<path d="M 110 236 Q 230 256 350 236 M 115 260 Q 230 278 345 260" fill="none" stroke="var(--g1n-basket-wicker-deep)" stroke-width="2" opacity="0.48"/>' +
      '<path d="M 142 220 L 152 284 M 184 228 L 190 290 M 230 230 L 230 292 M 276 228 L 270 290 M 318 220 L 308 284" fill="none" stroke="var(--g1n-basket-wicker-deep)" stroke-width="2" opacity="0.4"/>' +
      /* Scalloped Braid Top Front Rim */
      '<path d="M 94 208 Q 230 239 366 208" fill="none" stroke="var(--g1n-basket-wicker-deep)" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="M 94 208 Q 230 239 366 208" fill="none" stroke="var(--g1n-basket-wicker-hi)" stroke-width="6.2" stroke-linecap="round" stroke-dasharray="10 7"/>' +
      /* Target Number Plaque on Basket Front */
      '<circle cx="230" cy="261" r="21" fill="' +
      badgeFill +
      '" stroke="' +
      badgeStroke +
      '" stroke-width="3"/>' +
      '<text id="g1n-basket-badge-text" x="230" y="269" text-anchor="middle" font-family="var(--g1-font-num)" font-size="25" font-weight="900" fill="var(--g1-ink)">' +
      target +
      '</text>' +
      '</g>' +
      '</g>' +
      '</g>' +
      /* Floating Drag Layer (renders above tray and basket) */
      '<g id="g1n-basket-drag-layer"></g>' +
      '</svg>'
    );
  }

  /* ========================================================================
     6. Hospitality Tray & Spoons (Screen 15 — النشاط المنزلي, p. 11)
     Multiple distinct spatial arrangements for conservation-of-number test!
     ======================================================================== */
  const SPOON_LAYOUTS = {
    1: [
      [{ x: 230, y: 174, rot: 0 }],
      [{ x: 136, y: 162, rot: -28 }],
      [{ x: 326, y: 182, rot: 34 }]
    ],
    2: [
      [
        { x: 175, y: 174, rot: 0 },
        { x: 285, y: 174, rot: 0 }
      ],
      [
        { x: 126, y: 148, rot: -22 },
        { x: 334, y: 196, rot: 26 }
      ],
      [
        { x: 230, y: 126, rot: 88 },
        { x: 230, y: 222, rot: -88 }
      ]
    ],
    3: [
      [
        { x: 132, y: 174, rot: 0 },
        { x: 230, y: 174, rot: 0 },
        { x: 328, y: 174, rot: 0 }
      ],
      [
        { x: 122, y: 204, rot: -26 },
        { x: 230, y: 134, rot: 10 },
        { x: 338, y: 202, rot: 28 }
      ],
      [
        { x: 152, y: 136, rot: 84 },
        { x: 312, y: 142, rot: -40 },
        { x: 226, y: 226, rot: 14 }
      ]
    ]
  };

  const SPOON_TRAY_META = {
    viewBoxW: 460,
    viewBoxH: 350,
    bounds: { minX: 90, maxX: 370, minY: 96, maxY: 254 },
    spoonScale: 1.18,
    layouts: SPOON_LAYOUTS
  };

  function renderSpoonSprite() {
    return (
      '<ellipse class="g1n-spoon-shadow" cx="3" cy="6" rx="14" ry="44" fill="var(--g1n-shadow-bf)"/>' +
      '<g class="g1n-spoon-art">' +
      '<ellipse cx="0" cy="-32" rx="14.5" ry="20.5" fill="url(#g1n-spoon-bowl-grad)" stroke="var(--g1n-spoon-edge)" stroke-width="2.4"/>' +
      '<ellipse cx="-2.5" cy="-33" rx="8.5" ry="13.5" fill="var(--g1n-spoon-deep)" opacity="0.28"/>' +
      '<ellipse cx="-4.5" cy="-36" rx="4.2" ry="9" transform="rotate(-8 -4.5 -36)" fill="var(--g1n-spoon-shine)" opacity="0.9"/>' +
      '<path d="M-4 -12 L-5.2 44 A5.2 5.2 0 0 0 5.2 44 L4 -12 Z" fill="url(#g1n-spoon-bowl-grad)" stroke="var(--g1n-spoon-edge)" stroke-width="2.3" stroke-linejoin="round"/>' +
      '<line x1="-1.2" y1="-6" x2="-1.5" y2="41" stroke="var(--g1n-spoon-shine)" stroke-width="1.8" stroke-linecap="round" opacity="0.82"/>' +
      '</g>'
    );
  }

  function renderSpoonTrayScene(count, layoutIdx, tappedOrder) {
    const variants = SPOON_LAYOUTS[count] || SPOON_LAYOUTS[1];
    const coords = variants[layoutIdx % variants.length];
    const orderList = Array.isArray(tappedOrder) ? tappedOrder : [];
    const spoonsHtml = coords
      .map((pt, i) => {
        const tapPos = orderList.indexOf(i);
        const orderNum = tapPos >= 0 ? tapPos + 1 : 0;
        return (
          '<g class="g1n-spoon-item g1n-svg-hit g1n-interactive" id="g1n-spoon-' +
          i +
          '" data-spoon-idx="' +
          i +
          '" data-counted="' +
          String(orderNum > 0) +
          '" data-dragging="false" transform="translate(' +
          pt.x +
          ' ' +
          pt.y +
          ') scale(' +
          SPOON_TRAY_META.spoonScale +
          ') rotate(' +
          pt.rot +
          ')" tabindex="0" role="button" aria-label="ملعقة ' +
          (i + 1) +
          (orderNum > 0 ? '، تم عدّها ' + orderNum : '، اسحبها أو المسها') +
          '">' +
          '<circle class="g1n-hit-ring" cx="0" cy="0" r="46" fill="transparent" stroke="transparent" stroke-width="3" opacity="0"/>' +
          renderSpoonSprite() +
          '<g class="g1n-spoon-badge" transform="rotate(' +
          -pt.rot +
          ')" opacity="' +
          (orderNum > 0 ? '1' : '0') +
          '">' +
          '<circle cx="0" cy="-4" r="12.5" fill="var(--g1-primary)" stroke="var(--g1-surface)" stroke-width="2.4"/>' +
          '<text class="g1n-spoon-badge-txt" x="0" y="1" text-anchor="middle" font-family="var(--g1-font-num)" font-size="14" font-weight="900" fill="var(--g1-ink-on-primary)">' +
          (orderNum > 0 ? String(orderNum) : '') +
          '</text>' +
          '</g>' +
          '</g>'
        );
      })
      .join('');

    return (
      '<svg class="g1n-svg" id="g1n-tray-svg" viewBox="0 0 460 350" preserveAspectRatio="xMidYMid meet" role="group" aria-label="صينية ضيافة تحتوي على ملاعق">' +
      '<defs>' +
      '<linearGradient id="g1n-spoon-bowl-grad" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1n-spoon-shine)"/>' +
      '<stop offset="52%" stop-color="var(--g1n-spoon-metal)"/>' +
      '<stop offset="100%" stop-color="var(--g1n-spoon-deep)"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<rect x="-700" y="-500" width="1900" height="1400" fill="var(--g1-canvas)"/>' +
      '<ellipse cx="230" cy="316" rx="196" ry="16" fill="var(--g1n-shadow-bf)"/>' +
      '<rect x="30" y="38" width="400" height="274" rx="34" fill="var(--g1n-tray-wood)" stroke="var(--g1n-tray-border)" stroke-width="3"/>' +
      '<rect x="50" y="58" width="360" height="234" rx="22" fill="var(--g1n-tray-inner)" stroke="var(--g1n-tray-border)" stroke-width="2"/>' +
      '<rect x="64" y="70" width="332" height="210" rx="16" fill="var(--g1n-tray-cloth)" stroke="var(--g1n-tray-hem)" stroke-width="1.6" stroke-dasharray="6 5" opacity="0.86"/>' +
      '<rect x="14" y="136" width="18" height="78" rx="9" fill="var(--g1n-tray-border)"/>' +
      '<rect x="428" y="136" width="18" height="78" rx="9" fill="var(--g1n-tray-border)"/>' +
      '<g id="g1n-tray-ripple-layer" pointer-events="none"></g>' +
      '<g id="g1n-tray-spoon-layer">' +
      spoonsHtml +
      '</g>' +
      '</svg>'
    );
  }

  global.G1N123Art = {
    DIGIT_PATHS,
    CORD_META,
    BIRD_SCENE_META,
    BASKET_SCENE_META,
    SPOON_TRAY_META,
    MEADOW_BUTTERFLIES,
    MEADOW_FLOWERS,
    computeEquilibriumCordNodes,
    buildCordSplinePath,
    getCordHoleGeometry,
    renderTextbookNumeralSVG,
    renderButterflyMeadowScene,
    renderShellNecklaceScene,
    renderAntMascotSVG,
    renderBirdsHouseScene,
    renderItemArtworkInner,
    renderStampSVG,
    renderNumberBasketScene,
    renderSpoonTrayScene
  };
})(window);
