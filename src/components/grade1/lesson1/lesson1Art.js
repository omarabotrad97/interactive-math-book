/* ==========================================================================
   Original Cartoon Storybook Characters & Scenes — Grade 1: الموقع والاتجاه
   Reusable SVG character rigs keep consistent proportions, colors and charm
   across all slides in the lesson.
   ========================================================================== */

// Native ES module port of Lesson 1 SVG character & scene generators

  function escAttr(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  /**
   * Renders the reusable Grade 1 cartoon monkey character.
   * Local coordinate origin (0, 0) sits at the exact bottom contact line of
   * the monkey's feet so it plants flush on a branch top or grassy ground.
   *
   * @param {object} opts
   * @param {string} opts.id          DOM id for the interactive group
   * @param {'sit'|'stand'} opts.pose Posture ('sit' on branch, 'stand' on ground)
   * @param {number} opts.x           Center X coordinate in scene viewBox
   * @param {number} opts.y           Bottom contact Y coordinate in scene viewBox
   * @param {number} [opts.scale=1]   Uniform scale
   * @param {boolean} [opts.flip]     Horizontal mirror if needed
   * @param {string} opts.ariaLabel   Accessible Arabic label
   * @param {string} opts.roleKey     Data attribute key for slide interaction
   */
  function renderCartoonMonkey(opts) {
    const id = escAttr(opts.id);
    const roleKey = escAttr(opts.roleKey || opts.id);
    const ariaLabel = escAttr(opts.ariaLabel || 'قرد صغير');
    const pose = opts.pose === 'stand' ? 'stand' : 'sit';
    const x = Number(opts.x) || 0;
    const y = Number(opts.y) || 0;
    const scale = typeof opts.scale === 'number' ? opts.scale : 1;
    const sx = opts.flip ? -scale : scale;
    const showShadow = opts.showShadow !== false;
    const draggableClass = opts.draggable ? ' g1-monkey-draggable' : '';

    /* Both poses share exact head, torso, ear, tail & face proportions
       so neither monkey looks larger, brighter or more privileged. */
    const bodyYOffset = pose === 'sit' ? 6 : 0;

    const legsMarkup =
      pose === 'sit'
        ? `
          <!-- Sitting legs: knees tucked gently with both feet touching y=0 (branch top) -->
          <path d="M -20 -30 C -36 -26, -38 -8, -22 -2 L -10 -2 C -4 -2, -4 -12, -12 -14 C -16 -15, -14 -22, -10 -24 Z"
                fill="var(--g1-monkey-fur)" stroke="var(--g1-monkey-outline)" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M 20 -30 C 36 -26, 38 -8, 22 -2 L 10 -2 C 4 -2, 4 -12, 12 -14 C 16 -15, 14 -22, 10 -24 Z"
                fill="var(--g1-monkey-fur)" stroke="var(--g1-monkey-outline)" stroke-width="2.6" stroke-linejoin="round"/>
          <!-- Little cream foot soles resting squarely on the branch surface (y=0) -->
          <ellipse cx="-19" cy="-4" rx="11" ry="6.5" fill="var(--g1-monkey-cream)" stroke="var(--g1-monkey-outline)" stroke-width="2.4"/>
          <ellipse cx="19" cy="-4" rx="11" ry="6.5" fill="var(--g1-monkey-cream)" stroke="var(--g1-monkey-outline)" stroke-width="2.4"/>
        `
        : `
          <!-- Standing legs: feet planted squarely on grassy ground (y=0); articulated for playful air-kick when held -->
          <g class="g1-monkey-leg-left">
            <path d="M -18 -34 L -20 -8 C -20 -3, -10 -3, -10 -8 L -8 -34 Z"
                  fill="var(--g1-monkey-fur)" stroke="var(--g1-monkey-outline)" stroke-width="2.6" stroke-linejoin="round"/>
            <ellipse cx="-16" cy="-4.5" rx="11.5" ry="6" fill="var(--g1-monkey-cream)" stroke="var(--g1-monkey-outline)" stroke-width="2.4"/>
          </g>
          <g class="g1-monkey-leg-right">
            <path d="M 8 -34 L 10 -8 C 10 -3, 20 -3, 20 -8 L 18 -34 Z"
                  fill="var(--g1-monkey-fur)" stroke="var(--g1-monkey-outline)" stroke-width="2.6" stroke-linejoin="round"/>
            <ellipse cx="16" cy="-4.5" rx="11.5" ry="6" fill="var(--g1-monkey-cream)" stroke="var(--g1-monkey-outline)" stroke-width="2.4"/>
          </g>
        `;

    return `
      <g id="${id}"
         class="g1-monkey-btn${draggableClass}"
         data-monkey="${roleKey}"
         data-mood="idle"
         data-wave="idle"
         data-nudge="idle"
         data-grab="idle"
         data-drag-lean="center"
         data-land="idle"
         data-selected="false"
         role="button"
         tabindex="0"
         aria-label="${ariaLabel}"
         transform="translate(${x} ${y}) scale(${sx} ${scale})">

        <!-- Soft contact shadow directly on branch / grass surface -->
        ${showShadow ? '<ellipse class="g1-monkey-shadow" cx="0" cy="1" rx="34" ry="6.5" fill="var(--g1-art-shadow)"/>' : ''}

        <!-- Accessible focus / hover frame around full character -->
        <rect class="g1-monkey-focus-ring"
              x="-62" y="-142" width="124" height="150" rx="28"
              fill="none" stroke="var(--g1-focus)" stroke-width="3.5" stroke-dasharray="8 6"/>

        <g class="g1-monkey-art">
          <g class="g1-monkey-carry">
            <g class="g1-monkey-swing">
              <!-- Playful curled tail behind body -->
              <g transform="translate(0 ${bodyYOffset})">
                <g class="g1-monkey-tail">
                  <path d="M 22 -30 C 48 -32, 60 -58, 48 -78 C 40 -90, 26 -84, 30 -72 C 33 -64, 42 -66, 40 -73"
                        fill="none" stroke="var(--g1-monkey-outline)" stroke-width="11" stroke-linecap="round"/>
                  <path d="M 22 -30 C 48 -32, 60 -58, 48 -78 C 40 -90, 26 -84, 30 -72 C 33 -64, 42 -66, 40 -73"
                        fill="none" stroke="var(--g1-monkey-fur)" stroke-width="6.4" stroke-linecap="round"/>
                </g>
              </g>

              <!-- Legs & feet flush at y=0 (stay planted during celebration; kick playfully while held) -->
              ${legsMarkup}

              <!-- Upper body, arms and head (squash-and-stretch joyfully in place) -->
              <g transform="translate(0 ${bodyYOffset})">
                <g class="g1-monkey-upper">
                  <!-- Right arm (viewer right; lifts playfully when held) -->
                  <g class="g1-monkey-arm-right">
                    <path d="M 22 -64 C 36 -56, 40 -40, 32 -28 C 28 -22, 19 -24, 21 -32 C 24 -40, 22 -48, 16 -52 Z"
                          fill="var(--g1-monkey-fur)" stroke="var(--g1-monkey-outline)" stroke-width="2.6" stroke-linejoin="round"/>
                    <circle cx="28" cy="-28" r="7" fill="var(--g1-monkey-cream)" stroke="var(--g1-monkey-outline)" stroke-width="2.2"/>
                  </g>

                  <!-- Waving arm (viewer left; pivots cleanly at shoulder on success & when held) -->
                  <g class="g1-monkey-arm-wave">
                    <path d="M -22 -64 C -36 -56, -40 -40, -32 -28 C -28 -22, -19 -24, -21 -32 C -24 -40, -22 -48, -16 -52 Z"
                          fill="var(--g1-monkey-fur)" stroke="var(--g1-monkey-outline)" stroke-width="2.6" stroke-linejoin="round"/>
                    <circle cx="-28" cy="-28" r="7" fill="var(--g1-monkey-cream)" stroke="var(--g1-monkey-outline)" stroke-width="2.2"/>
                  </g>

              <!-- Cozy pear-shaped torso -->
              <ellipse cx="0" cy="-47" rx="25" ry="26"
                       fill="var(--g1-monkey-fur)" stroke="var(--g1-monkey-outline)" stroke-width="2.6"/>
              <!-- Soft cream belly patch -->
              <ellipse cx="0" cy="-44" rx="15.5" ry="18"
                       fill="var(--g1-monkey-cream)"/>

              <!-- Expressive head group (nods gently on intro, tilts curiously on wrong tap, sways on joy) -->
              <g class="g1-monkey-head">
                <!-- Rounded monkey ears -->
                <circle cx="-35" cy="-96" r="13.5"
                        fill="var(--g1-monkey-fur)" stroke="var(--g1-monkey-outline)" stroke-width="2.6"/>
                <circle cx="-35" cy="-96" r="7.5"
                        fill="var(--g1-monkey-cream)"/>
                <circle cx="35" cy="-96" r="13.5"
                        fill="var(--g1-monkey-fur)" stroke="var(--g1-monkey-outline)" stroke-width="2.6"/>
                <circle cx="35" cy="-96" r="7.5"
                        fill="var(--g1-monkey-cream)"/>

                <!-- Friendly head -->
                <ellipse cx="0" cy="-96" rx="34" ry="30"
                         fill="var(--g1-monkey-fur)" stroke="var(--g1-monkey-outline)" stroke-width="2.6"/>

                <!-- Cute top hair tuft -->
                <path d="M -5 -125 C -2 -136, 7 -136, 6 -125 C 12 -132, 18 -126, 10 -121"
                      fill="var(--g1-monkey-fur)" stroke="var(--g1-monkey-outline)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>

                <!-- Classic cream monkey face mask (heart-top + plump muzzle) -->
                <path d="M 0 -106 C -7 -116, -24 -115, -24 -99 C -24 -92, -21 -89, -25 -84 C -29 -75, -18 -67, 0 -67 C 18 -67, 29 -75, 25 -84 C 21 -89, 24 -92, 24 -99 C 24 -115, 7 -116, 0 -106 Z"
                      fill="var(--g1-monkey-cream)"/>

                <!-- Soft rosy cheeks -->
                <ellipse cx="-18" cy="-84" rx="5.8" ry="3.6" fill="var(--g1-monkey-cheek)" opacity="0.62"/>
                <ellipse cx="18" cy="-84" rx="5.8" ry="3.6" fill="var(--g1-monkey-cheek)" opacity="0.62"/>

                <!-- Expressive dark eyes with warm catchlights -->
                <g class="g1-monkey-eyes">
                  <ellipse cx="-11.5" cy="-96" rx="5.4" ry="6.2" fill="var(--g1-monkey-eye)"/>
                  <circle cx="-13.2" cy="-98.4" r="2.1" fill="var(--g1-monkey-eye-shine)"/>
                  <circle cx="-9.8" cy="-94.2" r="0.9" fill="var(--g1-monkey-eye-shine)"/>

                  <ellipse cx="11.5" cy="-96" rx="5.4" ry="6.2" fill="var(--g1-monkey-eye)"/>
                  <circle cx="9.8" cy="-98.4" r="2.1" fill="var(--g1-monkey-eye-shine)"/>
                  <circle cx="13.2" cy="-94.2" r="0.9" fill="var(--g1-monkey-eye-shine)"/>
                </g>

                <!-- Eyelids layer for natural blink -->
                <g class="g1-monkey-eyelids">
                  <ellipse cx="-11.5" cy="-96" rx="6.2" ry="6.8" fill="var(--g1-monkey-cream)"/>
                  <path d="M -17 -95 Q -11.5 -91 -6 -95" fill="none" stroke="var(--g1-monkey-outline)" stroke-width="2.2" stroke-linecap="round"/>
                  <ellipse cx="11.5" cy="-96" rx="6.2" ry="6.8" fill="var(--g1-monkey-cream)"/>
                  <path d="M 6 -95 Q 11.5 -91 17 -95" fill="none" stroke="var(--g1-monkey-outline)" stroke-width="2.2" stroke-linecap="round"/>
                </g>

                <!-- Cute little nose -->
                <ellipse cx="0" cy="-87.5" rx="3.8" ry="2.4" fill="var(--g1-monkey-nose)"/>

                <!-- Idle calm friendly smile -->
                <path class="g1-monkey-mouth-idle"
                      d="M -9 -80 Q 0 -72.5 9 -80"
                      fill="none" stroke="var(--g1-monkey-mouth)" stroke-width="2.6" stroke-linecap="round"/>

                <!-- Joyful wide smile on success -->
                <g class="g1-monkey-mouth-happy">
                  <path d="M -12 -81 Q 0 -67 12 -81 Q 0 -78 -12 -81 Z"
                        fill="var(--g1-monkey-mouth)" stroke="var(--g1-monkey-mouth)" stroke-width="1.8" stroke-linejoin="round"/>
                  <ellipse cx="0" cy="-74.5" rx="5.5" ry="2.6" fill="var(--g1-monkey-tongue)"/>
                </g>
              </g>

              <!-- Staggered celebratory SVG sparkles & confetti dots (visible only on success) -->
              <g class="g1-monkey-celebration-stars" aria-hidden="true">
                <path class="g1-spark g1-spark-1"
                      d="M -52 -118 L -49 -110 L -41 -107 L -49 -104 L -52 -96 L -55 -104 L -63 -107 L -55 -110 Z"
                      fill="var(--g1-hint-glow)"/>
                <path class="g1-spark g1-spark-2"
                      d="M 52 -124 L 54.5 -118 L 60.5 -115.5 L 54.5 -113 L 52 -107 L 49.5 -113 L 43.5 -115.5 L 49.5 -118 Z"
                      fill="var(--g1-success-glow)"/>
                <circle class="g1-spark g1-spark-3" cx="-36" cy="-134" r="4.2" fill="var(--g1-success-glow)"/>
                <circle class="g1-spark g1-spark-4" cx="34" cy="-138" r="3.6" fill="var(--g1-hint-glow)"/>
              </g>
                </g>
              </g>
            </g>
          </g>
        </g>

        <!-- Wide invisible touch/click target covering the entire monkey body -->
        <rect class="g1-monkey-hit"
              x="-66" y="-146" width="132" height="154" rx="28"
              fill="transparent"/>
      </g>
    `;
  }

  /**
   * Renders the complete Slide 1 ("فَوْقَ") cartoon scene:
   * - Calm sunlit meadow sky & hills
   * - Cartoon tree with a sturdy trunk and unmistakable horizontal branch
   * - Independent highlight layers on the branch for gentle hint & success
   * - Two equal-scale monkeys: one sitting squarely ON TOP of the branch,
   *   one standing on the grassy ground beside the tree trunk.
   */
  function renderTreeAboveScene() {
    const branchMonkey = renderCartoonMonkey({
      id: 'g1-monkey-branch',
      roleKey: 'branch',
      pose: 'sit',
      x: 204,
      y: 234,
      scale: 0.96,
      ariaLabel: 'القرد الجالس على الغصن'
    });

    const groundMonkey = renderCartoonMonkey({
      id: 'g1-monkey-ground',
      roleKey: 'ground',
      pose: 'stand',
      x: 512,
      y: 392,
      scale: 0.96,
      ariaLabel: 'القرد الواقف على الأرض بجانب جذع الشجرة'
    });

    return `
      <svg id="g1-scene-svg"
           class="g1-scene-svg"
           viewBox="44 14 552 406"
           preserveAspectRatio="xMidYMid meet"
           role="group"
           aria-label="مشهد شجرة كرتونية بغصن أفقي بارز: قرد يجلس فوق الغصن، وقرد آخر يقف على الأرض بجانب جذع الشجرة"
           data-intro="idle"
           data-branch-cue="none">
        <defs>
          <linearGradient id="g1-sky-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-art-sky-top)"/>
            <stop offset="62%" stop-color="var(--g1-art-sky-mid)"/>
            <stop offset="100%" stop-color="var(--g1-art-sky-bot)"/>
          </linearGradient>

          <linearGradient id="g1-grass-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-art-grass-top)"/>
            <stop offset="100%" stop-color="var(--g1-art-grass-bot)"/>
          </linearGradient>

          <linearGradient id="g1-trunk-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="var(--g1-art-bark-light)"/>
            <stop offset="52%" stop-color="var(--g1-art-bark)"/>
            <stop offset="100%" stop-color="var(--g1-art-bark-dark)"/>
          </linearGradient>

          <linearGradient id="g1-branch-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-art-branch-top)"/>
            <stop offset="42%" stop-color="var(--g1-art-bark)"/>
            <stop offset="100%" stop-color="var(--g1-art-bark-dark)"/>
          </linearGradient>

          <filter id="g1-soft-glow" filterUnits="userSpaceOnUse" x="60" y="195" width="340" height="110">
            <feGaussianBlur stdDeviation="7" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <!-- 1. Seamless Full-Bleed Sky (Extends Beyond ViewBox for Edge-to-Edge Framing) -->
        <rect x="-900" y="-700" width="2440" height="1140" fill="url(#g1-sky-grad)"/>

        <!-- Soft sunlit glow & two quiet stationary clouds -->
        <circle cx="102" cy="70" r="34" fill="var(--g1-art-sun-halo)" opacity="0.72"/>
        <circle cx="102" cy="70" r="22" fill="var(--g1-art-sun-core)" opacity="0.88"/>

        <g fill="var(--g1-art-cloud)" opacity="0.82" aria-hidden="true">
          <path d="M 148 76 C 148 65, 159 58, 171 60 C 178 49, 196 49, 204 60 C 215 59, 224 67, 224 76 Z"/>
          <path d="M 508 82 C 508 73, 517 67, 527 69 C 533 60, 548 60, 554 69 C 563 68, 570 74, 570 82 Z"/>
        </g>

        <!-- 2. Gentle Full-Bleed Background Meadow Hills -->
        <path d="M -900 340 Q -200 296 180 326 Q 380 342 640 318 Q 1000 290 1540 334 L 1540 1200 L -900 1200 Z"
              fill="var(--g1-art-hill-far)"/>
        <path d="M -900 360 Q -120 330 220 344 Q 440 358 680 342 Q 1040 322 1540 356 L 1540 1200 L -900 1200 Z"
              fill="var(--g1-art-hill-near)"/>

        <!-- 3. Full-Bleed Foreground Grassy Ground -->
        <path d="M -900 368 Q 120 352 365 362 Q 640 358 1540 368 L 1540 1200 L -900 1200 Z"
              fill="url(#g1-grass-grad)"/>

        <!-- Subtle grass tufts (kept quiet & low-contrast) -->
        <g stroke="var(--g1-art-grass-tuft)" stroke-width="2.4" stroke-linecap="round" fill="none" opacity="0.62" aria-hidden="true">
          <path d="M 96 400 Q 93 390 88 386 M 96 400 Q 98 388 102 384 M 96 400 Q 102 392 108 389"/>
          <path d="M 218 408 Q 215 399 210 396 M 218 408 Q 221 398 225 395"/>
          <path d="M 572 404 Q 569 394 564 391 M 572 404 Q 575 393 580 390"/>
        </g>

        <!-- 4. Cartoon Tree: Ground Shadow, Canopy Back, Trunk & Prominent Horizontal Branch -->
        <ellipse cx="384" cy="395" rx="76" ry="15" fill="var(--g1-art-shadow)"/>

        <!-- Back foliage layer -->
        <g aria-hidden="true">
          <circle cx="322" cy="138" r="52" fill="var(--g1-art-leaf-dark)"/>
          <circle cx="448" cy="144" r="56" fill="var(--g1-art-leaf-dark)"/>
          <circle cx="386" cy="96" r="64" fill="var(--g1-art-leaf-dark)"/>
        </g>

        <!-- Sturdy Tree Trunk -->
        <g id="g1-tree-trunk">
          <path d="M 352 166
                   C 350 230, 344 304, 336 364
                   C 333 380, 322 390, 308 394
                   C 340 398, 428 398, 460 394
                   C 444 388, 434 378, 430 362
                   C 420 302, 418 228, 420 166 Z"
                fill="url(#g1-trunk-grad)"
                stroke="var(--g1-art-bark-dark)"
                stroke-width="3"
                stroke-linejoin="round"/>
          <!-- Bark grain accents -->
          <path d="M 368 205 C 365 256, 363 310, 358 358"
                fill="none" stroke="var(--g1-art-bark-dark)" stroke-width="2.4" stroke-linecap="round" opacity="0.45"/>
          <path d="M 402 222 C 402 272, 405 320, 412 362"
                fill="none" stroke="var(--g1-art-bark-dark)" stroke-width="2.4" stroke-linecap="round" opacity="0.42"/>
          <ellipse cx="384" cy="312" rx="7" ry="11" fill="var(--g1-art-bark-dark)" opacity="0.32"/>
        </g>

        <!-- Prominent Horizontal Branch (Clear, Flat Top Surface at y=233) -->
        <g id="g1-branch-group">
          <!-- Gentle warm golden glow halo (shown on wrong-monkey hint) -->
          <g class="g1-branch-hint-aura" filter="url(#g1-soft-glow)">
            <path d="M 356 232 L 106 232 C 92 232, 92 256, 108 258 L 356 264 Z"
                  fill="none" stroke="var(--g1-hint-glow)" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
          </g>

          <!-- Main horizontal branch body -->
          <path d="M 366 230
                   C 310 232, 224 232, 108 234
                   C 95 234.5, 92 249, 104 252
                   C 158 256, 286 258, 358 266 Z"
                fill="url(#g1-branch-grad)"
                stroke="var(--g1-art-bark-dark)"
                stroke-width="3"
                stroke-linejoin="round"/>

          <!-- Organic seamless wood blend over trunk-branch joint (removes hard seam line) -->
          <path d="M 346 232 C 356 231, 364 226, 370 218 L 372 278 C 364 270, 356 266, 344 264 Z"
                fill="var(--g1-art-bark)"/>

          <!-- Sunlit upper rim of the branch so the top surface reads clearly -->
          <path d="M 354 233 C 296 235, 206 235, 110 237"
                fill="none" stroke="var(--g1-art-branch-top)" stroke-width="4.5" stroke-linecap="round" opacity="0.88"/>

          <!-- Branch bark details -->
          <path d="M 278 248 Q 248 245 218 249"
                fill="none" stroke="var(--g1-art-bark-dark)" stroke-width="2.2" stroke-linecap="round" opacity="0.48"/>
          <path d="M 164 246 Q 144 244 126 247"
                fill="none" stroke="var(--g1-art-bark-dark)" stroke-width="2" stroke-linecap="round" opacity="0.45"/>

          <!-- Cheerful pair of leaves at the tip of the horizontal branch (sways softly in breeze) -->
          <g class="g1-branch-leaves">
            <path d="M 104 239 C 88 228, 76 232, 74 242 C 84 247, 96 245, 104 239 Z"
                  fill="var(--g1-art-leaf-mid)" stroke="var(--g1-art-leaf-dark)" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M 110 235 C 98 218, 88 212, 82 222 C 88 231, 98 236, 110 235 Z"
                  fill="var(--g1-art-leaf-light)" stroke="var(--g1-art-leaf-dark)" stroke-width="2.2" stroke-linejoin="round"/>
          </g>

          <!-- Shimmering golden sweep along the branch top (hint cue) -->
          <path class="g1-branch-hint-sweep"
                d="M 352 234 L 114 237"
                fill="none" stroke="var(--g1-art-sun-core)" stroke-width="5.5" stroke-linecap="round"/>

          <!-- Prominent warm highlight directly beneath the sitting monkey's feet on success -->
          <g class="g1-branch-success-aura" filter="url(#g1-soft-glow)">
            <rect x="136" y="230" width="136" height="10" rx="5" fill="var(--g1-hint-glow)"/>
            <rect x="148" y="232" width="112" height="5" rx="2.5" fill="var(--g1-art-sun-core)"/>
          </g>
        </g>

        <!-- Front lush leafy crown (framed high & right so branch monkey stands out cleanly against sky) -->
        <g aria-hidden="true">
          <circle cx="386" cy="86" r="56" fill="var(--g1-art-leaf-mid)"/>
          <circle cx="332" cy="116" r="46" fill="var(--g1-art-leaf-mid)"/>
          <circle cx="446" cy="118" r="50" fill="var(--g1-art-leaf-mid)"/>
          <circle cx="390" cy="144" r="46" fill="var(--g1-art-leaf-mid)"/>
          <circle cx="486" cy="144" r="34" fill="var(--g1-art-leaf-mid)"/>

          <!-- Sunlit upper canopy highlights -->
          <circle cx="372" cy="68" r="30" fill="var(--g1-art-leaf-light)"/>
          <circle cx="326" cy="98" r="24" fill="var(--g1-art-leaf-light)"/>
          <circle cx="432" cy="94" r="28" fill="var(--g1-art-leaf-light)"/>
          <circle cx="396" cy="120" r="24" fill="var(--g1-art-leaf-light)"/>
          <circle cx="364" cy="58" r="13" fill="var(--g1-art-leaf-highlight)" opacity="0.72"/>
          <circle cx="426" cy="82" r="11" fill="var(--g1-art-leaf-highlight)" opacity="0.65"/>
        </g>

        <!-- 5. The Two Interactive Monkeys (Equal Scale, Equal Visual Weight) -->
        ${branchMonkey}
        ${groundMonkey}
      </svg>
    `;
  }

  /**
   * Renders the Slide 2 ("تَحْتَ") cartoon scene:
   * - Same warm storybook tree, sky, hills & consistent cartoon monkey model.
   * - Horizontal branch sits slightly higher with a generous clear space beneath it.
   * - Two equal-scale monkeys: one sitting ON TOP of the branch, and one standing
   *   DIRECTLY UNDER the horizontal branch on the shaded grass.
   */
  function renderTreeUnderScene() {
    const topMonkey = renderCartoonMonkey({
      id: 'g1-monkey-top',
      roleKey: 'top',
      pose: 'sit',
      x: 248,
      y: 213,
      scale: 0.92,
      ariaLabel: 'القرد الجالس فوق الغصن'
    });

    const underMonkey = renderCartoonMonkey({
      id: 'g1-monkey-under',
      roleKey: 'under',
      pose: 'stand',
      x: 248,
      y: 396,
      scale: 0.92,
      ariaLabel: 'القرد الواقف تحت الغصن'
    });

    return `
      <svg id="g1-scene-svg"
           class="g1-scene-svg"
           viewBox="44 14 552 406"
           preserveAspectRatio="xMidYMid meet"
           role="group"
           aria-label="مشهد شجرة كرتونية بغصن أفقي بارز: قرد يجلس فوق الغصن، وقرد آخر يقف على الأرض تحت الغصن مباشرة"
           data-intro="idle"
           data-branch-cue="none">
        <defs>
          <linearGradient id="g1-u-sky-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-art-sky-top)"/>
            <stop offset="62%" stop-color="var(--g1-art-sky-mid)"/>
            <stop offset="100%" stop-color="var(--g1-art-sky-bot)"/>
          </linearGradient>

          <linearGradient id="g1-u-grass-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-art-grass-top)"/>
            <stop offset="100%" stop-color="var(--g1-art-grass-bot)"/>
          </linearGradient>

          <linearGradient id="g1-u-trunk-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="var(--g1-art-bark-light)"/>
            <stop offset="52%" stop-color="var(--g1-art-bark)"/>
            <stop offset="100%" stop-color="var(--g1-art-bark-dark)"/>
          </linearGradient>

          <linearGradient id="g1-u-branch-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-art-branch-top)"/>
            <stop offset="42%" stop-color="var(--g1-art-bark)"/>
            <stop offset="100%" stop-color="var(--g1-art-bark-dark)"/>
          </linearGradient>

          <linearGradient id="g1-u-down-beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-hint-glow)" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="var(--g1-hint-glow)" stop-opacity="0"/>
          </linearGradient>

          <filter id="g1-u-soft-glow" filterUnits="userSpaceOnUse" x="80" y="185" width="360" height="145">
            <feGaussianBlur stdDeviation="7" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <!-- 1. Seamless Full-Bleed Sky -->
        <rect x="-900" y="-700" width="2440" height="1140" fill="url(#g1-u-sky-grad)"/>

        <!-- Quiet Sun & Stationary Clouds -->
        <circle cx="102" cy="70" r="34" fill="var(--g1-art-sun-halo)" opacity="0.72"/>
        <circle cx="102" cy="70" r="22" fill="var(--g1-art-sun-core)" opacity="0.88"/>

        <g fill="var(--g1-art-cloud)" opacity="0.82" aria-hidden="true">
          <path d="M 148 76 C 148 65, 159 58, 171 60 C 178 49, 196 49, 204 60 C 215 59, 224 67, 224 76 Z"/>
          <path d="M 516 82 C 516 73, 525 67, 535 69 C 541 60, 556 60, 562 69 C 571 68, 578 74, 578 82 Z"/>
        </g>

        <!-- 2. Gentle Background Meadow Hills -->
        <path d="M -900 340 Q -200 296 180 326 Q 380 342 640 318 Q 1000 290 1540 334 L 1540 1200 L -900 1200 Z"
              fill="var(--g1-art-hill-far)"/>
        <path d="M -900 360 Q -120 330 220 344 Q 440 358 680 342 Q 1040 322 1540 356 L 1540 1200 L -900 1200 Z"
              fill="var(--g1-art-hill-near)"/>

        <!-- 3. Full-Bleed Foreground Grassy Ground -->
        <path d="M -900 368 Q 120 352 365 362 Q 640 358 1540 368 L 1540 1200 L -900 1200 Z"
              fill="url(#g1-u-grass-grad)"/>

        <!-- Subtle grass tufts -->
        <g stroke="var(--g1-art-grass-tuft)" stroke-width="2.4" stroke-linecap="round" fill="none" opacity="0.62" aria-hidden="true">
          <path d="M 96 402 Q 93 392 88 388 M 96 402 Q 98 390 102 386 M 96 402 Q 102 394 108 391"/>
          <path d="M 556 402 Q 553 392 548 389 M 556 402 Q 559 391 564 388"/>
        </g>

        <!-- Soft branch shade on the grass directly underneath the horizontal branch -->
        <ellipse cx="248" cy="397" rx="108" ry="13" fill="var(--g1-art-shadow)" opacity="0.58"/>

        <!-- 4. Cartoon Tree (Consistent Identity with Slide 1, Shifted Slightly Right to Center Branch) -->
        <ellipse cx="426" cy="395" rx="76" ry="15" fill="var(--g1-art-shadow)"/>

        <!-- Back foliage layer -->
        <g aria-hidden="true">
          <circle cx="364" cy="134" r="52" fill="var(--g1-art-leaf-dark)"/>
          <circle cx="490" cy="140" r="56" fill="var(--g1-art-leaf-dark)"/>
          <circle cx="428" cy="92" r="64" fill="var(--g1-art-leaf-dark)"/>
        </g>

        <!-- Sturdy Tree Trunk -->
        <g id="g1-tree-trunk">
          <path d="M 394 162
                   C 392 226, 386 302, 378 364
                   C 375 380, 364 390, 350 394
                   C 382 398, 470 398, 502 394
                   C 486 388, 476 378, 472 362
                   C 462 300, 460 224, 462 162 Z"
                fill="url(#g1-u-trunk-grad)"
                stroke="var(--g1-art-bark-dark)"
                stroke-width="3"
                stroke-linejoin="round"/>
          <path d="M 410 202 C 407 254, 405 308, 400 358"
                fill="none" stroke="var(--g1-art-bark-dark)" stroke-width="2.4" stroke-linecap="round" opacity="0.45"/>
          <path d="M 444 218 C 444 270, 447 318, 454 362"
                fill="none" stroke="var(--g1-art-bark-dark)" stroke-width="2.4" stroke-linecap="round" opacity="0.42"/>
          <ellipse cx="426" cy="312" rx="7" ry="11" fill="var(--g1-art-bark-dark)" opacity="0.32"/>
        </g>

        <!-- Prominent Horizontal Branch (Top y=212, Underside y=238, Generous Open Space Below) -->
        <g id="g1-branch-group">
          <!-- Soft downward hint glow beneath the underside of the branch (wrong-choice hint) -->
          <g class="g1-branch-hint-aura">
            <polygon points="134,238 386,244 374,296 146,296" fill="url(#g1-u-down-beam)"/>
            <g filter="url(#g1-u-soft-glow)">
              <rect x="132" y="233" width="256" height="12" rx="6" fill="var(--g1-hint-glow)"/>
            </g>
          </g>

          <!-- Main horizontal branch body -->
          <path d="M 408 210
                   C 350 212, 260 212, 132 214
                   C 118 214.5, 115 229, 128 232
                   C 184 236, 326 238, 400 246 Z"
                fill="url(#g1-u-branch-grad)"
                stroke="var(--g1-art-bark-dark)"
                stroke-width="3"
                stroke-linejoin="round"/>

          <!-- Seamless wood collar over trunk-branch joint -->
          <path d="M 388 212 C 398 211, 406 206, 412 198 L 414 258 C 406 250, 398 246, 386 244 Z"
                fill="var(--g1-art-bark)"/>

          <!-- Sunlit upper rim -->
          <path d="M 396 213 C 336 215, 240 215, 134 217"
                fill="none" stroke="var(--g1-art-branch-top)" stroke-width="4.5" stroke-linecap="round" opacity="0.88"/>

          <!-- Bark details -->
          <path d="M 318 228 Q 288 225 258 229"
                fill="none" stroke="var(--g1-art-bark-dark)" stroke-width="2.2" stroke-linecap="round" opacity="0.48"/>
          <path d="M 196 226 Q 174 224 154 227"
                fill="none" stroke="var(--g1-art-bark-dark)" stroke-width="2" stroke-linecap="round" opacity="0.45"/>

          <!-- Cheerful twin leaves at tip of branch (sways softly in breeze) -->
          <g class="g1-branch-leaves">
            <path d="M 128 219 C 112 208, 100 212, 98 222 C 108 227, 120 225, 128 219 Z"
                  fill="var(--g1-art-leaf-mid)" stroke="var(--g1-art-leaf-dark)" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M 134 215 C 122 198, 112 192, 106 202 C 112 211, 122 216, 134 215 Z"
                  fill="var(--g1-art-leaf-light)" stroke="var(--g1-art-leaf-dark)" stroke-width="2.2" stroke-linejoin="round"/>
          </g>

          <!-- Shimmering golden sweep along the branch underside (hint cue) -->
          <path class="g1-branch-hint-sweep"
                d="M 384 240 L 138 234"
                fill="none" stroke="var(--g1-art-sun-core)" stroke-width="5.5" stroke-linecap="round"/>

          <!-- Warm underside highlight directly above the under-branch monkey on success -->
          <g class="g1-branch-success-aura" filter="url(#g1-u-soft-glow)">
            <rect x="176" y="232" width="144" height="10" rx="5" fill="var(--g1-hint-glow)"/>
            <rect x="190" y="234" width="116" height="5" rx="2.5" fill="var(--g1-art-sun-core)"/>
          </g>
        </g>

        <!-- Front lush leafy crown -->
        <g aria-hidden="true">
          <circle cx="428" cy="82" r="56" fill="var(--g1-art-leaf-mid)"/>
          <circle cx="374" cy="112" r="46" fill="var(--g1-art-leaf-mid)"/>
          <circle cx="488" cy="114" r="50" fill="var(--g1-art-leaf-mid)"/>
          <circle cx="432" cy="140" r="46" fill="var(--g1-art-leaf-mid)"/>
          <circle cx="528" cy="140" r="34" fill="var(--g1-art-leaf-mid)"/>

          <circle cx="414" cy="64" r="30" fill="var(--g1-art-leaf-light)"/>
          <circle cx="368" cy="94" r="24" fill="var(--g1-art-leaf-light)"/>
          <circle cx="474" cy="90" r="28" fill="var(--g1-art-leaf-light)"/>
          <circle cx="438" cy="116" r="24" fill="var(--g1-art-leaf-light)"/>
          <circle cx="406" cy="54" r="13" fill="var(--g1-art-leaf-highlight)" opacity="0.72"/>
          <circle cx="468" cy="78" r="11" fill="var(--g1-art-leaf-highlight)" opacity="0.65"/>
        </g>

        <!-- 5. The Two Interactive Monkeys (Identical Size, Color & Charm) -->
        ${topMonkey}
        ${underMonkey}
      </svg>
    `;
  }

  /**
   * Renders the reusable Grade 1 storybook bird character (inspired by p. 8).
   * Local coordinate origin (0, 0) sits at the bottom contact line of the bird's feet.
   */
  function renderCartoonBird(opts) {
    const id = escAttr(opts.id);
    const roleKey = escAttr(opts.roleKey || opts.id);
    const ariaLabel = escAttr(opts.ariaLabel || 'طائر صغير');
    const x = Number(opts.x) || 0;
    const y = Number(opts.y) || 0;
    const scale = typeof opts.scale === 'number' ? opts.scale : 1;
    const enterClass = opts.enterClass ? ' ' + escAttr(opts.enterClass) : '';
    const celebrateMode = escAttr(opts.celebrateMode || 'bounce');
    const showShadow = opts.showShadow !== false;

    return `
      <g id="${id}"
         class="g1-bird-btn"
         data-bird="${roleKey}"
         data-celebrate="${celebrateMode}"
         data-mood="idle"
         data-flap="idle"
         data-nudge="idle"
         data-selected="false"
         role="button"
         tabindex="0"
         aria-label="${ariaLabel}"
         transform="translate(${x} ${y}) scale(${scale})">

        <!-- Accessible keyboard-only focus ring -->
        <rect class="g1-bird-focus-ring"
              x="-60" y="-114" width="120" height="122" rx="26"
              fill="none" stroke="var(--g1-focus)" stroke-width="3.5" stroke-dasharray="8 6"/>

        <g class="g1-bird-motion${enterClass}">
          ${showShadow ? '<ellipse class="g1-bird-shadow" cx="0" cy="1" rx="32" ry="6.5" fill="var(--g1-art-shadow)"/>' : ''}

          <g class="g1-bird-art">
            <g class="g1-bird-body-bounce">
              <!-- Cute little legs & feet planted cleanly at y=0 -->
              <g stroke="var(--g1-bird-outline)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
                <path d="M -13 -16 L -13 -3 M -19 -1 L -13 -3 L -8 -1"/>
                <path d="M 13 -16 L 13 -3 M 8 -1 L 13 -3 L 19 -1"/>
              </g>

              <!-- Left & Right expressive wings (flutter on hop & flap cheerfully on success) -->
              <g class="g1-bird-wing-left">
                <path d="M -33 -60 C -54 -56, -58 -36, -42 -26 C -34 -22, -26 -28, -28 -44 Z"
                      fill="var(--g1-bird-body-dark)" stroke="var(--g1-bird-outline)" stroke-width="2.6" stroke-linejoin="round"/>
                <path d="M -36 -50 C -46 -46, -48 -36, -40 -31"
                      fill="none" stroke="var(--g1-bird-body-light)" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/>
              </g>

              <g class="g1-bird-wing-right">
                <path d="M 33 -60 C 54 -56, 58 -36, 42 -26 C 34 -22, 26 -28, 28 -44 Z"
                      fill="var(--g1-bird-body-dark)" stroke="var(--g1-bird-outline)" stroke-width="2.6" stroke-linejoin="round"/>
                <path d="M 36 -50 C 46 -46, 48 -36, 40 -31"
                      fill="none" stroke="var(--g1-bird-body-light)" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/>
              </g>

              <!-- Plump round terracotta storybook body & head -->
              <ellipse cx="0" cy="-55" rx="38" ry="44"
                       fill="var(--g1-bird-body)" stroke="var(--g1-bird-outline)" stroke-width="2.6"/>

              <!-- Soft sunlit feather crown highlight & twin tufts -->
              <ellipse cx="0" cy="-84" rx="22" ry="9" fill="var(--g1-bird-body-light)" opacity="0.55"/>
              <path d="M -9 -97 C -12 -108, -2 -110, 0 -98 C 4 -109, 13 -106, 9 -96"
                    fill="var(--g1-bird-body)" stroke="var(--g1-bird-outline)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>

              <!-- Warm cream tummy patch -->
              <ellipse cx="0" cy="-36" rx="23" ry="22" fill="var(--g1-bird-belly)"/>
              <!-- Gentle feather scallops on belly -->
              <path d="M -10 -41 Q -6 -37 -2 -41 M 2 -41 Q 6 -37 10 -41 M -4 -31 Q 0 -27 4 -31"
                    fill="none" stroke="var(--g1-bird-body-light)" stroke-width="2" stroke-linecap="round" opacity="0.65"/>

              <!-- Soft rosy cheeks -->
              <ellipse cx="-24" cy="-57" rx="5.5" ry="3.4" fill="var(--g1-bird-cheek)" opacity="0.65"/>
              <ellipse cx="24" cy="-57" rx="5.5" ry="3.4" fill="var(--g1-bird-cheek)" opacity="0.65"/>

              <!-- Big expressive storybook owl-bird eyes -->
              <g class="g1-bird-eyes">
                <circle cx="-14.5" cy="-70" r="12.2" fill="var(--g1-bird-eye-ring)" stroke="var(--g1-bird-outline)" stroke-width="2.2"/>
                <circle cx="-13.5" cy="-70" r="6.8" fill="var(--g1-monkey-eye)"/>
                <circle cx="-15.5" cy="-72.5" r="2.4" fill="var(--g1-monkey-eye-shine)"/>
                <circle cx="-11.2" cy="-68" r="1" fill="var(--g1-monkey-eye-shine)"/>

                <circle cx="14.5" cy="-70" r="12.2" fill="var(--g1-bird-eye-ring)" stroke="var(--g1-bird-outline)" stroke-width="2.2"/>
                <circle cx="13.5" cy="-70" r="6.8" fill="var(--g1-monkey-eye)"/>
                <circle cx="11.5" cy="-72.5" r="2.4" fill="var(--g1-monkey-eye-shine)"/>
                <circle cx="15.8" cy="-68" r="1" fill="var(--g1-monkey-eye-shine)"/>
              </g>

              <!-- Eyelids for expressive blink -->
              <g class="g1-bird-eyelids">
                <circle cx="-14.5" cy="-70" r="11.2" fill="var(--g1-bird-body)"/>
                <path d="M -22 -69 Q -14.5 -64 -7 -69" fill="none" stroke="var(--g1-bird-outline)" stroke-width="2.2" stroke-linecap="round"/>
                <circle cx="14.5" cy="-70" r="11.2" fill="var(--g1-bird-body)"/>
                <path d="M 7 -69 Q 14.5 -64 22 -69" fill="none" stroke="var(--g1-bird-outline)" stroke-width="2.2" stroke-linecap="round"/>
              </g>

              <!-- Cute golden beak: calm idle vs cheerful chirping happy state -->
              <path class="g1-bird-beak-idle"
                    d="M 0 -63 L 8 -57 L 0 -50 L -8 -57 Z"
                    fill="var(--g1-bird-beak)" stroke="var(--g1-bird-outline)" stroke-width="2.2" stroke-linejoin="round"/>

              <g class="g1-bird-beak-happy">
                <path d="M -8 -58 L 0 -64 L 8 -58 Z"
                      fill="var(--g1-bird-beak)" stroke="var(--g1-bird-outline)" stroke-width="2" stroke-linejoin="round"/>
                <path d="M -7 -57 Q 0 -46 7 -57 Z"
                      fill="var(--g1-monkey-mouth)" stroke="var(--g1-bird-outline)" stroke-width="2" stroke-linejoin="round"/>
                <ellipse cx="0" cy="-53" rx="3.4" ry="1.8" fill="var(--g1-monkey-tongue)"/>
              </g>

              <!-- Staggered celebratory SVG sparkles & confetti dots on success -->
              <g class="g1-bird-celebration-stars" aria-hidden="true">
                <path class="g1-spark g1-spark-1"
                      d="M -54 -96 L -51 -88 L -43 -85 L -51 -82 L -54 -74 L -57 -82 L -65 -85 L -57 -88 Z"
                      fill="var(--g1-hint-glow)"/>
                <path class="g1-spark g1-spark-2"
                      d="M 54 -102 L 56.5 -96 L 62.5 -93.5 L 56.5 -91 L 54 -85 L 51.5 -91 L 45.5 -93.5 L 51.5 -96 Z"
                      fill="var(--g1-success-glow)"/>
                <circle class="g1-spark g1-spark-3" cx="-34" cy="-112" r="4" fill="var(--g1-success-glow)"/>
                <circle class="g1-spark g1-spark-4" cx="34" cy="-114" r="3.5" fill="var(--g1-hint-glow)"/>
              </g>
            </g>
          </g>
        </g>

        <!-- Wide invisible touch target covering the bird silhouette -->
        <rect class="g1-bird-hit"
              x="-62" y="-114" width="124" height="122" rx="26"
              fill="transparent"/>
      </g>
    `;
  }

  /**
   * Renders a crisp 3D blue toy cube/box (front-bottom center at x, y).
   * Decorative only (pointer-events="none") so occluded behind-bird taps work smoothly.
   */
  function renderBlueBox(opts) {
    const x = Number(opts.x) || 0;
    const y = Number(opts.y) || 0;
    const w = Number(opts.w) || 116;
    const h = Number(opts.h) || 96;
    const dx = Number(opts.dx) || 18;
    const dy = Number(opts.dy) || 26;
    const hw = w / 2;
    const xL = x - hw;
    const xR = x + hw;
    const yTop = y - h;
    const showFrontHint = Boolean(opts.showFrontHint);
    const showBackHint = Boolean(opts.showBackHint);

    return `
      <g class="g1-blue-box" pointer-events="none" aria-hidden="true">
        <!-- Soft grounded shadow beneath the 3D box -->
        <ellipse cx="${x + 8}" cy="${y + 2}" rx="${hw + 14}" ry="12" fill="var(--g1-art-shadow)"/>

        ${
          showFrontHint
            ? `<g class="g1-box-hint-aura" filter="url(#g1-b-soft-glow)">
                 <rect x="${xL - 6}" y="${y - 6}" width="${w + 12}" height="24" rx="12" fill="var(--g1-hint-glow)"/>
                 <rect x="${xL}" y="${yTop}" width="${w}" height="${h}" rx="6"
                       fill="none" stroke="var(--g1-hint-glow)" stroke-width="8"/>
               </g>`
            : ''
        }

        ${
          showBackHint
            ? `<g class="g1-box-hint-aura" filter="url(#g1-b-soft-glow)">
                 <rect x="${xL + dx - 6}" y="${yTop - dy - 10}" width="${w + 12}" height="16" rx="8" fill="var(--g1-hint-glow)"/>
               </g>`
            : ''
        }

        <!-- 3D Top Face -->
        <polygon points="${xL},${yTop} ${xL + dx},${yTop - dy} ${xR + dx},${yTop - dy} ${xR},${yTop}"
                 fill="var(--g1-box-top)" stroke="var(--g1-box-outline)" stroke-width="2.6" stroke-linejoin="round"/>

        <!-- 3D Right Side Depth Face -->
        <polygon points="${xR},${yTop} ${xR + dx},${yTop - dy} ${xR + dx},${y - dy} ${xR},${y}"
                 fill="var(--g1-box-side)" stroke="var(--g1-box-outline)" stroke-width="2.6" stroke-linejoin="round"/>

        <!-- 3D Front Face -->
        <rect x="${xL}" y="${yTop}" width="${w}" height="${h}" rx="4"
              fill="var(--g1-box-front)" stroke="var(--g1-box-outline)" stroke-width="2.6" stroke-linejoin="round"/>

        <!-- Subtle sunlit top-front edge highlight -->
        <line x1="${xL + 6}" y1="${yTop + 4}" x2="${xR - 6}" y2="${yTop + 4}"
              stroke="var(--g1-box-rim)" stroke-width="3.5" stroke-linecap="round" opacity="0.82"/>

        ${
          showBackHint
            ? `<path class="g1-box-hint-sweep"
                     d="M ${xL + dx + 4} ${yTop - dy} L ${xR + dx - 4} ${yTop - dy}"
                     fill="none" stroke="var(--g1-art-sun-core)" stroke-width="5" stroke-linecap="round"/>`
            : ''
        }
      </g>
    `;
  }

  /**
   * Renders Slide 3 ("أَمامَ"): Two identical 3D blue boxes on a sunlit garden patio.
   * - Left pair: Bird stands BEHIND the box (lower body genuinely occluded by box).
   * - Right pair: Bird stands IN FRONT OF the box (full body & feet visible in front,
   *   occluding the lower front face of the box).
   */
  function renderBirdBoxFrontScene() {
    const behindBird = renderCartoonBird({
      id: 'g1-bird-behind',
      roleKey: 'behind',
      x: 200,
      y: 274,
      scale: 0.96,
      enterClass: 'g1-bird-enter-behind',
      showShadow: false,
      ariaLabel: 'الطير الذي خلف الصندوق'
    });

    const frontBird = renderCartoonBird({
      id: 'g1-bird-front',
      roleKey: 'front',
      x: 448,
      y: 368,
      scale: 0.96,
      enterClass: 'g1-bird-enter-front',
      showShadow: true,
      ariaLabel: 'الطير الذي أمام الصندوق'
    });

    const leftBox = renderBlueBox({ x: 192, y: 342, showFrontHint: true });
    const rightBox = renderBlueBox({ x: 448, y: 342, showFrontHint: true });

    return `
      <svg id="g1-scene-svg"
           class="g1-scene-svg"
           viewBox="44 14 552 406"
           preserveAspectRatio="xMidYMid meet"
           role="group"
           aria-label="مشهد صندوقين أزرقين متماثلين: طائر يقف خلف الصندوق الأيسر، وطائر آخر يقف أمام الصندوق الأيمن"
           data-intro="idle"
           data-box-cue="none">
        <defs>
          <linearGradient id="g1-b-sky-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-art-sky-top)"/>
            <stop offset="62%" stop-color="var(--g1-art-sky-mid)"/>
            <stop offset="100%" stop-color="var(--g1-art-sky-bot)"/>
          </linearGradient>

          <linearGradient id="g1-b-patio-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-patio-top)"/>
            <stop offset="100%" stop-color="var(--g1-patio-bot)"/>
          </linearGradient>

          <filter id="g1-b-soft-glow" filterUnits="userSpaceOnUse" x="70" y="210" width="500" height="190">
            <feGaussianBlur stdDeviation="7" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <!-- 1. Seamless Full-Bleed Morning Sky -->
        <rect x="-900" y="-700" width="2440" height="1060" fill="url(#g1-b-sky-grad)"/>

        <!-- Quiet Sun & Stationary Clouds -->
        <circle cx="534" cy="70" r="32" fill="var(--g1-art-sun-halo)" opacity="0.72"/>
        <circle cx="534" cy="70" r="20" fill="var(--g1-art-sun-core)" opacity="0.88"/>

        <g fill="var(--g1-art-cloud)" opacity="0.82" aria-hidden="true">
          <path d="M 102 78 C 102 68, 112 62, 123 64 C 130 54, 146 54, 153 64 C 163 63, 171 70, 171 78 Z"/>
          <path d="M 304 68 C 304 60, 312 55, 321 57 C 327 49, 340 49, 345 57 C 353 56, 360 61, 360 68 Z"/>
        </g>

        <!-- 2. Gentle Distant Meadow Hills Framing the Sunlit Terrace -->
        <path d="M -900 282 Q -100 242 260 268 Q 520 284 820 256 Q 1160 236 1540 272 L 1540 1200 L -900 1200 Z"
              fill="var(--g1-art-hill-far)"/>
        <path d="M -900 296 Q 60 268 340 284 Q 620 296 1540 278 L 1540 1200 L -900 1200 Z"
              fill="var(--g1-art-hill-near)"/>

        <!-- 3. Full-Bleed Sunlit Garden Patio Floor (Clear Depth Plane for In Front vs Behind) -->
        <rect x="-900" y="294" width="2440" height="920" fill="url(#g1-b-patio-grad)"/>
        <line x1="-900" y1="295" x2="1540" y2="295" stroke="var(--g1-patio-line)" stroke-width="2.5"/>

        <!-- 4. Left Pair: Bird BEHIND Blue Box (True SVG Z-Order Occlusion) -->
        ${behindBird}
        ${leftBox}

        <!-- 5. Right Pair: Bird IN FRONT OF Blue Box (True SVG Z-Order Overlap) -->
        ${rightBox}

        <!-- Warm front-zone contact highlight & expanding ripple under the front bird on success -->
        <g class="g1-box-success-aura" filter="url(#g1-b-soft-glow)" pointer-events="none" aria-hidden="true">
          <ellipse class="g1-contact-ripple" cx="448" cy="368" rx="68" ry="16" fill="none" stroke="var(--g1-hint-glow)" stroke-width="5"/>
          <ellipse cx="448" cy="368" rx="62" ry="13" fill="var(--g1-hint-glow)"/>
          <ellipse cx="448" cy="368" rx="44" ry="6.5" fill="var(--g1-art-sun-core)"/>
        </g>

        ${frontBird}
      </svg>
    `;
  }

  /**
   * Renders Slide 4 ("خَلْفَ"): Same beloved Bird & 3D Blue Box world.
   * - Left pair: Bird hops visibly BEHIND the left blue box so the box hides its lower body.
   *   On success, performs a joyful peek-a-boo bounce behind the back edge while staying behind the box.
   * - Right pair: Bird stands IN FRONT OF the right blue box (full body visible).
   * - Hint illuminates the back-top rim of both boxes to guide attention behind the box.
   */
  function renderBirdBoxBehindScene() {
    const behindBird = renderCartoonBird({
      id: 'g1-bird-behind',
      roleKey: 'behind',
      x: 200,
      y: 274,
      scale: 0.96,
      enterClass: 'g1-bird-enter-behind',
      celebrateMode: 'peek',
      showShadow: false,
      ariaLabel: 'الطير الذي خلف الصندوق'
    });

    const frontBird = renderCartoonBird({
      id: 'g1-bird-front',
      roleKey: 'front',
      x: 448,
      y: 368,
      scale: 0.96,
      enterClass: 'g1-bird-enter-front',
      showShadow: true,
      ariaLabel: 'الطير الذي أمام الصندوق'
    });

    const leftBox = renderBlueBox({ x: 192, y: 342, showBackHint: true });
    const rightBox = renderBlueBox({ x: 448, y: 342, showBackHint: true });

    return `
      <svg id="g1-scene-svg"
           class="g1-scene-svg"
           viewBox="44 14 552 406"
           preserveAspectRatio="xMidYMid meet"
           role="group"
           aria-label="مشهد صندوقين أزرقين متماثلين: طائر يمشي خلف الصندوق الأيسر فيحجب الصندوق أسفل جسمه، وطائر آخر يقف أمام الصندوق الأيمن"
           data-intro="idle"
           data-box-cue="none">
        <defs>
          <linearGradient id="g1-b-sky-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-art-sky-top)"/>
            <stop offset="62%" stop-color="var(--g1-art-sky-mid)"/>
            <stop offset="100%" stop-color="var(--g1-art-sky-bot)"/>
          </linearGradient>

          <linearGradient id="g1-b-patio-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-patio-top)"/>
            <stop offset="100%" stop-color="var(--g1-patio-bot)"/>
          </linearGradient>

          <filter id="g1-b-soft-glow" filterUnits="userSpaceOnUse" x="70" y="180" width="500" height="220">
            <feGaussianBlur stdDeviation="7" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <!-- 1. Seamless Full-Bleed Morning Sky -->
        <rect x="-900" y="-700" width="2440" height="1060" fill="url(#g1-b-sky-grad)"/>

        <!-- Quiet Sun & Stationary Clouds -->
        <circle cx="534" cy="70" r="32" fill="var(--g1-art-sun-halo)" opacity="0.72"/>
        <circle cx="534" cy="70" r="20" fill="var(--g1-art-sun-core)" opacity="0.88"/>

        <g fill="var(--g1-art-cloud)" opacity="0.82" aria-hidden="true">
          <path d="M 102 78 C 102 68, 112 62, 123 64 C 130 54, 146 54, 153 64 C 163 63, 171 70, 171 78 Z"/>
          <path d="M 304 68 C 304 60, 312 55, 321 57 C 327 49, 340 49, 345 57 C 353 56, 360 61, 360 68 Z"/>
        </g>

        <!-- 2. Gentle Distant Meadow Hills -->
        <path d="M -900 282 Q -100 242 260 268 Q 520 284 820 256 Q 1160 236 1540 272 L 1540 1200 L -900 1200 Z"
              fill="var(--g1-art-hill-far)"/>
        <path d="M -900 296 Q 60 268 340 284 Q 620 296 1540 278 L 1540 1200 L -900 1200 Z"
              fill="var(--g1-art-hill-near)"/>

        <!-- 3. Full-Bleed Sunlit Garden Patio Floor -->
        <rect x="-900" y="294" width="2440" height="920" fill="url(#g1-b-patio-grad)"/>
        <line x1="-900" y1="295" x2="1540" y2="295" stroke="var(--g1-patio-line)" stroke-width="2.5"/>

        <!-- 4. Left Pair: Bird BEHIND Blue Box (True SVG Z-Order Occlusion) -->
        ${behindBird}
        ${leftBox}

        <!-- Warm back-rim highlight right along the left box's back top edge on success -->
        <g class="g1-box-success-aura" filter="url(#g1-b-soft-glow)" pointer-events="none" aria-hidden="true">
          <rect x="148" y="215" width="124" height="10" rx="5" fill="var(--g1-hint-glow)"/>
          <rect x="160" y="217.5" width="100" height="5" rx="2.5" fill="var(--g1-art-sun-core)"/>
        </g>

        <!-- 5. Right Pair: Bird IN FRONT OF Blue Box -->
        ${rightBox}
        ${frontBird}
      </svg>
    `;
  }

  /**
   * Renders a large, tactile storybook directional arrow medallion.
   * Uses physical SVG screen coordinates (+X = child's RIGHT, -X = child's LEFT)
   * so arrow direction is 100% faithful to the child facing the screen in RTL.
   */
  function renderDirectionArrow(opts) {
    const id = escAttr(opts.id);
    const dir = opts.direction === 'left' ? 'left' : 'right';
    const x = Number(opts.x) || 0;
    const y = Number(opts.y) || 0;
    const ariaLabel = escAttr(
      opts.ariaLabel || (dir === 'right' ? 'سهم إلى اليمين' : 'سهم إلى اليسار')
    );

    const arrowShape =
      dir === 'right'
        ? 'M -36 -13 L 4 -13 L 4 -29 L 40 0 L 4 29 L 4 13 L -36 13 Z'
        : 'M 36 -13 L -4 -13 L -4 -29 L -40 0 L -4 29 L -4 13 L 36 13 Z';

    const highlightLine =
      dir === 'right'
        ? 'M -29 -7 L 7 -7'
        : 'M 29 -7 L -7 -7';

    return `
      <g id="${id}"
         class="g1-dir-btn"
         data-dir="${dir}"
         data-selected="false"
         data-nudge="idle"
         role="button"
         tabindex="0"
         aria-label="${ariaLabel}"
         transform="translate(${x} ${y})">

        <!-- Accessible keyboard-only focus ring -->
        <rect class="g1-dir-focus-ring"
              x="-72" y="-58" width="144" height="116" rx="30"
              fill="none" stroke="var(--g1-focus)" stroke-width="3.5" stroke-dasharray="8 6"/>

        <g class="g1-dir-art">
          <!-- Tactile storybook medallion backdrop -->
          <rect class="g1-dir-pad"
                x="-64" y="-50" width="128" height="100" rx="26"
                fill="var(--g1-arrow-pad-bg)"
                stroke="var(--g1-arrow-pad-border)"
                stroke-width="3"/>

          <!-- Bold cartoon directional arrow (inspired by textbook p. 8) -->
          <path d="${arrowShape}"
                fill="var(--g1-arrow-fill)"
                stroke="var(--g1-arrow-stroke)"
                stroke-width="3.2"
                stroke-linejoin="round"/>

          <!-- Sunlit upper bevel highlight -->
          <path d="${highlightLine}"
                fill="none"
                stroke="var(--g1-arrow-fill-light)"
                stroke-width="4"
                stroke-linecap="round"
                opacity="0.85"/>
        </g>

        <!-- Wide invisible touch target -->
        <rect class="g1-dir-hit"
              x="-74" y="-60" width="148" height="120" rx="30"
              fill="transparent"/>
      </g>
    `;
  }

  /**
   * Renders the symmetric horizontal meadow direction scene for Slides 5 & 6
   * ("إِلى الْيَمينِ" and "إِلى الْيَسارِ").
   * Uses physical screen coordinates (+X = child's RIGHT, -X = child's LEFT).
   */
  function renderDirectionScene(targetDir) {
    const isLeft = targetDir === 'left';
    const destX = isLeft ? 184 : 456;
    const sweepPath = isLeft ? 'M 282 376 L 138 376' : 'M 358 376 L 502 376';
    const trailX1 = isLeft ? 304 : 336;
    const trailX2 = isLeft ? 200 : 440;
    const monkeyLabel = isLeft
      ? 'القرد الصغير، اسحبه إلى اليسار أو حرّكه بالأسهم'
      : 'القرد الصغير، اسحبه إلى اليمين أو حرّكه بالأسهم';

    const leftArrow = renderDirectionArrow({
      id: 'g1-dir-left',
      direction: 'left',
      x: 164,
      y: 146,
      ariaLabel: 'السهم المتجه إلى اليسار'
    });

    const rightArrow = renderDirectionArrow({
      id: 'g1-dir-right',
      direction: 'right',
      x: 476,
      y: 146,
      ariaLabel: 'السهم المتجه إلى اليمين'
    });

    /* Draggable & keyboard-accessible monkey (ground shadow is tracked separately
       on the footpath so lifting the monkey upward creates true 3D height!). */
    const centerMonkey = renderCartoonMonkey({
      id: 'g1-dir-monkey',
      roleKey: 'walker',
      pose: 'stand',
      x: 320,
      y: 376,
      scale: 0.92,
      showShadow: false,
      draggable: true,
      ariaLabel: monkeyLabel
    });

    return `
      <svg id="g1-scene-svg"
           class="g1-scene-svg"
           viewBox="44 14 552 406"
           preserveAspectRatio="xMidYMid meet"
           role="group"
           aria-label="مشهد قرد صغير قابل للسحب يقف في منتصف مسار الحديقة، وفوقه سهمان متماثلان: سهم إلى اليمين وسهم إلى اليسار"
           data-intro="idle"
           data-drag="idle"
           data-hover-zone="none"
           data-dir-cue="none">
        <defs>
          <linearGradient id="g1-d-sky-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-art-sky-top)"/>
            <stop offset="62%" stop-color="var(--g1-art-sky-mid)"/>
            <stop offset="100%" stop-color="var(--g1-art-sky-bot)"/>
          </linearGradient>

          <linearGradient id="g1-d-grass-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-art-grass-top)"/>
            <stop offset="100%" stop-color="var(--g1-art-grass-bot)"/>
          </linearGradient>

          <filter id="g1-d-soft-glow" filterUnits="userSpaceOnUse" x="60" y="75" width="520" height="330">
            <feGaussianBlur stdDeviation="8" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <!-- 1. Seamless Full-Bleed Sky -->
        <rect x="-900" y="-700" width="2440" height="1060" fill="url(#g1-d-sky-grad)"/>

        <!-- Quiet Sun Centered High & Symmetric Soft Clouds (Zero Left/Right Visual Bias) -->
        <circle cx="320" cy="70" r="30" fill="var(--g1-art-sun-halo)" opacity="0.72"/>
        <circle cx="320" cy="70" r="19" fill="var(--g1-art-sun-core)" opacity="0.88"/>

        <g fill="var(--g1-art-cloud)" opacity="0.82" aria-hidden="true">
          <path d="M 92 72 C 92 63, 101 57, 111 59 C 117 50, 132 50, 138 59 C 147 58, 154 64, 154 72 Z"/>
          <path d="M 486 72 C 486 63, 495 57, 505 59 C 511 50, 526 50, 532 59 C 541 58, 548 64, 548 72 Z"/>
        </g>

        <!-- 2. Symmetric Distant Meadow Hills -->
        <path d="M -900 302 Q -100 264 320 288 Q 740 264 1540 302 L 1540 1200 L -900 1200 Z"
              fill="var(--g1-art-hill-far)"/>
        <path d="M -900 322 Q 40 294 320 310 Q 600 294 1540 322 L 1540 1200 L -900 1200 Z"
              fill="var(--g1-art-hill-near)"/>

        <!-- 3. Full-Bleed Meadow Grass -->
        <rect x="-900" y="324" width="2440" height="880" fill="url(#g1-d-grass-grad)"/>

        <!-- 4. Symmetric Horizontal Garden Footpath with Stepping Stones -->
        <rect x="-900" y="346" width="2440" height="54" fill="var(--g1-path-base)"/>
        <line x1="-900" y1="346" x2="1540" y2="346" stroke="var(--g1-path-edge)" stroke-width="2.6"/>
        <line x1="-900" y1="400" x2="1540" y2="400" stroke="var(--g1-path-edge)" stroke-width="2.6"/>

        <!-- Symmetric stepping stones (left, center, right) -->
        <g fill="var(--g1-stone-fill)" stroke="var(--g1-stone-stroke)" stroke-width="2.2" aria-hidden="true">
          <ellipse cx="184" cy="376" rx="44" ry="12"/>
          <ellipse cx="320" cy="376" rx="44" ry="12"/>
          <ellipse cx="456" cy="376" rx="44" ry="12"/>
        </g>

        <!-- Symmetric Soft Drop-Zone Rings (Only Visible While Holding the Monkey; Zero Bias) -->
        <g class="g1-drop-zone g1-drop-zone-left" pointer-events="none" aria-hidden="true">
          <ellipse class="g1-drop-zone-ring" cx="184" cy="376" rx="54" ry="17"
                   fill="var(--g1-drop-fill)" stroke="var(--g1-drop-ring)" stroke-width="3" stroke-dasharray="8 6"/>
        </g>
        <g class="g1-drop-zone g1-drop-zone-right" pointer-events="none" aria-hidden="true">
          <ellipse class="g1-drop-zone-ring" cx="456" cy="376" rx="54" ry="17"
                   fill="var(--g1-drop-fill)" stroke="var(--g1-drop-ring)" stroke-width="3" stroke-dasharray="8 6"/>
        </g>

        <!-- Subtle symmetric grass tufts -->
        <g stroke="var(--g1-art-grass-tuft)" stroke-width="2.4" stroke-linecap="round" fill="none" opacity="0.6" aria-hidden="true">
          <path d="M 96 340 Q 93 331 88 327 M 96 340 Q 98 329 102 325"/>
          <path d="M 544 340 Q 541 331 536 327 M 544 340 Q 546 329 550 325"/>
        </g>

        <!-- 5. Gentle Target-Side Path Hint Glow & Sweep -->
        <g class="g1-dir-hint-aura" filter="url(#g1-d-soft-glow)" pointer-events="none" aria-hidden="true">
          <ellipse cx="${destX}" cy="376" rx="64" ry="18" fill="var(--g1-hint-glow)"/>
        </g>

        <path class="g1-dir-hint-sweep"
              d="${sweepPath}"
              fill="none" stroke="var(--g1-art-sun-core)" stroke-width="7" stroke-linecap="round" pointer-events="none" aria-hidden="true"/>

        <!-- 6. Target-Side Trail & Destination Highlight (Shown on Success) -->
        <g class="g1-dir-trail-aura" filter="url(#g1-d-soft-glow)" pointer-events="none" aria-hidden="true">
          <line x1="${trailX1}" y1="376" x2="${trailX2}" y2="376" stroke="var(--g1-hint-glow)" stroke-width="10" stroke-linecap="round" stroke-dasharray="14 14"/>
          <ellipse cx="${destX}" cy="376" rx="60" ry="15" fill="var(--g1-hint-glow)"/>
          <ellipse cx="${destX}" cy="376" rx="42" ry="7.5" fill="var(--g1-art-sun-core)"/>
        </g>

        <!-- 7. Symmetric Interactive Directional Arrows (Physical LEFT ← & Physical RIGHT →) -->
        ${leftArrow}
        ${rightArrow}

        <!-- 8. Grounded Shadow Track (Follows Monkey Horizontally Along Footpath; Shrinks While Lifted) -->
        <g id="g1-shadow-walker" class="g1-shadow-walker" data-walk="idle" pointer-events="none" aria-hidden="true">
          <g id="g1-shadow-drag-offset" transform="translate(0 0)">
            <ellipse class="g1-drag-ground-shadow" cx="320" cy="377" rx="31" ry="6.5" fill="var(--g1-art-shadow)"/>
          </g>
        </g>

        <!-- 9. Draggable & Walking Monkey Group (Floats Above Arrows While Carried) -->
        <g id="g1-monkey-walker" class="g1-monkey-walker" data-walk="idle">
          <g id="g1-monkey-drag-offset" transform="translate(0 0)">
            ${centerMonkey}
          </g>
        </g>
      </svg>
    `;
  }

  function renderDirectionRightScene() {
    return renderDirectionScene('right');
  }

  function renderDirectionLeftScene() {
    return renderDirectionScene('left');
  }

  /**
   * Renders the upgraded Grade 1 storybook orange tabby kitten (p. 9, #1).
   * Organic plush silhouette, gradient fur lighting, articulated ears, fluffy
   * tapered striped tail, teal collar with jingling golden bell, integrated paws,
   * and dedicated Maneki-neko cheek-side waving paw on celebration.
   * Local coordinate origin (0, 0) sits at the bottom contact line of the paws.
   */
  function renderCartoonCat(opts) {
    const id = escAttr(opts.id);
    const roleKey = escAttr(opts.roleKey || opts.id);
    const ariaLabel = escAttr(opts.ariaLabel || 'قطة صغيرة');
    const x = Number(opts.x) || 0;
    const y = Number(opts.y) || 0;
    const scale = typeof opts.scale === 'number' ? opts.scale : 1;
    const enterClass = opts.enterClass ? ' ' + escAttr(opts.enterClass) : '';

    return `
      <g id="${id}"
         class="g1-cat-btn"
         data-cat="${roleKey}"
         data-mood="idle"
         data-wave="idle"
         data-nudge="idle"
         role="button"
         tabindex="0"
         aria-label="${ariaLabel}"
         transform="translate(${x} ${y}) scale(${scale})">

        <!-- Accessible keyboard-only focus ring -->
        <rect class="g1-cat-focus-ring"
              x="-62" y="-142" width="124" height="148" rx="28"
              fill="none" stroke="var(--g1-focus)" stroke-width="3.5" stroke-dasharray="8 6"/>

        <g class="g1-cat-motion${enterClass}">
          <!-- Warm grounded contact shadow directly beneath paws -->
          <ellipse class="g1-cat-shadow" cx="2" cy="2" rx="40" ry="7.5" fill="var(--g1-art-shadow)"/>

          <g class="g1-cat-art">
            <!-- Lush tapered fluffy striped tabby tail with warm cream tip -->
            <g class="g1-cat-tail">
              <path d="M 20 -18
                       C 40 -14, 58 -28, 60 -50
                       C 62 -68, 50 -80, 39 -75
                       C 31 -71, 32 -59, 40 -58
                       C 46 -57, 47 -63, 44 -66
                       C 49 -67, 50 -57, 46 -46
                       C 41 -33, 29 -27, 17 -29 Z"
                    fill="url(#g1-cat-body-grad)"
                    stroke="var(--g1-cat-outline)"
                    stroke-width="2.5"
                    stroke-linejoin="round"/>
              <!-- Soft cream fluffy tip -->
              <path d="M 38 -75 C 47 -79, 57 -72, 59 -60 C 53 -59, 47 -62, 44 -66 C 47 -63, 45 -57, 39 -58 C 32 -60, 31 -71, 38 -75 Z"
                    fill="var(--g1-cat-cream)" opacity="0.92"/>
              <!-- Organic curved tabby rings on tail -->
              <path d="M 34 -23 Q 38 -30 34 -33 M 47 -32 Q 53 -38 49 -44 M 53 -48 Q 59 -52 57 -57"
                    fill="none" stroke="var(--g1-cat-stripe)" stroke-width="2.8" stroke-linecap="round"/>
            </g>

            <g class="g1-cat-body-bounce">
              <!-- Tucked cozy hind paw tips peeking softly on left & right -->
              <ellipse cx="-25" cy="-7" rx="10" ry="6"
                       fill="var(--g1-cat-cream)" stroke="var(--g1-cat-outline)" stroke-width="2.3"/>
              <ellipse cx="25" cy="-7" rx="10" ry="6"
                       fill="var(--g1-cat-cream)" stroke="var(--g1-cat-outline)" stroke-width="2.3"/>

              <!-- Continuous organic plush seated kitten body (seamless shoulders to haunches) -->
              <path d="M -27 -10
                       C -36 -25, -31 -52, -16 -65
                       L 16 -65
                       C 31 -52, 36 -25, 27 -10
                       C 21 -2, -21 -2, -27 -10 Z"
                    fill="url(#g1-cat-body-grad)"
                    stroke="var(--g1-cat-outline)"
                    stroke-width="2.6"
                    stroke-linejoin="round"/>

              <!-- Soft cream scalloped chest bib & warm tummy patch -->
              <path d="M -14 -62
                       C -20 -44, -18 -14, 0 -9
                       C 18 -14, 20 -44, 14 -62
                       Q 7 -55 0 -61
                       Q -7 -55 -14 -62 Z"
                    fill="var(--g1-cat-cream)"/>

              <!-- Subtle sunlit highlight on upper chest & side tabby stripes -->
              <path d="M -29 -39 Q -21 -37 -18 -40 M -30 -27 Q -22 -25 -19 -28 M 29 -39 Q 21 -37 18 -40 M 30 -27 Q 22 -25 19 -28"
                    fill="none" stroke="var(--g1-cat-stripe)" stroke-width="2.7" stroke-linecap="round"/>

              <!-- Natural integrated left front paw (soft shoulder curve into plump cream mitten) -->
              <path d="M -14 -34 C -16 -24, -16 -14, -16 -7"
                    fill="none" stroke="var(--g1-cat-outline)" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/>
              <path d="M -3 -30 C -4 -22, -4 -14, -4 -7"
                    fill="none" stroke="var(--g1-cat-outline)" stroke-width="2" stroke-linecap="round" opacity="0.58"/>
              <ellipse cx="-10" cy="-5.5" rx="9.5" ry="6"
                       fill="var(--g1-cat-cream)" stroke="var(--g1-cat-outline)" stroke-width="2.3"/>
              <path d="M -12.5 -4.5 L -12.5 -1 M -7.5 -4.5 L -7.5 -1"
                    fill="none" stroke="var(--g1-cat-outline)" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>

              <!-- Natural integrated right front paw at rest (fades out cleanly while waving paw raises!) -->
              <g class="g1-cat-paw-rest">
                <path d="M 14 -34 C 16 -24, 16 -14, 16 -7"
                      fill="none" stroke="var(--g1-cat-outline)" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/>
                <path d="M 3 -30 C 4 -22, 4 -14, 4 -7"
                      fill="none" stroke="var(--g1-cat-outline)" stroke-width="2" stroke-linecap="round" opacity="0.58"/>
                <ellipse cx="10" cy="-5.5" rx="9.5" ry="6"
                         fill="var(--g1-cat-cream)" stroke="var(--g1-cat-outline)" stroke-width="2.3"/>
                <path d="M 7.5 -4.5 L 7.5 -1 M 12.5 -4.5 L 12.5 -1"
                      fill="none" stroke="var(--g1-cat-outline)" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>
              </g>

              <!-- Dedicated adorable Maneki-neko waving paw emerging naturally from right shoulder on success -->
              <g class="g1-cat-paw-happy">
                <path d="M 16 -48
                         C 27 -52, 38 -62, 37 -74
                         C 36 -83, 25 -84, 21 -76
                         C 19 -69, 15 -62, 11 -57"
                      fill="url(#g1-cat-body-grad)"
                      stroke="var(--g1-cat-outline)"
                      stroke-width="2.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"/>
                <!-- Cute cream mitten tip with tiny pink paw pads -->
                <ellipse cx="30" cy="-76" rx="8.5" ry="7.2"
                         fill="var(--g1-cat-cream)" stroke="var(--g1-cat-outline)" stroke-width="2.2"/>
                <circle cx="30" cy="-75" r="2.7" fill="var(--g1-cat-ear-inner)"/>
                <circle cx="26.2" cy="-78.8" r="1.4" fill="var(--g1-cat-ear-inner)"/>
                <circle cx="30" cy="-80" r="1.4" fill="var(--g1-cat-ear-inner)"/>
                <circle cx="33.8" cy="-78.8" r="1.4" fill="var(--g1-cat-ear-inner)"/>
              </g>

              <!-- Charming storybook teal collar with jingling shiny golden bell -->
              <path d="M -18 -66 Q 0 -57 18 -66 L 17 -60 Q 0 -51 -17 -60 Z"
                    fill="var(--g1-cat-collar)" stroke="var(--g1-cat-collar-dark)" stroke-width="2.2" stroke-linejoin="round"/>
              <g class="g1-cat-bell">
                <circle cx="0" cy="-54.5" r="5.6"
                        fill="var(--g1-cat-bell)" stroke="var(--g1-cat-outline)" stroke-width="2"/>
                <circle cx="-1.8" cy="-56.4" r="1.7" fill="var(--g1-cat-bell-shine)"/>
                <line x1="-3.2" y1="-52.6" x2="3.2" y2="-52.6" stroke="var(--g1-cat-outline)" stroke-width="1.5" stroke-linecap="round"/>
              </g>

              <!-- Expressive plush storybook kitten head -->
              <g class="g1-cat-head">
                <!-- Independently articulated soft rounded kitten ears -->
                <g class="g1-cat-ear-left">
                  <path d="M -29 -105
                           C -33 -120, -33 -136, -26 -138
                           C -19 -140, -10 -127, -6 -119 Z"
                        fill="url(#g1-cat-body-grad)" stroke="var(--g1-cat-outline)" stroke-width="2.6" stroke-linejoin="round"/>
                  <path d="M -25 -109 C -28 -120, -27 -130, -23 -131 C -19 -132, -13 -124, -10 -118 Z"
                        fill="var(--g1-cat-ear-inner)"/>
                </g>

                <g class="g1-cat-ear-right">
                  <path d="M 29 -105
                           C 33 -120, 33 -136, 26 -138
                           C 19 -140, 10 -127, 6 -119 Z"
                        fill="url(#g1-cat-body-grad)" stroke="var(--g1-cat-outline)" stroke-width="2.6" stroke-linejoin="round"/>
                  <path d="M 25 -109 C 28 -120, 27 -130, 23 -131 C 19 -132, 13 -124, 10 -118 Z"
                        fill="var(--g1-cat-ear-inner)"/>
                </g>

                <!-- Plump chubby-cheek kitten head silhouette with soft cheek fluff tufts -->
                <path d="M -33 -93
                         C -39 -88, -37 -83, -34 -82
                         C -37 -76, -30 -66, -15 -65
                         C -5 -64, 5 -64, 15 -65
                         C 30 -66, 37 -76, 34 -82
                         C 37 -83, 39 -88, 33 -93
                         C 32 -114, 18 -125, 0 -125
                         C -18 -125, -32 -114, -33 -93 Z"
                      fill="url(#g1-cat-head-grad)"
                      stroke="var(--g1-cat-outline)"
                      stroke-width="2.6"
                      stroke-linejoin="round"/>

                <!-- Warm cream rounded muzzle & chin -->
                <path d="M 0 -91
                         C -10 -91, -21 -86, -21 -78
                         C -21 -70, -12 -66, 0 -66
                         C 12 -66, 21 -70, 21 -78
                         C 21 -86, 10 -91, 0 -91 Z"
                      fill="var(--g1-cat-cream)"/>

                <!-- Classic soft orange tabby forehead stripes & tiny cheek accents -->
                <path d="M -9 -122 Q -8 -115 -6 -112 M 0 -124 L 0 -111 M 9 -122 Q 8 -115 6 -112"
                      fill="none" stroke="var(--g1-cat-stripe)" stroke-width="3" stroke-linecap="round"/>
                <path d="M -30 -91 L -23 -89 M -31 -85 L -24 -84 M 30 -91 L 23 -89 M 31 -85 L 24 -84"
                      fill="none" stroke="var(--g1-cat-stripe)" stroke-width="2.2" stroke-linecap="round" opacity="0.82"/>

                <!-- Soft rosy cheeks -->
                <ellipse cx="-21.5" cy="-83" rx="6" ry="3.6" fill="var(--g1-cat-cheek)" opacity="0.65"/>
                <ellipse cx="21.5" cy="-83" rx="6" ry="3.6" fill="var(--g1-cat-cheek)" opacity="0.65"/>

                <!-- Delicate curved storybook whiskers -->
                <g stroke="var(--g1-cat-outline)" stroke-width="1.75" stroke-linecap="round" fill="none" opacity="0.72">
                  <path d="M -23 -84 Q -33 -87 -42 -89"/>
                  <path d="M -24 -80 Q -34 -80 -43 -80"/>
                  <path d="M -23 -76 Q -32 -74 -40 -72"/>
                  <path d="M 23 -84 Q 33 -87 42 -89"/>
                  <path d="M 24 -80 Q 34 -80 43 -80"/>
                  <path d="M 23 -76 Q 32 -74 40 -72"/>
                </g>

                <!-- Big sparkling emerald-ringed storybook kitten eyes -->
                <g class="g1-cat-eyes">
                  <!-- Left eye -->
                  <ellipse cx="-13.5" cy="-97.5" rx="7.2" ry="8" fill="var(--g1-cat-iris)" stroke="var(--g1-cat-outline)" stroke-width="2.1"/>
                  <ellipse cx="-13.2" cy="-97.5" rx="4.7" ry="5.6" fill="var(--g1-monkey-eye)"/>
                  <circle cx="-15.4" cy="-100.4" r="2.4" fill="var(--g1-monkey-eye-shine)"/>
                  <circle cx="-10.8" cy="-94.8" r="1.1" fill="var(--g1-monkey-eye-shine)"/>

                  <!-- Right eye -->
                  <ellipse cx="13.5" cy="-97.5" rx="7.2" ry="8" fill="var(--g1-cat-iris)" stroke="var(--g1-cat-outline)" stroke-width="2.1"/>
                  <ellipse cx="13.2" cy="-97.5" rx="4.7" ry="5.6" fill="var(--g1-monkey-eye)"/>
                  <circle cx="11" cy="-100.4" r="2.4" fill="var(--g1-monkey-eye-shine)"/>
                  <circle cx="15.6" cy="-94.8" r="1.1" fill="var(--g1-monkey-eye-shine)"/>
                </g>

                <!-- Eyelids layer for natural feline blink -->
                <g class="g1-cat-eyelids">
                  <ellipse cx="-13.5" cy="-97.5" rx="8.2" ry="8.8" fill="var(--g1-cat-fur)"/>
                  <path d="M -20 -96.5 Q -13.5 -91 -7 -96.5" fill="none" stroke="var(--g1-cat-outline)" stroke-width="2.3" stroke-linecap="round"/>
                  <ellipse cx="13.5" cy="-97.5" rx="8.2" ry="8.8" fill="var(--g1-cat-fur)"/>
                  <path d="M 7 -96.5 Q 13.5 -91 20 -96.5" fill="none" stroke="var(--g1-cat-outline)" stroke-width="2.3" stroke-linecap="round"/>
                </g>

                <!-- Cute glossy pink button nose -->
                <path d="M -4.4 -87.5 C -4.4 -89, 4.4 -89, 4.4 -87.5 C 4.4 -85.5, 1.8 -83.2, 0 -83.2 C -1.8 -83.2, -4.4 -85.5, -4.4 -87.5 Z"
                      fill="var(--g1-cat-nose)" stroke="var(--g1-cat-outline)" stroke-width="1.6" stroke-linejoin="round"/>
                <circle cx="-1.3" cy="-87.2" r="1" fill="var(--g1-monkey-eye-shine)" opacity="0.85"/>

                <!-- Calm cozy kitten :3 smile -->
                <path class="g1-cat-mouth-idle"
                      d="M -8.5 -79.5 Q -4.2 -74.5 0 -79.5 Q 4.2 -74.5 8.5 -79.5"
                      fill="none" stroke="var(--g1-cat-outline)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>

                <!-- Joyful open purring kitten smile on success -->
                <g class="g1-cat-mouth-happy">
                  <path d="M -9.5 -80 Q -4.6 -76.5 0 -79.5 Q 4.6 -76.5 9.5 -80 Q 6.5 -68.5 0 -68.5 Q -6.5 -68.5 -9.5 -80 Z"
                        fill="var(--g1-monkey-mouth)" stroke="var(--g1-cat-outline)" stroke-width="1.8" stroke-linejoin="round"/>
                  <ellipse cx="0" cy="-73.2" rx="4.6" ry="2.2" fill="var(--g1-monkey-tongue)"/>
                </g>
              </g>

              <!-- Staggered celebratory SVG sparkles & heart on success -->
              <g class="g1-cat-celebration-stars" aria-hidden="true">
                <path class="g1-spark g1-spark-1"
                      d="M -52 -120 L -49 -112 L -41 -109 L -49 -106 L -52 -98 L -55 -106 L -63 -109 L -55 -112 Z"
                      fill="var(--g1-hint-glow)"/>
                <path class="g1-spark g1-spark-2"
                      d="M 52 -124 L 54.5 -118 L 60.5 -115.5 L 54.5 -113 L 52 -107 L 49.5 -113 L 43.5 -115.5 L 49.5 -118 Z"
                      fill="var(--g1-success-glow)"/>
                <circle class="g1-spark g1-spark-3" cx="-36" cy="-138" r="4" fill="var(--g1-success-glow)"/>
                <circle class="g1-spark g1-spark-4" cx="36" cy="-140" r="3.6" fill="var(--g1-hint-glow)"/>
              </g>
            </g>
          </g>
        </g>

        <!-- Wide invisible touch target covering the kitten -->
        <rect class="g1-cat-hit"
              x="-62" y="-144" width="124" height="150" rx="28"
              fill="transparent"/>
      </g>
    `;
  }

  /**
   * Reusable 3D wooden table back layer (under-table floor shadow + back legs).
   * Split into back/front layers so animals behind, under, on top, or in front
   * render with 100% physically accurate depth occlusion across Slides 7-10.
   */
  function renderWoodenTableBackLayer() {
    return `
      <g class="g1-table-back" pointer-events="none" aria-hidden="true">
        <!-- Soft shaded area strictly underneath the table between the 4 legs -->
        <polygon points="222,272 418,272 448,316 192,316" fill="var(--g1-table-under-shadow)"/>

        <!-- Back-left & Back-right wooden legs (darker, slightly higher floor line for perspective) -->
        <rect x="224" y="180" width="16" height="96" rx="3"
              fill="var(--g1-table-leg-back)" stroke="var(--g1-table-outline)" stroke-width="2.6"/>
        <rect x="400" y="180" width="16" height="96" rx="3"
              fill="var(--g1-table-leg-back)" stroke="var(--g1-table-outline)" stroke-width="2.6"/>
      </g>
    `;
  }

  /**
   * Reusable 3D wooden table front layer (front legs, apron rail, perspective tabletop).
   */
  function renderWoodenTableFrontLayer() {
    return `
      <g class="g1-table-front" pointer-events="none" aria-hidden="true">
        <!-- Front-left & Front-right wooden legs (touching floor at y=316) -->
        <rect x="190" y="190" width="20" height="126" rx="4"
              fill="var(--g1-table-leg)" stroke="var(--g1-table-outline)" stroke-width="2.8"/>
        <rect x="430" y="190" width="20" height="126" rx="4"
              fill="var(--g1-table-leg)" stroke="var(--g1-table-outline)" stroke-width="2.8"/>

        <!-- Front under-apron support rail -->
        <rect x="200" y="188" width="240" height="16" rx="3"
              fill="var(--g1-table-front)" stroke="var(--g1-table-outline)" stroke-width="2.6"/>

        <!-- Thick wooden front rim of tabletop -->
        <rect x="172" y="174" width="296" height="16" rx="4"
              fill="var(--g1-table-front)" stroke="var(--g1-table-outline)" stroke-width="2.8"/>

        <!-- Sunlit perspective wooden tabletop surface (back y=132, front y=174) -->
        <polygon points="204,132 436,132 468,174 172,174"
                 fill="url(#g1-t-wood-grad)" stroke="var(--g1-table-outline)" stroke-width="2.8" stroke-linejoin="round"/>

        <!-- Subtle wood grain & sunlit top bevel -->
        <line x1="186" y1="168" x2="454" y2="168" stroke="var(--g1-table-top-light)" stroke-width="3.2" stroke-linecap="round" opacity="0.72"/>
        <path d="M 226 148 Q 290 144 352 149 M 272 159 Q 344 155 416 160"
              fill="none" stroke="var(--g1-table-outline)" stroke-width="1.8" stroke-linecap="round" opacity="0.24"/>
      </g>
    `;
  }

  /**
   * Renders Slide 7 ("أَمامَ" — Check Understanding #1, p. 9):
   * - Cozy sunlit room with a warm wooden 4-legged table (front legs end at y=316,
   *   clearly empty shaded under-table space behind).
   * - Cute orange tabby cat trots smoothly into the bright foreground well IN FRONT
   *   OF the table (paws at y=396 = 80 SVG units forward of the front legs!).
   */
  function renderTableCatFrontScene() {
    const cat = renderCartoonCat({
      id: 'g1-table-cat',
      roleKey: 'cat-front',
      x: 298,
      y: 396,
      scale: 1.15,
      enterClass: 'g1-cat-enter-front',
      ariaLabel: 'القطة البرتقالية الجالسة أمام الطاولة'
    });

    return `
      <svg id="g1-scene-svg"
           class="g1-scene-svg"
           viewBox="64 46 512 372"
           preserveAspectRatio="xMidYMid meet"
           role="group"
           aria-label="مشهد طاولة خشبية في غرفة مشرقة وتجلس قطة برتقالية بوضوح أمام الطاولة"
           data-intro="idle"
           data-table-cue="none">
        <defs>
          <linearGradient id="g1-t-wall-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-room-wall-top)"/>
            <stop offset="100%" stop-color="var(--g1-room-wall-bot)"/>
          </linearGradient>

          <linearGradient id="g1-t-floor-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-room-floor-top)"/>
            <stop offset="100%" stop-color="var(--g1-room-floor-bot)"/>
          </linearGradient>

          <linearGradient id="g1-t-wood-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-table-top-light)"/>
            <stop offset="100%" stop-color="var(--g1-table-top)"/>
          </linearGradient>

          <linearGradient id="g1-cat-body-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-cat-fur-light)"/>
            <stop offset="56%" stop-color="var(--g1-cat-fur)"/>
            <stop offset="100%" stop-color="var(--g1-cat-fur-deep)"/>
          </linearGradient>

          <radialGradient id="g1-cat-head-grad" cx="40%" cy="32%" r="68%">
            <stop offset="0%" stop-color="var(--g1-cat-fur-light)"/>
            <stop offset="65%" stop-color="var(--g1-cat-fur)"/>
            <stop offset="100%" stop-color="var(--g1-cat-fur-deep)"/>
          </radialGradient>

          <filter id="g1-t-soft-glow" filterUnits="userSpaceOnUse" x="120" y="100" width="400" height="325">
            <feGaussianBlur stdDeviation="8" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <!-- 1. Seamless Full-Bleed Sunlit Room Wall & Floor -->
        <rect x="-900" y="-700" width="2440" height="962" fill="url(#g1-t-wall-grad)"/>

        <!-- Soft centered warm sunlit glow on back wall (calm, zero visual clutter) -->
        <ellipse cx="320" cy="126" rx="196" ry="88" fill="var(--g1-room-sunbeam)" aria-hidden="true"/>

        <!-- Baseboard trim & full-bleed warm wooden floor -->
        <rect x="-900" y="260" width="2440" height="950" fill="url(#g1-t-floor-grad)"/>
        <line x1="-900" y1="260" x2="1540" y2="260" stroke="var(--g1-room-trim)" stroke-width="4"/>

        <!-- Sunlit oval foreground mat clearly in front of the table legs -->
        <ellipse cx="314" cy="378" rx="196" ry="36"
                 fill="var(--g1-room-rug)" stroke="var(--g1-room-rug-border)" stroke-width="2.4" opacity="0.92" aria-hidden="true"/>

        <!-- 2. Wooden Table Back & Front Layers (Complete Perspective Table) -->
        ${renderWoodenTableBackLayer()}
        ${renderWoodenTableFrontLayer()}

        <!-- 3. Foreground Floor Highlight (Guides Eye to the Bright Space IN FRONT OF the Table) -->
        <g class="g1-table-front-hint-aura" filter="url(#g1-t-soft-glow)" pointer-events="none" aria-hidden="true">
          <ellipse cx="298" cy="394" rx="94" ry="18" fill="var(--g1-hint-glow)"/>
        </g>

        <path class="g1-table-front-hint-sweep"
              d="M 200 394 L 396 394"
              fill="none" stroke="var(--g1-art-sun-core)" stroke-width="6.5" stroke-linecap="round" pointer-events="none" aria-hidden="true"/>

        <g class="g1-table-front-success-aura" filter="url(#g1-t-soft-glow)" pointer-events="none" aria-hidden="true">
          <ellipse cx="298" cy="394" rx="90" ry="17" fill="var(--g1-hint-glow)"/>
          <ellipse cx="298" cy="394" rx="64" ry="9" fill="var(--g1-art-sun-core)"/>
        </g>

        <!-- 4. Cute Orange Tabby Cat Sitting Squarely IN FRONT OF the Table -->
        ${cat}
      </svg>
    `;
  }

  /**
   * Renders the Grade 1 storybook colorful rooster (p. 9, #2).
   * Designed to stand cleanly BEHIND the wooden table: proud red comb, face,
   * golden beak & ruffled neck rise clearly above the back edge of the tabletop,
   * middle chest is authentically occluded by the tabletop, and emerald belly,
   * arched tail plumes & golden legs are visible below and beside the table.
   * Local coordinate origin (0, 0) sits at the bottom contact line of the feet.
   */
  function renderCartoonRooster(opts) {
    const id = escAttr(opts.id);
    const roleKey = escAttr(opts.roleKey || opts.id);
    const ariaLabel = escAttr(opts.ariaLabel || 'ديك ملون');
    const x = Number(opts.x) || 0;
    const y = Number(opts.y) || 0;
    const scale = typeof opts.scale === 'number' ? opts.scale : 1;
    const enterClass = opts.enterClass ? ' ' + escAttr(opts.enterClass) : '';

    return `
      <g id="${id}"
         class="g1-rooster-btn"
         data-rooster="${roleKey}"
         data-mood="idle"
         data-wave="idle"
         data-nudge="idle"
         role="button"
         tabindex="0"
         aria-label="${ariaLabel}"
         transform="translate(${x} ${y}) scale(${scale})">

        <!-- Accessible keyboard-only focus ring -->
        <rect class="g1-rooster-focus-ring"
              x="-66" y="-212" width="184" height="220" rx="28"
              fill="none" stroke="var(--g1-focus)" stroke-width="3.5" stroke-dasharray="8 6"/>

        <g class="g1-rooster-motion${enterClass}">
          <!-- Grounded shadow directly under feet behind the table -->
          <ellipse class="g1-rooster-shadow" cx="0" cy="2" rx="34" ry="6" fill="var(--g1-art-shadow)"/>

          <g class="g1-rooster-art">
            <!-- Lush 3-plume arched emerald & golden rooster tail peeking out behind right side of table -->
            <g class="g1-rooster-tail">
              <!-- Outer deep teal sweeping tail plume -->
              <path d="M 28 -84
                       C 64 -118, 108 -108, 114 -64
                       C 118 -38, 104 -22, 92 -26
                       C 96 -46, 90 -68, 70 -76
                       C 54 -82, 40 -74, 28 -64 Z"
                    fill="var(--g1-rooster-teal-dark)" stroke="var(--g1-rooster-outline)" stroke-width="2.5" stroke-linejoin="round"/>
              <!-- Middle vibrant teal-emerald arched plume -->
              <path d="M 26 -78
                       C 58 -104, 96 -90, 96 -48
                       C 96 -28, 84 -18, 74 -24
                       C 78 -42, 74 -60, 56 -66
                       C 44 -70, 34 -64, 24 -56 Z"
                    fill="url(#g1-rooster-body-grad)" stroke="var(--g1-rooster-outline)" stroke-width="2.5" stroke-linejoin="round"/>
              <!-- Inner warm golden-amber accent plume -->
              <path d="M 22 -72
                       C 46 -88, 74 -76, 72 -44
                       C 71 -30, 62 -24, 54 -30
                       C 56 -44, 50 -56, 36 -58 Z"
                    fill="url(#g1-rooster-neck-grad)" stroke="var(--g1-rooster-outline)" stroke-width="2.3" stroke-linejoin="round"/>
            </g>

            <!-- Sturdy golden chicken legs & splayed 3-toe feet (clearly visible below apron) -->
            <g stroke="var(--g1-rooster-outline)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none">
              <path d="M -15 -44 L -15 -3 M -27 0 L -15 -4 L -6 0 M -15 -4 L -15 2" stroke="var(--g1-rooster-outline)" stroke-width="6"/>
              <path d="M -15 -44 L -15 -3 M -27 0 L -15 -4 L -6 0 M -15 -4 L -15 2" stroke="var(--g1-rooster-beak)" stroke-width="2.8"/>

              <path d="M 15 -44 L 15 -3 M 6 0 L 15 -4 L 27 0 M 15 -4 L 15 2" stroke="var(--g1-rooster-outline)" stroke-width="6"/>
              <path d="M 15 -44 L 15 -3 M 6 0 L 15 -4 L 27 0 M 15 -4 L 15 2" stroke="var(--g1-rooster-beak)" stroke-width="2.8"/>
            </g>

            <g class="g1-rooster-body-bounce">
              <!-- Fluffy feathered drumsticks at top of legs -->
              <ellipse cx="-15" cy="-46" rx="11" ry="9"
                       fill="var(--g1-rooster-teal-dark)" stroke="var(--g1-rooster-outline)" stroke-width="2.4"/>
              <ellipse cx="15" cy="-46" rx="11" ry="9"
                       fill="var(--g1-rooster-teal-dark)" stroke="var(--g1-rooster-outline)" stroke-width="2.4"/>

              <!-- Plump emerald-teal torso (middle section is genuinely occluded by the wooden tabletop!) -->
              <path d="M -36 -92
                       C -40 -62, -22 -44, 2 -44
                       C 28 -44, 46 -62, 42 -94
                       C 38 -124, 18 -144, -6 -144
                       C -28 -144, -34 -120, -36 -92 Z"
                    fill="url(#g1-rooster-body-grad)" stroke="var(--g1-rooster-outline)" stroke-width="2.6" stroke-linejoin="round"/>

              <!-- Decorative folded wing curve peeking below tabletop apron -->
              <path d="M -12 -98 C 14 -102, 34 -88, 30 -66 C 18 -56, -8 -60, -16 -76 Z"
                    fill="var(--g1-rooster-teal-light)" stroke="var(--g1-rooster-outline)" stroke-width="2.4" stroke-linejoin="round"/>

              <!-- Golden-amber scalloped neck hackle feathers rising toward tabletop back edge -->
              <path d="M -28 -146
                       C -34 -128, -32 -112, -20 -106
                       Q -12 -114 -4 -104
                       Q 6 -112 14 -104
                       Q 24 -114 26 -128
                       C 24 -142, 14 -154, -4 -154 Z"
                    fill="url(#g1-rooster-neck-grad)" stroke="var(--g1-rooster-outline)" stroke-width="2.5" stroke-linejoin="round"/>

              <!-- Proud expressive storybook rooster head (rises clearly ABOVE the tabletop back rim!) -->
              <g class="g1-rooster-head">
                <!-- Bouncy 3-lobed crimson comb crowning the head -->
                <g class="g1-rooster-comb">
                  <path d="M -22 -184
                           C -26 -198, -16 -206, -8 -198
                           C -4 -210, 10 -210, 11 -196
                           C 20 -204, 30 -194, 22 -182
                           C 16 -174, -14 -174, -22 -184 Z"
                        fill="url(#g1-rooster-comb-grad)" stroke="var(--g1-rooster-red-dark)" stroke-width="2.4" stroke-linejoin="round"/>
                  <circle cx="-13" cy="-194" r="2.8" fill="var(--g1-rooster-red-light)" opacity="0.72"/>
                  <circle cx="2" cy="-199" r="3.2" fill="var(--g1-rooster-red-light)" opacity="0.72"/>
                </g>

                <!-- Seamless tapered neck column extending well down into torso (never shows seam on crow stretch!) -->
                <path d="M -25 -116 C -26 -142, -24 -162, -18 -174 L 12 -174 C 19 -160, 21 -140, 19 -116 Z"
                      fill="url(#g1-rooster-neck-grad)" stroke="var(--g1-rooster-outline)" stroke-width="2.5" stroke-linejoin="round"/>

                <!-- Friendly rounded warm-cream & sunlit head -->
                <ellipse cx="-6" cy="-167" rx="23" ry="20.5"
                         fill="var(--g1-rooster-cream)" stroke="var(--g1-rooster-outline)" stroke-width="2.6"/>

                <!-- Cute crimson wattle tucked under beak -->
                <g class="g1-rooster-wattle">
                  <path d="M -22 -157 C -29 -150, -25 -140, -18 -142 C -13 -144, -13 -153, -17 -158 Z"
                        fill="url(#g1-rooster-comb-grad)" stroke="var(--g1-rooster-red-dark)" stroke-width="2.1" stroke-linejoin="round"/>
                </g>

                <!-- Golden beak: calm smile vs proud open crowing celebration -->
                <path class="g1-rooster-beak-idle"
                      d="M -27 -170 L -45 -163 L -26 -156 C -24 -161, -24 -166, -27 -170 Z"
                      fill="var(--g1-rooster-beak)" stroke="var(--g1-rooster-outline)" stroke-width="2.3" stroke-linejoin="round"/>

                <g class="g1-rooster-beak-happy">
                  <path d="M -27 -172 L -46 -170 L -27 -162 Z"
                        fill="var(--g1-rooster-beak)" stroke="var(--g1-rooster-outline)" stroke-width="2.2" stroke-linejoin="round"/>
                  <path d="M -26 -162 L -43 -153 L -24 -154 Z"
                        fill="var(--g1-rooster-beak)" stroke="var(--g1-rooster-outline)" stroke-width="2.2" stroke-linejoin="round"/>
                  <path d="M -27 -164 L -39 -160 L -26 -156 Z"
                        fill="var(--g1-monkey-mouth)"/>
                </g>

                <!-- Soft rosy cheek & warm scalloped ear feather tuft -->
                <ellipse cx="-8" cy="-157" rx="5.2" ry="3.2" fill="var(--g1-cat-cheek)" opacity="0.62"/>
                <path d="M 8 -164 Q 15 -161 13 -155 Q 7 -154 4 -158"
                      fill="var(--g1-rooster-gold-light)" stroke="var(--g1-rooster-outline)" stroke-width="1.8" stroke-linecap="round"/>

                <!-- Big bright expressive storybook eye -->
                <g class="g1-rooster-eyes">
                  <circle cx="-13" cy="-170" r="8.2" fill="var(--g1-bird-eye-ring)" stroke="var(--g1-rooster-outline)" stroke-width="2.1"/>
                  <circle cx="-14.5" cy="-170" r="4.8" fill="var(--g1-monkey-eye)"/>
                  <circle cx="-16.2" cy="-172.2" r="1.9" fill="var(--g1-monkey-eye-shine)"/>
                  <circle cx="-12.6" cy="-168.2" r="0.9" fill="var(--g1-monkey-eye-shine)"/>
                </g>

                <!-- Eyelid for lively natural blink -->
                <g class="g1-rooster-eyelids">
                  <circle cx="-13" cy="-170" r="8.4" fill="var(--g1-rooster-cream)"/>
                  <path d="M -19.5 -169 Q -13 -164.5 -6.5 -169" fill="none" stroke="var(--g1-rooster-outline)" stroke-width="2.2" stroke-linecap="round"/>
                </g>
              </g>

              <!-- Staggered celebratory SVG sparkles above the rooster's head on success -->
              <g class="g1-rooster-celebration-stars" aria-hidden="true">
                <path class="g1-spark g1-spark-1"
                      d="M -52 -200 L -49 -192 L -41 -189 L -49 -186 L -52 -178 L -55 -186 L -63 -189 L -55 -192 Z"
                      fill="var(--g1-hint-glow)"/>
                <path class="g1-spark g1-spark-2"
                      d="M 46 -204 L 48.5 -198 L 54.5 -195.5 L 48.5 -193 L 46 -187 L 43.5 -193 L 37.5 -195.5 L 43.5 -198 Z"
                      fill="var(--g1-success-glow)"/>
                <circle class="g1-spark g1-spark-3" cx="-34" cy="-214" r="4" fill="var(--g1-success-glow)"/>
                <circle class="g1-spark g1-spark-4" cx="30" cy="-214" r="3.6" fill="var(--g1-hint-glow)"/>
              </g>
            </g>
          </g>
        </g>

        <!-- Wide invisible touch target covering the rooster (table is pointer-events="none") -->
        <rect class="g1-rooster-hit"
              x="-66" y="-212" width="184" height="220" rx="28"
              fill="transparent"/>
      </g>
    `;
  }

  /**
   * Renders Slide 8 ("خَلْفَ" — Check Understanding #2, p. 9):
   * - Same cozy sunlit room & wooden 4-legged table from Slide 7.
   * - Colorful storybook rooster is rendered BEFORE the table layers so the
   *   wooden tabletop authentically occludes its mid-torso while its proud comb,
   *   face & beak rise above the back edge and its belly, tail plumes & golden
   *   legs remain clearly visible behind the table!
   */
  function renderTableRoosterBehindScene() {
    const rooster = renderCartoonRooster({
      id: 'g1-table-rooster',
      roleKey: 'rooster-behind',
      x: 320,
      y: 280,
      scale: 0.98,
      enterClass: 'g1-rooster-enter-behind',
      ariaLabel: 'الديك الملون الواقف خلف الطاولة'
    });

    return `
      <svg id="g1-scene-svg"
           class="g1-scene-svg"
           viewBox="64 46 512 372"
           preserveAspectRatio="xMidYMid meet"
           role="group"
           aria-label="مشهد طاولة خشبية في غرفة مشرقة ويقف ديك ملون بوضوح خلف الطاولة بحيث يحجب سطح الطاولة وسط جسمه"
           data-intro="idle"
           data-table-cue="none">
        <defs>
          <linearGradient id="g1-t-wall-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-room-wall-top)"/>
            <stop offset="100%" stop-color="var(--g1-room-wall-bot)"/>
          </linearGradient>

          <linearGradient id="g1-t-floor-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-room-floor-top)"/>
            <stop offset="100%" stop-color="var(--g1-room-floor-bot)"/>
          </linearGradient>

          <linearGradient id="g1-t-wood-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-table-top-light)"/>
            <stop offset="100%" stop-color="var(--g1-table-top)"/>
          </linearGradient>

          <linearGradient id="g1-rooster-body-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-rooster-teal-light)"/>
            <stop offset="55%" stop-color="var(--g1-rooster-teal)"/>
            <stop offset="100%" stop-color="var(--g1-rooster-teal-dark)"/>
          </linearGradient>

          <linearGradient id="g1-rooster-neck-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-rooster-gold-light)"/>
            <stop offset="100%" stop-color="var(--g1-rooster-gold)"/>
          </linearGradient>

          <linearGradient id="g1-rooster-comb-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-rooster-red-light)"/>
            <stop offset="100%" stop-color="var(--g1-rooster-red)"/>
          </linearGradient>

          <filter id="g1-t-soft-glow" filterUnits="userSpaceOnUse" x="120" y="96" width="400" height="260">
            <feGaussianBlur stdDeviation="7" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <!-- 1. Seamless Full-Bleed Sunlit Room Wall & Floor -->
        <rect x="-900" y="-700" width="2440" height="962" fill="url(#g1-t-wall-grad)"/>
        <ellipse cx="320" cy="126" rx="196" ry="88" fill="var(--g1-room-sunbeam)" aria-hidden="true"/>

        <rect x="-900" y="260" width="2440" height="950" fill="url(#g1-t-floor-grad)"/>
        <line x1="-900" y1="260" x2="1540" y2="260" stroke="var(--g1-room-trim)" stroke-width="4"/>

        <!-- Sunlit oval foreground mat in front of the table (clearly empty in front!) -->
        <ellipse cx="314" cy="378" rx="196" ry="36"
                 fill="var(--g1-room-rug)" stroke="var(--g1-room-rug-border)" stroke-width="2.4" opacity="0.92" aria-hidden="true"/>

        <!-- 2. Back-Edge Table Highlight Behind Tabletop (Guides Eye to the Space BEHIND the Table) -->
        <g class="g1-table-behind-hint-aura" filter="url(#g1-t-soft-glow)" pointer-events="none" aria-hidden="true">
          <rect x="200" y="120" width="240" height="16" rx="8" fill="var(--g1-hint-glow)"/>
        </g>

        <g class="g1-table-behind-success-aura" filter="url(#g1-t-soft-glow)" pointer-events="none" aria-hidden="true">
          <rect x="202" y="122" width="236" height="14" rx="7" fill="var(--g1-hint-glow)"/>
          <rect x="224" y="125" width="192" height="7" rx="3.5" fill="var(--g1-art-sun-core)"/>
        </g>

        <!-- 3. Colorful Rooster Rendered BEFORE Table Layers = True Physical Occlusion Behind Tabletop! -->
        ${rooster}

        <!-- 4. Wooden Table Back & Front Layers In Front of Rooster -->
        ${renderWoodenTableBackLayer()}
        ${renderWoodenTableFrontLayer()}

        <!-- 5. Shimmering Golden Sweep Along Back Rim of Tabletop (On Wrong-Choice Hint) -->
        <path class="g1-table-behind-hint-sweep"
              d="M 206 132 L 434 132"
              fill="none" stroke="var(--g1-art-sun-core)" stroke-width="6" stroke-linecap="round" pointer-events="none" aria-hidden="true"/>
      </svg>
    `;
  }

  /**
   * Renders the Grade 1 storybook caramel-and-cream bunny (p. 9, #3).
   * Warm gradient fawn fur, fluffy snowy cotton-ball tail, tall articulated
   * floppy ears, twitching pink nose, integrated paws & joyful bunny buck-tooth
   * smile on success.
   * Local coordinate origin (0, 0) sits flush on the wooden tabletop surface.
   */
  function renderCartoonRabbit(opts) {
    const id = escAttr(opts.id);
    const roleKey = escAttr(opts.roleKey || opts.id);
    const ariaLabel = escAttr(opts.ariaLabel || 'أرنب صغير');
    const x = Number(opts.x) || 0;
    const y = Number(opts.y) || 0;
    const scale = typeof opts.scale === 'number' ? opts.scale : 1;
    const enterClass = opts.enterClass ? ' ' + escAttr(opts.enterClass) : '';

    return `
      <g id="${id}"
         class="g1-rabbit-btn"
         data-rabbit="${roleKey}"
         data-mood="idle"
         data-wave="idle"
         data-nudge="idle"
         role="button"
         tabindex="0"
         aria-label="${ariaLabel}"
         transform="translate(${x} ${y}) scale(${scale})">

        <!-- Accessible keyboard-only focus ring -->
        <rect class="g1-rabbit-focus-ring"
              x="-58" y="-134" width="116" height="142" rx="28"
              fill="none" stroke="var(--g1-focus)" stroke-width="3.5" stroke-dasharray="8 6"/>

        <g class="g1-rabbit-motion${enterClass}">
          <!-- Grounded contact shadow directly on the wooden tabletop -->
          <ellipse class="g1-rabbit-shadow" cx="2" cy="2" rx="38" ry="7" fill="var(--g1-art-shadow)"/>

          <g class="g1-rabbit-art">
            <g class="g1-rabbit-body-bounce">
              <!-- Fluffy snowy cotton-ball tail puff on viewer right -->
              <g class="g1-rabbit-tail">
                <path d="M 22 -28
                         C 27 -36, 39 -34, 40 -24
                         C 45 -21, 44 -10, 34 -9
                         C 31 -4, 21 -5, 19 -13 Z"
                      fill="var(--g1-rabbit-tail)" stroke="var(--g1-rabbit-outline)" stroke-width="2.4" stroke-linejoin="round"/>
                <circle cx="32" cy="-23" r="4" fill="var(--g1-rabbit-cream)" opacity="0.8"/>
              </g>

              <!-- Cozy big bunny hind feet tucked neatly on sides flush at y=0 -->
              <ellipse cx="-24" cy="-6.5" rx="12" ry="6.5"
                       fill="var(--g1-rabbit-cream)" stroke="var(--g1-rabbit-outline)" stroke-width="2.4"/>
              <ellipse cx="24" cy="-6.5" rx="12" ry="6.5"
                       fill="var(--g1-rabbit-cream)" stroke="var(--g1-rabbit-outline)" stroke-width="2.4"/>

              <!-- Plump organic seated bunny body -->
              <path d="M -28 -10
                       C -35 -24, -30 -48, -16 -58
                       L 16 -58
                       C 30 -48, 35 -24, 28 -10
                       C 21 -2, -21 -2, -28 -10 Z"
                    fill="url(#g1-rabbit-body-grad)" stroke="var(--g1-rabbit-outline)" stroke-width="2.6" stroke-linejoin="round"/>

              <!-- Snowy-cream fluffy chest & belly patch -->
              <path d="M -14 -55
                       C -20 -40, -18 -14, 0 -9
                       C 18 -14, 20 -40, 14 -55
                       Q 7 -49 0 -54
                       Q -7 -49 -14 -55 Z"
                    fill="var(--g1-rabbit-cream)"/>

              <!-- Cute integrated front bunny paws planted cleanly at y=0 -->
              <path d="M -13 -32 C -15 -22, -15 -14, -14 -7"
                    fill="none" stroke="var(--g1-rabbit-outline)" stroke-width="2.1" stroke-linecap="round" opacity="0.65"/>
              <path d="M 13 -32 C 15 -22, 15 -14, 14 -7"
                    fill="none" stroke="var(--g1-rabbit-outline)" stroke-width="2.1" stroke-linecap="round" opacity="0.65"/>
              <ellipse cx="-9.5" cy="-5" rx="8.5" ry="5.2"
                       fill="var(--g1-rabbit-cream)" stroke="var(--g1-rabbit-outline)" stroke-width="2.3"/>
              <ellipse cx="9.5" cy="-5" rx="8.5" ry="5.2"
                       fill="var(--g1-rabbit-cream)" stroke="var(--g1-rabbit-outline)" stroke-width="2.3"/>
              <path d="M -11.5 -4 L -11.5 -1 M -7.5 -4 L -7.5 -1 M 7.5 -4 L 7.5 -1 M 11.5 -4 L 11.5 -1"
                    fill="none" stroke="var(--g1-rabbit-outline)" stroke-width="1.5" stroke-linecap="round" opacity="0.68"/>

              <!-- Expressive plush storybook bunny head -->
              <g class="g1-rabbit-head">
                <!-- Tall articulated left bunny ear -->
                <g class="g1-rabbit-ear-left">
                  <path d="M -17 -88
                           C -26 -108, -24 -124, -15 -125
                           C -6 -126, -2 -108, -5 -89 Z"
                        fill="url(#g1-rabbit-body-grad)" stroke="var(--g1-rabbit-outline)" stroke-width="2.5" stroke-linejoin="round"/>
                  <path d="M -15 -93 C -20 -106, -19 -117, -14 -118 C -9 -118, -7 -106, -8 -93 Z"
                        fill="var(--g1-rabbit-ear-inner)"/>
                </g>

                <!-- Tall articulated right bunny ear (gently jaunty tilt for storybook charm!) -->
                <g class="g1-rabbit-ear-right">
                  <path d="M 5 -89
                           C 4 -108, 12 -125, 21 -123
                           C 30 -120, 27 -103, 17 -87 Z"
                        fill="url(#g1-rabbit-body-grad)" stroke="var(--g1-rabbit-outline)" stroke-width="2.5" stroke-linejoin="round"/>
                  <path d="M 8 -93 C 9 -106, 14 -116, 19 -115 C 23 -114, 21 -103, 15 -92 Z"
                        fill="var(--g1-rabbit-ear-inner)"/>
                </g>

                <!-- Plump chubby-cheek bunny head -->
                <path d="M -29 -72
                         C -34 -64, -27 -51, -13 -50
                         C -4 -49, 4 -49, 13 -50
                         C 27 -51, 34 -64, 29 -72
                         C 28 -89, 16 -98, 0 -98
                         C -16 -98, -28 -89, -29 -72 Z"
                      fill="url(#g1-rabbit-head-grad)" stroke="var(--g1-rabbit-outline)" stroke-width="2.6" stroke-linejoin="round"/>

                <!-- Fluffy forehead cream blaze & plump white cheek muzzle -->
                <ellipse cx="0" cy="-84" rx="5.5" ry="8" fill="var(--g1-rabbit-cream)" opacity="0.58"/>
                <path d="M 0 -72
                         C -10 -72, -21 -67, -21 -60
                         C -21 -53, -12 -49, 0 -49
                         C 12 -49, 21 -53, 21 -60
                         C 21 -67, 10 -72, 0 -72 Z"
                      fill="var(--g1-rabbit-cream)"/>

                <!-- Soft rosy bunny cheeks -->
                <ellipse cx="-19" cy="-64" rx="5.5" ry="3.4" fill="var(--g1-cat-cheek)" opacity="0.62"/>
                <ellipse cx="19" cy="-64" rx="5.5" ry="3.4" fill="var(--g1-cat-cheek)" opacity="0.62"/>

                <!-- Delicate curved bunny whiskers -->
                <g stroke="var(--g1-rabbit-outline)" stroke-width="1.65" stroke-linecap="round" fill="none" opacity="0.68">
                  <path d="M -20 -65 Q -29 -67 -37 -68"/>
                  <path d="M -20 -61 Q -29 -60 -36 -59"/>
                  <path d="M 20 -65 Q 29 -67 37 -68"/>
                  <path d="M 20 -61 Q 29 -60 36 -59"/>
                </g>

                <!-- Big sparkling friendly bunny eyes -->
                <g class="g1-rabbit-eyes">
                  <ellipse cx="-12" cy="-76" rx="5.8" ry="6.8" fill="var(--g1-monkey-eye)"/>
                  <circle cx="-13.8" cy="-78.6" r="2.2" fill="var(--g1-monkey-eye-shine)"/>
                  <circle cx="-10.2" cy="-74" r="1" fill="var(--g1-monkey-eye-shine)"/>

                  <ellipse cx="12" cy="-76" rx="5.8" ry="6.8" fill="var(--g1-monkey-eye)"/>
                  <circle cx="10.2" cy="-78.6" r="2.2" fill="var(--g1-monkey-eye-shine)"/>
                  <circle cx="13.8" cy="-74" r="1" fill="var(--g1-monkey-eye-shine)"/>
                </g>

                <!-- Eyelids for natural blink -->
                <g class="g1-rabbit-eyelids">
                  <ellipse cx="-12" cy="-76" rx="6.8" ry="7.6" fill="var(--g1-rabbit-fur)"/>
                  <path d="M -18 -75 Q -12 -70.5 -6 -75" fill="none" stroke="var(--g1-rabbit-outline)" stroke-width="2.2" stroke-linecap="round"/>
                  <ellipse cx="12" cy="-76" rx="6.8" ry="7.6" fill="var(--g1-rabbit-fur)"/>
                  <path d="M 6 -75 Q 12 -70.5 18 -75" fill="none" stroke="var(--g1-rabbit-outline)" stroke-width="2.2" stroke-linecap="round"/>
                </g>

                <!-- Cute twitching pink bunny nose -->
                <g class="g1-rabbit-nose">
                  <path d="M -4.2 -68 C -4.2 -70, 4.2 -70, 4.2 -68 C 4.2 -65.8, 1.8 -63.8, 0 -63.8 C -1.8 -63.8, -4.2 -65.8, -4.2 -68 Z"
                        fill="var(--g1-rabbit-nose)" stroke="var(--g1-rabbit-outline)" stroke-width="1.5" stroke-linejoin="round"/>
                  <circle cx="-1.2" cy="-67.8" r="0.9" fill="var(--g1-monkey-eye-shine)" opacity="0.85"/>
                </g>

                <!-- Calm friendly bunny smile -->
                <path class="g1-rabbit-mouth-idle"
                      d="M -7.5 -60 Q -3.8 -55.5 0 -60 Q 3.8 -55.5 7.5 -60"
                      fill="none" stroke="var(--g1-rabbit-outline)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>

                <!-- Joyful happy bunny smile with cute little buck-tooth on success -->
                <g class="g1-rabbit-mouth-happy">
                  <path d="M -9 -60 Q 0 -49 9 -60 Q 0 -57 -9 -60 Z"
                        fill="var(--g1-monkey-mouth)" stroke="var(--g1-rabbit-outline)" stroke-width="1.7" stroke-linejoin="round"/>
                  <rect x="-2.6" y="-59.2" width="5.2" height="4.2" rx="1.4"
                        fill="var(--g1-rabbit-tail)" stroke="var(--g1-rabbit-outline)" stroke-width="1.1"/>
                  <ellipse cx="0" cy="-53.2" rx="3.8" ry="1.8" fill="var(--g1-monkey-tongue)"/>
                </g>
              </g>

              <!-- Staggered celebratory SVG sparkles on success -->
              <g class="g1-rabbit-celebration-stars" aria-hidden="true">
                <path class="g1-spark g1-spark-1"
                      d="M -48 -108 L -45 -100 L -37 -97 L -45 -94 L -48 -86 L -51 -94 L -59 -97 L -51 -100 Z"
                      fill="var(--g1-hint-glow)"/>
                <path class="g1-spark g1-spark-2"
                      d="M 48 -110 L 50.5 -104 L 56.5 -101.5 L 50.5 -99 L 48 -93 L 45.5 -99 L 39.5 -101.5 L 45.5 -104 Z"
                      fill="var(--g1-success-glow)"/>
                <circle class="g1-spark g1-spark-3" cx="-36" cy="-124" r="3.8" fill="var(--g1-success-glow)"/>
                <circle class="g1-spark g1-spark-4" cx="38" cy="-124" r="3.5" fill="var(--g1-hint-glow)"/>
              </g>
            </g>
          </g>
        </g>

        <!-- Wide invisible touch target covering the bunny -->
        <rect class="g1-rabbit-hit"
              x="-58" y="-134" width="116" height="142" rx="28"
              fill="transparent"/>
      </g>
    `;
  }

  /**
   * Renders Slide 9 ("فَوْقَ" — Check Understanding #3, p. 9):
   * - Same cozy sunlit room & wooden 4-legged table from Slides 7 & 8.
   * - Adorable caramel-and-cream bunny hops cleanly ON TOP OF the sunlit wooden
   *   tabletop (paws resting squarely on the wood surface at y=160, well above
   *   the empty under-table space & foreground mat).
   */
  function renderTableRabbitAboveScene() {
    const rabbit = renderCartoonRabbit({
      id: 'g1-table-rabbit',
      roleKey: 'rabbit-above',
      x: 318,
      y: 162,
      scale: 0.96,
      enterClass: 'g1-rabbit-enter-above',
      ariaLabel: 'الأرنب الصغير الجالس فوق الطاولة'
    });

    return `
      <svg id="g1-scene-svg"
           class="g1-scene-svg"
           viewBox="64 12 512 372"
           preserveAspectRatio="xMidYMid meet"
           role="group"
           aria-label="مشهد طاولة خشبية في غرفة مشرقة ويجلس أرنب صغير بوضوح فوق سطح الطاولة"
           data-intro="idle"
           data-table-cue="none">
        <defs>
          <linearGradient id="g1-t-wall-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-room-wall-top)"/>
            <stop offset="100%" stop-color="var(--g1-room-wall-bot)"/>
          </linearGradient>

          <linearGradient id="g1-t-floor-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-room-floor-top)"/>
            <stop offset="100%" stop-color="var(--g1-room-floor-bot)"/>
          </linearGradient>

          <linearGradient id="g1-t-wood-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-table-top-light)"/>
            <stop offset="100%" stop-color="var(--g1-table-top)"/>
          </linearGradient>

          <linearGradient id="g1-rabbit-body-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-rabbit-fur-light)"/>
            <stop offset="58%" stop-color="var(--g1-rabbit-fur)"/>
            <stop offset="100%" stop-color="var(--g1-rabbit-fur-deep)"/>
          </linearGradient>

          <radialGradient id="g1-rabbit-head-grad" cx="42%" cy="32%" r="68%">
            <stop offset="0%" stop-color="var(--g1-rabbit-fur-light)"/>
            <stop offset="65%" stop-color="var(--g1-rabbit-fur)"/>
            <stop offset="100%" stop-color="var(--g1-rabbit-fur-deep)"/>
          </radialGradient>

          <filter id="g1-t-soft-glow" filterUnits="userSpaceOnUse" x="120" y="106" width="400" height="120">
            <feGaussianBlur stdDeviation="7" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <!-- 1. Seamless Full-Bleed Sunlit Room Wall & Floor -->
        <rect x="-900" y="-700" width="2440" height="962" fill="url(#g1-t-wall-grad)"/>
        <ellipse cx="320" cy="112" rx="198" ry="96" fill="var(--g1-room-sunbeam)" aria-hidden="true"/>

        <rect x="-900" y="260" width="2440" height="950" fill="url(#g1-t-floor-grad)"/>
        <line x1="-900" y1="260" x2="1540" y2="260" stroke="var(--g1-room-trim)" stroke-width="4"/>

        <!-- Sunlit oval foreground mat (clearly empty below & in front of table) -->
        <ellipse cx="314" cy="364" rx="192" ry="30"
                 fill="var(--g1-room-rug)" stroke="var(--g1-room-rug-border)" stroke-width="2.4" opacity="0.92" aria-hidden="true"/>

        <!-- 2. Wooden Table Back & Front Layers -->
        ${renderWoodenTableBackLayer()}
        ${renderWoodenTableFrontLayer()}

        <!-- 3. Sunlit Tabletop Surface Highlight (Guides Eye Directly to TOP of Table) -->
        <g class="g1-table-above-hint-aura" filter="url(#g1-t-soft-glow)" pointer-events="none" aria-hidden="true">
          <polygon points="204,132 436,132 464,172 176,172" fill="var(--g1-hint-glow)" opacity="0.65"/>
        </g>

        <path class="g1-table-above-hint-sweep"
              d="M 192 162 L 448 162"
              fill="none" stroke="var(--g1-art-sun-core)" stroke-width="6.5" stroke-linecap="round" pointer-events="none" aria-hidden="true"/>

        <g class="g1-table-above-success-aura" filter="url(#g1-t-soft-glow)" pointer-events="none" aria-hidden="true">
          <ellipse cx="318" cy="162" rx="88" ry="15" fill="var(--g1-hint-glow)"/>
          <ellipse cx="318" cy="162" rx="60" ry="8" fill="var(--g1-art-sun-core)"/>
        </g>

        <!-- 4. Adorable Bunny Sitting Squarely ON TOP OF the Wooden Table -->
        ${rabbit}
      </svg>
    `;
  }

  /**
   * Renders the Grade 1 storybook fluffy golden baby chick (p. 9, #4).
   * Warm sunlit yellow gradient plumage, cute crown fluff tuft, expressive
   * flapping wings, rosy cheeks, tiny orange feet & cheerful cheeping beak.
   * Local coordinate origin (0, 0) sits flush at the bottom of the feet.
   */
  function renderCartoonChick(opts) {
    const id = escAttr(opts.id);
    const roleKey = escAttr(opts.roleKey || opts.id);
    const ariaLabel = escAttr(opts.ariaLabel || 'كتكوت أصفر صغير');
    const x = Number(opts.x) || 0;
    const y = Number(opts.y) || 0;
    const scale = typeof opts.scale === 'number' ? opts.scale : 1;
    const enterClass = opts.enterClass ? ' ' + escAttr(opts.enterClass) : '';

    return `
      <g id="${id}"
         class="g1-chick-btn"
         data-chick="${roleKey}"
         data-mood="idle"
         data-wave="idle"
         data-nudge="idle"
         role="button"
         tabindex="0"
         aria-label="${ariaLabel}"
         transform="translate(${x} ${y}) scale(${scale})">

        <!-- Accessible keyboard-only focus ring -->
        <rect class="g1-chick-focus-ring"
              x="-52" y="-92" width="104" height="100" rx="24"
              fill="none" stroke="var(--g1-focus)" stroke-width="3.5" stroke-dasharray="8 6"/>

        <g class="g1-chick-motion${enterClass}">
          <!-- Grounded shadow directly beneath chick feet under the table -->
          <ellipse class="g1-chick-shadow" cx="0" cy="1.5" rx="24" ry="5" fill="var(--g1-art-shadow)"/>

          <g class="g1-chick-art">
            <g class="g1-chick-body-bounce">
              <!-- Tiny cute orange chick feet planted squarely at y=0 -->
              <g stroke-linecap="round" stroke-linejoin="round" fill="none">
                <path d="M -9 -16 L -9 -3 M -15 0 L -9 -3.5 L -4 0 M -9 -3.5 L -9 1"
                      stroke="var(--g1-chick-outline)" stroke-width="4.6"/>
                <path d="M -9 -16 L -9 -3 M -15 0 L -9 -3.5 L -4 0 M -9 -3.5 L -9 1"
                      stroke="var(--g1-chick-beak)" stroke-width="2.2"/>

                <path d="M 9 -16 L 9 -3 M 4 0 L 9 -3.5 L 15 0 M 9 -3.5 L 9 1"
                      stroke="var(--g1-chick-outline)" stroke-width="4.6"/>
                <path d="M 9 -16 L 9 -3 M 4 0 L 9 -3.5 L 15 0 M 9 -3.5 L 9 1"
                      stroke="var(--g1-chick-beak)" stroke-width="2.2"/>
              </g>

              <!-- Cute little fluffy tail puff peeking on viewer-left -->
              <path d="M -24 -28 C -34 -32, -36 -42, -28 -44 C -31 -49, -24 -52, -19 -44 Z"
                    fill="url(#g1-chick-body-grad)" stroke="var(--g1-chick-outline)" stroke-width="2.3" stroke-linejoin="round"/>

              <!-- Left & Right expressive fluffy little chick wings -->
              <g class="g1-chick-wing-left">
                <path d="M -25 -44 C -40 -42, -43 -26, -31 -19 C -24 -16, -18 -22, -20 -34 Z"
                      fill="url(#g1-chick-body-grad)" stroke="var(--g1-chick-outline)" stroke-width="2.4" stroke-linejoin="round"/>
                <path d="M -28 -36 C -34 -33, -35 -26, -29 -23"
                      fill="none" stroke="var(--g1-chick-belly)" stroke-width="2" stroke-linecap="round" opacity="0.72"/>
              </g>

              <g class="g1-chick-wing-right">
                <path d="M 25 -44 C 40 -42, 43 -26, 31 -19 C 24 -16, 18 -22, 20 -34 Z"
                      fill="url(#g1-chick-body-grad)" stroke="var(--g1-chick-outline)" stroke-width="2.4" stroke-linejoin="round"/>
                <path d="M 28 -36 C 34 -33, 35 -26, 29 -23"
                      fill="none" stroke="var(--g1-chick-belly)" stroke-width="2" stroke-linecap="round" opacity="0.72"/>
              </g>

              <!-- Plump fluffy golden pear-round chick body & head silhouette -->
              <path d="M -27 -34
                       C -31 -18, -19 -11, 0 -11
                       C 19 -11, 31 -18, 27 -34
                       C 25 -42, 22 -46, 23 -54
                       C 24 -68, 14 -77, 0 -77
                       C -14 -77, -24 -68, -23 -54
                       C -22 -46, -25 -42, -27 -34 Z"
                    fill="url(#g1-chick-body-grad)" stroke="var(--g1-chick-outline)" stroke-width="2.5" stroke-linejoin="round"/>

              <!-- Cute soft head crown feather tuft -->
              <path d="M -6 -76 C -9 -85, -1 -87, 0 -78 C 3 -88, 11 -84, 6 -75"
                    fill="var(--g1-chick-body-light)" stroke="var(--g1-chick-outline)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>

              <!-- Soft pale-cream sunlit tummy patch -->
              <ellipse cx="0" cy="-27" rx="16.5" ry="13.5" fill="var(--g1-chick-belly)" opacity="0.88"/>

              <!-- Expressive baby chick head face details -->
              <g class="g1-chick-head">
                <!-- Soft rosy baby cheeks -->
                <ellipse cx="-16" cy="-49" rx="4.6" ry="2.8" fill="var(--g1-cat-cheek)" opacity="0.68"/>
                <ellipse cx="16" cy="-49" rx="4.6" ry="2.8" fill="var(--g1-cat-cheek)" opacity="0.68"/>

                <!-- Big sparkling friendly baby-chick eyes -->
                <g class="g1-chick-eyes">
                  <ellipse cx="-10" cy="-56" rx="5" ry="5.6" fill="var(--g1-monkey-eye)"/>
                  <circle cx="-11.5" cy="-58" r="2" fill="var(--g1-monkey-eye-shine)"/>
                  <circle cx="-8.4" cy="-54.4" r="0.9" fill="var(--g1-monkey-eye-shine)"/>

                  <ellipse cx="10" cy="-56" rx="5" ry="5.6" fill="var(--g1-monkey-eye)"/>
                  <circle cx="8.5" cy="-58" r="2" fill="var(--g1-monkey-eye-shine)"/>
                  <circle cx="11.6" cy="-54.4" r="0.9" fill="var(--g1-monkey-eye-shine)"/>
                </g>

                <!-- Eyelids for sweet natural blink -->
                <g class="g1-chick-eyelids">
                  <ellipse cx="-10" cy="-56" rx="5.8" ry="6.2" fill="var(--g1-chick-body)"/>
                  <path d="M -15 -55.5 Q -10 -51.5 -5 -55.5" fill="none" stroke="var(--g1-chick-outline)" stroke-width="2" stroke-linecap="round"/>
                  <ellipse cx="10" cy="-56" rx="5.8" ry="6.2" fill="var(--g1-chick-body)"/>
                  <path d="M 5 -55.5 Q 10 -51.5 15 -55.5" fill="none" stroke="var(--g1-chick-outline)" stroke-width="2" stroke-linecap="round"/>
                </g>

                <!-- Cute little orange diamond beak: calm vs cheerful cheeping open beak -->
                <path class="g1-chick-beak-idle"
                      d="M 0 -53 L 6.5 -48.5 L 0 -43.5 L -6.5 -48.5 Z"
                      fill="var(--g1-chick-beak)" stroke="var(--g1-chick-outline)" stroke-width="2" stroke-linejoin="round"/>

                <g class="g1-chick-beak-happy">
                  <path d="M -6.8 -49 L 0 -54.5 L 6.8 -49 Z"
                        fill="var(--g1-chick-beak)" stroke="var(--g1-chick-outline)" stroke-width="1.9" stroke-linejoin="round"/>
                  <path d="M -6 -48.5 Q 0 -39.5 6 -48.5 Z"
                        fill="var(--g1-monkey-mouth)" stroke="var(--g1-chick-outline)" stroke-width="1.9" stroke-linejoin="round"/>
                  <ellipse cx="0" cy="-44.5" rx="3" ry="1.5" fill="var(--g1-monkey-tongue)"/>
                </g>
              </g>

              <!-- Staggered celebratory SVG sparkles neatly framing the chick under the table -->
              <g class="g1-chick-celebration-stars" aria-hidden="true">
                <path class="g1-spark g1-spark-1"
                      d="M -48 -72 L -45.5 -65 L -38.5 -62.5 L -45.5 -60 L -48 -53 L -50.5 -60 L -57.5 -62.5 L -50.5 -65 Z"
                      fill="var(--g1-hint-glow)"/>
                <path class="g1-spark g1-spark-2"
                      d="M 48 -74 L 50.5 -68 L 56.5 -65.5 L 50.5 -63 L 48 -57 L 45.5 -63 L 39.5 -65.5 L 45.5 -68 Z"
                      fill="var(--g1-success-glow)"/>
                <circle class="g1-spark g1-spark-3" cx="-36" cy="-78" r="3.5" fill="var(--g1-success-glow)"/>
                <circle class="g1-spark g1-spark-4" cx="36" cy="-78" r="3.2" fill="var(--g1-hint-glow)"/>
              </g>
            </g>
          </g>
        </g>

        <!-- Wide invisible touch target covering the chick -->
        <rect class="g1-chick-hit"
              x="-52" y="-92" width="104" height="100" rx="24"
              fill="transparent"/>
      </g>
    `;
  }

  /**
   * Renders Slide 10 ("تَحْتَ" — Check Understanding #4, p. 9):
   * - Same cozy sunlit room & wooden 4-legged table from Slides 7-9.
   * - Fluffy yellow baby chick is rendered BETWEEN renderWoodenTableBackLayer()
   *   and renderWoodenTableFrontLayer(), standing squarely INSIDE the shaded
   *   under-table space at (x=320, y=300) beneath the wooden tabletop roof!
   */
  function renderTableChickUnderScene() {
    const chick = renderCartoonChick({
      id: 'g1-table-chick',
      roleKey: 'chick-under',
      x: 320,
      y: 300,
      scale: 1.0,
      enterClass: 'g1-chick-enter-under',
      ariaLabel: 'الكتكوت الأصفر الصغير الواقف تحت الطاولة'
    });

    return `
      <svg id="g1-scene-svg"
           class="g1-scene-svg"
           viewBox="64 46 512 372"
           preserveAspectRatio="xMidYMid meet"
           role="group"
           aria-label="مشهد طاولة خشبية في غرفة مشرقة ويقف كتكوت أصفر صغير بوضوح تحت الطاولة بين أرجلها"
           data-intro="idle"
           data-table-cue="none">
        <defs>
          <linearGradient id="g1-t-wall-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-room-wall-top)"/>
            <stop offset="100%" stop-color="var(--g1-room-wall-bot)"/>
          </linearGradient>

          <linearGradient id="g1-t-floor-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-room-floor-top)"/>
            <stop offset="100%" stop-color="var(--g1-room-floor-bot)"/>
          </linearGradient>

          <linearGradient id="g1-t-wood-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-table-top-light)"/>
            <stop offset="100%" stop-color="var(--g1-table-top)"/>
          </linearGradient>

          <radialGradient id="g1-chick-body-grad" cx="42%" cy="32%" r="70%">
            <stop offset="0%" stop-color="var(--g1-chick-body-light)"/>
            <stop offset="62%" stop-color="var(--g1-chick-body)"/>
            <stop offset="100%" stop-color="var(--g1-chick-body-deep)"/>
          </radialGradient>

          <linearGradient id="g1-t-under-beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-hint-glow)" stop-opacity="0.52"/>
            <stop offset="100%" stop-color="var(--g1-hint-glow)" stop-opacity="0.06"/>
          </linearGradient>

          <filter id="g1-t-soft-glow" filterUnits="userSpaceOnUse" x="150" y="185" width="340" height="150">
            <feGaussianBlur stdDeviation="7" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <!-- 1. Seamless Full-Bleed Sunlit Room Wall & Floor -->
        <rect x="-900" y="-700" width="2440" height="962" fill="url(#g1-t-wall-grad)"/>
        <ellipse cx="320" cy="126" rx="196" ry="88" fill="var(--g1-room-sunbeam)" aria-hidden="true"/>

        <rect x="-900" y="260" width="2440" height="950" fill="url(#g1-t-floor-grad)"/>
        <line x1="-900" y1="260" x2="1540" y2="260" stroke="var(--g1-room-trim)" stroke-width="4"/>

        <!-- Sunlit oval foreground mat clearly empty IN FRONT OF the table -->
        <ellipse cx="314" cy="378" rx="196" ry="36"
                 fill="var(--g1-room-rug)" stroke="var(--g1-room-rug-border)" stroke-width="2.4" opacity="0.92" aria-hidden="true"/>

        <!-- 2. Wooden Table Back Layer (Under-Table Shaded Floor + Back Legs) -->
        ${renderWoodenTableBackLayer()}

        <!-- 3. Under-Table Sheltered Space Highlight (Guides Eye Directly UNDER Tabletop) -->
        <g class="g1-table-under-hint-aura" pointer-events="none" aria-hidden="true">
          <polygon points="216,204 424,204 434,306 206,306" fill="url(#g1-t-under-beam)"/>
          <g filter="url(#g1-t-soft-glow)">
            <ellipse cx="320" cy="300" rx="74" ry="14" fill="var(--g1-hint-glow)"/>
          </g>
        </g>

        <path class="g1-table-under-hint-sweep"
              d="M 218 205 L 422 205"
              fill="none" stroke="var(--g1-art-sun-core)" stroke-width="6" stroke-linecap="round" pointer-events="none" aria-hidden="true"/>

        <g class="g1-table-under-success-aura" filter="url(#g1-t-soft-glow)" pointer-events="none" aria-hidden="true">
          <rect x="224" y="198" width="192" height="10" rx="5" fill="var(--g1-hint-glow)"/>
          <ellipse cx="320" cy="300" rx="68" ry="13" fill="var(--g1-hint-glow)"/>
          <ellipse cx="320" cy="300" rx="46" ry="7" fill="var(--g1-art-sun-core)"/>
        </g>

        <!-- 4. Fluffy Yellow Baby Chick Sheltered Squarely UNDER the Wooden Table! -->
        ${chick}

        <!-- 5. Wooden Table Front Layer In Front & Over Chick (pointer-events="none") -->
        ${renderWoodenTableFrontLayer()}
      </svg>
    `;
  }

  /* Exact 10-tile textbook route & 2 berry-bush obstacles (Page 9, Exercise 5) */
  const FLOWER_PATH_GRID = {
    x0: 176,
    y0: 72,
    cell: 72,
    route: [
      { col: 1, row: 4, dirFromPrev: null },
      { col: 1, row: 3, dirFromPrev: 'up' },
      { col: 0, row: 3, dirFromPrev: 'left' },
      { col: 0, row: 2, dirFromPrev: 'up' },
      { col: 0, row: 1, dirFromPrev: 'up' },
      { col: 1, row: 1, dirFromPrev: 'right' },
      { col: 1, row: 0, dirFromPrev: 'up' },
      { col: 2, row: 0, dirFromPrev: 'right' },
      { col: 3, row: 0, dirFromPrev: 'right' },
      { col: 4, row: 0, dirFromPrev: 'right' }
    ],
    bushes: [
      { id: 'g1-bush-1', col: 1, row: 2 },
      { id: 'g1-bush-2', col: 0, row: 0 }
    ]
  };

  function getFlowerTileCenter(col, row) {
    return {
      x: FLOWER_PATH_GRID.x0 + col * FLOWER_PATH_GRID.cell,
      y: FLOWER_PATH_GRID.y0 + row * FLOWER_PATH_GRID.cell
    };
  }

  function renderGardenBush(bush) {
    const pos = getFlowerTileCenter(bush.col, bush.row);
    return `
      <g id="${escAttr(bush.id)}"
         class="g1-maze-bush"
         data-bush-shake="idle"
         transform="translate(${pos.x} ${pos.y})"
         aria-hidden="true">
        <ellipse cx="0" cy="22" rx="28" ry="8" fill="var(--g1-tile-shadow)"/>
        <g class="g1-maze-bush-art">
          <circle cx="-14" cy="4" r="16" fill="var(--g1-bush-fill)" stroke="var(--g1-bush-dark)" stroke-width="2.4"/>
          <circle cx="14" cy="4" r="16" fill="var(--g1-bush-fill)" stroke="var(--g1-bush-dark)" stroke-width="2.4"/>
          <circle cx="0" cy="-10" r="18" fill="var(--g1-bush-fill)" stroke="var(--g1-bush-dark)" stroke-width="2.4"/>
          <circle cx="0" cy="6" r="16" fill="var(--g1-bush-fill)"/>
          <!-- Sunlit upper foliage puffs -->
          <circle cx="-8" cy="-12" r="8" fill="var(--g1-bush-light)" opacity="0.82"/>
          <circle cx="9" cy="-4" r="7" fill="var(--g1-bush-light)" opacity="0.72"/>
          <circle cx="-13" cy="2" r="6" fill="var(--g1-bush-light)" opacity="0.65"/>
          <!-- Cheerful little red garden berries (faithful to textbook p. 9) -->
          <circle cx="-12" cy="-6" r="3.4" fill="var(--g1-bush-berry)"/>
          <circle cx="8" cy="-12" r="3.2" fill="var(--g1-bush-berry)"/>
          <circle cx="14" cy="5" r="3.4" fill="var(--g1-bush-berry)"/>
          <circle cx="-4" cy="9" r="3.2" fill="var(--g1-bush-berry)"/>
        </g>
      </g>
    `;
  }

  function renderPinkFlower(col, row) {
    const pos = getFlowerTileCenter(col, row);
    const petals = [0, 45, 90, 135, 180, 225, 270, 315]
      .map(
        (deg) => `
          <ellipse cx="0" cy="-14" rx="6.2" ry="11.5"
                   fill="var(--g1-flower-petal)" stroke="var(--g1-flower-stroke)" stroke-width="1.8"
                   transform="rotate(${deg})"/>
          <ellipse cx="0" cy="-13" rx="3" ry="6.5"
                   fill="var(--g1-flower-petal-light)" opacity="0.7"
                   transform="rotate(${deg})"/>
        `
      )
      .join('');

    return `
      <g id="g1-goal-flower" class="g1-maze-flower" data-bloom="idle" transform="translate(${pos.x} ${pos.y})" pointer-events="none" aria-hidden="true">
        <circle class="g1-flower-bloom-halo" cx="8" cy="2" r="28" fill="var(--g1-hint-glow)"/>
        <g class="g1-maze-flower-art">
          ${petals}
          <circle cx="0" cy="0" r="8.5" fill="var(--g1-flower-center)" stroke="var(--g1-flower-stroke)" stroke-width="2"/>
          <circle cx="-2.4" cy="-2.4" r="2.2" fill="var(--g1-art-sun-core)" opacity="0.88"/>
        </g>
        <g class="g1-flower-bloom-stars">
          <path class="g1-spark g1-spark-1" d="M -26 -24 L -24 -19 L -19 -17 L -24 -15 L -26 -10 L -28 -15 L -33 -17 L -28 -19 Z" fill="var(--g1-hint-glow)"/>
          <path class="g1-spark g1-spark-2" d="M 32 -16 L 33.8 -11.5 L 38 -9.5 L 33.8 -7.5 L 32 -3 L 30.2 -7.5 L 26 -9.5 L 30.2 -11.5 Z" fill="var(--g1-art-sun-core)"/>
          <circle class="g1-spark g1-spark-3" cx="28" cy="24" r="3.4" fill="var(--g1-flower-petal-light)"/>
          <circle class="g1-spark g1-spark-4" cx="-10" cy="-28" r="3" fill="var(--g1-success-glow)"/>
        </g>
      </g>
    `;
  }

  function renderStartFootsteps(col, row) {
    const pos = getFlowerTileCenter(col, row);
    return `
      <g class="g1-maze-footprints" transform="translate(${pos.x} ${pos.y})" pointer-events="none" aria-hidden="true">
        <path d="M 0 -13 L 0 -22 M -4.5 -18 L 0 -23 L 4.5 -18"
              fill="none" stroke="var(--g1-footprint-fill)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <ellipse cx="-8" cy="5" rx="5" ry="10.5" fill="var(--g1-footprint-fill)" opacity="0.45"/>
        <ellipse cx="8" cy="5" rx="5" ry="10.5" fill="var(--g1-footprint-fill)" opacity="0.45"/>
      </g>
    `;
  }

  /**
   * Renders the reusable exact textbook garden flower-path scene (Page 9, #5)
   * for Slides 11, 12, and 13 — splitting the 9-step journey into short, clear
   * segments so Grade 1 children master direction + step count cleanly.
   */
  function renderFlowerPathScene(opts) {
    const startIdx = Number(opts.startIndex) || 0;
    const goalIdx = typeof opts.goalIndex === 'number' ? opts.goalIndex : 2;
    const ariaLabel = escAttr(
      opts.ariaLabel || 'خريطة حديقة مربعات للوصول إلى الزهرة مع شجيرتين كعوائق وقرد صغير يتحرك على المسار'
    );

    const startCell = FLOWER_PATH_GRID.route[startIdx];
    const startPos = getFlowerTileCenter(startCell.col, startCell.row);
    const goalCell = FLOWER_PATH_GRID.route[goalIdx];
    const goalPos = getFlowerTileCenter(goalCell.col, goalCell.row);

    const preCompletedPoints = FLOWER_PATH_GRID.route
      .slice(0, startIdx + 1)
      .map((cell) => {
        const p = getFlowerTileCenter(cell.col, cell.row);
        return `${p.x},${p.y}`;
      })
      .join(' ');

    const tilesMarkup = FLOWER_PATH_GRID.route
      .map((cell, idx) => {
        const p = getFlowerTileCenter(cell.col, cell.row);
        const isDoneBefore = idx > 0 && idx <= startIdx;
        const isInSegment = idx > startIdx && idx <= goalIdx;
        const state = isDoneBefore ? 'done' : idx === goalIdx ? 'goal' : 'idle';
        const btnClass = isInSegment ? ' g1-tile-btn' : '';
        return `
          <g id="g1-path-tile-${idx}"
             class="g1-path-tile${btnClass}"
             data-tile-index="${idx}"
             data-tile-state="${state}"
             data-tile-hint="idle"
             transform="translate(${p.x} ${p.y})"
             aria-hidden="true">
            <rect x="-30" y="-26" width="60" height="60" rx="16" fill="var(--g1-tile-shadow)"/>
            <rect class="g1-tile-card" x="-30" y="-30" width="60" height="60" rx="16"
                  fill="var(--g1-tile-fill)" stroke="var(--g1-tile-stroke)" stroke-width="2.6"/>
            <rect class="g1-tile-hint-ring" x="-33" y="-33" width="66" height="66" rx="18"
                  fill="none" stroke="var(--g1-hint-glow)" stroke-width="5"/>
          </g>
        `;
      })
      .join('');

    const bushesMarkup = FLOWER_PATH_GRID.bushes.map(renderGardenBush).join('');

    const checkpointStarMarkup =
      goalIdx < FLOWER_PATH_GRID.route.length - 1
        ? `
          <g id="g1-checkpoint-star"
             class="g1-maze-checkpoint"
             data-reached="false"
             transform="translate(${goalPos.x} ${goalPos.y})"
             pointer-events="none"
             aria-hidden="true">
            <g class="g1-maze-checkpoint-art">
              <circle class="g1-checkpoint-halo" cx="0" cy="0" r="22" fill="var(--g1-hint-glow)" opacity="0.28"/>
              <path d="M 0 -17 L 5 -6 L 17 -4.5 L 8.2 3.8 L 10.5 16 L 0 10 L -10.5 16 L -8.2 3.8 L -17 -4.5 L -5 -6 Z"
                    fill="var(--g1-hint-glow)" stroke="var(--g1-arrow-stroke)" stroke-width="2" stroke-linejoin="round"/>
              <circle cx="-3" cy="-4" r="2.2" fill="var(--g1-art-sun-core)"/>
            </g>
          </g>
        `
        : '';

    const walkerMonkey = renderCartoonMonkey({
      id: 'g1-path-monkey',
      roleKey: 'path-walker',
      pose: 'stand',
      x: 0,
      y: 22,
      scale: 0.44,
      ariaLabel: 'القرد الصغير على مسار الزهرة'
    })
      .replace('role="button"', 'aria-hidden="true" pointer-events="none"')
      .replace('tabindex="0"', '');

    return `
      <svg id="g1-scene-svg"
           class="g1-scene-svg"
           viewBox="44 14 552 406"
           preserveAspectRatio="xMidYMid meet"
           role="group"
           aria-label="${ariaLabel}"
           data-intro="idle"
           data-path-cue="none">
        <defs>
          <linearGradient id="g1-m-lawn-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-maze-lawn-top)"/>
            <stop offset="100%" stop-color="var(--g1-maze-lawn-bot)"/>
          </linearGradient>

          <filter id="g1-m-soft-glow" filterUnits="userSpaceOnUse" x="110" y="20" width="420" height="390">
            <feGaussianBlur stdDeviation="6" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <!-- 1. Seamless Full-Bleed Sunlit Garden Lawn -->
        <rect x="-900" y="-700" width="2440" height="1900" fill="url(#g1-m-lawn-grad)"/>

        <!-- Soft dappled sunlit garden patches -->
        <g fill="var(--g1-maze-lawn-patch)" aria-hidden="true">
          <ellipse cx="140" cy="110" rx="88" ry="44"/>
          <ellipse cx="500" cy="310" rx="108" ry="52"/>
          <ellipse cx="340" cy="220" rx="120" ry="62"/>
        </g>

        <!-- Clean Garden Board Frame Framing the Exact 5x5 Textbook Grid -->
        <rect x="130" y="26" width="380" height="380" rx="28"
              fill="var(--g1-maze-board-bg)" stroke="var(--g1-maze-board-border)" stroke-width="3.5"/>

        <!-- Subtle decorative grass blades in empty lawn corner (bottom-right of board) -->
        <g stroke="var(--g1-art-grass-tuft)" stroke-width="2.4" stroke-linecap="round" fill="none" opacity="0.55" aria-hidden="true">
          <path d="M 380 282 Q 377 273 372 269 M 380 282 Q 382 271 386 267"/>
          <path d="M 442 224 Q 439 215 434 211 M 442 224 Q 444 213 448 209"/>
          <path d="M 340 342 Q 337 333 332 329 M 340 342 Q 342 331 346 327"/>
        </g>

        <!-- 2. Exact 10 Textbook Rounded Stepping Stone Tiles -->
        ${tilesMarkup}

        <!-- 3. Start Footsteps Marker & Blooming Pink Daisy Flower Goal -->
        ${renderStartFootsteps(1, 4)}
        ${renderPinkFlower(4, 0)}

        <!-- 4. Pre-completed Trail (for Segments 2 & 3) + Active Segment Step Trail -->
        ${
          startIdx > 0
            ? `<polyline points="${preCompletedPoints}" fill="none" stroke="var(--g1-tile-done-stroke)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="0.55" pointer-events="none" aria-hidden="true"/>`
            : ''
        }
        <polyline id="g1-path-active-trail"
                  points="${startPos.x},${startPos.y}"
                  fill="none"
                  stroke="var(--g1-success-glow)"
                  stroke-width="8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  pointer-events="none"
                  aria-hidden="true"/>

        <!-- 5. Segment Goal Checkpoint Star (Slides 11 & 12) -->
        ${checkpointStarMarkup}

        <!-- 6. The Two Textbook Berry Bushes Blocking Straight Paths -->
        ${bushesMarkup}

        <!-- 7. Beloved Cartoon Monkey Walking Tile-by-Tile Toward the Flower -->
        <g id="g1-path-monkey-pos" transform="translate(${startPos.x} ${startPos.y})">
          ${walkerMonkey}
        </g>

        <!-- 8. Crisp Numbered Step Badges Rendered Cleanly Above Tiles -->
        <g id="g1-path-step-badges" pointer-events="none" aria-hidden="true"></g>
      </svg>
    `;
  }

  /**
   * Renders Slide 15 ("أَتَحَدَّثُ: كَيْفَ أَسْتَطيعُ تَحْديدَ مَواقِعِ الأَشْياءِ؟"):
   * A unified sunlit patio demonstration stage featuring one centered 3D Blue Box
   * and our beloved cartoon owl-bird that moves live into all 6 spatial relations
   * (فَوْقَ، تَحْتَ، أَمامَ، خَلْفَ، يَمينٌ، يَسارٌ) with true z-order occlusion for خَلْفَ.
   */
  function renderTalkSummaryScene() {
    const behindBird = renderCartoonBird({
      id: 'g1-talk-bird-behind',
      roleKey: 'talk-behind',
      x: 322,
      y: 286,
      scale: 0.94,
      showShadow: false,
      ariaLabel: 'الطير خلف الصندوق'
    });

    const frontBird = renderCartoonBird({
      id: 'g1-talk-bird-front',
      roleKey: 'talk-front',
      x: 0,
      y: 0,
      scale: 0.94,
      showShadow: true,
      ariaLabel: 'الطير الصغير يوضح الموقع والاتجاه'
    });

    const centerBox = renderBlueBox({ x: 312, y: 344, showFrontHint: false, showBackHint: false });

    return `
      <svg id="g1-scene-svg"
           class="g1-scene-svg"
           viewBox="44 14 552 406"
           preserveAspectRatio="xMidYMid meet"
           role="group"
           aria-label="مسرح تفاعلي يوضح مواقع الطير بالنسبة إلى الصندوق الأزرق: فوق وتحت وأمام وخلف ويمين ويسار"
           data-intro="idle"
           data-talk-pose="idle">
        <defs>
          <linearGradient id="g1-tk-sky-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-art-sky-top)"/>
            <stop offset="62%" stop-color="var(--g1-art-sky-mid)"/>
            <stop offset="100%" stop-color="var(--g1-art-sky-bot)"/>
          </linearGradient>

          <linearGradient id="g1-tk-patio-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-patio-top)"/>
            <stop offset="100%" stop-color="var(--g1-patio-bot)"/>
          </linearGradient>

          <filter id="g1-tk-soft-glow" filterUnits="userSpaceOnUse" x="120" y="90" width="400" height="310">
            <feGaussianBlur stdDeviation="8" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <!-- 1. Seamless Sunlit Morning Sky & Gentle Hills -->
        <rect x="-900" y="-700" width="2440" height="1060" fill="url(#g1-tk-sky-grad)"/>

        <circle cx="536" cy="70" r="30" fill="var(--g1-art-sun-halo)" opacity="0.72"/>
        <circle cx="536" cy="70" r="19" fill="var(--g1-art-sun-core)" opacity="0.88"/>

        <g fill="var(--g1-art-cloud)" opacity="0.82" aria-hidden="true">
          <path d="M 96 76 C 96 66, 106 60, 117 62 C 124 52, 140 52, 147 62 C 157 61, 165 68, 165 76 Z"/>
          <path d="M 332 64 C 332 56, 340 51, 349 53 C 355 45, 368 45, 373 53 C 381 52, 388 57, 388 64 Z"/>
        </g>

        <path d="M -900 282 Q -100 242 260 268 Q 520 284 820 256 Q 1160 236 1540 272 L 1540 1200 L -900 1200 Z"
              fill="var(--g1-art-hill-far)"/>
        <path d="M -900 296 Q 60 268 340 284 Q 620 296 1540 278 L 1540 1200 L -900 1200 Z"
              fill="var(--g1-art-hill-near)"/>

        <!-- 2. Full-Bleed Sunlit Garden Patio Floor -->
        <rect x="-900" y="294" width="2440" height="920" fill="url(#g1-tk-patio-grad)"/>
        <line x1="-900" y1="295" x2="1540" y2="295" stroke="var(--g1-patio-line)" stroke-width="2.5"/>

        <!-- 3. Directional Bold Arrows (Shown Cleanly for يَمينٌ and يَسارٌ) -->
        <g id="g1-talk-arrow-right" class="g1-talk-dir-arrow" transform="translate(464 176)" pointer-events="none" aria-hidden="true">
          <path d="M -38 -12 L 2 -12 L 2 -27 L 38 0 L 2 27 L 2 12 L -38 12 Z"
                fill="var(--g1-arrow-fill)" stroke="var(--g1-arrow-stroke)" stroke-width="3" stroke-linejoin="round"/>
          <path d="M -30 -6 L 6 -6" fill="none" stroke="var(--g1-arrow-fill-light)" stroke-width="3.8" stroke-linecap="round" opacity="0.85"/>
        </g>

        <g id="g1-talk-arrow-left" class="g1-talk-dir-arrow" transform="translate(176 176)" pointer-events="none" aria-hidden="true">
          <path d="M 38 -12 L -2 -12 L -2 -27 L -38 0 L -2 27 L -2 12 L 38 12 Z"
                fill="var(--g1-arrow-fill)" stroke="var(--g1-arrow-stroke)" stroke-width="3" stroke-linejoin="round"/>
          <path d="M 30 -6 L -6 -6" fill="none" stroke="var(--g1-arrow-fill-light)" stroke-width="3.8" stroke-linecap="round" opacity="0.85"/>
        </g>

        <!-- 4. Behind-Box Bird Slot (True SVG Z-Order Occlusion When Pose = خَلْفَ) -->
        <g id="g1-talk-bird-behind-slot" class="g1-talk-bird-behind-slot">
          ${behindBird}
        </g>

        <!-- 5. Centered 3D Blue Box (Smoothly Lifts Upward for تَحْتَ Exactly Like Textbook p. 8) -->
        <g id="g1-talk-box-pos" transform="translate(0 0)">
          ${centerBox}
        </g>

        <!-- 6. Front/Free Bird Slot (Flies Smoothly Between فَوْقَ، تَحْتَ، أَمامَ، يَمينٌ، يَسارٌ) -->
        <g id="g1-talk-bird-front-slot" class="g1-talk-bird-front-slot" transform="translate(321 236)">
          ${frontBird}
        </g>
      </svg>
    `;
  }

  /* Coordinate map for Slide 16 Home Movement Activity (center mat + 3 steps in all 4 directions) */
  const HOME_ACTIVITY_MAP = {
    center: { x: 320, y: 224 },
    tracks: {
      up: [
        { x: 320, y: 174 },
        { x: 320, y: 126 },
        { x: 320, y: 78 }
      ],
      down: [
        { x: 320, y: 274 },
        { x: 320, y: 322 },
        { x: 320, y: 370 }
      ],
      right: [
        { x: 384, y: 224 },
        { x: 438, y: 224 },
        { x: 492, y: 224 }
      ],
      left: [
        { x: 256, y: 224 },
        { x: 202, y: 224 },
        { x: 148, y: 224 }
      ]
    }
  };

  /**
   * Renders Slide 16 ("نَشاطٌ مَنْزِلِيٌّ", p. 9):
   * Warm sunlit home room with a center starting mat, 4 clickable cardinal direction
   * cards (أَمامَ ↑، خَلْفَ ↓، يَمينٌ →، ← يَسارٌ), 12 unbiased stepping-pad drop targets
   * (1 to 3 steps per direction), 4 round-completion golden stars, and a draggable
   * cartoon monkey that children can carry & drop onto any circle or step with cards!
   */
  function renderHomeActivityScene() {
    const padsMarkup = Object.entries(HOME_ACTIVITY_MAP.tracks)
      .map(([dir, pts]) =>
        pts
          .map(
            (pt, idx) => `
              <g id="g1-home-pad-${dir}-${idx + 1}"
                 class="g1-home-pad"
                 data-dir="${dir}"
                 data-step="${idx + 1}"
                 data-pad-state="idle"
                 data-pad-hover="false"
                 transform="translate(${pt.x} ${pt.y})"
                 aria-hidden="true">
                <circle class="g1-home-pad-drop-ring" cx="0" cy="0" r="24"
                        fill="var(--g1-drop-hover-fill)"
                        stroke="var(--g1-drop-hover-ring)"
                        stroke-width="3"
                        stroke-dasharray="6 5"/>
                <circle class="g1-home-pad-circle" cx="0" cy="0" r="19"
                        fill="var(--g1-home-pad-fill)"
                        stroke="var(--g1-home-pad-stroke)"
                        stroke-width="2.4"/>
                <circle cx="0" cy="0" r="5" fill="var(--g1-home-pad-stroke)" opacity="0.4"/>
              </g>
            `
          )
          .join('')
      )
      .join('');

    const starsMarkup = [0, 1, 2, 3]
      .map((i) => {
        const sx = 78 + i * 32;
        return `
          <g id="g1-home-star-${i + 1}"
             class="g1-home-round-star"
             data-earned="false"
             transform="translate(${sx} 42)"
             aria-hidden="true">
            <g class="g1-home-star-pop">
              <path d="M 0 -13 L 3.8 -4.5 L 13 -3.4 L 6.2 2.9 L 8 12 L 0 7.4 L -8 12 L -6.2 2.9 L -13 -3.4 L -3.8 -4.5 Z"
                    stroke-width="1.8" stroke-linejoin="round"/>
            </g>
          </g>
        `;
      })
      .join('');

    function renderDirCard(opts) {
      const w = opts.w;
      const h = opts.h;
      const hw = w / 2;
      const hh = h / 2;
      return `
        <g id="g1-home-tag-${opts.dir}"
           class="g1-home-dir-btn"
           data-dir="${opts.dir}"
           data-nudge="idle"
           data-tag-hint="idle"
           role="button"
           tabindex="0"
           aria-label="${escAttr(opts.ariaLabel)}"
           transform="translate(${opts.x} ${opts.y})">
          <rect class="g1-home-dir-focus"
                x="${-hw - 5}" y="${-hh - 5}" width="${w + 10}" height="${h + 10}" rx="18"
                fill="none" stroke="var(--g1-focus)" stroke-width="3" stroke-dasharray="6 5"/>
          <g class="g1-home-dir-art">
            <rect class="g1-home-dir-lip"
                  x="${-hw}" y="${-hh + 3}" width="${w}" height="${h}" rx="15"
                  fill="var(--g1-border-strong)"/>
            <rect class="g1-home-dir-face"
                  x="${-hw}" y="${-hh}" width="${w}" height="${h}" rx="15"
                  fill="var(--g1-surface)" stroke="var(--g1-border-strong)" stroke-width="2.2"/>
            <text x="0" y="5" text-anchor="middle">${opts.label}</text>
          </g>
          <rect x="${-hw - 8}" y="${-hh - 8}" width="${w + 16}" height="${h + 16}" rx="18" fill="transparent"/>
        </g>
      `;
    }

    const roomMonkey = renderCartoonMonkey({
      id: 'g1-home-monkey',
      roleKey: 'home-walker',
      pose: 'stand',
      x: 0,
      y: 18,
      scale: 0.48,
      showShadow: false,
      draggable: true,
      ariaLabel: 'القرد الصغير، اسحبه إلى الدائرة المقصودة أو اضغط على بطاقات الاتجاهات'
    });

    return `
      <svg id="g1-scene-svg"
           class="g1-scene-svg"
           viewBox="44 14 552 406"
           preserveAspectRatio="xMidYMid meet"
           role="group"
           aria-label="غرفة النشاط المنزلي: اسحب القرد الصغير إلى الدائرة المقصودة أو اضغط على بطاقات الاتجاهات أمام وخلف ويمين ويسار"
           data-intro="idle"
           data-drag="idle">
        <defs>
          <linearGradient id="g1-hm-floor-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--g1-home-floor-top)"/>
            <stop offset="100%" stop-color="var(--g1-home-floor-bot)"/>
          </linearGradient>
        </defs>

        <!-- 1. Seamless Sunlit Cozy Home Floor -->
        <rect x="-900" y="-700" width="2440" height="1900" fill="url(#g1-hm-floor-grad)"/>

        <!-- Subtle horizontal warm wood floorboard seams -->
        <g stroke="var(--g1-home-floor-grain)" stroke-width="1.6" opacity="0.55" aria-hidden="true">
          <line x1="-900" y1="74" x2="1540" y2="74"/>
          <line x1="-900" y1="148" x2="1540" y2="148"/>
          <line x1="-900" y1="224" x2="1540" y2="224"/>
          <line x1="-900" y1="300" x2="1540" y2="300"/>
          <line x1="-900" y1="376" x2="1540" y2="376"/>
        </g>

        <!-- Soft dappled sunlight patch across center floor -->
        <ellipse cx="320" cy="224" rx="228" ry="158" fill="var(--g1-room-sunbeam)" aria-hidden="true"/>

        <!-- 2. Four Round Completion Golden Stars (Top-Left Corner) -->
        <g aria-hidden="true">
          <rect x="56" y="22" width="138" height="40" rx="20"
                fill="var(--g1-surface)" stroke="var(--g1-border-subtle)" stroke-width="2" opacity="0.92"/>
          ${starsMarkup}
        </g>

        <!-- 3. Quiet Guide Lines Connecting Center Mat to 4 Cardinal Directions -->
        <g stroke="var(--g1-home-pad-stroke)" stroke-width="4" stroke-dasharray="8 8" stroke-linecap="round" opacity="0.65" aria-hidden="true">
          <line x1="320" y1="184" x2="320" y2="78"/>
          <line x1="320" y1="264" x2="320" y2="370"/>
          <line x1="360" y1="224" x2="492" y2="224"/>
          <line x1="280" y1="224" x2="148" y2="224"/>
        </g>

        <!-- 4. Twelve Unbiased Stepping-Pad Drop Circles (1 to 3 Steps in Each Direction) -->
        ${padsMarkup}

        <!-- 5. Center Starting Mat ("مكان الوقوف") with Gentle Footprints -->
        <g transform="translate(320 224)" aria-hidden="true">
          <circle cx="0" cy="4" r="36" fill="var(--g1-tile-shadow)" opacity="0.45"/>
          <circle cx="0" cy="0" r="36" fill="var(--g1-home-mat-fill)" stroke="var(--g1-home-mat-ring)" stroke-width="3"/>
          <circle cx="0" cy="0" r="28" fill="none" stroke="var(--g1-home-mat-ring)" stroke-width="1.6" stroke-dasharray="5 5" opacity="0.55"/>
          <ellipse cx="-8" cy="4" rx="4.8" ry="9.5" fill="var(--g1-footprint-fill)" opacity="0.35"/>
          <ellipse cx="8" cy="4" rx="4.8" ry="9.5" fill="var(--g1-footprint-fill)" opacity="0.35"/>
        </g>

        <!-- 6. Four Tactile Interactive Direction Cards (Clickable + Keyboard Accessible) -->
        ${renderDirCard({ dir: 'up', x: 320, y: 34, w: 88, h: 32, label: 'أَمامَ ↑', ariaLabel: 'أَمامَ' })}
        ${renderDirCard({ dir: 'down', x: 320, y: 403, w: 88, h: 32, label: 'خَلْفَ ↓', ariaLabel: 'خَلْفَ' })}
        ${renderDirCard({ dir: 'right', x: 557, y: 224, w: 76, h: 34, label: 'يَمينٌ →', ariaLabel: 'يَمينٌ' })}
        ${renderDirCard({ dir: 'left', x: 83, y: 224, w: 76, h: 34, label: '← يَسارٌ', ariaLabel: 'يَسارٌ' })}

        <!-- 7. Live Emerald Step Trail -->
        <polyline id="g1-home-demo-trail"
                  points="320,224"
                  fill="none"
                  stroke="var(--g1-success-glow)"
                  stroke-width="7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  pointer-events="none"
                  aria-hidden="true"/>

        <!-- 8. Crisp Numbered Step Badges Above Visited Stepping Pads -->
        <g id="g1-home-step-badges" pointer-events="none" aria-hidden="true"></g>

        <!-- 9. Grounded Shadow Track (Follows Monkey; Shrinks Softly While Carried) -->
        <g id="g1-home-shadow-pos" transform="translate(320 224)" pointer-events="none" aria-hidden="true">
          <ellipse class="g1-home-ground-shadow" cx="0" cy="19" rx="17" ry="4.5" fill="var(--g1-art-shadow)"/>
        </g>

        <!-- 10. Draggable Cartoon Monkey (Floats Above Pads & Cards While Carried!) -->
        <g id="g1-home-monkey-pos" transform="translate(320 224)">
          ${roomMonkey}
        </g>
      </svg>
    `;
  }

export const lesson1Art = {
    renderCartoonMonkey,
    renderTreeAboveScene,
    renderTreeUnderScene,
    renderCartoonBird,
    renderBlueBox,
    renderBirdBoxFrontScene,
    renderBirdBoxBehindScene,
    renderDirectionArrow,
    renderDirectionRightScene,
    renderDirectionLeftScene,
    renderCartoonCat,
    renderWoodenTableBackLayer,
    renderWoodenTableFrontLayer,
    renderTableCatFrontScene,
    renderCartoonRooster,
    renderTableRoosterBehindScene,
    renderCartoonRabbit,
    renderTableRabbitAboveScene,
    renderCartoonChick,
    renderTableChickUnderScene,
    FLOWER_PATH_GRID,
    getFlowerTileCenter,
    renderFlowerPathScene,
    renderTalkSummaryScene,
    HOME_ACTIVITY_MAP,
    renderHomeActivityScene
  };
