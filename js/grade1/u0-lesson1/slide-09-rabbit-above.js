/* ==========================================================================
   Slide 9: أتحقق من فهمي (3) — الأرنب «فَوْقَ» الطاولة (صفحة 9 من الكتاب)
   Single concept, single animal on its own dedicated screen:
   - Dominant warm room illustration showing our wooden table with an adorable
     caramel-and-cream bunny hopping cleanly ON TOP OF the sunlit tabletop.
   - Child chooses the matching vocalized Arabic spatial word from 4 equal-weight
     tactile chips (فَوْقَ، تَحْتَ، أَمامَ، خَلْفَ) — and can also tap the bunny
     directly for an ear-wiggle, nose-twitch, playful hop sound & question replay.
   - Wrong choice gives calm diagnostic spoken feedback + gentle tabletop glow
     without spoiling the answer; correct choice («فَوْقَ») celebrates with
     energetic bunny hops on top of the table, floppy ears, toothy smile,
     sparkles, warm praise, and «أُعيد المحاولة».
   ========================================================================== */

(function attachSlide09(global) {
  const CHECK_ICON =
    '<svg class="g1-choice-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

  const CHOICES = [
    {
      key: 'above',
      label: 'فَوْقَ',
      correct: true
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
      hint: 'لَيْسَ خَلْفَ الطّاوِلَةِ، اُنْظُرْ إِلى مَكانِهِ وَجَرِّبْ ثانيةً.'
    }
  ];

  const TEXT = {
    promptPlain: 'أَيْنَ الأَرْنَبُ بِالنِّسْبَةِ إِلى الطّاوِلَةِ؟',
    promptHtml:
      'أَيْنَ <mark class="g1-keyword">الأَرْنَبُ</mark> بِالنِّسْبَةِ إِلى الطّاوِلَةِ؟',
    success: 'أحسنت! الأَرْنَبُ فَوْقَ الطّاوِلَةِ.',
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
          ${global.G1Art.renderTableRabbitAboveScene()}
        </div>
        <div class="g1-choices-tray" role="group" aria-label="اختر موقع الأرنب بالنسبة إلى الطاولة">
          ${buttonsHtml}
        </div>
      </div>
    `;
  }

  function createSlide09() {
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

    function triggerWave(rabbitEl) {
      if (!rabbitEl) return;
      if (waveTimer) {
        global.clearTimeout(waveTimer);
        waveTimer = null;
      }
      rabbitEl.setAttribute('data-wave', 'idle');
      void rabbitEl.getBoundingClientRect();
      rabbitEl.setAttribute('data-wave', 'play');
      waveTimer = global.setTimeout(() => {
        rabbitEl.setAttribute('data-wave', 'idle');
      }, 1360);
    }

    function triggerNudge(rabbitEl, btnEl) {
      if (nudgeTimer) {
        global.clearTimeout(nudgeTimer);
        nudgeTimer = null;
      }
      if (rabbitEl) {
        rabbitEl.setAttribute('data-nudge', 'idle');
        void rabbitEl.getBoundingClientRect();
        rabbitEl.setAttribute('data-nudge', 'play');
      }
      if (btnEl) {
        btnEl.setAttribute('data-nudge', 'idle');
        void btnEl.getBoundingClientRect();
        btnEl.setAttribute('data-nudge', 'play');
      }
      nudgeTimer = global.setTimeout(() => {
        if (rabbitEl) rabbitEl.setAttribute('data-nudge', 'idle');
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
      const rabbit = ctx.sceneRoot.querySelector('#g1-table-rabbit');
      const choiceButtons = Array.from(ctx.sceneRoot.querySelectorAll('.g1-choice-btn'));

      function resetToIdle() {
        clearTimers();
        phase = 'idle';
        if (global.G1Audio) global.G1Audio.stopSpeech();

        if (rabbit) {
          rabbit.setAttribute('data-mood', 'idle');
          rabbit.setAttribute('data-wave', 'idle');
          rabbit.setAttribute('data-nudge', 'idle');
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
            triggerWave(rabbit);
            triggerTableCue(svg, 'success-above', 1350);
            ctx.speakNow(TEXT.success);
            return;
          }
          clearTimers();
          phase = 'correct';

          choiceButtons.forEach((b) => {
            b.setAttribute('data-choice-state', b === btnEl ? 'correct' : 'idle');
            b.setAttribute('data-nudge', 'idle');
          });
          if (rabbit) {
            rabbit.setAttribute('data-mood', 'happy');
            rabbit.setAttribute('data-nudge', 'idle');
            triggerWave(rabbit);
          }

          triggerTableCue(svg, 'success-above', 2000);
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
        triggerNudge(rabbit, btnEl);
        triggerTableCue(svg, 'hint-above', 2400);
        ctx.setRetryVisible(false, TEXT.retry);
        if (global.G1Audio) {
          global.G1Audio.playGentleHintCue();
        }
        ctx.setFeedback('hint', choiceObj.hint, { speak: true });
      }

      function handleRabbitTap() {
        if (phase === 'correct') {
          triggerWave(rabbit);
          triggerTableCue(svg, 'success-above', 1350);
          ctx.speakNow(TEXT.success);
          return;
        }
        triggerNudge(rabbit, null);
        triggerTableCue(svg, 'hint-above', 1400);
        if (global.G1Audio) {
          global.G1Audio.playBunnyHopCue();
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

      if (rabbit) {
        const onRabbitClick = (ev) => {
          ev.preventDefault();
          handleRabbitTap();
        };
        const onRabbitKey = (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            handleRabbitTap();
          }
        };
        rabbit.addEventListener('click', onRabbitClick);
        rabbit.addEventListener('keydown', onRabbitKey);
        cleanupFns.push(() => {
          rabbit.removeEventListener('click', onRabbitClick);
          rabbit.removeEventListener('keydown', onRabbitKey);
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
      id: 'slide-09-rabbit-above',
      concept: 'فَوْقَ',
      title: 'أتحقق من فهمي: الأرنب فوق الطاولة',
      mount,
      cleanup
    };
  }

  global.G1Slide09RabbitAbove = createSlide09();
})(window);
