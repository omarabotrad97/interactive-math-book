/* ==========================================================================
   Slide 12: أحلّ المسألة (5) — مسار الوصول إلى الزهرة: المقطع 2 (صفحة 9)
   Continues directly from the Segment 1 checkpoint (0,3) around Berry Bush #2:
     Start (0,3) -> Step 1: UP/أَمامَ (0,2)
                 -> Step 2: UP/أَمامَ (0,1)
                 -> Step 3: RIGHT/يَمينَ (1,1) around Berry Bush #2 at (0,0)
                 -> Step 4: UP/أَمامَ (1,0) Golden Checkpoint Star on the top avenue!
   - Preserves the completed Segment 1 trail (1,4)->(1,3)->(0,3) visually so the
     child experiences one continuous journey toward the pink daisy flower.
   - Both bushes respond authentically: turning right at (0,2) rustles Bush #1
     (1,2), and going straight up at (0,1) rustles Bush #2 (0,0)!
   ========================================================================== */

(function attachSlide12(global) {
  const START_INDEX = 2; // (col=0, row=3) — Segment 1 checkpoint
  const GOAL_INDEX = 6;  // (col=1, row=0) — 4 steps: UP, UP, RIGHT, UP

  const STEP_META = [
    {
      fromIndex: 2,
      toIndex: 3,
      expectedDir: 'up',
      stepBadgeLabel: '1',
      stepVoice: 'ممتاز! خُطْوَةٌ إِلى الأَمامِ. ما الْخُطْوَةُ التّالِيَةُ؟',
      wrongGrassHint: 'اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ أَمامَ القِرْدِ، وَجَرِّبْ ثانيةً.'
    },
    {
      fromIndex: 3,
      toIndex: 4,
      expectedDir: 'up',
      stepBadgeLabel: '2',
      bushId: 'g1-bush-1',
      bushDir: 'right',
      stepVoice: 'رائع! خُطْوَتانِ إِلى الأَمامِ. اُنْظُرْ أَمامَكَ الآنَ!',
      wrongBushHint: 'هُنا شُجَيْرَةٌ! اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ وَجَرِّبْ ثانيةً.',
      wrongGrassHint: 'لا توجَدُ بَلاطَةٌ هُنا، اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ وَجَرِّبْ ثانيةً.'
    },
    {
      fromIndex: 4,
      toIndex: 5,
      expectedDir: 'right',
      stepBadgeLabel: '3',
      bushId: 'g1-bush-2',
      bushDir: 'up',
      stepVoice: 'أحسنت! خُطْوَةٌ إِلى الْيَمينِ. بَقِيَتْ خُطْوَةٌ واحِدَةٌ!',
      wrongBushHint: 'هُنا شُجَيْرَةٌ! اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ وَجَرِّبْ ثانيةً.',
      wrongGrassHint: 'لا توجَدُ بَلاطَةٌ هُنا، اُنْظُرْ إِلى الْمُرَبَّعِ الْمَفْتوحِ وَجَرِّبْ ثانيةً.'
    },
    {
      fromIndex: 5,
      toIndex: 6,
      expectedDir: 'up',
      stepBadgeLabel: '4',
      wrongGrassHint: 'اُنْظُرْ إِلى النَّجْمَةِ الذَّهَبِيَّةِ أَمامَ القِرْدِ وَجَرِّبْ ثانيةً.'
    }
  ];

  const TEXT = {
    promptPlain: 'أَكْمِلِ الْمَسارَ إِلى النَّجْمَةِ حَوْلَ الشُّجَيْرَةِ الثّانِيَةِ.',
    promptHtml:
      'أَكْمِلِ الْمَسارَ إِلى <mark class="g1-keyword">النَّجْمَةِ</mark> حَوْلَ الشُّجَيْرَةِ الثّانِيَةِ.',
    success: 'أحسنت! خُطْوَتانِ لِلأَمامِ، وَخُطْوَةٌ لِلْيَمينِ، وَخُطْوَةٌ لِلأَمامِ.',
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
            ariaLabel: 'المقطع الثاني من مسار الوصول إلى الزهرة: يكمل القرد طريقه حول الشجيرة الثانية نحو النجمة الذهبية في الصف العلوي'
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

  function createSlide12() {
    let phase = 'idle'; // 'idle' | 'stepping' | 'hint' | 'correct'
    let currentStep = 0; // 0..4 steps within Segment 2
    let isAnimatingHop = false;
    let hopRaf = null;
    let introDelayTimer = null;
    let introTimer = null;
    let waveTimer = null;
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
      [introDelayTimer, introTimer, waveTimer, nudgeTimer, hintTileTimer].forEach((t) => {
        if (t) global.clearTimeout(t);
      });
      introDelayTimer = null;
      introTimer = null;
      waveTimer = null;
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
      const checkpointStar = ctx.sceneRoot.querySelector('#g1-checkpoint-star');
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

        /* Keep Segment 1 tiles (1..START_INDEX) done; update only Segment 2 tiles */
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

      function animateHop(fromIndex, toIndex, onDone) {
        cancelHop();
        const fromP = tileCenter(fromIndex);
        const toP = tileCenter(toIndex);

        if (prefersReducedMotion()) {
          if (monkeyPos) monkeyPos.setAttribute('transform', 'translate(' + toP.x + ' ' + toP.y + ')');
          if (typeof onDone === 'function') onDone();
          return;
        }

        isAnimatingHop = true;
        const duration = 360;
        const startTime = global.performance ? global.performance.now() : Date.now();

        const frame = (now) => {
          const t = Math.min(1, (now - startTime) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          const x = fromP.x + (toP.x - fromP.x) * eased;
          const y = fromP.y + (toP.y - fromP.y) * eased - 16 * Math.sin(Math.PI * t);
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
            if (isFinalStep) {
              global.G1Audio.playSuccessChime();
            } else {
              global.G1Audio.playStepHop(nextStepNum);
            }
          }

          animateHop(meta.fromIndex, meta.toIndex, () => {
            currentStep = nextStepNum;
            updateTrailAndBadges(currentStep);

            if (isFinalStep) {
              phase = 'correct';
              setDpadDisabled(true);
              if (checkpointStar) checkpointStar.setAttribute('data-reached', 'true');
              if (monkey) {
                monkey.setAttribute('data-mood', 'happy');
                triggerWave(monkey);
              }
              ctx.setRetryVisible(true, TEXT.retry);
              ctx.markCompleted();
              ctx.setFeedback('correct', TEXT.success, { speak: true });
            } else {
              ctx.setFeedback('hint', meta.stepVoice, { speak: true });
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
        if (checkpointStar) checkpointStar.setAttribute('data-reached', 'false');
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
      id: 'slide-12-path-part2',
      concept: 'مسار الزهرة (المقطع 2)',
      title: 'أحل المسألة: المقطع الثاني من مسار الزهرة',
      mount,
      cleanup
    };
  }

  global.G1Slide12PathPart2 = createSlide12();
})(window);
