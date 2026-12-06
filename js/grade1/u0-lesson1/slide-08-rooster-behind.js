/* ==========================================================================
   Slide 8: أتحقق من فهمي (2) — الديك «خَلْفَ» الطاولة (صفحة 9 من الكتاب)
   Single concept, single animal on its own dedicated screen:
   - Dominant warm room illustration showing our wooden table with a colorful
     storybook rooster strutting cleanly BEHIND the table so the tabletop
     genuinely occludes its middle torso while its comb, head, tail plumes &
     legs remain clearly visible.
   - Child chooses the matching vocalized Arabic spatial word from 4 equal-weight
     tactile chips (فَوْقَ، تَحْتَ، أَمامَ، خَلْفَ) — and can also tap the rooster
     directly to hear a cheerful soft chirp and replay the spoken question.
   - Wrong choice gives calm diagnostic spoken feedback + gentle back-rim glow
     without spoiling the answer; correct choice («خَلْفَ») celebrates with proud
     crowing stretch, bouncing comb, fanning tail, sparkles, warm praise, and
     «أُعيد المحاولة».
   ========================================================================== */

(function attachSlide08(global) {
  const CHECK_ICON =
    '<svg class="g1-choice-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

  const CHOICES = [
    {
      key: 'above',
      label: 'فَوْقَ',
      hint: 'لَيْسَ فَوْقَ الطّاوِلَةِ، اُنْظُرْ إِلى مَكانِهِ وَجَرِّبْ ثانيةً.'
    },
    {
      key: 'under',
      label: 'تَحْتَ',
      hint: 'لَيْسَ تَحْتَ الطّاوِلَةِ، اُنْظُرْ إِلى مَكانِهِ وَجَرِّبْ ثانيةً.'
    },
    {
      key: 'infront',
      label: 'أَمامَ',
      hint: 'لَيْسَ أَمامَ الطّاوِلَةِ، اُنْظُرْ إِلى مَكانِهِ وَجَرِّبْ ثانيةً.'
    },
    {
      key: 'behind',
      label: 'خَلْفَ',
      correct: true
    }
  ];

  const TEXT = {
    promptPlain: 'أَيْنَ الدّيكُ بِالنِّسْبَةِ إِلى الطّاوِلَةِ؟',
    promptHtml:
      'أَيْنَ <mark class="g1-keyword">الدّيكُ</mark> بِالنِّسْبَةِ إِلى الطّاوِلَةِ؟',
    success: 'أحسنت! الدّيكُ خَلْفَ الطّاوِلَةِ.',
    retry: 'أُعيد المحاولة'
  };

  function renderSlideMarkup() {
    const buttonsHtml = CHOICES.map(
      (c) => `
        <button type="button"
                class="g1-choice-btn"
                id="g1-choice-${c.key}"
                data-choice="${c.key}"
                data-choice-state="idle"
                data-nudge="idle">
          ${CHECK_ICON}
          <span>${c.label}</span>
        </button>
      `
    ).join('');

    return `
      <div class="g1-stage-split">
        <div class="g1-stage-art-wrap">
          ${global.G1Art.renderTableRoosterBehindScene()}
        </div>
        <div class="g1-choices-tray" role="group" aria-label="اختر موقع الديك بالنسبة إلى الطاولة">
          ${buttonsHtml}
        </div>
      </div>
    `;
  }

  function createSlide08() {
    let phase = 'idle'; // 'idle' | 'hint' | 'correct'
    let introDelayTimer = null;
    let introTimer = null;
    let waveTimer = null;
    let nudgeTimer = null;
    let cueTimer = null;
    let cleanupFns = [];

    function clearTimers() {
      [introDelayTimer, introTimer, waveTimer, nudgeTimer, cueTimer].forEach((t) => {
        if (t) global.clearTimeout(t);
      });
      introDelayTimer = null;
      introTimer = null;
      waveTimer = null;
      nudgeTimer = null;
      cueTimer = null;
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

    function triggerTableCue(svg, mode, durationMs) {
      if (!svg) return;
      if (cueTimer) {
        global.clearTimeout(cueTimer);
        cueTimer = null;
      }
      svg.setAttribute('data-table-cue', 'none');
      void svg.getBoundingClientRect();
      svg.setAttribute('data-table-cue', mode);

      if (durationMs > 0) {
        cueTimer = global.setTimeout(() => {
          if (svg.getAttribute('data-table-cue') === mode) {
            svg.setAttribute('data-table-cue', 'none');
          }
        }, durationMs);
      }
    }

    function triggerWave(roosterEl) {
      if (!roosterEl) return;
      if (waveTimer) {
        global.clearTimeout(waveTimer);
        waveTimer = null;
      }
      roosterEl.setAttribute('data-wave', 'idle');
      void roosterEl.getBoundingClientRect();
      roosterEl.setAttribute('data-wave', 'play');
      waveTimer = global.setTimeout(() => {
        roosterEl.setAttribute('data-wave', 'idle');
      }, 1360);
    }

    function triggerNudge(roosterEl, btnEl) {
      if (nudgeTimer) {
        global.clearTimeout(nudgeTimer);
        nudgeTimer = null;
      }
      if (roosterEl) {
        roosterEl.setAttribute('data-nudge', 'idle');
        void roosterEl.getBoundingClientRect();
        roosterEl.setAttribute('data-nudge', 'play');
      }
      if (btnEl) {
        btnEl.setAttribute('data-nudge', 'idle');
        void btnEl.getBoundingClientRect();
        btnEl.setAttribute('data-nudge', 'play');
      }
      nudgeTimer = global.setTimeout(() => {
        if (roosterEl) roosterEl.setAttribute('data-nudge', 'idle');
        if (btnEl) btnEl.setAttribute('data-nudge', 'idle');
      }, 600);
    }

    function mount(ctx) {
      cleanup();
      phase = 'idle';

      ctx.setPrompt(TEXT.promptHtml, TEXT.promptPlain);
      ctx.setSceneHtml(renderSlideMarkup());
      ctx.setFeedback('idle', '');
      ctx.setRetryVisible(false, TEXT.retry);

      const svg = ctx.sceneRoot.querySelector('#g1-scene-svg');
      const rooster = ctx.sceneRoot.querySelector('#g1-table-rooster');
      const choiceButtons = Array.from(ctx.sceneRoot.querySelectorAll('.g1-choice-btn'));

      function resetToIdle() {
        clearTimers();
        phase = 'idle';
        if (global.G1Audio) global.G1Audio.stopSpeech();

        if (rooster) {
          rooster.setAttribute('data-mood', 'idle');
          rooster.setAttribute('data-wave', 'idle');
          rooster.setAttribute('data-nudge', 'idle');
        }
        if (svg) {
          svg.setAttribute('data-table-cue', 'none');
        }
        choiceButtons.forEach((btn) => {
          btn.setAttribute('data-choice-state', 'idle');
          btn.setAttribute('data-nudge', 'idle');
        });

        ctx.setFeedback('idle', '');
        ctx.setRetryVisible(false, TEXT.retry);
        ctx.setSpeakText(TEXT.promptPlain);
        playIntroOnce(svg);
        ctx.speakNow(TEXT.promptPlain);
      }

      function handleChoice(choiceObj, btnEl) {
        if (choiceObj.correct) {
          if (phase === 'correct') {
            triggerWave(rooster);
            triggerTableCue(svg, 'success-behind', 1350);
            ctx.speakNow(TEXT.success);
            return;
          }
          clearTimers();
          phase = 'correct';

          choiceButtons.forEach((b) => {
            b.setAttribute('data-choice-state', b === btnEl ? 'correct' : 'idle');
            b.setAttribute('data-nudge', 'idle');
          });
          if (rooster) {
            rooster.setAttribute('data-mood', 'happy');
            rooster.setAttribute('data-nudge', 'idle');
            triggerWave(rooster);
          }

          triggerTableCue(svg, 'success-behind', 2000);
          ctx.setRetryVisible(true, TEXT.retry);
          ctx.markCompleted();
          if (global.G1Audio) {
            global.G1Audio.playSuccessChime();
          }
          ctx.setFeedback('correct', TEXT.success, { speak: true });
          return;
        }

        if (phase === 'correct') return;

        phase = 'hint';
        if (btnEl) btnEl.setAttribute('data-choice-state', 'tried');
        triggerNudge(rooster, btnEl);
        triggerTableCue(svg, 'hint-behind', 2400);
        ctx.setRetryVisible(false, TEXT.retry);
        if (global.G1Audio) {
          global.G1Audio.playGentleHintCue();
        }
        ctx.setFeedback('hint', choiceObj.hint, { speak: true });
      }

      function handleRoosterTap() {
        if (phase === 'correct') {
          triggerWave(rooster);
          triggerTableCue(svg, 'success-behind', 1350);
          ctx.speakNow(TEXT.success);
          return;
        }
        triggerNudge(rooster, null);
        triggerTableCue(svg, 'hint-behind', 1400);
        if (global.G1Audio) {
          global.G1Audio.playRoosterChirp();
        }
        ctx.speakNow(TEXT.promptPlain);
      }

      choiceButtons.forEach((btn) => {
        const key = btn.getAttribute('data-choice');
        const choiceObj = CHOICES.find((c) => c.key === key);
        if (!choiceObj) return;
        const onClick = (ev) => {
          ev.preventDefault();
          handleChoice(choiceObj, btn);
        };
        btn.addEventListener('click', onClick);
        cleanupFns.push(() => btn.removeEventListener('click', onClick));
      });

      if (rooster) {
        const onRoosterClick = (ev) => {
          ev.preventDefault();
          handleRoosterTap();
        };
        const onRoosterKey = (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            handleRoosterTap();
          }
        };
        rooster.addEventListener('click', onRoosterClick);
        rooster.addEventListener('keydown', onRoosterKey);
        cleanupFns.push(() => {
          rooster.removeEventListener('click', onRoosterClick);
          rooster.removeEventListener('keydown', onRoosterKey);
        });
      }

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
      id: 'slide-08-rooster-behind',
      concept: 'خَلْفَ',
      title: 'أتحقق من فهمي: الديك خلف الطاولة',
      mount,
      cleanup
    };
  }

  global.G1Slide08RoosterBehind = createSlide08();
})(window);
