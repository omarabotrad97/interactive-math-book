/* ==========================================================================
   Slide 2: اكتشاف معنى «تَحْتَ» (القردان والغصن)
   Single concept, single action, consistent monkey & tree character world,
   automatic question & feedback narration, gentle underside-branch hint,
   joyful in-place wave on success, and full clean reset.
   ========================================================================== */

(function attachSlide02(global) {
  const TEXT = {
    promptPlain: 'اِلْمَسِ القِرْدَ الَّذي تَحْتَ الغُصْنِ.',
    promptHtml:
      'اِلْمَسِ القِرْدَ الَّذي <mark class="g1-keyword">تَحْتَ</mark> الغُصْنِ.',
    success: 'أحسنت! هذا القردُ تَحْتَ الغُصْنِ.',
    hint: 'انظر أَسْفَلَ الغُصْنِ، ثم جرّب مرّةً أخرى.',
    retry: 'أُعيد المحاولة'
  };

  function createSlide02() {
    let phase = 'idle'; // 'idle' | 'hint' | 'correct'
    let introDelayTimer = null;
    let introTimer = null;
    let waveTimer = null;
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
      if (waveTimer) {
        global.clearTimeout(waveTimer);
        waveTimer = null;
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
        }, 1220);
      }, 140);
    }

    function triggerBranchCue(svg, mode, durationMs) {
      if (!svg) return;
      if (cueTimer) {
        global.clearTimeout(cueTimer);
        cueTimer = null;
      }
      svg.setAttribute('data-branch-cue', 'none');
      void svg.getBoundingClientRect();
      svg.setAttribute('data-branch-cue', mode);

      if (durationMs > 0) {
        cueTimer = global.setTimeout(() => {
          if (svg.getAttribute('data-branch-cue') === mode) {
            svg.setAttribute('data-branch-cue', 'none');
          }
        }, durationMs);
      }
    }

    function triggerWave(monkeyEl) {
      if (!monkeyEl) return;
      if (waveTimer) {
        global.clearTimeout(waveTimer);
        waveTimer = null;
      }
      monkeyEl.setAttribute('data-wave', 'idle');
      void monkeyEl.getBoundingClientRect();
      monkeyEl.setAttribute('data-wave', 'play');
      waveTimer = global.setTimeout(() => {
        monkeyEl.setAttribute('data-wave', 'idle');
      }, 1360);
    }

    function triggerNudge(monkeyEl) {
      if (!monkeyEl) return;
      if (nudgeTimer) {
        global.clearTimeout(nudgeTimer);
        nudgeTimer = null;
      }
      monkeyEl.setAttribute('data-nudge', 'idle');
      void monkeyEl.getBoundingClientRect();
      monkeyEl.setAttribute('data-nudge', 'play');
      nudgeTimer = global.setTimeout(() => {
        monkeyEl.setAttribute('data-nudge', 'idle');
      }, 600);
    }

    function mount(ctx) {
      cleanup();
      phase = 'idle';

      ctx.setPrompt(TEXT.promptHtml, TEXT.promptPlain);
      ctx.setSceneHtml(global.G1Art.renderTreeUnderScene());
      ctx.setFeedback('idle', '');
      ctx.setRetryVisible(false, TEXT.retry);

      const svg = ctx.sceneRoot.querySelector('#g1-scene-svg');
      const topMonkey = ctx.sceneRoot.querySelector('#g1-monkey-top');
      const underMonkey = ctx.sceneRoot.querySelector('#g1-monkey-under');

      function resetToIdle() {
        clearTimers();
        phase = 'idle';
        if (global.G1Audio) global.G1Audio.stopSpeech();

        if (topMonkey) {
          topMonkey.setAttribute('data-mood', 'idle');
          topMonkey.setAttribute('data-wave', 'idle');
          topMonkey.setAttribute('data-nudge', 'idle');
          topMonkey.setAttribute('data-selected', 'false');
        }
        if (underMonkey) {
          underMonkey.setAttribute('data-mood', 'idle');
          underMonkey.setAttribute('data-wave', 'idle');
          underMonkey.setAttribute('data-nudge', 'idle');
          underMonkey.setAttribute('data-selected', 'false');
        }
        if (svg) {
          svg.setAttribute('data-branch-cue', 'none');
        }

        ctx.setFeedback('idle', '');
        ctx.setRetryVisible(false, TEXT.retry);
        ctx.setSpeakText(TEXT.promptPlain);
        playIntroOnce(svg);
        ctx.speakNow(TEXT.promptPlain);
      }

      function handleUnderSelect() {
        if (phase === 'correct') {
          triggerWave(underMonkey);
          triggerBranchCue(svg, 'success', 1200);
          ctx.speakNow(TEXT.success);
          return;
        }
        clearTimers();
        phase = 'correct';

        if (underMonkey) {
          underMonkey.setAttribute('data-mood', 'happy');
          underMonkey.setAttribute('data-selected', 'true');
          triggerWave(underMonkey);
        }
        if (topMonkey) {
          topMonkey.setAttribute('data-selected', 'false');
        }

        triggerBranchCue(svg, 'success', 1350);
        ctx.setRetryVisible(true, TEXT.retry);
        ctx.markCompleted();
        if (global.G1Audio) {
          global.G1Audio.playSuccessChime();
        }
        ctx.setFeedback('correct', TEXT.success, { speak: true });
      }

      function handleTopSelect() {
        if (phase === 'correct') {
          return;
        }
        phase = 'hint';

        triggerNudge(topMonkey);
        triggerBranchCue(svg, 'hint', 2500);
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

      bindInteractive(underMonkey, handleUnderSelect);
      bindInteractive(topMonkey, handleTopSelect);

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
      id: 'slide-02-under',
      concept: 'تَحْتَ',
      title: 'القرد تحت الغصن',
      mount,
      cleanup
    };
  }

  global.G1Slide02Under = createSlide02();
})(window);
