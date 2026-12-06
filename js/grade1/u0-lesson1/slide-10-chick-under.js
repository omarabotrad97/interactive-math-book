/* ==========================================================================
   Slide 10: أتحقق من فهمي (4) — الكتكوت «تَحْتَ» الطاولة (صفحة 9 من الكتاب)
   Single concept, single animal on its own dedicated screen:
   - Dominant warm room illustration showing our wooden table with an adorable
     fluffy yellow baby chick scurrying cleanly UNDERNEATH the table between
     its four legs (true layered depth between back legs and front frame).
   - Child chooses the matching vocalized Arabic spatial word from 4 equal-weight
     tactile chips (فَوْقَ، تَحْتَ، أَمامَ، خَلْفَ) — and can also tap the chick
     directly for a sweet double peep-peep, wing flutter & question replay.
   - Wrong choice gives calm diagnostic spoken feedback + soft under-table glow
     without spoiling the answer; correct choice («تَحْتَ») celebrates with
     happy chick hops, flapping wings, cheeping beak, sparkles, warm praise,
     and «أُعيد المحاولة».
   ========================================================================== */

(function attachSlide10(global) {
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
      correct: true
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
    promptPlain: 'أَيْنَ الْكَتْكوتُ بِالنِّسْبَةِ إِلى الطّاوِلَةِ؟',
    promptHtml:
      'أَيْنَ <mark class="g1-keyword">الْكَتْكوتُ</mark> بِالنِّسْبَةِ إِلى الطّاوِلَةِ؟',
    success: 'أحسنت! الْكَتْكوتُ تَحْتَ الطّاوِلَةِ.',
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
          ${global.G1Art.renderTableChickUnderScene()}
        </div>
        <div class="g1-choices-tray" role="group" aria-label="اختر موقع الكتكوت بالنسبة إلى الطاولة">
          ${buttonsHtml}
        </div>
      </div>
    `;
  }

  function createSlide10() {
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

    function triggerWave(chickEl) {
      if (!chickEl) return;
      if (waveTimer) {
        global.clearTimeout(waveTimer);
        waveTimer = null;
      }
      chickEl.setAttribute('data-wave', 'idle');
      void chickEl.getBoundingClientRect();
      chickEl.setAttribute('data-wave', 'play');
      waveTimer = global.setTimeout(() => {
        chickEl.setAttribute('data-wave', 'idle');
      }, 1360);
    }

    function triggerNudge(chickEl, btnEl) {
      if (nudgeTimer) {
        global.clearTimeout(nudgeTimer);
        nudgeTimer = null;
      }
      if (chickEl) {
        chickEl.setAttribute('data-nudge', 'idle');
        void chickEl.getBoundingClientRect();
        chickEl.setAttribute('data-nudge', 'play');
      }
      if (btnEl) {
        btnEl.setAttribute('data-nudge', 'idle');
        void btnEl.getBoundingClientRect();
        btnEl.setAttribute('data-nudge', 'play');
      }
      nudgeTimer = global.setTimeout(() => {
        if (chickEl) chickEl.setAttribute('data-nudge', 'idle');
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
      const chick = ctx.sceneRoot.querySelector('#g1-table-chick');
      const choiceButtons = Array.from(ctx.sceneRoot.querySelectorAll('.g1-choice-btn'));

      function resetToIdle() {
        clearTimers();
        phase = 'idle';
        if (global.G1Audio) global.G1Audio.stopSpeech();

        if (chick) {
          chick.setAttribute('data-mood', 'idle');
          chick.setAttribute('data-wave', 'idle');
          chick.setAttribute('data-nudge', 'idle');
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
            triggerWave(chick);
            triggerTableCue(svg, 'success-under', 1350);
            ctx.speakNow(TEXT.success);
            return;
          }
          clearTimers();
          phase = 'correct';

          choiceButtons.forEach((b) => {
            b.setAttribute('data-choice-state', b === btnEl ? 'correct' : 'idle');
            b.setAttribute('data-nudge', 'idle');
          });
          if (chick) {
            chick.setAttribute('data-mood', 'happy');
            chick.setAttribute('data-nudge', 'idle');
            triggerWave(chick);
          }

          triggerTableCue(svg, 'success-under', 2000);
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
        triggerNudge(chick, btnEl);
        triggerTableCue(svg, 'hint-under', 2400);
        ctx.setRetryVisible(false, TEXT.retry);
        if (global.G1Audio) {
          global.G1Audio.playGentleHintCue();
        }
        ctx.setFeedback('hint', choiceObj.hint, { speak: true });
      }

      function handleChickTap() {
        if (phase === 'correct') {
          triggerWave(chick);
          triggerTableCue(svg, 'success-under', 1350);
          ctx.speakNow(TEXT.success);
          return;
        }
        triggerNudge(chick, null);
        triggerTableCue(svg, 'hint-under', 1400);
        if (global.G1Audio) {
          global.G1Audio.playChickPeep();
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

      if (chick) {
        const onChickClick = (ev) => {
          ev.preventDefault();
          handleChickTap();
        };
        const onChickKey = (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            handleChickTap();
          }
        };
        chick.addEventListener('click', onChickClick);
        chick.addEventListener('keydown', onChickKey);
        cleanupFns.push(() => {
          chick.removeEventListener('click', onChickClick);
          chick.removeEventListener('keydown', onChickKey);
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
      id: 'slide-10-chick-under',
      concept: 'تَحْتَ',
      title: 'أتحقق من فهمي: الكتكوت تحت الطاولة',
      mount,
      cleanup
    };
  }

  global.G1Slide10ChickUnder = createSlide10();
})(window);
