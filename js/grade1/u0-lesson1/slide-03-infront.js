/* ==========================================================================
   Slide 3: اكتشاف معنى «أَمامَ» (الطائر والصندوق الأزرق)
   Single concept, single action, true 3D occlusion/overlap perspective,
   pedagogical opening hop into place, automatic question & feedback voice,
   gentle front-of-box hint, joyful in-place wing-flap on success, and reset.
   ========================================================================== */

(function attachSlide03(global) {
  const TEXT = {
    promptPlain: 'اِلْمَسِ الطَّيْرَ الَّذي أَمامَ الصُّنْدوقِ.',
    promptHtml:
      'اِلْمَسِ الطَّيْرَ الَّذي <mark class="g1-keyword">أَمامَ</mark> الصُّنْدوقِ.',
    success: 'أحسنت! هذا الطَّيْرُ أَمامَ الصُّنْدوقِ.',
    hint: 'انظر أَمامَ الصُّنْدوقِ، ثم جرّب مرّةً أخرى.',
    retry: 'أُعيد المحاولة'
  };

  function createSlide03() {
    let phase = 'idle'; // 'idle' | 'hint' | 'correct'
    let introDelayTimer = null;
    let introTimer = null;
    let flapTimer = null;
    let nudgeTimer = null;
    let cueTimer = null;
    let cleanupFns = [];

    function clearTimers() {
      if (introDelayTimer) {
        global.clearTimeout(introDelayTimer);
        introDelayTimer = null;
      }
      if (introTimer) {
        global.clearTimeout(introTimer);
        introTimer = null;
      }
      if (flapTimer) {
        global.clearTimeout(flapTimer);
        flapTimer = null;
      }
      if (nudgeTimer) {
        global.clearTimeout(nudgeTimer);
        nudgeTimer = null;
      }
      if (cueTimer) {
        global.clearTimeout(cueTimer);
        cueTimer = null;
      }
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
        }, 1340);
      }, 140);
    }

    function triggerBoxCue(svg, mode, durationMs) {
      if (!svg) return;
      if (cueTimer) {
        global.clearTimeout(cueTimer);
        cueTimer = null;
      }
      svg.setAttribute('data-box-cue', 'none');
      void svg.getBoundingClientRect();
      svg.setAttribute('data-box-cue', mode);

      if (durationMs > 0) {
        cueTimer = global.setTimeout(() => {
          if (svg.getAttribute('data-box-cue') === mode) {
            svg.setAttribute('data-box-cue', 'none');
          }
        }, durationMs);
      }
    }

    function triggerFlap(birdEl) {
      if (!birdEl) return;
      if (flapTimer) {
        global.clearTimeout(flapTimer);
        flapTimer = null;
      }
      birdEl.setAttribute('data-flap', 'idle');
      void birdEl.getBoundingClientRect();
      birdEl.setAttribute('data-flap', 'play');
      flapTimer = global.setTimeout(() => {
        birdEl.setAttribute('data-flap', 'idle');
      }, 1360);
    }

    function triggerNudge(birdEl) {
      if (!birdEl) return;
      if (nudgeTimer) {
        global.clearTimeout(nudgeTimer);
        nudgeTimer = null;
      }
      birdEl.setAttribute('data-nudge', 'idle');
      void birdEl.getBoundingClientRect();
      birdEl.setAttribute('data-nudge', 'play');
      nudgeTimer = global.setTimeout(() => {
        birdEl.setAttribute('data-nudge', 'idle');
      }, 600);
    }

    function mount(ctx) {
      cleanup();
      phase = 'idle';

      ctx.setPrompt(TEXT.promptHtml, TEXT.promptPlain);
      ctx.setSceneHtml(global.G1Art.renderBirdBoxFrontScene());
      ctx.setFeedback('idle', '');
      ctx.setRetryVisible(false, TEXT.retry);

      const svg = ctx.sceneRoot.querySelector('#g1-scene-svg');
      const frontBird = ctx.sceneRoot.querySelector('#g1-bird-front');
      const behindBird = ctx.sceneRoot.querySelector('#g1-bird-behind');

      function resetToIdle() {
        clearTimers();
        phase = 'idle';
        if (global.G1Audio) global.G1Audio.stopSpeech();

        if (frontBird) {
          frontBird.setAttribute('data-mood', 'idle');
          frontBird.setAttribute('data-flap', 'idle');
          frontBird.setAttribute('data-nudge', 'idle');
          frontBird.setAttribute('data-selected', 'false');
        }
        if (behindBird) {
          behindBird.setAttribute('data-mood', 'idle');
          behindBird.setAttribute('data-flap', 'idle');
          behindBird.setAttribute('data-nudge', 'idle');
          behindBird.setAttribute('data-selected', 'false');
        }
        if (svg) {
          svg.setAttribute('data-box-cue', 'none');
        }

        ctx.setFeedback('idle', '');
        ctx.setRetryVisible(false, TEXT.retry);
        ctx.setSpeakText(TEXT.promptPlain);
        playIntroOnce(svg);
        ctx.speakNow(TEXT.promptPlain);
      }

      function handleFrontSelect() {
        if (phase === 'correct') {
          triggerFlap(frontBird);
          triggerBoxCue(svg, 'success', 1200);
          ctx.speakNow(TEXT.success);
          return;
        }
        clearTimers();
        phase = 'correct';

        if (frontBird) {
          frontBird.setAttribute('data-mood', 'happy');
          frontBird.setAttribute('data-selected', 'true');
          triggerFlap(frontBird);
        }
        if (behindBird) {
          behindBird.setAttribute('data-selected', 'false');
        }

        triggerBoxCue(svg, 'success', 1350);
        ctx.setRetryVisible(true, TEXT.retry);
        ctx.markCompleted();
        if (global.G1Audio) {
          global.G1Audio.playSuccessChime();
        }
        ctx.setFeedback('correct', TEXT.success, { speak: true });
      }

      function handleBehindSelect() {
        if (phase === 'correct') {
          return;
        }
        phase = 'hint';

        triggerNudge(behindBird);
        triggerBoxCue(svg, 'hint', 2500);
        ctx.setRetryVisible(false, TEXT.retry);
        if (global.G1Audio) {
          global.G1Audio.playGentleHintCue();
        }
        ctx.setFeedback('hint', TEXT.hint, { speak: true });
      }

      function bindInteractive(el, handler) {
        if (!el) return;
        const onClick = (ev) => {
          ev.preventDefault();
          handler();
        };
        const onKeyDown = (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            handler();
          }
        };
        el.addEventListener('click', onClick);
        el.addEventListener('keydown', onKeyDown);
        cleanupFns.push(() => {
          el.removeEventListener('click', onClick);
          el.removeEventListener('keydown', onKeyDown);
        });
      }

      bindInteractive(frontBird, handleFrontSelect);
      bindInteractive(behindBird, handleBehindSelect);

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
      id: 'slide-03-infront',
      concept: 'أَمامَ',
      title: 'الطير أمام الصندوق',
      mount,
      cleanup
    };
  }

  global.G1Slide03InFront = createSlide03();
})(window);
