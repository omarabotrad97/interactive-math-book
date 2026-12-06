/* ==========================================================================
   Lesson 3 Visual Assets (Procedural Crisp Storybook SVGs): الأعداد: 4، 5
   - Meadow Garden & Glazed Ceramic Vase (4 Yellow & 5 Red Flowers — S1-S2)
   - Toy Cars Road & Numbered Stalls (4 Cars: Red, Yellow, Blue, Orange — S3)
   - Plush Teddy Bears & Star Picnic Rug (5 Bears in 1-2-2 Layout — S4)
   - Wooden Orchard Harvest Crate & Fruits (Strawberries 4, Pineapples 5, Grapes 4 — S6-S8)
   - Problem Solving: 5 Spiral Notebook Sheets & Orchard Green Apples (S9)
   - Home Activity: Supply Shelf & 2D Family Tray (Set 4 & Set 5 — S10-S11)
   NOTE: Reuses G1N123Art.DIGIT_PATHS, renderTextbookNumeralSVG, renderAntMascotSVG.
   ========================================================================== */

(function attachG1N45Art(global) {
  const VASE_SCENE_META = {
    viewBoxW: 460,
    viewBoxH: 320,
    vaseDropCenter: { x: 356, y: 174 },
    vaseRadius: 72,
    vaseSlots: {
      4: [
        { x: 320, y: 112, tilt: -22 },
        { x: 344, y: 98, tilt: -7 },
        { x: 369, y: 98, tilt: 8 },
        { x: 392, y: 113, tilt: 22 }
      ],
      5: [
        { x: 315, y: 118, tilt: -26 },
        { x: 336, y: 100, tilt: -12 },
        { x: 356, y: 92, tilt: 0 },
        { x: 376, y: 100, tilt: 12 },
        { x: 397, y: 118, tilt: 26 }
      ]
    }
  };

  /* 4 yellow flowers + 5 red flowers matching textbook p.12 meadow counts */
  const MEADOW_FLOWERS_POOL = [
    { id: 'y0', color: 'yellow', x: 54, y: 196, scale: 1.04, stemH: 52, delay: '0ms' },
    { id: 'r0', color: 'red', x: 102, y: 152, scale: 0.98, stemH: 48, delay: '-420ms' },
    { id: 'y1', color: 'yellow', x: 146, y: 214, scale: 1.0, stemH: 48, delay: '-840ms' },
    { id: 'r1', color: 'red', x: 192, y: 146, scale: 1.02, stemH: 52, delay: '-1180ms' },
    { id: 'r2', color: 'red', x: 66, y: 262, scale: 0.96, stemH: 42, delay: '-1560ms' },
    { id: 'y2', color: 'yellow', x: 186, y: 258, scale: 1.04, stemH: 42, delay: '-1920ms' },
    { id: 'r3', color: 'red', x: 236, y: 202, scale: 1.0, stemH: 46, delay: '-2240ms' },
    { id: 'y3', color: 'yellow', x: 132, y: 110, scale: 0.96, stemH: 44, delay: '-2600ms' },
    { id: 'r4', color: 'red', x: 244, y: 264, scale: 0.95, stemH: 38, delay: '-2950ms' }
  ];

  function renderMeadowFlowerHead(color, showStem, stemH) {
    const stemPart = showStem
      ? '<path d="M0 0 Q-3 ' + Math.round((stemH || 46) * 0.5) + ' 0 ' + (stemH || 46) + '" fill="none" stroke="var(--g1-art-grass-tuft)" stroke-width="4.2" stroke-linecap="round"/>' +
        '<path d="M0 ' + Math.round((stemH || 46) * 0.55) + ' Q-16 ' + Math.round((stemH || 46) * 0.38) + ' -20 ' + Math.round((stemH || 46) * 0.56) + ' Q-10 ' + Math.round((stemH || 46) * 0.7) + ' 0 ' + Math.round((stemH || 46) * 0.62) + ' Z" fill="var(--g1n3-leaf-green)"/>' +
        '<path d="M0 ' + Math.round((stemH || 46) * 0.45) + ' Q15 ' + Math.round((stemH || 46) * 0.28) + ' 19 ' + Math.round((stemH || 46) * 0.46) + ' Q9 ' + Math.round((stemH || 46) * 0.6) + ' 0 ' + Math.round((stemH || 46) * 0.52) + ' Z" fill="var(--g1n3-leaf-green)"/>'
      : '';

    if (color === 'yellow') {
      const petals = [0, 45, 90, 135, 180, 225, 270, 315]
        .map(
          (deg) =>
            '<ellipse cx="0" cy="-14" rx="7.2" ry="12.5" transform="rotate(' +
            deg +
            ')" fill="var(--g1n3-fl-yellow-petal)" stroke="var(--g1n3-fl-yellow-deep)" stroke-width="1.4"/>'
        )
        .join('');
      return (
        stemPart +
        '<g>' +
        petals +
        '<circle cx="0" cy="0" r="8.5" fill="var(--g1n3-fl-yellow-core)" stroke="var(--g1n3-fl-yellow-deep)" stroke-width="1.6"/>' +
        '<circle cx="-2.5" cy="-2.5" r="3" fill="var(--g1n3-fl-yellow-hi)" opacity="0.88"/>' +
        '</g>'
      );
    }

    const redPetals = [0, 72, 144, 216, 288]
      .map(
        (deg) =>
          '<path d="M0 -4 C-11 -10 -12 -25 0 -27 C12 -25 11 -10 0 -4 Z" transform="rotate(' +
          deg +
          ')" fill="var(--g1n3-fl-red-petal)" stroke="var(--g1n3-fl-red-deep)" stroke-width="1.5"/>'
      )
      .join('');
    return (
      stemPart +
      '<g>' +
      redPetals +
      '<circle cx="0" cy="0" r="7.5" fill="var(--g1n3-fl-red-core)"/>' +
      '<circle cx="-2.4" cy="-2" r="1.4" fill="var(--g1n3-fl-red-dot)"/>' +
      '<circle cx="2.5" cy="-1.4" r="1.4" fill="var(--g1n3-fl-red-dot)"/>' +
      '<circle cx="0" cy="2.6" r="1.4" fill="var(--g1n3-fl-red-dot)"/>' +
      '<path d="M-4 -14 Q0 -21 4 -14" fill="none" stroke="var(--g1n3-fl-red-hi)" stroke-width="1.8" stroke-linecap="round" opacity="0.78"/>' +
      '</g>'
    );
  }

  function renderFlowersVaseScene(targetColor, targetCount, placedIds, selectedId) {
    const placedSet = new Set(placedIds || []);
    const placedCount = placedSet.size;
    const isComplete = placedCount >= targetCount;
    const slots = VASE_SCENE_META.vaseSlots[targetCount] || VASE_SCENE_META.vaseSlots[4];

    const vaseFlowersHtml = (placedIds || [])
      .map((fid, slotIdx) => {
        const meta = MEADOW_FLOWERS_POOL.find((f) => f.id === fid);
        const slot = slots[slotIdx] || slots[slots.length - 1];
        if (!meta) return '';
        const flowerLabel = meta.color === 'yellow' ? 'زهرة صفراء في المزهرية' : 'زهرة حمراء في المزهرية';
        return (
          '<g class="g1n3-flower-item g1n-svg-hit g1n-interactive" data-flower-id="' +
          fid +
          '" data-flower-color="' +
          meta.color +
          '" data-picked="true" data-slot="' +
          slotIdx +
          '" transform="translate(' +
          slot.x +
          ' ' +
          slot.y +
          ') rotate(' +
          slot.tilt +
          ') scale(0.95)" tabindex="0" role="button" aria-label="' +
          flowerLabel +
          '، اسحبها أو المسها لإرجاعها">' +
          '<circle class="g1n-hit-ring" cx="0" cy="0" r="38" fill="transparent" stroke="transparent" stroke-width="2.5" opacity="0"/>' +
          '<path d="M0 4 Q2 32 10 66" fill="none" stroke="var(--g1-art-grass-tuft)" stroke-width="4" stroke-linecap="round"/>' +
          '<g class="g1n3-flower-motion">' +
          renderMeadowFlowerHead(meta.color, false, 0) +
          '</g>' +
          '</g>'
        );
      })
      .join('');

    const meadowHtml = MEADOW_FLOWERS_POOL.map((f) => {
      if (placedSet.has(f.id)) return '';
      const isSel = selectedId === f.id;
      const arColor = f.color === 'yellow' ? 'زهرة صفراء' : 'زهرة حمراء';
      return (
        '<g class="g1n3-flower-item g1n-svg-hit g1n-interactive" id="g1n3-fl-' +
        f.id +
        '" data-flower-id="' +
        f.id +
        '" data-flower-color="' +
        f.color +
        '" data-picked="false" data-selected="' +
        String(isSel) +
        '" data-origin-x="' +
        f.x +
        '" data-origin-y="' +
        f.y +
        '" transform="translate(' +
        f.x +
        ' ' +
        f.y +
        ') scale(' +
        f.scale +
        ')" tabindex="0" role="button" aria-label="' +
        arColor +
        '، انقلها إلى المزهرية">' +
        '<circle class="g1n-hit-ring" cx="0" cy="6" r="44" fill="transparent" stroke="transparent" stroke-width="3" opacity="0"/>' +
        '<ellipse cx="0" cy="' +
        (f.stemH + 2) +
        '" rx="18" ry="6" fill="var(--g1n-shadow-bf)"/>' +
        '<g class="g1n3-flower-motion" style="animation-delay:' +
        f.delay +
        '">' +
        renderMeadowFlowerHead(f.color, true, f.stemH) +
        '</g>' +
        '</g>'
      );
    }).join('');

    const badgeTxt = placedCount > 0 ? String(placedCount) : '؟';
    return (
      '<svg class="g1n-svg" id="g1n3-vase-svg" viewBox="0 0 460 320" preserveAspectRatio="xMidYMid meet" role="group" aria-label="حديقة الأزهار والمزهرية">' +
      '<defs>' +
      '<linearGradient id="g1n3-sky-g" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1-art-sky-top)"/>' +
      '<stop offset="65%" stop-color="var(--g1-art-sky-mid)"/>' +
      '<stop offset="100%" stop-color="var(--g1-art-sky-bot)"/>' +
      '</linearGradient>' +
      '<linearGradient id="g1n3-grass-g" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--g1-art-grass-top)"/>' +
      '<stop offset="100%" stop-color="var(--g1-art-grass-bot)"/>' +
      '</linearGradient>' +
      '<linearGradient id="g1n3-vase-g" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0%" stop-color="var(--g1n3-vase-hi)"/>' +
      '<stop offset="48%" stop-color="var(--g1n3-vase-body)"/>' +
      '<stop offset="100%" stop-color="var(--g1n3-vase-deep)"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<rect x="-700" y="-400" width="1900" height="1200" fill="url(#g1n3-sky-g)"/>' +
      '<circle cx="388" cy="48" r="28" fill="var(--g1-art-sun-halo)" opacity="0.88"/>' +
      '<circle cx="388" cy="48" r="17" fill="var(--g1-art-sun-core)"/>' +
      '<g class="g1n-cloud-drift" opacity="0.92">' +
      '<ellipse cx="92" cy="46" rx="34" ry="15" fill="var(--g1-art-cloud)"/>' +
      '<ellipse cx="114" cy="41" rx="22" ry="13" fill="var(--g1-art-cloud)"/>' +
      '<ellipse cx="290" cy="36" rx="30" ry="12" fill="var(--g1-art-cloud)"/>' +
      '</g>' +
      '<path d="M-700 132 Q110 82 260 116 T1160 124 L1160 700 L-700 700 Z" fill="var(--g1-art-hill-far)"/>' +
      '<path d="M-700 148 Q128 108 290 144 T1160 146 L1160 700 L-700 700 Z" fill="var(--g1-art-hill-near)"/>' +
      '<path d="M-700 176 Q140 144 330 174 T1160 176 L1160 700 L-700 700 Z" fill="url(#g1n3-grass-g)"/>' +
      /* Grassy meadow tufts */
      '<path d="M28 242 Q34 222 40 242 M40 242 Q47 224 52 242 M212 184 Q218 168 224 184 M156 278 Q162 260 168 278" fill="none" stroke="var(--g1-art-grass-tuft)" stroke-width="2.6" stroke-linecap="round" opacity="0.55"/>' +
      /* Vase back rim & interior */
      '<g class="g1n3-vase-drop" id="g1n3-vase-drop" data-ready="' +
      String(Boolean(selectedId) && !isComplete) +
      '" data-over="false">' +
      '<circle class="g1n3-vase-halo" cx="356" cy="176" r="76" fill="var(--g1n3-vase-halo)" stroke="var(--g1n-daisy-leaf-vein)" stroke-width="2.5" stroke-dasharray="7 5" opacity="0"/>' +
      '<ellipse cx="356" cy="276" rx="64" ry="13" fill="var(--g1n-shadow-bf)"/>' +
      '<ellipse cx="356" cy="140" rx="36" ry="10" fill="var(--g1n3-vase-deep)" stroke="var(--g1n3-vase-rim)" stroke-width="2"/>' +
      '<ellipse cx="356" cy="143" rx="30" ry="7" fill="var(--g1n3-vase-water)"/>' +
      '</g>' +
      /* Flowers placed inside vase */
      '<g id="g1n3-vase-flowers-layer">' +
      vaseFlowersHtml +
      '</g>' +
      /* Vase front glaze & counter badge (pointer-events none so flowers inside stay clickable!) */
      '<g class="g1n3-vase-front" pointer-events="none">' +
      '<path d="M322 142 C328 164 310 184 310 222 C310 256 328 272 356 272 C384 272 402 256 402 222 C402 184 384 164 390 142 C379 148 333 148 322 142 Z" fill="url(#g1n3-vase-g)" stroke="var(--g1n3-vase-deep)" stroke-width="2.6"/>' +
      '<path d="M314 198 Q356 210 398 198 L397 212 Q356 224 315 212 Z" fill="var(--g1n3-vase-band)" opacity="0.92"/>' +
      '<ellipse cx="356" cy="140" rx="37" ry="10" fill="none" stroke="var(--g1n3-vase-rim)" stroke-width="4.2"/>' +
      '<path d="M326 178 C323 200 323 224 328 246" fill="none" stroke="var(--g1n3-vase-hi)" stroke-width="4" stroke-linecap="round" opacity="0.72"/>' +
      '<circle cx="356" cy="236" r="19" fill="var(--g1-surface)" stroke="var(--g1n3-vase-deep)" stroke-width="2.4"/>' +
      '<text x="356" y="243" text-anchor="middle" font-family="var(--g1-font-num)" font-size="22" font-weight="900" fill="var(--g1-primary)">' +
      badgeTxt +
      '</text>' +
      '</g>' +
      /* Garden flowers to pick */
      '<g id="g1n3-meadow-flowers-layer">' +
      meadowHtml +
      '</g>' +
      '</svg>'
    );
  }

  /* ========================================================================
     SCREEN 3: 4 Toy Cars & Numbered Road Parking Stalls (Textbook p.12)
     ======================================================================== */
  const CAR_GARAGE_META = {
    viewBoxW: 460,
    viewBoxH: 320,
    cars: [
      { id: 'c0', color: 'red', label: 'السيارة الحمراء', homeX: 82, homeY: 74 },
      { id: 'c1', color: 'yellow', label: 'السيارة الصفراء', homeX: 180, homeY: 74 },
      { id: 'c2', color: 'blue', label: 'السيارة الزرقاء', homeX: 278, homeY: 74 },
      { id: 'c3', color: 'orange', label: 'السيارة البرتقالية', homeX: 376, homeY: 74 }
    ],
    stalls: [
      { idx: 0, x: 82, y: 230, num: 1 },
      { idx: 1, x: 180, y: 230, num: 2 },
      { idx: 2, x: 278, y: 230, num: 3 },
      { idx: 3, x: 376, y: 230, num: 4 }
    ]
  };

  function renderCarBodySprite(color) {
    const pal = {
      red: { main: 'var(--g1n3-car-red)', hi: 'var(--g1n3-car-red-hi)', deep: 'var(--g1n3-car-red-deep)' },
      yellow: { main: 'var(--g1n3-car-yellow)', hi: 'var(--g1n3-car-yellow-hi)', deep: 'var(--g1n3-car-yellow-deep)' },
      blue: { main: 'var(--g1n3-car-blue)', hi: 'var(--g1n3-car-blue-hi)', deep: 'var(--g1n3-car-blue-deep)' },
      orange: { main: 'var(--g1n3-car-orange)', hi: 'var(--g1n3-car-orange-hi)', deep: 'var(--g1n3-car-orange-deep)' }
    }[color] || { main: 'var(--g1n3-car-red)', hi: 'var(--g1n3-car-red-hi)', deep: 'var(--g1n3-car-red-deep)' };

    return (
      '<ellipse cx="0" cy="24" rx="34" ry="7.5" fill="var(--g1n-shadow-bf)"/>' +
      '<g class="g1n3-car-motion">' +
      /* Roof & Bug Silhouette */
      '<path d="M-24 6 C-22 -14 -8 -22 4 -22 C16 -22 25 -12 28 6 Z" fill="' +
      pal.main +
      '" stroke="' +
      pal.deep +
      '" stroke-width="2.2"/>' +
      /* Windows */
      '<path d="M-16 3 C-14 -10 -5 -16 3 -16 L3 3 Z" fill="var(--g1n3-car-glass)" stroke="' +
      pal.deep +
      '" stroke-width="1.6"/>' +
      '<path d="M7 -16 C15 -15 21 -8 22 3 L7 3 Z" fill="var(--g1n3-car-glass)" stroke="' +
      pal.deep +
      '" stroke-width="1.6"/>' +
      '<line x1="-11" y1="-9" x2="-6" y2="-13" stroke="var(--g1n3-car-glass-hi)" stroke-width="2" stroke-linecap="round"/>' +
      /* Main Lower Body */
      '<rect x="-36" y="2" width="72" height="17" rx="8.5" fill="' +
      pal.main +
      '" stroke="' +
      pal.deep +
      '" stroke-width="2.2"/>' +
      '<path d="M-28 6 H26" stroke="' +
      pal.hi +
      '" stroke-width="2.5" stroke-linecap="round" opacity="0.72"/>' +
      /* Headlight */
      '<ellipse cx="34" cy="9" rx="3.4" ry="4.5" fill="var(--g1n3-headlight)" stroke="' +
      pal.deep +
      '" stroke-width="1.2"/>' +
      /* Wheels */
      '<g class="g1n3-car-wheel" transform="translate(-19 19)">' +
      '<circle cx="0" cy="0" r="8.5" fill="var(--g1n3-tire)"/>' +
      '<circle cx="0" cy="0" r="4.2" fill="var(--g1n3-tire-rim)"/>' +
      '<line x1="-3" y1="0" x2="3" y2="0" stroke="var(--g1n3-tire)" stroke-width="1.3"/>' +
      '<line x1="0" y1="-3" x2="0" y2="3" stroke="var(--g1n3-tire)" stroke-width="1.3"/>' +
      '</g>' +
      '<g class="g1n3-car-wheel" transform="translate(19 19)">' +
      '<circle cx="0" cy="0" r="8.5" fill="var(--g1n3-tire)"/>' +
      '<circle cx="0" cy="0" r="4.2" fill="var(--g1n3-tire-rim)"/>' +
      '<line x1="-3" y1="0" x2="3" y2="0" stroke="var(--g1n3-tire)" stroke-width="1.3"/>' +
      '<line x1="0" y1="-3" x2="0" y2="3" stroke="var(--g1n3-tire)" stroke-width="1.3"/>' +
      '</g>' +
      '</g>'
    );
  }

  function renderCarsGarageScene(parkedMap, selectedCarId) {
    const parkedByStall = {};
    Object.entries(parkedMap || {}).forEach(([cid, stIdx]) => {
      parkedByStall[stIdx] = cid;
    });

    const stallsHtml = CAR_GARAGE_META.stalls
      .map((st) => {
        const occ = parkedByStall[st.idx] !== undefined;
        return (
          '<g class="g1n3-stall-drop" data-stall-idx="' +
          st.idx +
          '" data-occupied="' +
          String(occ) +
          '" data-ready="' +
          String(Boolean(selectedCarId) && !occ) +
          '" transform="translate(' +
          st.x +
          ' ' +
          st.y +
          ')">' +
          '<rect class="g1n3-stall-halo" x="-44" y="-44" width="88" height="86" rx="16" fill="' +
          (occ ? 'var(--g1n3-stall-done)' : 'var(--g1-surface)') +
          '" stroke="' +
          (occ ? 'var(--g1-primary)' : 'var(--g1n3-stall-border)') +
          '" stroke-width="2.4" stroke-dasharray="' +
          (occ ? 'none' : '6 5') +
          '"/>' +
          '<text x="0" y="-20" text-anchor="middle" font-family="var(--g1-font-num)" font-size="16" font-weight="900" fill="' +
          (occ ? 'var(--g1-primary)' : 'var(--g1-ink-muted)') +
          '">' +
          st.num +
          '</text>' +
          '</g>'
        );
      })
      .join('');

    const carsHtml = CAR_GARAGE_META.cars
      .map((car) => {
        const stIdx = parkedMap && parkedMap[car.id] !== undefined ? parkedMap[car.id] : -1;
        const isParked = stIdx >= 0;
        const target = isParked ? CAR_GARAGE_META.stalls[stIdx] : null;
        const cx = target ? target.x : car.homeX;
        const cy = target ? target.y + 8 : car.homeY;
        const isSel = selectedCarId === car.id;
        return (
          '<g class="g1n3-car-item g1n-svg-hit g1n-interactive" id="g1n3-car-' +
          car.id +
          '" data-car-id="' +
          car.id +
          '" data-parked="' +
          String(isParked) +
          '" data-selected="' +
          String(isSel) +
          '" data-dragging="false" transform="translate(' +
          cx +
          ' ' +
          cy +
          ')" tabindex="0" role="button" aria-label="' +
          car.label +
          (isParked ? ' في الموقف رقم ' + (stIdx + 1) : '، قدها إلى الموقف') +
          '">' +
          '<circle class="g1n-hit-ring" cx="0" cy="4" r="46" fill="transparent" stroke="transparent" stroke-width="3" opacity="0"/>' +
          renderCarBodySprite(car.color) +
          '</g>'
        );
      })
      .join('');

    return (
      '<svg class="g1n-svg" id="g1n3-cars-svg" viewBox="0 0 460 320" preserveAspectRatio="xMidYMid meet" role="group" aria-label="أربع سيارات ملونة ومواقف مرقمة">' +
      '<rect x="-700" y="-400" width="1900" height="1200" fill="var(--g1n3-road-fill)"/>' +
      /* Sunlit sky & grass verge above road lane */
      '<rect x="-700" y="-400" width="1900" height="442" fill="var(--g1-art-sky-top)"/>' +
      '<rect x="-700" y="18" width="1900" height="24" fill="var(--g1-art-grass-top)"/>' +
      '<rect x="14" y="34" width="432" height="84" rx="22" fill="var(--g1n-table-cell-bg)" stroke="var(--g1n3-stall-border)" stroke-width="2"/>' +
      /* Road Asphalt Middle Band */
      '<rect x="14" y="128" width="432" height="44" rx="14" fill="var(--g1n3-road-lane)"/>' +
      '<line x1="34" y1="150" x2="426" y2="150" stroke="var(--g1n3-road-stripe)" stroke-width="3.5" stroke-dasharray="16 14" stroke-linecap="round"/>' +
      /* Parking Bays Row */
      '<g id="g1n3-car-stalls-layer">' +
      stallsHtml +
      '</g>' +
      '<g id="g1n3-cars-layer">' +
      carsHtml +
      '</g>' +
      '</svg>'
    );
  }

  /* ========================================================================
     SCREEN 4: 5 Plush Teddy Bears & Star Picnic Rug (Textbook p.12, 1-2-2)
     ======================================================================== */
  const BEAR_RUG_META = {
    viewBoxW: 460,
    viewBoxH: 320,
    bears: [
      { id: 'b0', label: 'الدب الأول', homeX: 54, homeY: 66 },
      { id: 'b1', label: 'الدب الثاني', homeX: 124, homeY: 66 },
      { id: 'b2', label: 'الدب الثالث', homeX: 54, homeY: 162 },
      { id: 'b3', label: 'الدب الرابع', homeX: 124, homeY: 162 },
      { id: 'b4', label: 'الدب الخامس', homeX: 89, homeY: 256 }
    ],
    cushions: [
      { idx: 0, x: 314, y: 78, num: 1 },
      { idx: 1, x: 256, y: 162, num: 2 },
      { idx: 2, x: 372, y: 162, num: 3 },
      { idx: 3, x: 256, y: 248, num: 4 },
      { idx: 4, x: 372, y: 248, num: 5 }
    ]
  };

  function renderTeddyBearSprite(delay) {
    return (
      '<ellipse cx="0" cy="30" rx="22" ry="6.5" fill="var(--g1n-shadow-bf)"/>' +
      '<g class="g1n3-bear-motion" style="animation-delay:' +
      (delay || '0ms') +
      '">' +
      /* Ears */
      '<circle cx="-13" cy="-22" r="8" fill="var(--g1n3-bear-fur)" stroke="var(--g1n3-bear-fur-deep)" stroke-width="1.8"/>' +
      '<circle cx="13" cy="-22" r="8" fill="var(--g1n3-bear-fur)" stroke="var(--g1n3-bear-fur-deep)" stroke-width="1.8"/>' +
      '<circle cx="-13" cy="-22" r="4.2" fill="var(--g1n3-bear-muzzle)"/>' +
      '<circle cx="13" cy="-22" r="4.2" fill="var(--g1n3-bear-muzzle)"/>' +
      /* Arms */
      '<ellipse cx="-21" cy="7" rx="7" ry="11" transform="rotate(24 -21 7)" fill="var(--g1n3-bear-fur)" stroke="var(--g1n3-bear-fur-deep)" stroke-width="1.6"/>' +
      '<ellipse cx="21" cy="7" rx="7" ry="11" transform="rotate(-24 21 7)" fill="var(--g1n3-bear-fur)" stroke="var(--g1n3-bear-fur-deep)" stroke-width="1.6"/>' +
      /* Feet */
      '<ellipse cx="-12" cy="24" rx="8.5" ry="6.5" fill="var(--g1n3-bear-fur)" stroke="var(--g1n3-bear-fur-deep)" stroke-width="1.6"/>' +
      '<ellipse cx="12" cy="24" rx="8.5" ry="6.5" fill="var(--g1n3-bear-fur)" stroke="var(--g1n3-bear-fur-deep)" stroke-width="1.6"/>' +
      '<ellipse cx="-12" cy="25" rx="4.5" ry="3.4" fill="var(--g1n3-bear-paw)"/>' +
      '<ellipse cx="12" cy="25" rx="4.5" ry="3.4" fill="var(--g1n3-bear-paw)"/>' +
      /* Belly */
      '<ellipse cx="0" cy="11" rx="16.5" ry="16" fill="var(--g1n3-bear-fur)" stroke="var(--g1n3-bear-fur-deep)" stroke-width="1.8"/>' +
      '<ellipse cx="0" cy="12" rx="10.5" ry="11" fill="var(--g1n3-bear-belly)"/>' +
      /* Bowtie */
      '<polygon points="-7,-1 0,2 -7,5" fill="var(--g1n3-bear-ribbon)"/>' +
      '<polygon points="7,-1 0,2 7,5" fill="var(--g1n3-bear-ribbon)"/>' +
      '<circle cx="0" cy="2" r="2.2" fill="var(--g1n3-bear-ribbon)"/>' +
      /* Head */
      '<ellipse cx="0" cy="-12" rx="17" ry="14.5" fill="var(--g1n3-bear-fur)" stroke="var(--g1n3-bear-fur-deep)" stroke-width="1.8"/>' +
      '<path d="M-9 -21 Q0 -25 9 -21" fill="none" stroke="var(--g1n3-bear-fur-hi)" stroke-width="2" stroke-linecap="round" opacity="0.65"/>' +
      /* Snout & Nose */
      '<ellipse cx="0" cy="-8" rx="7.5" ry="5.5" fill="var(--g1n3-bear-muzzle)"/>' +
      '<ellipse cx="0" cy="-10" rx="3.2" ry="2.2" fill="var(--g1n3-bear-nose)"/>' +
      '<path d="M-3 -6 Q0 -3.5 3 -6" fill="none" stroke="var(--g1n3-bear-nose)" stroke-width="1.4" stroke-linecap="round"/>' +
      /* Rosy cheeks & Blinking Catchlight Eyes */
      '<circle cx="-10" cy="-8.5" r="2.6" fill="var(--g1n-bird-blush)" opacity="0.62"/>' +
      '<circle cx="10" cy="-8.5" r="2.6" fill="var(--g1n-bird-blush)" opacity="0.62"/>' +
      '<g class="g1n3-bear-eyes">' +
      '<circle cx="-6.5" cy="-14.5" r="2.8" fill="var(--g1n3-bear-nose)"/>' +
      '<circle cx="6.5" cy="-14.5" r="2.8" fill="var(--g1n3-bear-nose)"/>' +
      '<circle cx="-7.3" cy="-15.3" r="1" fill="var(--g1n-daisy-petal)"/>' +
      '<circle cx="5.7" cy="-15.3" r="1" fill="var(--g1n-daisy-petal)"/>' +
      '</g>' +
      '</g>'
    );
  }

  function renderBearsRugScene(seatedMap, selectedBearId) {
    const byCushion = {};
    Object.entries(seatedMap || {}).forEach(([bid, cIdx]) => {
      byCushion[cIdx] = bid;
    });

    const cushionsHtml = BEAR_RUG_META.cushions
      .map((c) => {
        const occ = byCushion[c.idx] !== undefined;
        return (
          '<g class="g1n3-cushion-drop" data-cushion-idx="' +
          c.idx +
          '" data-occupied="' +
          String(occ) +
          '" data-ready="' +
          String(Boolean(selectedBearId) && !occ) +
          '" transform="translate(' +
          c.x +
          ' ' +
          c.y +
          ')">' +
          '<ellipse class="g1n3-cushion-halo" cx="0" cy="4" rx="40" ry="29" fill="' +
          (occ ? 'var(--g1n3-cushion-done)' : 'var(--g1n3-cushion-fill)') +
          '" stroke="' +
          (occ ? 'var(--g1-primary)' : 'var(--g1n3-cushion-rim)') +
          '" stroke-width="2.4" stroke-dasharray="' +
          (occ ? 'none' : '5 4') +
          '"/>' +
          '<text x="0" y="9" text-anchor="middle" font-family="var(--g1-font-num)" font-size="16" font-weight="900" fill="' +
          (occ ? 'var(--g1-primary)' : 'var(--g1n3-rug-border)') +
          '" opacity="' +
          (occ ? '0.2' : '0.88') +
          '">' +
          c.num +
          '</text>' +
          '</g>'
        );
      })
      .join('');

    const bearsHtml = BEAR_RUG_META.bears
      .map((b, i) => {
        const cIdx = seatedMap && seatedMap[b.id] !== undefined ? seatedMap[b.id] : -1;
        const isSeated = cIdx >= 0;
        const cPos = isSeated ? BEAR_RUG_META.cushions[cIdx] : null;
        const bx = cPos ? cPos.x : b.homeX;
        const by = cPos ? cPos.y - 4 : b.homeY;
        const isSel = selectedBearId === b.id;
        return (
          '<g class="g1n3-bear-item g1n-svg-hit g1n-interactive" id="g1n3-bear-' +
          b.id +
          '" data-bear-id="' +
          b.id +
          '" data-seated="' +
          String(isSeated) +
          '" data-selected="' +
          String(isSel) +
          '" transform="translate(' +
          bx +
          ' ' +
          by +
          ')" tabindex="0" role="button" aria-label="' +
          b.label +
          (isSeated ? ' على الوسادة رقم ' + (cIdx + 1) : '، احمله إلى بساط اللعب') +
          '">' +
          '<circle class="g1n-hit-ring" cx="0" cy="0" r="38" fill="transparent" stroke="transparent" stroke-width="3" opacity="0"/>' +
          renderTeddyBearSprite('-' + i * 320 + 'ms') +
          '</g>'
        );
      })
      .join('');

    return (
      '<svg class="g1n-svg" id="g1n3-bears-svg" viewBox="0 0 460 320" preserveAspectRatio="xMidYMid meet" role="group" aria-label="خمسة دببة لطيفة وبساط اللعب">' +
      '<rect x="-700" y="-400" width="1900" height="1200" fill="var(--g1-canvas-warm)"/>' +
      /* Left Wooden Toy Shelf */
      '<rect x="14" y="18" width="150" height="284" rx="22" fill="var(--g1n-shelf-bg)" stroke="var(--g1n-shelf-edge)" stroke-width="2.5"/>' +
      '<line x1="26" y1="110" x2="152" y2="110" stroke="var(--g1n-shelf-edge)" stroke-width="3.5" stroke-linecap="round"/>' +
      '<line x1="26" y1="204" x2="152" y2="204" stroke="var(--g1n-shelf-edge)" stroke-width="3.5" stroke-linecap="round"/>' +
      /* Right Sunlit Picnic Rug */
      '<rect x="184" y="20" width="262" height="280" rx="26" fill="var(--g1n3-rug-bg)" stroke="var(--g1n3-rug-border)" stroke-width="2.8"/>' +
      '<rect x="196" y="32" width="238" height="256" rx="18" fill="none" stroke="var(--g1n3-rug-check)" stroke-width="2" stroke-dasharray="8 6"/>' +
      '<g id="g1n3-cushions-layer">' +
      cushionsHtml +
      '</g>' +
      '<g id="g1n3-bears-layer">' +
      bearsHtml +
      '</g>' +
      '</svg>'
    );
  }

  /* ========================================================================
     SCREENS 6, 7, 8: Wooden Orchard Harvest Crate & Fruits
     ======================================================================== */
  const FRUIT_CRATE_META = {
    viewBoxW: 460,
    viewBoxH: 320,
    crateBounds: { minX: 258, maxX: 422, minY: 120, maxY: 222, cx: 340, cy: 170, rx: 94, ry: 72 },
    itemsByCount: {
      4: [
        { x: 64, y: 102 },
        { x: 150, y: 92 },
        { x: 68, y: 214 },
        { x: 156, y: 210 }
      ],
      5: [
        { x: 58, y: 88 },
        { x: 146, y: 84 },
        { x: 104, y: 162 },
        { x: 56, y: 238 },
        { x: 152, y: 236 }
      ]
    }
  };

  function renderFruitSprite(kind) {
    if (kind === 'strawberry') {
      return (
        '<ellipse cx="0" cy="29" rx="16" ry="5.5" fill="var(--g1n-shadow-bf)"/>' +
        '<g class="g1n3-fruit-motion">' +
        /* Plump Strawberry */
        '<path d="M0 27 C-16 20 -23 -4 -14 -16 C-8 -22 8 -22 14 -16 C23 -4 16 20 0 27 Z" fill="var(--g1n3-straw-body)" stroke="var(--g1n3-straw-deep)" stroke-width="2"/>' +
        '<path d="M-11 -6 Q-13 6 -6 16" fill="none" stroke="var(--g1n3-straw-hi)" stroke-width="3.2" stroke-linecap="round" opacity="0.72"/>' +
        /* Seeds */
        '<ellipse cx="-6" cy="-7" rx="1.3" ry="2" fill="var(--g1n3-straw-seed)"/>' +
        '<ellipse cx="5" cy="-6" rx="1.3" ry="2" fill="var(--g1n3-straw-seed)"/>' +
        '<ellipse cx="-9" cy="4" rx="1.3" ry="2" fill="var(--g1n3-straw-seed)"/>' +
        '<ellipse cx="0" cy="2" rx="1.3" ry="2" fill="var(--g1n3-straw-seed)"/>' +
        '<ellipse cx="8" cy="5" rx="1.3" ry="2" fill="var(--g1n3-straw-seed)"/>' +
        '<ellipse cx="-4" cy="14" rx="1.3" ry="2" fill="var(--g1n3-straw-seed)"/>' +
        '<ellipse cx="4" cy="14" rx="1.3" ry="2" fill="var(--g1n3-straw-seed)"/>' +
        /* Leafy Sepal Crown */
        '<path d="M-15 -16 Q-8 -24 0 -17 Q8 -24 15 -16 Q6 -12 0 -14 Q-6 -12 -15 -16 Z" fill="var(--g1n3-leaf-green)" stroke="var(--g1n3-leaf-deep)" stroke-width="1.5"/>' +
        '<path d="M0 -18 L2 -26" stroke="var(--g1n3-leaf-deep)" stroke-width="2.4" stroke-linecap="round"/>' +
        '</g>'
      );
    }

    if (kind === 'pineapple') {
      return (
        '<ellipse cx="0" cy="31" rx="16" ry="5.5" fill="var(--g1n-shadow-bf)"/>' +
        '<g class="g1n3-fruit-motion">' +
        /* Spiky Green Crown */
        '<path d="M0 -12 L-14 -28 L-4 -18 L0 -36 L4 -18 L14 -28 Z" fill="var(--g1n3-pine-crown)" stroke="var(--g1n3-leaf-deep)" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M0 -14 L-9 -20 L0 -32 L9 -20 Z" fill="var(--g1n3-pine-crown-hi)" opacity="0.65"/>' +
        /* Plump Golden Oval Body */
        '<ellipse cx="0" cy="8" rx="18" ry="21" fill="var(--g1n3-pine-body)" stroke="var(--g1n3-pine-deep)" stroke-width="2"/>' +
        '<path d="M-10 -2 Q-12 10 -6 21" fill="none" stroke="var(--g1n3-pine-hi)" stroke-width="3" stroke-linecap="round" opacity="0.72"/>' +
        /* Lattice Scales */
        '<path d="M-12 -3 L10 19 M-14 8 L2 24 M-2 -10 L14 6 M12 -3 L-10 19 M14 8 L-2 24 M2 -10 L-14 6" stroke="var(--g1n3-pine-grid)" stroke-width="1.4" opacity="0.65" stroke-linecap="round"/>' +
        '</g>'
      );
    }

    /* Grape Bunch */
    const berries = [
      [-9, -6], [0, -7], [9, -6],
      [-11, 2], [-3, 2], [5, 2], [11, 2],
      [-7, 10], [1, 10], [8, 10],
      [-3, 18], [4, 18],
      [0, 25]
    ]
      .map(
        ([gx, gy]) =>
          '<circle cx="' +
          gx +
          '" cy="' +
          gy +
          '" r="5.6" fill="var(--g1n3-grape-main)" stroke="var(--g1n3-grape-deep)" stroke-width="1.4"/>' +
          '<circle cx="' +
          (gx - 1.6) +
          '" cy="' +
          (gy - 1.6) +
          '" r="1.7" fill="var(--g1n3-grape-hi)" opacity="0.82"/>'
      )
      .join('');
    return (
      '<ellipse cx="0" cy="33" rx="14" ry="5" fill="var(--g1n-shadow-bf)"/>' +
      '<g class="g1n3-fruit-motion">' +
      '<path d="M0 -12 Q-2 -22 6 -27" fill="none" stroke="var(--g1n3-grape-stem)" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M-2 -16 Q-15 -26 -17 -14 Q-10 -10 -2 -14 Z" fill="var(--g1n3-leaf-green)" stroke="var(--g1n3-leaf-deep)" stroke-width="1.4"/>' +
      berries +
      '</g>'
    );
  }

  function renderFruitsCrateScene(kind, targetCount, inCrateMap, selectedId) {
    const coords = FRUIT_CRATE_META.itemsByCount[targetCount] || FRUIT_CRATE_META.itemsByCount[4];
    const inSet = new Set(Object.keys(inCrateMap || {}));
    const inCount = inSet.size;
    const isComplete = inCount >= targetCount;
    const badgeTxt = inCount > 0 ? String(inCount) : '؟';
    const labelMap = { strawberry: 'حبة فراولة', pineapple: 'ثمرة أناناس', grape: 'عنقود عنب' };
    const singleLabel = labelMap[kind] || 'ثمرة';

    const looseHtml = coords
      .map((pt, i) => {
        const id = 'fr' + i;
        if (inSet.has(id)) return '';
        const isSel = selectedId === id;
        return (
          '<g class="g1n3-fruit-item g1n-svg-hit g1n-interactive" id="g1n3-fr-' +
          id +
          '" data-fruit-id="' +
          id +
          '" data-picked="false" data-selected="' +
          String(isSel) +
          '" transform="translate(' +
          pt.x +
          ' ' +
          pt.y +
          ')" tabindex="0" role="button" aria-label="' +
          singleLabel +
          ' ' +
          (i + 1) +
          '، انقلها إلى الصندوق">' +
          '<circle class="g1n-hit-ring" cx="0" cy="4" r="44" fill="transparent" stroke="transparent" stroke-width="3" opacity="0"/>' +
          renderFruitSprite(kind) +
          '</g>'
        );
      })
      .join('');

    const crateFruitsHtml = Object.entries(inCrateMap || {})
      .map(([id, pos], i) => {
        const rot = pos.rot || 0;
        return (
          '<g class="g1n3-fruit-item g1n-svg-hit g1n-interactive" id="g1n3-crate-fr-' +
          id +
          '" data-fruit-id="' +
          id +
          '" data-picked="true" data-slot="' +
          i +
          '" transform="translate(' +
          pos.x +
          ' ' +
          pos.y +
          ') rotate(' +
          rot +
          ') scale(0.92)" tabindex="0" role="button" aria-label="' +
          singleLabel +
          ' داخل الصندوق">' +
          '<circle class="g1n-hit-ring" cx="0" cy="4" r="38" fill="transparent" stroke="transparent" stroke-width="2.5" opacity="0"/>' +
          renderFruitSprite(kind) +
          '</g>'
        );
      })
      .join('');

    return (
      '<svg class="g1n-svg" id="g1n3-crate-svg" viewBox="0 0 460 320" preserveAspectRatio="xMidYMid meet" role="group" aria-label="سلة الفواكه والصندوق الخشبي">' +
      '<rect x="-700" y="-400" width="1900" height="1200" fill="var(--g1-canvas-warm)"/>' +
      /* Orchard Cloth Mat on Left */
      '<rect x="14" y="24" width="190" height="272" rx="24" fill="var(--g1n-tray-cloth)" stroke="var(--g1n-tray-hem)" stroke-width="2.2" stroke-dasharray="7 5"/>' +
      /* Wooden Fruit Crate on Right */
      '<g class="g1n3-crate-group" id="g1n3-crate-group" data-ready="' +
      String(Boolean(selectedId) && !isComplete) +
      '" data-bounce="false">' +
      '<ellipse cx="340" cy="278" rx="100" ry="15" fill="var(--g1n-shadow-bf)"/>' +
      '<rect x="236" y="102" width="208" height="170" rx="22" fill="var(--g1n3-crate-back)" stroke="var(--g1n3-crate-deep)" stroke-width="2.8"/>' +
      '<rect x="246" y="114" width="188" height="142" rx="14" fill="var(--g1n3-crate-straw)" opacity="0.22"/>' +
      '</g>' +
      /* Fruits inside crate (rendered behind front wooden slats, interactive!) */
      '<g id="g1n3-crate-fruits-layer">' +
      crateFruitsHtml +
      '</g>' +
      /* Front Crate Slats & Live Counter Badge (pointer-events="none" so fruit hits stay 100% crisp) */
      '<g class="g1n3-crate-front" pointer-events="none">' +
      '<rect x="234" y="182" width="212" height="24" rx="6" fill="var(--g1n3-crate-wood)" stroke="var(--g1n3-crate-deep)" stroke-width="2.2"/>' +
      '<rect x="234" y="214" width="212" height="24" rx="6" fill="var(--g1n3-crate-wood)" stroke="var(--g1n3-crate-deep)" stroke-width="2.2"/>' +
      '<rect x="234" y="246" width="212" height="24" rx="6" fill="var(--g1n3-crate-hi)" stroke="var(--g1n3-crate-deep)" stroke-width="2.2"/>' +
      '<circle cx="340" cy="228" r="20" fill="var(--g1-surface)" stroke="var(--g1n3-crate-deep)" stroke-width="2.4"/>' +
      '<text x="340" y="235" text-anchor="middle" font-family="var(--g1-font-num)" font-size="22" font-weight="900" fill="var(--g1-primary)">' +
      badgeTxt +
      '</text>' +
      '</g>' +
      /* Loose Fruits on Orchard Mat */
      '<g id="g1n3-loose-fruits-layer">' +
      looseHtml +
      '</g>' +
      '</svg>'
    );
  }

  /* ========================================================================
     SCREEN 9: Problem Solving — 5 Spiral Notebook Sheets & Orchard Green Apples
     ======================================================================== */
  const APPLE_SHEETS_META = {
    viewBoxW: 460,
    viewBoxH: 320,
    sheets: [
      { idx: 0, x: 52, y: 98 },
      { idx: 1, x: 141, y: 98 },
      { idx: 2, x: 230, y: 98 },
      { idx: 3, x: 319, y: 98 },
      { idx: 4, x: 408, y: 98 }
    ],
    supplyApples: [
      { id: 'ga0', x: 120, y: 256 },
      { id: 'ga1', x: 164, y: 252 },
      { id: 'ga2', x: 208, y: 256 },
      { id: 'ga3', x: 252, y: 252 },
      { id: 'ga4', x: 296, y: 256 },
      { id: 'ga5', x: 340, y: 252 }
    ]
  };

  function renderGreenAppleSprite() {
    return (
      '<g>' +
      '<path d="M0 -13 Q2 -20 6 -23" fill="none" stroke="var(--g1n3-apple-stem)" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M1 -17 Q11 -24 14 -14 Q6 -11 1 -15 Z" fill="var(--g1n3-apple-green)" stroke="var(--g1n3-apple-green-deep)" stroke-width="1.3"/>' +
      '<path d="M0 -14 C-11 -17 -19 -6 -16 6 C-13 17 -4 20 0 18 C4 20 13 17 16 6 C19 -6 11 -17 0 -14 Z" fill="var(--g1n3-apple-green)" stroke="var(--g1n3-apple-green-deep)" stroke-width="1.8"/>' +
      '<path d="M-9 -6 C-11 0 -10 6 -7 10" fill="none" stroke="var(--g1n3-apple-green-hi)" stroke-width="2.8" stroke-linecap="round" opacity="0.82"/>' +
      '</g>'
    );
  }

  function renderAppleSheetsScene(sheetHasApple, selectedAppleId, missingIdxList) {
    const missingSet = new Set(missingIdxList || []);
    const assigned = Array.isArray(sheetHasApple) ? sheetHasApple : [false, false, false, false, false];
    const placedCount = assigned.filter(Boolean).length;

    const sheetsHtml = APPLE_SHEETS_META.sheets
      .map((sh) => {
        const hasApple = Boolean(assigned[sh.idx]);
        const isMissing = missingSet.has(sh.idx);
        const spiralDots = [-34, -18, -2, 14, 30]
          .map(
            (ry) =>
              '<circle cx="-26" cy="' +
              ry +
              '" r="2.6" fill="var(--g1n3-sheet-ring)"/>'
          )
          .join('');
        return (
          '<g class="g1n3-sheet-slot g1n-svg-hit g1n-interactive" id="g1n3-sheet-' +
          sh.idx +
          '" data-sheet-idx="' +
          sh.idx +
          '" data-has-apple="' +
          String(hasApple) +
          '" data-ready="' +
          String(Boolean(selectedAppleId) && !hasApple) +
          '" data-missing="' +
          String(isMissing) +
          '" data-bounce="false" transform="translate(' +
          sh.x +
          ' ' +
          sh.y +
          ')" tabindex="0" role="button" aria-label="الورقة ' +
          (sh.idx + 1) +
          (hasApple ? '، عليها تفاحة خضراء، المسها لإزالتها' : '، فارغة، ضع تفاحة خضراء عليها') +
          '">' +
          '<circle class="g1n-hit-ring" cx="0" cy="0" r="44" fill="transparent" stroke="transparent" stroke-width="3" opacity="0"/>' +
          '<g class="g1n3-sheet-paper-wrap">' +
          '<rect x="-32" y="-44" width="68" height="92" rx="7" fill="var(--g1n-shadow-bf)" transform="translate(2 4)"/>' +
          '<rect class="g1n3-sheet-border" x="-34" y="-46" width="68" height="92" rx="7" fill="var(--g1n3-sheet-paper)" stroke="var(--g1n3-sheet-edge)" stroke-width="2"/>' +
          '<line x1="-18" y1="-44" x2="-18" y2="44" stroke="var(--g1n3-sheet-margin)" stroke-width="1.3"/>' +
          '<line x1="-16" y1="-22" x2="28" y2="-22" stroke="var(--g1n3-sheet-line)" stroke-width="1.2"/>' +
          '<line x1="-16" y1="0" x2="28" y2="0" stroke="var(--g1n3-sheet-line)" stroke-width="1.2"/>' +
          '<line x1="-16" y1="22" x2="28" y2="22" stroke="var(--g1n3-sheet-line)" stroke-width="1.2"/>' +
          spiralDots +
          '<circle class="g1n3-sheet-halo" cx="4" cy="3" r="22" fill="none" stroke="' +
          (hasApple ? 'var(--g1-primary)' : 'var(--g1n3-sheet-edge)') +
          '" stroke-width="2" stroke-dasharray="4 4" opacity="' +
          (hasApple ? '0' : '0.85') +
          '"/>' +
          (hasApple
            ? '<g class="g1n-placed-item" transform="translate(4 4) scale(1.06)">' + renderGreenAppleSprite() + '</g>'
            : '') +
          '</g>' +
          '</g>'
        );
      })
      .join('');

    const supplyHtml = APPLE_SHEETS_META.supplyApples
      .map((ap, idx) => {
        const isUsed = idx < placedCount;
        const isSel = selectedAppleId === ap.id;
        return (
          '<g class="g1n3-apple-supply g1n-svg-hit g1n-interactive" id="g1n3-apple-' +
          ap.id +
          '" data-apple-id="' +
          ap.id +
          '" data-selected="' +
          String(isSel) +
          '" transform="translate(' +
          ap.x +
          ' ' +
          ap.y +
          ') scale(' +
          (isUsed ? '0.78' : '0.96') +
          ')" opacity="' +
          (isUsed ? '0.32' : '1') +
          '" tabindex="0" role="button" aria-label="تفاحة خضراء من السلة، اسحبها إلى أي ورقة">' +
          '<circle class="g1n-hit-ring" cx="0" cy="0" r="34" fill="transparent" stroke="transparent" stroke-width="3" opacity="0"/>' +
          renderGreenAppleSprite() +
          '</g>'
        );
      })
      .join('');

    return (
      '<svg class="g1n-svg" id="g1n3-sheets-svg" viewBox="0 0 460 320" preserveAspectRatio="xMidYMid meet" role="group" aria-label="خمس أوراق وسلة تفاح خضراء">' +
      '<rect x="-700" y="-400" width="1900" height="1200" fill="var(--g1n3-sheet-desk)"/>' +
      '<text x="230" y="28" text-anchor="middle" font-family="var(--g1-font-body)" font-size="14" font-weight="800" fill="var(--g1-ink-muted)">ضع تفاحة خضراء على كل ورقة</text>' +
      '<g id="g1n3-sheets-layer">' +
      sheetsHtml +
      '</g>' +
      /* Supply Apple Tray at bottom */
      '<rect x="64" y="212" width="332" height="84" rx="22" fill="var(--g1n-basket-wicker-hi)" stroke="var(--g1n-basket-wicker-deep)" stroke-width="2.6"/>' +
      '<rect x="78" y="224" width="304" height="60" rx="16" fill="var(--g1n-tray-cloth)"/>' +
      '<g id="g1n3-apple-supply-layer">' +
      supplyHtml +
      '</g>' +
      '</svg>'
    );
  }

  /* ========================================================================
     SCREENS 10 & 11: Home Activity Tray & Family Supply Shelf
     ======================================================================== */
  const HOME_TRAY_META = {
    viewBoxW: 460,
    viewBoxH: 330,
    trayBounds: { minX: 78, maxX: 382, minY: 56, maxY: 186, exitY: 204 }
  };

  function buildHomeSupplyItems(setIndex) {
    if (setIndex === 1) {
      return [
        { id: 'h0', kind: 'cup', label: 'كوب أزرق', homeX: 54, homeY: 274 },
        { id: 'h1', kind: 'blockCoral', label: 'مكعب برتقالي', homeX: 126, homeY: 274 },
        { id: 'h2', kind: 'blockGold', label: 'مكعب ذهبي', homeX: 196, homeY: 274 },
        { id: 'h3', kind: 'cup', label: 'كوب أزرق ثانٍ', homeX: 266, homeY: 274 },
        { id: 'h4', kind: 'blockCoral', label: 'مكعب برتقالي ثانٍ', homeX: 336, homeY: 274 },
        { id: 'h5', kind: 'blockGold', label: 'مكعب ذهبي ثانٍ', homeX: 406, homeY: 274 }
      ];
    }
    return [
      { id: 'h0', kind: 'blockGold', label: 'مكعب ذهبي', homeX: 44, homeY: 274 },
      { id: 'h1', kind: 'cup', label: 'كوب أزرق', homeX: 106, homeY: 274 },
      { id: 'h2', kind: 'pencil', label: 'قلم خشبي', homeX: 168, homeY: 274 },
      { id: 'h3', kind: 'blockCoral', label: 'مكعب برتقالي', homeX: 230, homeY: 274 },
      { id: 'h4', kind: 'cup', label: 'كوب أزرق ثانٍ', homeX: 292, homeY: 274 },
      { id: 'h5', kind: 'blockGold', label: 'مكعب ذهبي ثانٍ', homeX: 354, homeY: 274 },
      { id: 'h6', kind: 'pencil', label: 'قلم خشبي ثانٍ', homeX: 416, homeY: 274 }
    ];
  }

  function renderHomeObjectSprite(kind) {
    if (kind === 'cup') {
      return (
        '<g>' +
        '<ellipse cx="0" cy="21" rx="14" ry="5" fill="var(--g1n-shadow-bf)"/>' +
        '<path d="M12 -4 C20 -4 20 10 11 10" fill="none" stroke="var(--g1n3-cup-teal-deep)" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M-13 -12 L-10 18 C-10 21 10 21 10 18 L13 -12 Z" fill="var(--g1n3-cup-teal)" stroke="var(--g1n3-cup-teal-deep)" stroke-width="2"/>' +
        '<ellipse cx="0" cy="-12" rx="13" ry="4" fill="var(--g1n3-cup-teal-hi)" stroke="var(--g1n3-cup-teal-deep)" stroke-width="1.8"/>' +
        '<line x1="-6" y1="-4" x2="-5" y2="14" stroke="var(--g1n3-cup-teal-hi)" stroke-width="2.4" stroke-linecap="round" opacity="0.72"/>' +
        '</g>'
      );
    }
    if (kind === 'pencil') {
      return (
        '<g>' +
        '<ellipse cx="0" cy="22" rx="12" ry="4.5" fill="var(--g1n-shadow-bf)"/>' +
        '<rect x="-6" y="-16" width="12" height="7" rx="2" fill="var(--g1n3-pencil-eraser)" stroke="var(--g1n3-cup-teal-deep)" stroke-width="1.5"/>' +
        '<rect x="-6" y="-9" width="12" height="22" fill="var(--g1n3-block-gold)" stroke="var(--g1n3-block-gold-deep)" stroke-width="1.6"/>' +
        '<polygon points="-6,13 6,13 0,24" fill="var(--g1n3-pencil-wood)" stroke="var(--g1n3-block-gold-deep)" stroke-width="1.5" stroke-linejoin="round"/>' +
        '<polygon points="-2,20 2,20 0,24" fill="var(--g1-ink)"/>' +
        '</g>'
      );
    }
    const isCoral = kind === 'blockCoral';
    const main = isCoral ? 'var(--g1n3-block-coral)' : 'var(--g1n3-block-gold)';
    const hi = isCoral ? 'var(--g1n3-block-coral-hi)' : 'var(--g1n3-block-gold-hi)';
    const deep = isCoral ? 'var(--g1n3-block-coral-deep)' : 'var(--g1n3-block-gold-deep)';
    return (
      '<g>' +
      '<ellipse cx="0" cy="21" rx="15" ry="5" fill="var(--g1n-shadow-bf)"/>' +
      '<polygon points="-14,-8 0,-15 14,-8 0,-1" fill="' +
      hi +
      '" stroke="' +
      deep +
      '" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<polygon points="-14,-8 0,-1 0,18 -14,11" fill="' +
      main +
      '" stroke="' +
      deep +
      '" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<polygon points="14,-8 0,-1 0,18 14,11" fill="' +
      deep +
      '" opacity="0.88" stroke="' +
      deep +
      '" stroke-width="1.6" stroke-linejoin="round"/>' +
      '</g>'
    );
  }

  function renderHomeObjectsTrayScene(setIndex, targetCount, inTrayMap, orderIds, selectedId) {
    const items = buildHomeSupplyItems(setIndex);
    const inMap = inTrayMap || {};
    const ordered = Array.isArray(orderIds) ? orderIds : [];
    const inCount = Object.keys(inMap).length;
    const badgeTxt = inCount > 0 ? String(inCount) : '؟';

    const itemsHtml = items
      .map((it) => {
        const pos = inMap[it.id];
        const inTray = Boolean(pos);
        const ix = inTray ? pos.x : it.homeX;
        const iy = inTray ? pos.y : it.homeY;
        const rot = inTray && pos.rot ? pos.rot : 0;
        const orderPos = ordered.indexOf(it.id);
        const numBadge = inTray && orderPos >= 0 ? orderPos + 1 : 0;
        const isSel = selectedId === it.id;
        return (
          '<g class="g1n3-home-item g1n-svg-hit g1n-interactive" id="g1n3-home-' +
          it.id +
          '" data-home-id="' +
          it.id +
          '" data-in-tray="' +
          String(inTray) +
          '" data-selected="' +
          String(isSel) +
          '" data-dragging="false" transform="translate(' +
          ix +
          ' ' +
          iy +
          ') rotate(' +
          rot +
          ')" tabindex="0" role="button" aria-label="' +
          it.label +
          (inTray ? ' في الصينية، رقم ' + (numBadge || '') + '، اسحبه أو المسه لإرجاعه' : ' على الرف، انقله إلى الصينية') +
          '">' +
          '<circle class="g1n-hit-ring" cx="0" cy="2" r="36" fill="transparent" stroke="transparent" stroke-width="3" opacity="0"/>' +
          renderHomeObjectSprite(it.kind) +
          (numBadge > 0
            ? '<g transform="translate(14 -16) rotate(' +
              -rot +
              ')" pointer-events="none">' +
              '<circle cx="0" cy="0" r="10.5" fill="var(--g1-primary)" stroke="var(--g1-surface)" stroke-width="2"/>' +
              '<text x="0" y="4" text-anchor="middle" font-family="var(--g1-font-num)" font-size="12" font-weight="900" fill="var(--g1-ink-on-primary)">' +
              numBadge +
              '</text></g>'
            : '') +
          '</g>'
        );
      })
      .join('');

    return (
      '<svg class="g1n-svg" id="g1n3-home-svg" viewBox="0 0 460 330" preserveAspectRatio="xMidYMid meet" role="group" aria-label="صينية المجموعة ' +
      setIndex +
      ' ورف الأدوات">' +
      '<rect x="-700" y="-400" width="1900" height="1200" fill="var(--g1-canvas-warm)"/>' +
      /* Top Wooden Tray */
      '<ellipse cx="230" cy="206" rx="196" ry="14" fill="var(--g1n-shadow-bf)"/>' +
      '<rect x="34" y="20" width="392" height="184" rx="28" fill="var(--g1n-tray-wood)" stroke="var(--g1n-tray-border)" stroke-width="2.8"/>' +
      '<rect x="52" y="36" width="356" height="152" rx="20" fill="var(--g1n-tray-inner)" stroke="var(--g1n-tray-border)" stroke-width="1.8"/>' +
      '<rect x="64" y="46" width="332" height="132" rx="14" fill="var(--g1n-tray-cloth)" stroke="var(--g1n-tray-hem)" stroke-width="1.6" stroke-dasharray="6 5"/>' +
      '<rect x="16" y="76" width="18" height="72" rx="9" fill="var(--g1n-tray-border)"/>' +
      '<rect x="426" y="76" width="18" height="72" rx="9" fill="var(--g1n-tray-border)"/>' +
      /* Counter Pill on Tray Top Edge */
      '<g pointer-events="none">' +
      '<rect x="172" y="8" width="116" height="28" rx="14" fill="var(--g1-surface)" stroke="var(--g1n-tray-border)" stroke-width="2"/>' +
      '<text x="230" y="27" text-anchor="middle" font-family="var(--g1-font-body)" font-size="13" font-weight="800" fill="var(--g1-primary)">المجموعة: <tspan font-family="var(--g1-font-num)" font-weight="900">' +
      badgeTxt +
      '</tspan></text>' +
      '</g>' +
      /* Supply Shelf at Bottom */
      '<rect x="14" y="226" width="432" height="86" rx="22" fill="var(--g1n-shelf-bg)" stroke="var(--g1n-shelf-edge)" stroke-width="2.4"/>' +
      '<g id="g1n3-home-items-layer">' +
      itemsHtml +
      '</g>' +
      '</svg>'
    );
  }

  global.G1N45Art = {
    VASE_SCENE_META,
    MEADOW_FLOWERS_POOL,
    CAR_GARAGE_META,
    BEAR_RUG_META,
    FRUIT_CRATE_META,
    APPLE_SHEETS_META,
    HOME_TRAY_META,
    buildHomeSupplyItems,
    renderFlowersVaseScene,
    renderCarsGarageScene,
    renderBearsRugScene,
    renderFruitsCrateScene,
    renderAppleSheetsScene,
    renderHomeObjectsTrayScene
  };
})(window);
