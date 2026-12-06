/* ==========================================================================
   Slide 7: أتحقق من فهمي (1) — القطة «أَمامَ» الطاولة (صفحة 9 من الكتاب)
   Single concept, single animal on its own dedicated screen:
   - Dominant warm room illustration showing our wooden table and a cute orange
     tabby cat hopping cleanly into the sunlit foreground IN FRONT OF the table.
   - Child chooses the matching vocalized Arabic spatial word from 4 equal-weight
     tactile chips (فَوْقَ، تَحْتَ، أَمامَ، خَلْفَ) — and can also tap the cat
     directly to see a lively purring reaction and hear the question again.
   - Wrong choice gives calm diagnostic spoken feedback + gentle foreground glow
     without spoiling the answer; correct choice («أَمامَ») celebrates with happy
     cat bounce, paw wave, sparkles, warm praise, and «أُعيد المحاولة».
   ========================================================================== */

(function attachSlide07(global) {
  const CHECK_ICON =
    '<svg class="g1-choice-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

  const CHOICES = [
    {
      key: 'above',
      label: 'فَوْقَ',
      hint: 'لَيْسَتْ فَوْقَ الطّاوِلَةِ، اُنْظُرْ إِلى مَكانِها وَجَرِّبْ ثانيةً.'
    },
    {
      key: 'under',
      label: 'تَحْتَ',
      hint: 'لَيْسَتْ تَحْتَ الطّاوِلَةِ، اُنْظُرْ إِلى مَكانِها وَجَرِّبْ ثانيةً.'
    },
    {
      key: 'infront',
      label: 'أَمامَ',
      correct: true
    },
    {
      key: 'behind',
      label: 'خَلْفَ',
      hint: 'لَيْسَتْ خَلْفَ الطّاوِلَةِ، اُنْظُرْ إِلى مَكانِها وَجَرِّبْ ثانيةً.'
    }
  ];

  const TEXT = {
    promptPlain: 'أَيْنَ الْقِطَّةُ بِالنِّسْبَةِ إِلى الطّاوِلَةِ؟',
    promptHtml:
      'أَيْنَ <mark class="g1-keyword">الْقِطَّةُ</mark> بِالنِّسْبَةِ إِلى الطّاوِلَةِ؟',
    success: 'أحسنت! الْقِطَّةُ أَمامَ الطّاوِلَةِ.',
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
          ${global.G1Art.renderTableCatFrontScene()}
        </div>
        <div class="g1-choices-tray" role="group" aria-label="اختر موقع القطة بالنسبة إلى الطاولة">
          ${buttonsHtml}
        </div>
      </div>
    `;
  }

  function createSlide07() {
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

    function triggerWave(catEl) {
      if (!catEl) return;
      if (waveTimer) {
        global.clearTimeout(waveTimer);
        waveTimer = null;
      }
      catEl.setAttribute('data-wave', 'idle');
      void catEl.getBoundingClientRect();
      catEl.setAttribute('data-wave', 'play');
      waveTimer = global.setTimeout(() => {
        catEl.setAttribute('data-wave', 'idle');
      }, 1360);
    }

    function triggerNudge(catEl, btnEl) {
      if (nudgeTimer) {
        global.clearTimeout(nudgeTimer);
        nudgeTimer = null;
      }
      if (catEl) {
        catEl.setAttribute('data-nudge', 'idle');
        void catEl.getBoundingClientRect();
        catEl.setAttribute('data-nudge', 'play');
      }
      if (btnEl) {
        btnEl.setAttribute('data-nudge', 'idle');
        void btnEl.getBoundingClientRect();
        btnEl.setAttribute('data-nudge', 'play');
      }
      nudgeTimer = global.setTimeout(() => {
        if (catEl) catEl.setAttribute('data-nudge', 'idle');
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
      const cat = ctx.sceneRoot.querySelector('#g1-table-cat');
      const choiceButtons = Array.from(ctx.sceneRoot.querySelectorAll('.g1-choice-btn'));

      function resetToIdle() {
        clearTimers();
        phase = 'idle';
        if (global.G1Audio) global.G1Audio.stopSpeech();

        if (cat) {
          cat.setAttribute('data-mood', 'idle');
          cat.setAttribute('data-wave', 'idle');
          cat.setAttribute('data-nudge', 'idle');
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
            triggerWave(cat);
            triggerTableCue(svg, 'success-front', 1350);
            ctx.speakNow(TEXT.success);
            return;
          }
          clearTimers();
          phase = 'correct';

          choiceButtons.forEach((b) => {
            b.setAttribute('data-choice-state', b === btnEl ? 'correct' : 'idle');
            b.setAttribute('data-nudge', 'idle');
          });
          if (cat) {
            cat.setAttribute('data-mood', 'happy');
            cat.setAttribute('data-nudge', 'idle');
            triggerWave(cat);
          }

          triggerTableCue(svg, 'success-front', 2000);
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
        triggerNudge(cat, btnEl);
        triggerTableCue(svg, 'hint-front', 2400);
        ctx.setRetryVisible(false, TEXT.retry);
        if (global.G1Audio) {
          global.G1Audio.playGentleHintCue();
        }
        ctx.setFeedback('hint', choiceObj.hint, { speak: true });
      }

      function handleCatTap() {
        if (phase === 'correct') {
          triggerWave(cat);
          triggerTableCue(svg, 'success-front', 1350);
          ctx.speakNow(TEXT.success);
          return;
        }
        triggerNudge(cat, null);
        triggerTableCue(svg, 'hint-front', 1400);
        if (global.G1Audio) {
          global.G1Audio.playCatChirp();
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

      if (cat) {
        const onCatClick = (ev) => {
          ev.preventDefault();
          handleCatTap();
        };
        const onCatKey = (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            handleCatTap();
          }
        };
        cat.addEventListener('click', onCatClick);
        cat.addEventListener('keydown', onCatKey);
        cleanupFns.push(() => {
          cat.removeEventListener('click', onCatClick);
          cat.removeEventListener('keydown', onCatKey);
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
      id: 'slide-07-cat-front',
      concept: 'أَمامَ',
      title: 'أتحقق من فهمي: القطة أمام الطاولة',
      mount,
      cleanup
    };
  }

  global.G1Slide07CatFront = createSlide07();
})(window);
