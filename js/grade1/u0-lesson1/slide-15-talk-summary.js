/* ==========================================================================
   Slide 15: أَتَحَدَّثُ — كَيْفَ أَسْتَطيعُ تَحْديدَ مَواقِعِ الأَشْياءِ؟ (صفحة 8)
   Interactive 6-concept oral-reflection & live visual demonstration stage:
   - Child or teacher taps any of the 6 exact lesson vocabulary words:
       فَوْقَ | تَحْتَ | أَمامَ | خَلْفَ | يَمينٌ | يَسارٌ
   - Our cartoon owl-bird & 3D blue box animate smoothly in real time into that
     exact position/direction (with true behind-box occlusion for خَلْفَ and
     floating box above the bird for تَحْتَ matching textbook p. 8!), while
     speaking the clear vocalized Arabic explanation aloud.
   - Discovering all 6 concepts unlocks a warm celebration chime & summary!
   ========================================================================== */

(function attachSlide15(global) {
  const CONCEPTS = [
    {
      key: 'above',
      label: 'فَوْقَ',
      birdX: 321,
      birdY: 236,
      boxY: 0,
      behind: false,
      sentence: 'فَوْقَ: الطَّيْرُ يَقِفُ فَوْقَ الصُّنْدوقِ.'
    },
    {
      key: 'under',
      label: 'تَحْتَ',
      birdX: 320,
      birdY: 354,
      boxY: -124,
      behind: false,
      sentence: 'تَحْتَ: الطَّيْرُ يَقِفُ تَحْتَ الصُّنْدوقِ.'
    },
    {
      key: 'front',
      label: 'أَمامَ',
      birdX: 314,
      birdY: 372,
      boxY: 0,
      behind: false,
      sentence: 'أَمامَ: الطَّيْرُ يَقِفُ أَمامَ الصُّنْدوقِ.'
    },
    {
      key: 'behind',
      label: 'خَلْفَ',
      birdX: 322,
      birdY: 286,
      boxY: 0,
      behind: true,
      sentence: 'خَلْفَ: الطَّيْرُ يَقِفُ خَلْفَ الصُّنْدوقِ.'
    },
    {
      key: 'right',
      label: 'يَمينٌ',
      birdX: 464,
      birdY: 354,
      boxY: 0,
      behind: false,
      sentence: 'يَمينٌ: الطَّيْرُ يَتَحَرَّكُ إِلى يَمينِ الصُّنْدوقِ.'
    },
    {
      key: 'left',
      label: 'يَسارٌ',
      birdX: 176,
      birdY: 354,
      boxY: 0,
      behind: false,
      sentence: 'يَسارٌ: الطَّيْرُ يَتَحَرَّكُ إِلى يَسارِ الصُّنْدوقِ.'
    }
  ];

  const CHECK_ICON =
    '<svg class="g1-talk-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

  const TEXT = {
    promptPlain: 'أَتَحَدَّثُ: كَيْفَ أَسْتَطيعُ تَحْديدَ مَواقِعِ الأَشْياءِ؟ اِلْمَسْ أَيَّ كَلِمَةٍ لِتَراها!',
    promptHtml:
      'أَتَحَدَّثُ: كَيْفَ أَسْتَطيعُ تَحْديدَ <mark class="g1-keyword">مَواقِعِ</mark> الأَشْياءِ؟',
    allExplored: 'أحسنت! عَرَفْتَ جَميعَ كَلِماتِ الْمَوْقِعِ وَالِاتِّجاهِ السِّتِّ!',
    retry: 'أُعيد المحاولة'
  };

  function prefersReducedMotion() {
    return Boolean(
      global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function renderSlideMarkup() {
    const buttonsHtml = CONCEPTS.map(
      (item) => `
        <button type="button"
                class="g1-talk-btn"
                id="g1-talk-${item.key}"
                data-pose="${item.key}"
                data-explored="false"
                aria-pressed="false">
          ${CHECK_ICON}
          <span>${item.label}</span>
        </button>
      `
    ).join('');

    return `
      <div class="g1-stage-split">
        <div class="g1-stage-art-wrap g1-stage-art-wrap-sky">
          ${global.G1Art.renderTalkSummaryScene()}
        </div>
        <div class="g1-talk-tray" role="group" aria-label="اختر كلمة الموقع أو الاتجاه لتوضيحها">
          ${buttonsHtml}
        </div>
      </div>
    `;
  }

  function createSlide15() {
    let activeKey = 'idle';
    let curBirdX = 321;
    let curBirdY = 236;
    let curBoxY = 0;
    let explored = new Set();
    let completedAll = false;
    let moveRaf = null;
    let introDelayTimer = null;
    let introTimer = null;
    let waveTimer = null;
    let cleanupFns = [];

    function cancelMove() {
      if (moveRaf) {
        global.cancelAnimationFrame(moveRaf);
        moveRaf = null;
      }
    }

    function clearTimers() {
      cancelMove();
      [introDelayTimer, introTimer, waveTimer].forEach((t) => {
        if (t) global.clearTimeout(t);
      });
      introDelayTimer = null;
      introTimer = null;
      waveTimer = null;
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

    function triggerBirdJoy(birdEl) {
      if (!birdEl) return;
      if (waveTimer) global.clearTimeout(waveTimer);
      birdEl.setAttribute('data-mood', 'happy');
      birdEl.setAttribute('data-wave', 'idle');
      void birdEl.getBoundingClientRect();
      birdEl.setAttribute('data-wave', 'play');
      waveTimer = global.setTimeout(() => {
        birdEl.setAttribute('data-wave', 'idle');
      }, 1360);
    }

    function mount(ctx) {
      cleanup();
      activeKey = 'idle';
      curBirdX = 321;
      curBirdY = 236;
      curBoxY = 0;
      explored = new Set();
      completedAll = false;

      ctx.setPrompt(TEXT.promptHtml, TEXT.promptPlain);
      ctx.setSceneHtml(renderSlideMarkup());
      ctx.setFeedback('idle', '');
      ctx.setRetryVisible(false, TEXT.retry);

      const svg = ctx.sceneRoot.querySelector('#g1-scene-svg');
      const boxPos = ctx.sceneRoot.querySelector('#g1-talk-box-pos');
      const frontSlot = ctx.sceneRoot.querySelector('#g1-talk-bird-front-slot');
      const frontBird = ctx.sceneRoot.querySelector('#g1-talk-bird-front');
      const behindBird = ctx.sceneRoot.querySelector('#g1-talk-bird-behind');
      const buttons = Array.from(ctx.sceneRoot.querySelectorAll('.g1-talk-btn'));

      function applyPositions(bx, by, boxY) {
        curBirdX = bx;
        curBirdY = by;
        curBoxY = boxY;
        if (frontSlot) {
          frontSlot.setAttribute('transform', 'translate(' + bx.toFixed(1) + ' ' + by.toFixed(1) + ')');
        }
        if (boxPos) {
          boxPos.setAttribute('transform', 'translate(0 ' + boxY.toFixed(1) + ')');
        }
      }

      function animateToConcept(concept, onDone) {
        cancelMove();
        const startX = curBirdX;
        const startY = curBirdY;
        const startBoxY = curBoxY;
        const endX = concept.birdX;
        const endY = concept.birdY;
        const endBoxY = concept.boxY;

        if (prefersReducedMotion()) {
          applyPositions(endX, endY, endBoxY);
          if (svg) svg.setAttribute('data-talk-pose', concept.key);
          if (typeof onDone === 'function') onDone();
          return;
        }

        /* Show front bird during flight unless destination is strictly behind */
        if (svg && !concept.behind) {
          svg.setAttribute('data-talk-pose', concept.key);
        }

        const duration = 380;
        const startTime = global.performance ? global.performance.now() : Date.now();

        const frame = (now) => {
          const t = Math.min(1, (now - startTime) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          const x = startX + (endX - startX) * eased;
          const y = startY + (endY - startY) * eased - 20 * Math.sin(Math.PI * t);
          const bY = startBoxY + (endBoxY - startBoxY) * eased;
          applyPositions(x, y, bY);

          if (t < 1) {
            moveRaf = global.requestAnimationFrame(frame);
          } else {
            moveRaf = null;
            applyPositions(endX, endY, endBoxY);
            if (svg) svg.setAttribute('data-talk-pose', concept.key);
            if (typeof onDone === 'function') onDone();
          }
        };
        moveRaf = global.requestAnimationFrame(frame);
      }

      function selectConcept(conceptKey) {
        const concept = CONCEPTS.find((c) => c.key === conceptKey);
        if (!concept) return;

        activeKey = concept.key;
        const wasComplete = completedAll;
        explored.add(concept.key);
        const justFinishedAll = !wasComplete && explored.size === CONCEPTS.length;
        if (justFinishedAll) {
          completedAll = true;
        }

        buttons.forEach((btn) => {
          const k = btn.getAttribute('data-pose');
          btn.setAttribute('aria-pressed', String(k === concept.key));
          if (explored.has(k)) {
            btn.setAttribute('data-explored', 'true');
          }
        });

        if (global.G1Audio) {
          if (justFinishedAll) {
            global.G1Audio.playSuccessChime();
          } else {
            global.G1Audio.playStepHop(explored.size);
          }
        }

        animateToConcept(concept, () => {
          const visibleBird = concept.behind ? behindBird : frontBird;
          triggerBirdJoy(visibleBird);
        });

        if (justFinishedAll) {
          ctx.setRetryVisible(true, TEXT.retry);
          ctx.markCompleted();
          ctx.setFeedback('correct', TEXT.allExplored, { speak: true });
        } else {
          ctx.setFeedback('correct', concept.sentence, { speak: true });
        }
      }

      function onBirdInteract() {
        const concept = CONCEPTS.find((c) => c.key === activeKey);
        if (concept) {
          const visibleBird = concept.behind ? behindBird : frontBird;
          triggerBirdJoy(visibleBird);
          if (global.G1Audio) global.G1Audio.playStepHop(3);
          ctx.speakNow(concept.sentence);
        } else {
          triggerBirdJoy(frontBird);
          if (global.G1Audio) global.G1Audio.playStepHop(2);
          ctx.speakNow(TEXT.promptPlain);
        }
      }

      function resetToIdle() {
        clearTimers();
        activeKey = 'idle';
        explored = new Set();
        completedAll = false;
        if (global.G1Audio) global.G1Audio.stopSpeech();

        applyPositions(321, 236, 0);
        if (svg) svg.setAttribute('data-talk-pose', 'idle');
        if (frontBird) {
          frontBird.setAttribute('data-mood', 'idle');
          frontBird.setAttribute('data-wave', 'idle');
        }
        if (behindBird) {
          behindBird.setAttribute('data-mood', 'idle');
          behindBird.setAttribute('data-wave', 'idle');
        }
        buttons.forEach((btn) => {
          btn.setAttribute('aria-pressed', 'false');
          btn.setAttribute('data-explored', 'false');
        });

        ctx.setFeedback('idle', '');
        ctx.setRetryVisible(false, TEXT.retry);
        ctx.setSpeakText(TEXT.promptPlain);
        playIntroOnce(svg);
        ctx.speakNow(TEXT.promptPlain);
      }

      buttons.forEach((btn) => {
        const key = btn.getAttribute('data-pose');
        const onClick = (ev) => {
          ev.preventDefault();
          selectConcept(key);
        };
        btn.addEventListener('click', onClick);
        cleanupFns.push(() => btn.removeEventListener('click', onClick));
      });

      [frontBird, behindBird].forEach((birdEl) => {
        if (!birdEl) return;
        const onClick = (ev) => {
          ev.preventDefault();
          onBirdInteract();
        };
        const onKey = (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            onBirdInteract();
          }
        };
        birdEl.addEventListener('click', onClick);
        birdEl.addEventListener('keydown', onKey);
        cleanupFns.push(() => {
          birdEl.removeEventListener('click', onClick);
          birdEl.removeEventListener('keydown', onKey);
        });
      });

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
      id: 'slide-15-talk-summary',
      concept: 'أتحدث: تحديد مواقع الأشياء',
      title: 'أتحدث: كيف أستطيع تحديد مواقع الأشياء؟',
      mount,
      cleanup
    };
  }

  global.G1Slide15TalkSummary = createSlide15();
})(window);
