/* ==========================================================================
   Slide 14: أحلّ المسألة (5) — المسار الكامل من البداية حتى الزهرة (صفحة 9)
   Complete uninterrupted 9-step mastery challenge uniting Slides 11, 12, and 13:
     Start (1,4) -> 1: UP (1,3) -> 2: LEFT (0,3)
                 -> 3: UP (0,2) -> 4: UP (0,1) -> 5: RIGHT (1,1) -> 6: UP (1,0)
                 -> 7: RIGHT (2,0) -> 8: RIGHT (3,0) -> 9: RIGHT (4,0) Flower!
   - Both Berry Bush #1 (1,2) and Berry Bush #2 (0,0) react authentically from
     every adjacent tile where the child tries to step into them.
   - Supports physical RTL directional keypad, direct tile tap on every stepping
     tile (1..9), and keyboard ArrowUp / ArrowLeft / ArrowRight.
   - Crisp ascending xylophone pitch across steps 1..8, culminating in the
     4-note garden fanfare and blooming pink daisy flower beside the smiling monkey.
   ========================================================================== */

(function attachSlide14(global) {
  const START_INDEX = 0; // (col=1, row=4) — Start footsteps
  const GOAL_INDEX = 9;  // (col=4, row=0) — Blooming Pink Daisy Flower (9 steps total)

  const STEP_META = [
    {
      fromIndex: 0,
      toIndex: 1,
      expectedDir: 'up',
      stepVoice: 'ممتاز! خُطْوَةٌ إِلى الأَمامِ.',
      wrongGrassHint: 'اُنْظُرْ إِلى الْمُرَبَّعِ أَمامَ القِرْدِ وَجَرِّبْ ثانيةً.'
    },
    {
      fromIndex: 1,
      toIndex: 2,
      expectedDir: 'left',
      bushId: 'g1-bush-1',
      bushDir: 'up',
      stepVoice: 'رائع! خُطْوَةٌ إِلى الْيَسارِ.',
      wrongBushHint: 'هُنا شُجَيْرَةٌ! اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ وَجَرِّبْ ثانيةً.',
      wrongGrassHint: 'لا توجَدُ بَلاطَةٌ هُنا، اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ وَجَرِّبْ ثانيةً.'
    },
    {
      fromIndex: 2,
      toIndex: 3,
      expectedDir: 'up',
      stepVoice: 'ممتاز! إِلى الأَمامِ.',
      wrongGrassHint: 'اُنْظُرْ إِلى الْمُرَبَّعِ أَمامَ القِرْدِ وَجَرِّبْ ثانيةً.'
    },
    {
      fromIndex: 3,
      toIndex: 4,
      expectedDir: 'up',
      bushId: 'g1-bush-1',
      bushDir: 'right',
      stepVoice: 'أحسنت! خُطْوَتانِ لِلأَمامِ.',
      wrongBushHint: 'هُنا شُجَيْرَةٌ! اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ وَجَرِّبْ ثانيةً.',
      wrongGrassHint: 'لا توجَدُ بَلاطَةٌ هُنا، اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ وَجَرِّبْ ثانيةً.'
    },
    {
      fromIndex: 4,
      toIndex: 5,
      expectedDir: 'right',
      bushId: 'g1-bush-2',
      bushDir: 'up',
      stepVoice: 'رائع! خُطْوَةٌ إِلى الْيَمينِ.',
      wrongBushHint: 'هُنا شُجَيْرَةٌ! اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ وَجَرِّبْ ثانيةً.',
      wrongGrassHint: 'لا توجَدُ بَلاطَةٌ هُنا، اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ وَجَرِّبْ ثانيةً.'
    },
    {
      fromIndex: 5,
      toIndex: 6,
      expectedDir: 'up',
      stepVoice: 'ممتاز! وَصَلْنا لِلصَّفِّ الْعُلْوِيِّ!',
      wrongGrassHint: 'اُنْظُرْ إِلى الْمُرَبَّعِ أَمامَ القِرْدِ وَجَرِّبْ ثانيةً.'
    },
    {
      fromIndex: 6,
      toIndex: 7,
      expectedDir: 'right',
      bushId: 'g1-bush-2',
      bushDir: 'left',
      stepVoice: 'إِلى الْيَمينِ! اقْتَرَبْنا مِنَ الزَّهْرَةِ.',
      wrongBushHint: 'هُنا شُجَيْرَةٌ! اُنْظُرْ إِلى الزَّهْرَةِ وَجَرِّبْ ثانيةً.',
      wrongGrassHint: 'لا توجَدُ بَلاطَةٌ هُنا، اُنْظُرْ إِلى الزَّهْرَةِ وَجَرِّبْ ثانيةً.'
    },
    {
      fromIndex: 7,
      toIndex: 8,
      expectedDir: 'right',
      stepVoice: 'بَقِيَتْ خُطْوَةٌ واحِدَةٌ فَقَطْ!',
      wrongGrassHint: 'اُنْظُرْ إِلى الْمُرَبَّعِ نَحْوَ الزَّهْرَةِ وَجَرِّبْ ثانيةً.'
    },
    {
      fromIndex: 8,
      toIndex: 9,
      expectedDir: 'right',
      wrongGrassHint: 'اُنْظُرْ إِلى الزَّهْرَةِ الْوَرْدِيَّةِ وَجَرِّبْ ثانيةً.'
    }
  ];

  const TEXT = {
    promptPlain: 'حَرِّكِ القِرْدَ مِنَ الْبِدايَةِ حَتّى الزَّهْرَةِ.',
    promptHtml:
      'حَرِّكِ القِرْدَ مِنَ الْبِدايَةِ حَتّى <mark class="g1-keyword">الزَّهْرَةِ</mark>.',
    success: 'رائع جِدًّا! أَكْمَلْتَ الْمَسارَ كامِلًا في تِسْعِ خُطُواتٍ حَتّى الزَّهْرَةِ!',
    retry: 'أُعيد المحاولة'
  };

  function prefersReducedMotion() {
    return Boolean(
      global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function renderSlideMarkup() {
    /* In dir="rtl" CSS grid: Item 1 = physical RIGHT, Item 2 = CENTER, Item 3 = physical LEFT */
    return `
      <div class="g1-stage-split">
        <div class="g1-stage-art-wrap g1-stage-art-wrap-maze">
          ${global.G1Art.renderFlowerPathScene({
            startIndex: START_INDEX,
            goalIndex: GOAL_INDEX,
            ariaLabel: 'المسار الكامل في الحديقة: يحرك الطفل القرد من مربع البداية في الأسفل مرورًا حول الشجيرتين حتى يصل إلى الزهرة الوردية المتفتحة في تسع خطوات'
          })}
        </div>
        <div class="g1-dpad-tray" role="group" aria-label="اختر اتجاه حركة القرد">
          <button type="button" class="g1-dpad-btn" id="g1-dpad-right" data-dir="right" data-nudge="idle">
            <svg class="g1-dpad-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="13 6 19 12 13 18"/>
            </svg>
            <span>يَمينَ</span>
          </button>

          <button type="button" class="g1-dpad-btn" id="g1-dpad-up" data-dir="up" data-nudge="idle">
            <svg class="g1-dpad-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="12" y1="19" x2="12" y2="5"/>
              <polyline points="6 11 12 5 18 11"/>
            </svg>
            <span>أَمامَ</span>
          </button>

          <button type="button" class="g1-dpad-btn" id="g1-dpad-left" data-dir="left" data-nudge="idle">
            <span>يَسارَ</span>
            <svg class="g1-dpad-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="19" y1="12" x2="5" y2="12"/>
              <polyline points="11 6 5 12 11 18"/>
            </svg>
          </button>
        </div>
      </div>
    `;
  }

  function createSlide14() {
    let phase = 'idle'; // 'idle' | 'stepping' | 'hint' | 'correct'
    let currentStep = 0; // 0..9 full path
    let isAnimatingHop = false;
    let hopRaf = null;
    let introDelayTimer = null;
    let introTimer = null;
    let waveTimer = null;
    let bloomTimer = null;
    let nudgeTimer = null;
    let hintTileTimer = null;
    let cleanupFns = [];

    function cancelHop() {
      if (hopRaf) {
        global.cancelAnimationFrame(hopRaf);
        hopRaf = null;
      }
      isAnimatingHop = false;
    }

    function clearTimers() {
      cancelHop();
      [introDelayTimer, introTimer, waveTimer, bloomTimer, nudgeTimer, hintTileTimer].forEach((t) => {
        if (t) global.clearTimeout(t);
      });
      introDelayTimer = null;
      introTimer = null;
      waveTimer = null;
      bloomTimer = null;
      nudgeTimer = null;
      hintTileTimer = null;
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

    function triggerFlowerBloom(flowerEl) {
      if (!flowerEl) return;
      if (bloomTimer) global.clearTimeout(bloomTimer);
      if (prefersReducedMotion()) {
        flowerEl.setAttribute('data-bloom', 'bloomed');
        return;
      }
      flowerEl.setAttribute('data-bloom', 'idle');
      void flowerEl.getBoundingClientRect();
      flowerEl.setAttribute('data-bloom', 'play');
      bloomTimer = global.setTimeout(() => {
        flowerEl.setAttribute('data-bloom', 'bloomed');
      }, 1360);
    }

    function mount(ctx) {
      cleanup();
      phase = 'idle';
      currentStep = 0;
      isAnimatingHop = false;

      ctx.setPrompt(TEXT.promptHtml, TEXT.promptPlain);
      ctx.setSceneHtml(renderSlideMarkup());
      ctx.setFeedback('idle', '');
      ctx.setRetryVisible(false, TEXT.retry);

      const svg = ctx.sceneRoot.querySelector('#g1-scene-svg');
      const monkeyPos = ctx.sceneRoot.querySelector('#g1-path-monkey-pos');
      const monkey = ctx.sceneRoot.querySelector('#g1-path-monkey');
      const activeTrail = ctx.sceneRoot.querySelector('#g1-path-active-trail');
      const badgesGroup = ctx.sceneRoot.querySelector('#g1-path-step-badges');
      const goalFlower = ctx.sceneRoot.querySelector('#g1-goal-flower');
      const dpadButtons = Array.from(ctx.sceneRoot.querySelectorAll('.g1-dpad-btn'));
      const tileButtons = Array.from(ctx.sceneRoot.querySelectorAll('.g1-tile-btn'));

      const route = global.G1Art.FLOWER_PATH_GRID.route;

      function tileCenter(routeIndex) {
        const cell = route[routeIndex];
        return global.G1Art.getFlowerTileCenter(cell.col, cell.row);
      }

      function clearTileHints() {
        for (let i = 0; i < route.length; i += 1) {
          const t = ctx.sceneRoot.querySelector('#g1-path-tile-' + i);
          if (t) t.setAttribute('data-tile-hint', 'idle');
        }
      }

      function pulseNextTile(routeIndex) {
        clearTileHints();
        if (hintTileTimer) global.clearTimeout(hintTileTimer);
        const t = ctx.sceneRoot.querySelector('#g1-path-tile-' + routeIndex);
        if (!t) return;
        void t.getBoundingClientRect();
        t.setAttribute('data-tile-hint', 'pulse');
        hintTileTimer = global.setTimeout(() => {
          t.setAttribute('data-tile-hint', 'idle');
        }, 2400);
      }

      function updateTrailAndBadges(reachedStep) {
        const pts = [];
        for (let idx = START_INDEX; idx <= START_INDEX + reachedStep; idx += 1) {
          const p = tileCenter(idx);
          pts.push(p.x + ',' + p.y);
        }
        if (activeTrail) {
          activeTrail.setAttribute('points', pts.join(' '));
        }

        for (let idx = START_INDEX + 1; idx <= GOAL_INDEX; idx += 1) {
          const tileEl = ctx.sceneRoot.querySelector('#g1-path-tile-' + idx);
          if (!tileEl) continue;
          if (idx <= START_INDEX + reachedStep) {
            tileEl.setAttribute('data-tile-state', 'done');
          } else if (idx === GOAL_INDEX) {
            tileEl.setAttribute('data-tile-state', 'goal');
          } else {
            tileEl.setAttribute('data-tile-state', 'idle');
          }
        }

        if (badgesGroup) {
          const badgesHtml = [];
          for (let s = 1; s <= reachedStep; s += 1) {
            const p = tileCenter(START_INDEX + s);
            badgesHtml.push(`
              <g class="g1-step-badge-group" transform="translate(${p.x + 22} ${p.y - 22})">
                <g class="g1-step-badge-pop">
                  <circle cx="0" cy="0" r="11.5" fill="var(--g1-primary)" stroke="var(--g1-surface)" stroke-width="2.2"/>
                  <text class="g1-step-badge-num" x="0" y="4.5" text-anchor="middle">${s}</text>
                </g>
              </g>
            `);
          }
          badgesGroup.innerHTML = badgesHtml.join('');
        }
      }

      function animateHop(fromIndex, toIndex, isFinale, onDone) {
        cancelHop();
        const fromP = tileCenter(fromIndex);
        const rawToP = tileCenter(toIndex);
        const toP = isFinale ? { x: rawToP.x - 13, y: rawToP.y + 4 } : rawToP;

        if (prefersReducedMotion()) {
          if (monkeyPos) monkeyPos.setAttribute('transform', 'translate(' + toP.x + ' ' + toP.y + ')');
          if (typeof onDone === 'function') onDone();
          return;
        }

        isAnimatingHop = true;
        const duration = 280;
        const startTime = global.performance ? global.performance.now() : Date.now();

        const frame = (now) => {
          const t = Math.min(1, (now - startTime) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          const x = fromP.x + (toP.x - fromP.x) * eased;
          const y = fromP.y + (toP.y - fromP.y) * eased - 15 * Math.sin(Math.PI * t);
          if (monkeyPos) {
            monkeyPos.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')');
          }
          if (t < 1) {
            hopRaf = global.requestAnimationFrame(frame);
          } else {
            hopRaf = null;
            isAnimatingHop = false;
            if (monkeyPos) monkeyPos.setAttribute('transform', 'translate(' + toP.x + ' ' + toP.y + ')');
            if (typeof onDone === 'function') onDone();
          }
        };
        hopRaf = global.requestAnimationFrame(frame);
      }

      function triggerWrongFeedback(btnEl, bushId, hintMessage, nextTileIndex) {
        if (nudgeTimer) global.clearTimeout(nudgeTimer);
        if (monkey) {
          monkey.setAttribute('data-nudge', 'idle');
          void monkey.getBoundingClientRect();
          monkey.setAttribute('data-nudge', 'play');
        }
        if (btnEl) {
          btnEl.setAttribute('data-nudge', 'idle');
          void btnEl.getBoundingClientRect();
          btnEl.setAttribute('data-nudge', 'play');
        }
        const bushEl = bushId ? ctx.sceneRoot.querySelector('#' + bushId) : null;
        if (bushEl) {
          bushEl.setAttribute('data-bush-shake', 'idle');
          void bushEl.getBoundingClientRect();
          bushEl.setAttribute('data-bush-shake', 'play');
        }
        nudgeTimer = global.setTimeout(() => {
          if (monkey) monkey.setAttribute('data-nudge', 'idle');
          if (btnEl) btnEl.setAttribute('data-nudge', 'idle');
          if (bushEl) bushEl.setAttribute('data-bush-shake', 'idle');
        }, 600);

        pulseNextTile(nextTileIndex);
        if (global.G1Audio) global.G1Audio.playGentleHintCue();
        ctx.setFeedback('hint', hintMessage, { speak: true });
      }

      function setDpadDisabled(disabled) {
        dpadButtons.forEach((b) => {
          b.disabled = Boolean(disabled);
        });
      }

      function handleDirection(dir, triggerBtn) {
        if (phase === 'correct' || isAnimatingHop) return;

        const meta = STEP_META[currentStep];
        if (!meta) return;

        if (dir === meta.expectedDir) {
          clearTileHints();
          phase = 'stepping';
          const nextStepNum = currentStep + 1;
          const isFinalStep = nextStepNum >= STEP_META.length;

          if (global.G1Audio) {
            if (isFinalStep && typeof global.G1Audio.playFlowerFanfare === 'function') {
              global.G1Audio.playFlowerFanfare();
            } else if (isFinalStep) {
              global.G1Audio.playSuccessChime();
            } else {
              global.G1Audio.playStepHop(nextStepNum);
            }
          }

          animateHop(meta.fromIndex, meta.toIndex, isFinalStep, () => {
            currentStep = nextStepNum;
            updateTrailAndBadges(currentStep);

            if (isFinalStep) {
              phase = 'correct';
              setDpadDisabled(true);
              triggerFlowerBloom(goalFlower);
              if (monkey) {
                monkey.setAttribute('data-mood', 'happy');
                triggerWave(monkey);
              }
              ctx.setRetryVisible(true, TEXT.retry);
              ctx.markCompleted();
              ctx.setFeedback('correct', TEXT.success, { speak: true });
            } else {
              ctx.setFeedback('correct', meta.stepVoice, { speak: true });
            }
          });
          return;
        }

        phase = 'hint';
        if (meta.bushDir && dir === meta.bushDir) {
          triggerWrongFeedback(triggerBtn, meta.bushId, meta.wrongBushHint, meta.toIndex);
        } else {
          triggerWrongFeedback(triggerBtn, null, meta.wrongGrassHint, meta.toIndex);
        }
      }

      function resetToIdle() {
        clearTimers();
        phase = 'idle';
        currentStep = 0;
        if (global.G1Audio) global.G1Audio.stopSpeech();

        const startP = tileCenter(START_INDEX);
        if (monkeyPos) {
          monkeyPos.setAttribute('transform', 'translate(' + startP.x + ' ' + startP.y + ')');
        }
        if (monkey) {
          monkey.setAttribute('data-mood', 'idle');
          monkey.setAttribute('data-wave', 'idle');
          monkey.setAttribute('data-nudge', 'idle');
        }
        if (goalFlower) goalFlower.setAttribute('data-bloom', 'idle');
        clearTileHints();
        updateTrailAndBadges(0);
        setDpadDisabled(false);

        ctx.setFeedback('idle', '');
        ctx.setRetryVisible(false, TEXT.retry);
        ctx.setSpeakText(TEXT.promptPlain);
        playIntroOnce(svg);
        ctx.speakNow(TEXT.promptPlain);
      }

      dpadButtons.forEach((btn) => {
        const dir = btn.getAttribute('data-dir');
        const onClick = (ev) => {
          ev.preventDefault();
          handleDirection(dir, btn);
        };
        btn.addEventListener('click', onClick);
        cleanupFns.push(() => btn.removeEventListener('click', onClick));
      });

      /* Direct tap on the next stepping tile on the map also moves the monkey smoothly */
      tileButtons.forEach((tileEl) => {
        const targetIdx = Number(tileEl.getAttribute('data-tile-index'));
        const onTileClick = (ev) => {
          ev.preventDefault();
          if (phase === 'correct' || isAnimatingHop) return;
          const meta = STEP_META[currentStep];
          if (!meta) return;
          if (targetIdx === meta.toIndex) {
            handleDirection(meta.expectedDir, null);
          } else {
            pulseNextTile(meta.toIndex);
            if (global.G1Audio) global.G1Audio.playGentleHintCue();
            ctx.setFeedback('hint', meta.wrongGrassHint, { speak: true });
          }
        };
        tileEl.addEventListener('click', onTileClick);
        cleanupFns.push(() => tileEl.removeEventListener('click', onTileClick));
      });

      /* Keyboard ArrowUp / ArrowLeft / ArrowRight convenience inside the slide */
      const onGlobalKey = (ev) => {
        if (phase === 'correct' || isAnimatingHop) return;
        const tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea') return;
        if (ev.key === 'ArrowUp') {
          ev.preventDefault();
          handleDirection('up', ctx.sceneRoot.querySelector('#g1-dpad-up'));
        } else if (ev.key === 'ArrowLeft') {
          ev.preventDefault();
          handleDirection('left', ctx.sceneRoot.querySelector('#g1-dpad-left'));
        } else if (ev.key === 'ArrowRight') {
          ev.preventDefault();
          handleDirection('right', ctx.sceneRoot.querySelector('#g1-dpad-right'));
        }
      };
      global.document.addEventListener('keydown', onGlobalKey);
      cleanupFns.push(() => global.document.removeEventListener('keydown', onGlobalKey));

      const onRetry = () => resetToIdle();
      ctx.retryBtn.addEventListener('click', onRetry);
      cleanupFns.push(() => ctx.retryBtn.removeEventListener('click', onRetry));

      ctx.setSpeakText(TEXT.promptPlain);
      playIntroOnce(svg);
    }

    function cleanup() {
      clearTimers();
      cleanupFns.forEach((fn) => fn());
      cleanupFns = [];
    }

    return {
      id: 'slide-14-path-full',
      concept: 'المسار الكامل إلى الزهرة',
      title: 'أحل المسألة: المسار الكامل من البداية حتى الزهرة',
      mount,
      cleanup
    };
  }

  global.G1Slide14PathFull = createSlide14();
})(window);
