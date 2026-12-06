/* ==========================================================================
   Slide 16: نَشاطٌ مَنْزِلِيٌّ — لُعْبَةُ الْخُطُواتِ في الْغُرْفَةِ (صفحة 9)
   Fully interactive tactile home-movement game for child, parent & teacher:
   1) Direct Grab-and-Drag Monkey: pick up the monkey from the mat (with live
      kicking feet, raised arms, wagging tail & velocity lean) and carry it to
      the exact target circle across any of the 12 stepping pads!
   2) Clickable Direction Cards (أَمامَ ↑ | خَلْفَ ↓ | يَمينٌ → | ← يَسارٌ) &
      keyboard Arrow keys: tap the right direction card step-by-step to walk
      the monkey onto the target circle with numbered badges & rising chimes!
   3) Optional "شاهِدِ القِرْدَ" demonstration + unlimited "تَحَدٍّ جَديدٌ" random
      challenge generator across all 4 cardinal directions (1 to 3 steps).
   ========================================================================== */

(function attachSlide16(global) {
  const GUIDED_ROUNDS = [
    { dir: 'up', steps: 2 },
    { dir: 'right', steps: 3 },
    { dir: 'down', steps: 1 },
    { dir: 'left', steps: 2 }
  ];

  const ALL_DIRS = ['up', 'down', 'right', 'left'];

  const DIR_PHRASE = {
    up: 'إِلى الأَمامِ',
    down: 'إِلى الْخَلْفِ',
    right: 'إِلى الْيَمينِ',
    left: 'إِلى الْيَسارِ'
  };

  const DIR_CARD_NAME = {
    up: 'الأَمامِ',
    down: 'الْخَلْفِ',
    right: 'الْيَمينِ',
    left: 'الْيَسارِ'
  };

  const STEP_PHRASE = {
    1: 'خُطْوَةً واحِدَةً',
    2: 'خُطْوَتَيْنِ',
    3: 'ثَلاثَ خُطُواتٍ'
  };

  const STEP_SPOKEN_COUNT = {
    1: 'واحِدْ!',
    2: 'اِثْنانِ!',
    3: 'ثَلاثَةٌ!'
  };

  const TEXT = {
    roundDone: 'أحسنت! وَصَلَ القِرْدُ إِلى الدّائِرَةِ الصَّحيحَةِ!',
    allDone: 'رائع جِدًّا! أَتْمَمْتَ دَرْسَ الْمَوْقِعِ وَالِاتِّجاهِ بِنَجاحٍ!',
    freeDone: 'ممتاز! وَصَلَ القِرْدُ بِبَراعَةٍ، جَرِّبْ تَحَدِّيًا جَديدًا!',
    demoYourTurn: 'دَوْرُكَ الآنَ! اِحْمِلِ القِرْدَ أَوِ اضْغَطْ عَلى بَطاقَةِ الِاتِّجاهِ.',
    retry: 'أُعيد المحاولة'
  };

  const CLAMP_X_MIN = 68;
  const CLAMP_X_MAX = 572;
  const CLAMP_Y_MIN = 44;
  const CLAMP_Y_MAX = 394;
  const DROP_RADIUS = 36;

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function clientToSvg(svg, clientX, clientY) {
    const ctm = svg && typeof svg.getScreenCTM === 'function' ? svg.getScreenCTM() : null;
    if (ctm && typeof ctm.inverse === 'function') {
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const local = pt.matrixTransform(ctm.inverse());
      return { x: local.x, y: local.y };
    }
    const rect = svg.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    return {
      x: vb.x + ((clientX - rect.left) / Math.max(1, rect.width)) * vb.width,
      y: vb.y + ((clientY - rect.top) / Math.max(1, rect.height)) * vb.height
    };
  }

  function buildChallengeText(challenge) {
    const stepText = STEP_PHRASE[challenge.steps] || STEP_PHRASE[1];
    const dirText = DIR_PHRASE[challenge.dir] || DIR_PHRASE.up;
    return {
      html:
        'نَشاطٌ مَنْزِلِيٌّ: حَرِّكِ القِرْدَ <mark class="g1-keyword">' +
        stepText +
        '</mark> ' +
        dirText +
        '!',
      plain: 'نَشاطٌ مَنْزِلِيٌّ: حَرِّكِ القِرْدَ ' + stepText + ' ' + dirText + '!'
    };
  }

  function prefersReducedMotion() {
    return Boolean(
      global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function renderSlideMarkup() {
    return `
      <div class="g1-stage-split">
        <div class="g1-stage-art-wrap g1-stage-art-wrap-home">
          ${global.G1Art.renderHomeActivityScene()}
        </div>
        <div class="g1-home-tray" role="group" aria-label="أدوات مساعدة وتحدٍّ جديد">
          <button type="button" class="g1-home-btn" id="g1-home-demo-btn" data-active-demo="false">
            <svg class="g1-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polygon points="6 4 20 12 6 20 6 4"/>
            </svg>
            <span>شاهِدِ القِرْدَ</span>
          </button>

          <button type="button" class="g1-home-btn" id="g1-home-new-btn">
            <svg class="g1-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="16 3 21 3 21 8"/>
              <line x1="4" y1="20" x2="21" y2="3"/>
              <polyline points="21 16 21 21 16 21"/>
              <line x1="15" y1="15" x2="21" y2="21"/>
            </svg>
            <span>تَحَدٍّ جَديدٌ</span>
          </button>
        </div>
      </div>
    `;
  }

  function createSlide16() {
    let roundIndex = 0;
    let earnedStars = 0;
    let completedLesson = false;
    let currentChallenge = { dir: GUIDED_ROUNDS[0].dir, steps: GUIDED_ROUNDS[0].steps };
    let currentStep = 0;
    let roundLocked = false;
    let isDragging = false;
    let activePointerId = null;
    let monkeyX = 320;
    let monkeyY = 224;
    let startPointerSvg = { x: 0, y: 0 };
    let startMonkeyPos = { x: 320, y: 224 };
    let maxMoveDist = 0;
    let activeDragCleanup = null;
    let motionRaf = null;
    let introDelayTimer = null;
    let introTimer = null;
    let waveTimer = null;
    let landTimer = null;
    let leanTimer = null;
    let nudgeTimer = null;
    let tagHintTimer = null;
    let demoStepTimer = null;
    let advanceTimer = null;
    let cleanupFns = [];

    function cancelMotion() {
      if (motionRaf) {
        global.cancelAnimationFrame(motionRaf);
        motionRaf = null;
      }
    }

    function stopActiveDragListeners() {
      if (typeof activeDragCleanup === 'function') {
        activeDragCleanup();
        activeDragCleanup = null;
      }
    }

    function clearTimers() {
      cancelMotion();
      [
        introDelayTimer,
        introTimer,
        waveTimer,
        landTimer,
        leanTimer,
        nudgeTimer,
        tagHintTimer,
        demoStepTimer,
        advanceTimer
      ].forEach((t) => {
        if (t) global.clearTimeout(t);
      });
      introDelayTimer = null;
      introTimer = null;
      waveTimer = null;
      landTimer = null;
      leanTimer = null;
      nudgeTimer = null;
      tagHintTimer = null;
      demoStepTimer = null;
      advanceTimer = null;
    }

    function playIntroOnce(svg) {
      if (!svg) return;
      if (introDelayTimer) global.clearTimeout(introDelayTimer);
      if (introTimer) global.clearTimeout(introTimer);
      svg.setAttribute('data-intro', 'idle');
      introDelayTimer = global.setTimeout(() => {
        void svg.getBoundingClientRect();
        svg.setAttribute('data-intro', 'play');
        introTimer = global.setTimeout(() => {
          svg.setAttribute('data-intro', 'settled');
        }, 1220);
      }, 140);
    }

    function triggerWave(monkeyEl) {
      if (!monkeyEl) return;
      if (waveTimer) global.clearTimeout(waveTimer);
      monkeyEl.setAttribute('data-wave', 'idle');
      void monkeyEl.getBoundingClientRect();
      monkeyEl.setAttribute('data-wave', 'play');
      waveTimer = global.setTimeout(() => {
        monkeyEl.setAttribute('data-wave', 'idle');
      }, 1360);
    }

    function triggerLand(monkeyEl) {
      if (!monkeyEl) return;
      if (landTimer) global.clearTimeout(landTimer);
      monkeyEl.setAttribute('data-land', 'idle');
      void monkeyEl.getBoundingClientRect();
      monkeyEl.setAttribute('data-land', 'play');
      landTimer = global.setTimeout(() => {
        monkeyEl.setAttribute('data-land', 'idle');
      }, 480);
    }

    function pickDifferentChallenge(prev) {
      const candidates = [];
      ALL_DIRS.forEach((dir) => {
        [1, 2, 3].forEach((steps) => {
          if (dir !== prev.dir || steps !== prev.steps) {
            candidates.push({ dir, steps });
          }
        });
      });
      const idx = Math.floor(Math.random() * candidates.length);
      return candidates[idx] || { dir: 'up', steps: 2 };
    }

    function mount(ctx) {
      cleanup();
      roundIndex = 0;
      earnedStars = 0;
      completedLesson = false;
      currentChallenge = { dir: GUIDED_ROUNDS[0].dir, steps: GUIDED_ROUNDS[0].steps };
      currentStep = 0;
      roundLocked = false;
      isDragging = false;
      activePointerId = null;

      const initialPrompt = buildChallengeText(currentChallenge);
      ctx.setPrompt(initialPrompt.html, initialPrompt.plain);
      ctx.setSceneHtml(renderSlideMarkup());
      ctx.setFeedback('idle', '');
      ctx.setRetryVisible(false, TEXT.retry);

      const svg = ctx.sceneRoot.querySelector('#g1-scene-svg');
      const monkeyPos = ctx.sceneRoot.querySelector('#g1-home-monkey-pos');
      const shadowPos = ctx.sceneRoot.querySelector('#g1-home-shadow-pos');
      const monkey = ctx.sceneRoot.querySelector('#g1-home-monkey');
      const demoTrail = ctx.sceneRoot.querySelector('#g1-home-demo-trail');
      const badgesGroup = ctx.sceneRoot.querySelector('#g1-home-step-badges');
      const dirCards = Array.from(ctx.sceneRoot.querySelectorAll('.g1-home-dir-btn'));
      const demoBtn = ctx.sceneRoot.querySelector('#g1-home-demo-btn');
      const newBtn = ctx.sceneRoot.querySelector('#g1-home-new-btn');

      const map = global.G1Art.HOME_ACTIVITY_MAP;

      /* Flat lookup list of all 12 stepping pads for neutral hit-testing while carrying */
      const allPads = [];
      ALL_DIRS.forEach((dir) => {
        (map.tracks[dir] || []).forEach((pt, idx) => {
          allPads.push({ dir, step: idx + 1, x: pt.x, y: pt.y });
        });
      });

      function setMonkeyCoords(x, y) {
        monkeyX = x;
        monkeyY = y;
        const t = 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')';
        if (monkeyPos) monkeyPos.setAttribute('transform', t);
        if (shadowPos) shadowPos.setAttribute('transform', t);
      }

      function setDragLean(lean) {
        if (!monkey) return;
        monkey.setAttribute('data-drag-lean', lean);
        if (leanTimer) global.clearTimeout(leanTimer);
        leanTimer = null;
        if (lean !== 'center') {
          leanTimer = global.setTimeout(() => {
            if (monkey) monkey.setAttribute('data-drag-lean', 'center');
          }, 120);
        }
      }

      function clearPadHovers() {
        allPads.forEach((p) => {
          const el = ctx.sceneRoot.querySelector('#g1-home-pad-' + p.dir + '-' + p.step);
          if (el) el.setAttribute('data-pad-hover', 'false');
        });
      }

      function clearTagHints() {
        dirCards.forEach((c) => {
          c.setAttribute('data-tag-hint', 'idle');
          c.setAttribute('data-nudge', 'idle');
        });
      }

      function pulseDirectionHint(dir) {
        clearTagHints();
        if (tagHintTimer) global.clearTimeout(tagHintTimer);
        const card = ctx.sceneRoot.querySelector('#g1-home-tag-' + dir);
        if (!card) return;
        void card.getBoundingClientRect();
        card.setAttribute('data-tag-hint', 'pulse');
        tagHintTimer = global.setTimeout(() => {
          card.setAttribute('data-tag-hint', 'idle');
        }, 1200);
      }

      function findNearestPad(x, y) {
        let best = null;
        let bestDist = DROP_RADIUS;
        for (let i = 0; i < allPads.length; i += 1) {
          const p = allPads[i];
          const d = Math.hypot(x - p.x, y - p.y);
          if (d <= bestDist) {
            bestDist = d;
            best = p;
          }
        }
        return best;
      }

      function syncStars() {
        for (let i = 1; i <= 4; i += 1) {
          const star = ctx.sceneRoot.querySelector('#g1-home-star-' + i);
          if (star) star.setAttribute('data-earned', String(i <= earnedStars));
        }
      }

      function resetFloorToCenter() {
        currentStep = 0;
        setMonkeyCoords(map.center.x, map.center.y);
        clearPadHovers();
        clearTagHints();
        if (svg) svg.setAttribute('data-drag', 'idle');
        if (monkey) {
          monkey.setAttribute('data-mood', 'idle');
          monkey.setAttribute('data-wave', 'idle');
          monkey.setAttribute('data-nudge', 'idle');
          monkey.setAttribute('data-grab', 'idle');
          monkey.setAttribute('data-drag-lean', 'center');
          monkey.setAttribute('data-land', 'idle');
        }
        if (demoTrail) demoTrail.setAttribute('points', map.center.x + ',' + map.center.y);
        if (badgesGroup) badgesGroup.innerHTML = '';
        if (demoBtn) demoBtn.setAttribute('data-active-demo', 'false');

        allPads.forEach((p) => {
          const el = ctx.sceneRoot.querySelector('#g1-home-pad-' + p.dir + '-' + p.step);
          if (el) el.setAttribute('data-pad-state', 'idle');
        });
      }

      function updateTrailAndBadges(dir, reachedStep) {
        const track = map.tracks[dir] || [];
        const pts = [map.center.x + ',' + map.center.y];
        const badges = [];
        allPads.forEach((p) => {
          const el = ctx.sceneRoot.querySelector('#g1-home-pad-' + p.dir + '-' + p.step);
          if (!el) return;
          if (p.dir === dir && p.step <= reachedStep) {
            el.setAttribute('data-pad-state', 'reached');
          } else {
            el.setAttribute('data-pad-state', 'idle');
          }
        });

        for (let s = 1; s <= reachedStep; s += 1) {
          const p = track[s - 1];
          if (!p) continue;
          pts.push(p.x + ',' + p.y);
          badges.push(`
            <g class="g1-step-badge-group" transform="translate(${p.x + 17} ${p.y - 17})">
              <g class="g1-step-badge-pop">
                <circle cx="0" cy="0" r="10.5" fill="var(--g1-primary)" stroke="var(--g1-surface)" stroke-width="2"/>
                <text class="g1-step-badge-num" x="0" y="4" text-anchor="middle">${s}</text>
              </g>
            </g>
          `);
        }
        if (demoTrail) demoTrail.setAttribute('points', pts.join(' '));
        if (badgesGroup) badgesGroup.innerHTML = badges.join('');
      }

      function animateMove(toX, toY, durationMs, arcHeight, onDone) {
        cancelMotion();
        const fromX = monkeyX;
        const fromY = monkeyY;
        const dist = Math.hypot(toX - fromX, toY - fromY);

        if (prefersReducedMotion() || durationMs <= 0 || dist < 0.8) {
          setMonkeyCoords(toX, toY);
          if (typeof onDone === 'function') onDone();
          return;
        }

        const startTime = global.performance ? global.performance.now() : Date.now();
        const frame = (now) => {
          const t = Math.min(1, (now - startTime) / durationMs);
          const eased = 1 - Math.pow(1 - t, 3);
          const x = fromX + (toX - fromX) * eased;
          const y = fromY + (toY - fromY) * eased - (arcHeight || 0) * Math.sin(Math.PI * t);
          setMonkeyCoords(x, y);
          if (t < 1) {
            motionRaf = global.requestAnimationFrame(frame);
          } else {
            motionRaf = null;
            setMonkeyCoords(toX, toY);
            if (typeof onDone === 'function') onDone();
          }
        };
        motionRaf = global.requestAnimationFrame(frame);
      }

      function applyChallenge(challenge, shouldSpeak) {
        stopActiveDragListeners();
        clearTimers();
        isDragging = false;
        activePointerId = null;
        roundLocked = false;
        currentChallenge = { dir: challenge.dir, steps: challenge.steps };
        const textObj = buildChallengeText(currentChallenge);
        ctx.setPrompt(textObj.html, textObj.plain);
        resetFloorToCenter();
        if (shouldSpeak) ctx.speakNow(textObj.plain);
      }

      function triggerWrongFeedback(cardEl, message, hintTargetDir, returnToCenter) {
        if (nudgeTimer) global.clearTimeout(nudgeTimer);
        if (cardEl) {
          cardEl.setAttribute('data-nudge', 'idle');
          void cardEl.getBoundingClientRect();
          cardEl.setAttribute('data-nudge', 'play');
        }
        if (monkey) {
          monkey.setAttribute('data-nudge', 'idle');
          void monkey.getBoundingClientRect();
          monkey.setAttribute('data-nudge', 'play');
        }
        nudgeTimer = global.setTimeout(() => {
          if (cardEl) cardEl.setAttribute('data-nudge', 'idle');
          if (monkey) monkey.setAttribute('data-nudge', 'idle');
        }, 600);

        if (hintTargetDir) pulseDirectionHint(hintTargetDir);
        if (global.G1Audio) global.G1Audio.playGentleHintCue();
        ctx.setFeedback('hint', message, { speak: true });

        if (returnToCenter) {
          currentStep = 0;
          updateTrailAndBadges(currentChallenge.dir, 0);
          animateMove(map.center.x, map.center.y, 280, 0, () => {
            triggerLand(monkey);
          });
        }
      }

      function completeCurrentChallenge() {
        roundLocked = true;
        clearPadHovers();
        clearTagHints();
        updateTrailAndBadges(currentChallenge.dir, currentChallenge.steps);

        if (monkey) {
          monkey.setAttribute('data-mood', 'happy');
          triggerWave(monkey);
        }

        if (!completedLesson) {
          earnedStars = Math.min(4, earnedStars + 1);
          syncStars();

          if (earnedStars >= 4) {
            completedLesson = true;
            if (global.G1Audio && typeof global.G1Audio.playFlowerFanfare === 'function') {
              global.G1Audio.playFlowerFanfare();
            } else if (global.G1Audio) {
              global.G1Audio.playSuccessChime();
            }
            ctx.setRetryVisible(true, TEXT.retry);
            ctx.markCompleted();
            ctx.setFeedback('correct', TEXT.allDone, { speak: true });
            return;
          }

          if (global.G1Audio) global.G1Audio.playSuccessChime();
          ctx.setFeedback('correct', TEXT.roundDone, { speak: true });

          roundIndex = Math.min(GUIDED_ROUNDS.length - 1, earnedStars);
          advanceTimer = global.setTimeout(() => {
            advanceTimer = null;
            applyChallenge(GUIDED_ROUNDS[roundIndex], true);
            ctx.setFeedback('idle', '');
          }, 1150);
          return;
        }

        /* Unlimited free-play rounds after completing all 4 guided rounds */
        if (global.G1Audio) global.G1Audio.playSuccessChime();
        ctx.setFeedback('correct', TEXT.freeDone, { speak: true });
      }

      /* Interaction Path 1: Clicking a Cardinal Direction Card (or Arrow Key) Step-by-Step */
      function handleDirectionCard(dir, cardEl) {
        if (roundLocked || isDragging) return;
        const challenge = currentChallenge;

        if (dir === challenge.dir) {
          clearTagHints();
          const nextStep = currentStep + 1;
          const track = map.tracks[dir] || [];
          const targetPt = track[nextStep - 1];
          if (!targetPt) return;

          roundLocked = true;
          if (nextStep < challenge.steps && global.G1Audio) {
            global.G1Audio.playStepHop(nextStep);
          }

          animateMove(targetPt.x, targetPt.y, 280, 15, () => {
            currentStep = nextStep;
            updateTrailAndBadges(dir, currentStep);
            triggerLand(monkey);

            if (currentStep >= challenge.steps) {
              completeCurrentChallenge();
            } else {
              roundLocked = false;
              const countWord = STEP_SPOKEN_COUNT[currentStep] || String(currentStep);
              ctx.setFeedback('correct', countWord, { speak: true });
            }
          });
          return;
        }

        const dirHintMsg =
          'اُنْظُرْ إِلى بَطاقَةِ ' + DIR_CARD_NAME[challenge.dir] + '، ثُمَّ جَرِّبْ ثانيةً.';
        triggerWrongFeedback(cardEl, dirHintMsg, challenge.dir, false);
      }

      /* Interaction Path 2: Direct Grab-and-Drag Monkey onto Any of the 12 Circles */
      function onMonkeyPointerDown(ev) {
        if (ev.pointerType === 'mouse' && ev.button !== 0) return;
        ev.preventDefault();

        if (roundLocked) {
          if (completedLesson) {
            triggerWave(monkey);
            ctx.speakNow(TEXT.allDone);
          }
          return;
        }

        cancelMotion();
        stopActiveDragListeners();

        isDragging = true;
        activePointerId = ev.pointerId;
        startPointerSvg = clientToSvg(svg, ev.clientX, ev.clientY);
        startMonkeyPos = { x: monkeyX, y: monkeyY };
        maxMoveDist = 0;

        if (monkey) {
          monkey.setAttribute('data-grab', 'holding');
          monkey.setAttribute('data-drag-lean', 'center');
          monkey.setAttribute('data-nudge', 'idle');
          monkey.setAttribute('data-land', 'idle');
          try {
            if (typeof monkey.setPointerCapture === 'function') {
              monkey.setPointerCapture(ev.pointerId);
            }
          } catch (_) {
            /* Ignore synthetic pointer capture error */
          }
        }
        if (svg) svg.setAttribute('data-drag', 'active');
        if (global.G1Audio) global.G1Audio.playPickupPop();

        const onMove = (moveEv) => {
          if (!isDragging || moveEv.pointerId !== activePointerId) return;
          moveEv.preventDefault();

          const pt = clientToSvg(svg, moveEv.clientX, moveEv.clientY);
          const nextX = clamp(startMonkeyPos.x + (pt.x - startPointerSvg.x), CLAMP_X_MIN, CLAMP_X_MAX);
          const nextY = clamp(startMonkeyPos.y + (pt.y - startPointerSvg.y), CLAMP_Y_MIN, CLAMP_Y_MAX);
          const vx = nextX - monkeyX;

          maxMoveDist = Math.max(
            maxMoveDist,
            Math.hypot(nextX - startMonkeyPos.x, nextY - startMonkeyPos.y)
          );

          if (vx > 1.2) {
            setDragLean('right');
          } else if (vx < -1.2) {
            setDragLean('left');
          }

          setMonkeyCoords(nextX, nextY);

          const hovered = findNearestPad(nextX, nextY);
          clearPadHovers();
          if (hovered) {
            const padEl = ctx.sceneRoot.querySelector('#g1-home-pad-' + hovered.dir + '-' + hovered.step);
            if (padEl) padEl.setAttribute('data-pad-hover', 'true');
          }
        };

        const finishDrag = (endEv) => {
          if (!isDragging || endEv.pointerId !== activePointerId) return;
          isDragging = false;
          const endedId = activePointerId;
          activePointerId = null;
          stopActiveDragListeners();
          clearPadHovers();

          if (monkey) {
            try {
              if (typeof monkey.hasPointerCapture === 'function' && monkey.hasPointerCapture(endedId)) {
                monkey.releasePointerCapture(endedId);
              }
            } catch (_) {
              /* Ignore */
            }
            monkey.setAttribute('data-grab', 'idle');
            monkey.setAttribute('data-drag-lean', 'center');
          }
          if (svg) svg.setAttribute('data-drag', 'idle');

          if (endEv.type === 'pointercancel') {
            animateMove(startMonkeyPos.x, startMonkeyPos.y, 240, 0, () => triggerLand(monkey));
            return;
          }

          /* Quick tap without dragging: gently re-read the challenge aloud */
          if (maxMoveDist < 8) {
            if (global.G1Audio) global.G1Audio.playSoftDrop();
            triggerLand(monkey);
            const promptNow = buildChallengeText(currentChallenge);
            ctx.speakNow(promptNow.plain);
            return;
          }

          const dropPad = findNearestPad(monkeyX, monkeyY);
          if (!dropPad) {
            if (global.G1Audio) global.G1Audio.playSoftDrop();
            animateMove(startMonkeyPos.x, startMonkeyPos.y, 260, 0, () => triggerLand(monkey));
            return;
          }

          const challenge = currentChallenge;
          if (dropPad.dir === challenge.dir && dropPad.step === challenge.steps) {
            roundLocked = true;
            currentStep = challenge.steps;
            animateMove(dropPad.x, dropPad.y, 180, 0, () => {
              triggerLand(monkey);
              completeCurrentChallenge();
            });
            return;
          }

          if (dropPad.dir === challenge.dir) {
            const countHint =
              'الِاتِّجاهُ صَحيحٌ! عُدَّ الدَّوائِرَ: ' +
              STEP_PHRASE[challenge.steps] +
              '، وَجَرِّبْ ثانيةً.';
            triggerWrongFeedback(null, countHint, null, true);
            return;
          }

          const dirHint =
            'اُنْظُرْ إِلى بَطاقَةِ ' + DIR_CARD_NAME[challenge.dir] + '، ثُمَّ جَرِّبْ ثانيةً.';
          triggerWrongFeedback(null, dirHint, challenge.dir, true);
        };

        global.window.addEventListener('pointermove', onMove, { passive: false });
        global.window.addEventListener('pointerup', finishDrag);
        global.window.addEventListener('pointercancel', finishDrag);
        activeDragCleanup = () => {
          global.window.removeEventListener('pointermove', onMove);
          global.window.removeEventListener('pointerup', finishDrag);
          global.window.removeEventListener('pointercancel', finishDrag);
        };
      }

      /* Optional Visual Helper ("شاهِدِ القِرْدَ"): shows steps then returns to center for child to try */
      function playMonkeyDemo() {
        stopActiveDragListeners();
        clearTimers();
        isDragging = false;
        activePointerId = null;
        roundLocked = true;

        const challenge = currentChallenge;
        const track = map.tracks[challenge.dir] || [];
        resetFloorToCenter();
        if (demoBtn) demoBtn.setAttribute('data-active-demo', 'true');

        const stepText = STEP_PHRASE[challenge.steps];
        const dirText = DIR_PHRASE[challenge.dir];
        ctx.setFeedback('hint', 'شاهِدِ القِرْدَ يَخْطو ' + stepText + ' ' + dirText + '.', { speak: false });

        function runStep(stepIdx) {
          if (stepIdx > challenge.steps) {
            if (monkey) {
              monkey.setAttribute('data-mood', 'happy');
              triggerWave(monkey);
            }
            demoStepTimer = global.setTimeout(() => {
              resetFloorToCenter();
              roundLocked = false;
              ctx.setFeedback('hint', TEXT.demoYourTurn, { speak: true });
            }, 900);
            return;
          }

          const toP = track[stepIdx - 1];
          if (global.G1Audio) global.G1Audio.playStepHop(stepIdx);
          animateMove(toP.x, toP.y, 290, 15, () => {
            updateTrailAndBadges(challenge.dir, stepIdx);
            demoStepTimer = global.setTimeout(() => runStep(stepIdx + 1), 160);
          });
        }

        runStep(1);
      }

      function handleNewChallenge() {
        const next = pickDifferentChallenge(currentChallenge);
        applyChallenge(next, true);
        ctx.setFeedback('idle', '');
      }

      function resetToIdle() {
        stopActiveDragListeners();
        clearTimers();
        isDragging = false;
        activePointerId = null;
        roundIndex = 0;
        earnedStars = 0;
        completedLesson = false;
        roundLocked = false;
        if (global.G1Audio) global.G1Audio.stopSpeech();

        syncStars();
        currentChallenge = { dir: GUIDED_ROUNDS[0].dir, steps: GUIDED_ROUNDS[0].steps };
        const textObj = buildChallengeText(currentChallenge);
        ctx.setPrompt(textObj.html, textObj.plain);
        resetFloorToCenter();

        ctx.setFeedback('idle', '');
        ctx.setRetryVisible(false, TEXT.retry);
        ctx.setSpeakText(textObj.plain);
        playIntroOnce(svg);
        ctx.speakNow(textObj.plain);
      }

      /* Bind 4 Cardinal Direction Cards */
      dirCards.forEach((card) => {
        const dir = card.getAttribute('data-dir');
        const onClick = (ev) => {
          ev.preventDefault();
          handleDirectionCard(dir, card);
        };
        const onKey = (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            handleDirectionCard(dir, card);
          }
        };
        card.addEventListener('click', onClick);
        card.addEventListener('keydown', onKey);
        cleanupFns.push(() => {
          card.removeEventListener('click', onClick);
          card.removeEventListener('keydown', onKey);
        });
      });

      /* Bind Draggable Monkey */
      if (monkey) {
        monkey.addEventListener('pointerdown', onMonkeyPointerDown);
        cleanupFns.push(() => monkey.removeEventListener('pointerdown', onMonkeyPointerDown));
      }

      /* Keyboard Arrow Keys Convenience (Up/Down/Right/Left) */
      const onGlobalKey = (ev) => {
        if (roundLocked || isDragging) return;
        const tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea') return;
        const keyMap = {
          ArrowUp: 'up',
          ArrowDown: 'down',
          ArrowRight: 'right',
          ArrowLeft: 'left'
        };
        const mapped = keyMap[ev.key];
        if (mapped) {
          ev.preventDefault();
          handleDirectionCard(mapped, ctx.sceneRoot.querySelector('#g1-home-tag-' + mapped));
        }
      };
      global.document.addEventListener('keydown', onGlobalKey);
      cleanupFns.push(() => global.document.removeEventListener('keydown', onGlobalKey));

      if (demoBtn) {
        const onDemo = (ev) => {
          ev.preventDefault();
          playMonkeyDemo();
        };
        demoBtn.addEventListener('click', onDemo);
        cleanupFns.push(() => demoBtn.removeEventListener('click', onDemo));
      }

      if (newBtn) {
        const onNew = (ev) => {
          ev.preventDefault();
          handleNewChallenge();
        };
        newBtn.addEventListener('click', onNew);
        cleanupFns.push(() => newBtn.removeEventListener('click', onNew));
      }

      const onRetry = () => resetToIdle();
      ctx.retryBtn.addEventListener('click', onRetry);
      cleanupFns.push(() => ctx.retryBtn.removeEventListener('click', onRetry));

      syncStars();
      resetFloorToCenter();
      ctx.setSpeakText(initialPrompt.plain);
      playIntroOnce(svg);
    }

    function cleanup() {
      stopActiveDragListeners();
      clearTimers();
      cleanupFns.forEach((fn) => fn());
      cleanupFns = [];
    }

    return {
      id: 'slide-16-home-activity',
      concept: 'نشاط منزلي: لعبة الخطوات',
      title: 'نشاط منزلي: لعبة الخطوات في الغرفة',
      mount,
      cleanup
    };
  }

  global.G1Slide16HomeActivity = createSlide16();
})(window);
