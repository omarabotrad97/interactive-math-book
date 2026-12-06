/* ==========================================================================
   Non-Published Grade 1 Authoring Reference Sample Lesson (Stage I Proof ONLY)
   - NOTE: Reference proof artifact inside tests/ ONLY; NOT an actual curriculum
     lesson and NEVER referenced in index.html or central production files.
   - Demonstrates strict adherence to docs/grade1-lesson-authoring-standard.md
     and AGENTS.md Section 3:
     * Dynamic registration via G1LessonRegistry.register(...) & clean teardown
     * Single-focus staging (Step 1 input hidden until Step 0 collection finishes)
     * 2-Level Error Scaffolding:
       - Attempt 1: Clean mental workspace + optional unobtrusive help button
       - Error 1: Auto-opens SVG/DOM visual helper + diagnostic message & persists assisted
       - Error 2+: Auto-reveals 4 guided G1NumberCards chips alongside visual helper
       - noHints: true exit ticket forbids auto visual helper & choice chips on errors
     * Drag + Tap-then-Tap fallback + Enter/Space keyboard + .g1n-hit-ring focus
     * ctx.timers lifecycle probes (setTimeout, RAF, window listener, addCleanup)
   ========================================================================== */

(function attachRefSampleFactory(global) {
  'use strict';

  const DIGIT_6_DEF = {
    word: 'سِتَّةٌ',
    wordPlain: 'ستة',
    d: 'M 154 52 C 98 62, 74 118, 80 160 C 86 196, 156 196, 160 156 C 163 122, 116 116, 84 136',
    start: { x: 154, y: 52 },
    arrows: [{ x: 102, y: 88, angle: 128 }],
    waypoints: [
      { x: 154, y: 52 },
      { x: 112, y: 76 },
      { x: 84, y: 120 },
      { x: 82, y: 162 },
      { x: 120, y: 192 },
      { x: 158, y: 160 },
      { x: 128, y: 122 },
      { x: 86, y: 136 }
    ]
  };

  function buildRefHostMarkup() {
    const I = (global.G1EngineChrome && global.G1EngineChrome.ICONS) || { speaker: '', muted: '' };
    return (
      '<div class="g1n-app" id="g1rs-app">' +
      '<header class="g1-topbar" aria-label="شريط التنقل والتقدّم والصوت">' +
      '<div class="g1-progress-cluster">' +
      '<button type="button" class="g1-btn g1-btn-back" id="g1rs-exit-btn" data-audio-role="nav" aria-label="العودة إلى دروس الصف الأول" title="العودة إلى دروس الصف الأول">' +
      '<svg class="g1-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>' +
      '<span class="g1-btn-back-label">الدروس</span>' +
      '</button>' +
      '<nav class="g1-slide-nav" id="g1rs-slide-nav" aria-label="التنقل بين شاشات الدرس">' +
      '<button type="button" class="g1-btn g1-btn-icon" id="g1rs-prev-slide" data-audio-role="nav" aria-label="الشاشة السابقة" title="الشاشة السابقة">' +
      '<svg class="g1-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>' +
      '</button>' +
      '<button type="button" class="g1-btn g1-btn-icon" id="g1rs-next-slide" data-audio-role="nav" aria-label="الشاشة التالية" title="الشاشة التالية">' +
      '<svg class="g1-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>' +
      '</button>' +
      '</nav>' +
      '<div class="g1-progress-track" id="g1rs-progress-track" role="progressbar" aria-label="تقدّم الدرس التجريبي المرجعي" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">' +
      '<span class="g1-progress-fill" id="g1rs-progress-fill"></span>' +
      '</div>' +
      '<span class="g1-slide-badge" id="g1rs-slide-badge" aria-label="رقم الشاشة"><bdi dir="ltr">1 / 4</bdi></span>' +
      '</div>' +
      '<div class="g1-audio-controls">' +
      '<button type="button" class="g1-btn g1-btn-speak" id="g1rs-speak-btn" data-audio-role="speak" aria-label="استمع إلى التعليمة" title="استمع إلى التعليمة">' +
      (I.speaker || '') +
      '<span class="g1-btn-speak-label">استمع</span>' +
      '</button>' +
      '<button type="button" class="g1-btn g1-btn-icon" id="g1rs-mute-btn" data-audio-role="mute" aria-label="كتم الصوت" aria-pressed="false" title="كتم الصوت">' +
      '<span id="g1rs-mute-icon">' +
      (I.speaker || '') +
      '</span>' +
      '</button>' +
      '</div>' +
      '</header>' +
      '<section class="g1n-prompt-bar" aria-label="التعليمة">' +
      '<h2 class="g1n-prompt-text" id="g1rs-prompt"></h2>' +
      '<div class="g1n-step-dots" id="g1rs-step-dots" hidden></div>' +
      '</section>' +
      '<div class="g1n-stage" id="g1rs-stage" role="region" aria-label="المشهد التفاعلي"></div>' +
      '<footer class="g1n-footer-dock" aria-label="التغذية الراجعة والإجراء الرئيسي">' +
      '<div class="g1n-feedback" id="g1rs-feedback" data-tone="idle" role="status" aria-live="polite" aria-atomic="true">' +
      '<span id="g1rs-feedback-icon" aria-hidden="true"></span>' +
      '<p class="g1n-feedback-text" id="g1rs-feedback-text"></p>' +
      '</div>' +
      '<button type="button" class="g1-btn g1n-primary-cta" id="g1rs-primary-btn" data-audio-role="action" data-mode="check" disabled>تحقّق</button>' +
      '</footer>' +
      '</div>'
    );
  }

  function injectTestShellStyles() {
    const existing = document.getElementById('g1-ref-sample-style');
    if (existing) return existing;
    const style = document.createElement('style');
    style.id = 'g1-ref-sample-style';
    style.textContent = [
      'html:has(body[data-view="g1_ref_sample"]) { position: fixed; inset: 0; width: 100%; height: 100%; overflow: hidden !important; }',
      'body[data-view="g1_ref_sample"] { position: fixed; inset: 0; width: 100%; height: 100%; margin: 0; min-height: 0 !important; max-height: 100% !important; overflow: hidden !important; padding: 0 !important; font-family: var(--g1-font-body); background: linear-gradient(180deg, var(--g1-canvas) 0%, var(--g1-canvas-warm) 100%); }',
      'body[data-view="g1_ref_sample"] main.desk { width: 100%; max-width: none !important; height: 100%; min-height: 0; max-height: 100%; margin: 0 !important; padding: 0 !important; overflow: hidden; }',
      'body[data-view="g1_ref_sample"] .hud-wrap, body[data-view="g1_ref_sample"] #duolingo-map, body[data-view="g1_ref_sample"] #bottom-tabs, body[data-view="g1_ref_sample"] #ai-floating-fab, body[data-view="g1_ref_sample"] .desk-footer, body[data-view="g1_ref_sample"] #g1-position-view, body[data-view="g1_ref_sample"] #g1-numbers123-view, body[data-view="g1_ref_sample"] #g1-numbers45-view, body[data-view="g1_ref_sample"] #book { display: none !important; }',
      '#g1-ref-sample-view .g1-topbar { gap: var(--g1n-micro-gap); }',
      '#g1-ref-sample-view .g1-progress-cluster, #g1-ref-sample-view .g1-audio-controls { gap: var(--g1n-micro-gap); }',
      '#g1-ref-sample-view .g1-progress-track { min-width: var(--g1n-track-min-w); }',
      '#g1-ref-sample-view .g1-btn-speak-label { display: none; }',
      '.g1rs-work-wrap { width: 100%; display: flex; flex-direction: column; align-items: center; gap: var(--g1-space-2); }',
      '.g1rs-mental-bar { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: var(--g1-space-2); }',
      '.g1rs-step-btn, .g1rs-help-btn { min-width: 48px; min-height: 46px; padding-inline: var(--g1-space-3); font-size: var(--g1-text-sm); font-weight: 800; border-radius: var(--g1-radius-btn); border: var(--g1-border-med) solid var(--g1-border-strong); background: var(--g1-surface); color: var(--g1-ink); }',
      '.g1rs-count-readout { min-width: 52px; min-height: 46px; padding-inline: var(--g1-space-3); border-radius: var(--g1-radius-btn); border: var(--g1-border-med) solid var(--g1-primary-border); background: var(--g1-primary-wash); color: var(--g1-primary); font-family: var(--g1-font-num); font-size: var(--g1-text-lg); font-weight: 900; display: inline-flex; align-items: center; justify-content: center; }',
      '.g1rs-diag-box { width: 100%; max-width: 420px; padding: var(--g1-space-2) var(--g1-space-3); border-radius: var(--g1-radius-btn); border: var(--g1-border-thin) solid var(--g1-hint-border); background: var(--g1-hint-bg); color: var(--g1-hint-ink); font-size: var(--g1-text-sm); font-weight: 700; text-align: center; }',
      '.g1rs-chip { flex: 1 1 56px !important; min-width: 56px !important; min-height: 48px !important; font-size: var(--g1-text-lg) !important; }',
      '#g1rs-drop-box[data-pulse="true"] .g1rs-box { stroke: var(--g1-primary); stroke-width: 3.5; animation: g1n-gentle-pulse var(--g1-dur-pulse) var(--g1-ease-soft) infinite; }'
    ].join('\n');
    document.head.appendChild(style);
    return style;
  }

  function createReusableExploreScreen(cfg) {
    return {
      id: cfg.id,
      title: cfg.title,
      mount(ctx) {
        const saved = ctx.getSlideRecord();
        const data = (saved && saved.data) || {};
        let collected = Boolean(data.collected);
        let mentalCount = typeof data.mentalCount === 'number' ? data.mentalCount : 0;
        let hasTouchedMental = Boolean(data.hasTouchedMental);
        let chosen = typeof data.chosen === 'number' ? data.chosen : null;
        let stateMap = {};
        let wrongCount = Number(data.wrongCount) || 0;
        let visualHelperOpen = Boolean(data.visualHelperOpen || wrongCount >= 1);
        let guidedChoicesVisible = Boolean(data.guidedChoicesVisible || wrongCount >= 2);
        let usedHelp = Boolean((saved && saved.assisted) || data.assisted || visualHelperOpen);
        let solved = Boolean(
          saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted')
        );
        let activeDrag = null;
        let selectedToken = false;

        /* Lifecycle resource probes managed strictly through G1TimerBag */
        global.__g1RefProbe = global.__g1RefProbe || {
          timeoutFired: 0,
          rafTicks: 0,
          resizeHits: 0,
          cleanupCount: 0
        };
        let rafActive = true;
        function pumpProbeRaf() {
          if (!rafActive) return;
          global.__g1RefProbe.rafTicks += 1;
          ctx.timers.requestAnimationFrame(pumpProbeRaf);
        }
        ctx.timers.requestAnimationFrame(pumpProbeRaf);
        ctx.timers.setTimeout(() => {
          global.__g1RefProbe.timeoutFired += 1;
        }, 40);
        ctx.timers.on(global, 'resize', () => {
          global.__g1RefProbe.resizeHits += 1;
        });
        ctx.timers.addCleanup(() => {
          rafActive = false;
          global.__g1RefProbe.cleanupCount += 1;
        });

        function persist(extra) {
          ctx.saveSlideState(
            Object.assign(
              {
                collected,
                mentalCount,
                hasTouchedMental,
                chosen,
                wrongCount,
                visualHelperOpen,
                guidedChoicesVisible,
                assisted: usedHelp
              },
              extra || {}
            )
          );
        }

        function currentCandidateValue() {
          if (guidedChoicesVisible) return chosen;
          return hasTouchedMental ? mentalCount : null;
        }

        function render(speakPrompt) {
          ctx.setStageSceneKind('default');
          ctx.setSteps(2, collected ? 1 : 0);
          ctx.setPrompt(cfg.prompt, { speak: speakPrompt });

          let step1Html = '';
          if (!collected) {
            step1Html = '<div class="g1n-pill" id="g1rs-collect-cue">انقل الكرة إلى الصندوق أولاً، ثم أجب.</div>';
          } else {
            const controlsRow = !guidedChoicesVisible
              ? '<div class="g1rs-mental-bar" id="g1rs-attempt1-bar">' +
                '<button type="button" class="g1rs-step-btn g1n-interactive" id="g1rs-count-minus" aria-label="إنقاص بمقدار −1"><bdi dir="ltr">−1</bdi></button>' +
                '<span class="g1rs-count-readout" id="g1rs-count-val" aria-live="polite"><bdi dir="ltr">' +
                mentalCount +
                '</bdi></span>' +
                '<button type="button" class="g1rs-step-btn g1n-interactive" id="g1rs-count-plus" aria-label="زيادة بمقدار +1"><bdi dir="ltr">+1</bdi></button>' +
                '<button type="button" class="g1rs-help-btn g1n-interactive" id="g1rs-opt-help-btn" aria-pressed="' +
                String(visualHelperOpen) +
                '">مساعدة بصرية</button>' +
                '</div>'
              : '';

            const diagHtml = visualHelperOpen
              ? '<div class="g1rs-diag-box" id="g1rs-diag-box" data-open="true" role="note">' +
                'المساعد البصري: الصندوق يحوي كرة واحدة فقط (<bdi dir="ltr">1</bdi>).' +
                '</div>'
              : '';

            const chipsHtml = guidedChoicesVisible
              ? '<div id="g1rs-cards-slot">' +
                global.G1NumberCards.renderHtml(cfg.cardOrder, chosen, stateMap, {
                  words: cfg.words,
                  btnClass: 'g1rs-chip',
                  ariaLabel: 'خيارات مرشدة للعدد داخل الصندوق'
                }) +
                '</div>'
              : '';

            step1Html = '<div class="g1rs-work-wrap" id="g1rs-answer-stage">' + controlsRow + diagHtml + chipsHtml + '</div>';
          }

          ctx.stageEl.innerHTML =
            '<div class="g1n-stage-body">' +
            '<div class="g1n-scene-wrap">' +
            '<svg class="g1n-svg" id="g1rs-explore-svg" viewBox="0 0 460 220" preserveAspectRatio="xMidYMid meet" role="group" aria-label="مشهد استكشاف مرجعي">' +
            '<rect x="-200" y="-100" width="860" height="460" fill="var(--g1-canvas-warm)"/>' +
            '<g id="g1rs-drop-box" class="g1n-svg-hit g1n-interactive" data-collected="' +
            String(collected) +
            '" data-pulse="' +
            String(visualHelperOpen) +
            '" tabindex="0" role="button" aria-label="صندوق العدّ ' +
            (collected ? '1' : '0') +
            '، لنقل الكرة إليه">' +
            '<rect class="g1n-hit-ring" x="260" y="18" width="168" height="184" rx="26" fill="transparent" stroke="transparent" stroke-width="3" opacity="0" pointer-events="none"/>' +
            '<rect class="g1rs-box" x="266" y="24" width="156" height="172" rx="22" fill="var(--g1-surface)" stroke="var(--g1-border-strong)" stroke-width="2.6"/>' +
            '<text x="344" y="132" text-anchor="middle" font-family="var(--g1-font-num)" font-size="36" font-weight="900" fill="var(--g1-primary)">' +
            (collected ? '1' : '0') +
            '</text>' +
            '</g>' +
            (visualHelperOpen && collected
              ? '<g id="g1rs-visual-helper" data-open="true" aria-hidden="true">' +
                '<circle cx="344" cy="64" r="30" fill="none" stroke="var(--g1-primary)" stroke-width="3" stroke-dasharray="6 4"/>' +
                '</g>'
              : '') +
            (collected
              ? '<circle cx="344" cy="64" r="22" fill="var(--g1-primary-wash)" stroke="var(--g1-primary)" stroke-width="2.6"/>'
              : '<g id="g1rs-token-ball" class="g1n-svg-hit g1n-interactive" data-selected="' +
                String(selectedToken) +
                '" transform="translate(115 110)" tabindex="0" role="button" aria-label="كرة واحدة 1، اسحبها إلى الصندوق أو المسها">' +
                '<circle class="g1n-hit-ring" cx="0" cy="0" r="46" fill="transparent" stroke="transparent" stroke-width="3" opacity="0" pointer-events="none"/>' +
                '<circle cx="0" cy="0" r="32" fill="var(--g1-keyword-bg)" stroke="var(--g1-keyword-border)" stroke-width="3"/>' +
                '<text x="0" y="10" text-anchor="middle" font-family="var(--g1-font-num)" font-size="24" font-weight="900" fill="var(--g1-keyword-ink)">1</text>' +
                '</g>') +
            '</svg>' +
            '</div>' +
            step1Html +
            '</div>';

          const svg = ctx.stageEl.querySelector('#g1rs-explore-svg');
          const token = svg ? svg.querySelector('#g1rs-token-ball') : null;
          const box = svg ? svg.querySelector('#g1rs-drop-box') : null;

          function collectNow() {
            if (collected) return;
            collected = true;
            selectedToken = false;
            persist();
            ctx.playPickup();
            render(false);
            ctx.setFeedback('correct', 'أحسنت! حدّد العدد ثم اضغط «تحقّق».', { speak: false });
          }

          if (token && svg) {
            token.addEventListener('keydown', (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                collectNow();
              }
            });
            token.addEventListener('pointerdown', (e) => {
              if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
              e.preventDefault();
              const pt = global.G1EngineChrome.getSvgPoint(svg, e.clientX, e.clientY);
              try {
                token.setPointerCapture(e.pointerId);
              } catch (_) {}
              activeDrag = {
                id: e.pointerId,
                sx: e.clientX,
                sy: e.clientY,
                ox: pt.x - 115,
                oy: pt.y - 110,
                moved: false
              };
            });
            const onMove = (e) => {
              if (!activeDrag || activeDrag.id !== e.pointerId) return;
              if (Math.hypot(e.clientX - activeDrag.sx, e.clientY - activeDrag.sy) > 8) activeDrag.moved = true;
              if (!activeDrag.moved) return;
              const pt = global.G1EngineChrome.getSvgPoint(svg, e.clientX, e.clientY);
              token.setAttribute('transform', 'translate(' + (pt.x - activeDrag.ox).toFixed(1) + ' ' + (pt.y - activeDrag.oy).toFixed(1) + ')');
            };
            const onUp = (e) => {
              if (!activeDrag || activeDrag.id !== e.pointerId) return;
              const moved = activeDrag.moved;
              activeDrag = null;
              try {
                token.releasePointerCapture(e.pointerId);
              } catch (_) {}
              if (!moved) {
                selectedToken = true;
                token.setAttribute('data-selected', 'true');
                ctx.setFeedback('idle', 'المس الصندوق الآن لإفلات الكرة.');
                return;
              }
              const pt = global.G1EngineChrome.getSvgPoint(svg, e.clientX, e.clientY);
              if (pt.x >= 248) collectNow();
              else token.setAttribute('transform', 'translate(115 110)');
            };
            ctx.timers.on(svg, 'pointermove', onMove);
            ctx.timers.on(svg, 'pointerup', onUp);
            ctx.timers.on(svg, 'pointercancel', onUp);
          }

          if (box) {
            box.addEventListener('click', () => {
              if (selectedToken) collectNow();
            });
            box.addEventListener('keydown', (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (selectedToken) collectNow();
              }
            });
          }

          const minusBtn = ctx.stageEl.querySelector('#g1rs-count-minus');
          const plusBtn = ctx.stageEl.querySelector('#g1rs-count-plus');
          const optHelpBtn = ctx.stageEl.querySelector('#g1rs-opt-help-btn');
          if (minusBtn) {
            minusBtn.addEventListener('click', () => {
              if (solved) return;
              mentalCount = Math.max(0, mentalCount - 1);
              hasTouchedMental = true;
              persist();
              render(false);
            });
          }
          if (plusBtn) {
            plusBtn.addEventListener('click', () => {
              if (solved) return;
              mentalCount = Math.min(9, mentalCount + 1);
              hasTouchedMental = true;
              persist();
              render(false);
            });
          }
          if (optHelpBtn) {
            optHelpBtn.addEventListener('click', () => {
              if (solved) return;
              visualHelperOpen = true;
              usedHelp = true;
              persist();
              ctx.playHint();
              render(false);
            });
          }

          ctx.stageEl.querySelectorAll('[data-num-choice]').forEach((btn) => {
            btn.addEventListener('click', () => {
              if (solved) return;
              chosen = Number(btn.getAttribute('data-num-choice'));
              stateMap = {};
              persist();
              render(false);
              ctx.setFeedback('idle', 'اضغط «تحقّق».');
            });
          });

          const cand = currentCandidateValue();
          if (solved) {
            ctx.setPrimaryAction({ mode: 'continue', label: 'متابعة', disabled: false, onClick: () => ctx.goNext() });
          } else {
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: !collected || cand === null,
              onClick: () => {
                const attemptVal = currentCandidateValue();
                if (attemptVal === cfg.answer) {
                  solved = true;
                  stateMap = { [attemptVal]: 'correct' };
                  persist();
                  render(false);
                  ctx.playSuccess();
                  ctx.setFeedback('correct', 'ممتاز! إجابة صحيحة.', { speak: true });
                  ctx.markSlideCompleted({ independent: !usedHelp, assisted: usedHelp });
                  ctx.setPrimaryAction({ mode: 'continue', label: 'متابعة', disabled: false, onClick: () => ctx.goNext() });
                } else {
                  wrongCount += 1;
                  usedHelp = true;
                  visualHelperOpen = true;
                  if (wrongCount >= 2) {
                    guidedChoicesVisible = true;
                  }
                  if (guidedChoicesVisible && attemptVal !== null) {
                    stateMap = { [attemptVal]: 'wrong' };
                  }
                  persist();
                  ctx.playHint();
                  render(false);
                  ctx.setFeedback(
                    'hint',
                    wrongCount === 1
                      ? 'تلميح تشخيصي: اخترت ' + attemptVal + '، لكن داخل الصندوق كرة واحدة فقط. انظر إلى المساعد البصري.'
                      : 'اختر العدد الصحيح من الخيارات المرشدة بمساعدة الصندوق المضيء.',
                    { speak: true }
                  );
                }
              }
            });
          }
        }

        render(true);
        return () => {
          rafActive = false;
        };
      }
    };
  }

  function createReusableTraceScreen(cfg) {
    return {
      id: cfg.id,
      title: cfg.title,
      mount(ctx) {
        let tracer = null;
        let traceErrors = 0;
        let solved = Boolean(
          ctx.getSlideRecord() &&
            (ctx.getSlideRecord().status === 'completed_independent' ||
              ctx.getSlideRecord().status === 'completed_assisted')
        );

        function unmountTracer() {
          if (tracer && typeof tracer.cleanup === 'function') {
            tracer.cleanup();
            tracer = null;
          }
        }

        ctx.timers.addCleanup(unmountTracer);
        ctx.setStageSceneKind('default');
        ctx.setSteps(1, 0);
        ctx.setPrompt(cfg.prompt, { speak: true });
        ctx.stageEl.innerHTML = '<div class="g1n-stage-body"><div id="g1rs-tracer-host"></div></div>';

        const host = ctx.stageEl.querySelector('#g1rs-tracer-host');
        tracer = global.G1DigitTracer.mount(host, {
          value: String(cfg.digit),
          tier: cfg.tier || 'guided',
          onStrokeChange(info) {
            if (solved) return;
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: !info || !info.hasInk,
              onClick: handleCheck
            });
          },
          onDemo() {
            ctx.speakNow('شاهد مسار كتابة العدد ' + cfg.digit);
          },
          onHelpToggle(visible) {
            if (visible) ctx.playHint();
          }
        });

        function handleCheck() {
          if (!tracer || solved) return;
          const res = tracer.evaluate();
          if (res.ok) {
            solved = true;
            const assisted = Boolean(!cfg.noHints && res.usedHelp);
            ctx.playSuccess();
            ctx.setFeedback('correct', res.message, { speak: true });
            ctx.markSlideCompleted({ independent: !assisted, assisted });
            ctx.setPrimaryAction({ mode: 'continue', label: 'متابعة', disabled: false, onClick: () => ctx.goNext() });
          } else {
            traceErrors += 1;
            ctx.playHint();
            ctx.setFeedback('hint', res.message, { speak: true });
          }
        }

        if (solved) {
          ctx.setPrimaryAction({ mode: 'continue', label: 'متابعة', disabled: false, onClick: () => ctx.goNext() });
        } else {
          ctx.setPrimaryAction({ mode: 'check', label: 'تحقّق', disabled: true, onClick: handleCheck });
        }

        return () => unmountTracer();
      }
    };
  }

  function createSummaryScreen(cfg) {
    return {
      id: cfg.id,
      title: cfg.title,
      mount(ctx) {
        const word = { ar: 'سِتَّةٌ', plain: 'ستة' };
        ctx.setStageSceneKind('default');
        ctx.setSteps(1, 0);
        ctx.setPrompt('أتحدث: اقرأ العدد 6 بصوتك وأكمل الدرس التجريبي.', { speak: true });

        ctx.stageEl.innerHTML =
          '<div class="g1n-stage-body">' +
          '<div class="g1n-cards-row">' +
          '<button type="button" class="g1n-num-card g1n-interactive" id="g1rs-oral-btn" aria-label="استمع واقرأ العدد 6 ' +
          word.ar +
          '">' +
          '<bdi dir="ltr">6</bdi> <small>' +
          word.ar +
          '</small>' +
          '</button>' +
          '</div>' +
          '<div class="g1n-summary-card"><p class="g1n-family-note">نموذج مرجعي غير منشور للتحقق من المعايير فقط (ليس درساً فعلياً في المنهج).</p></div>' +
          '</div>';

        const oralBtn = ctx.stageEl.querySelector('#g1rs-oral-btn');
        if (oralBtn) {
          oralBtn.addEventListener('click', () => {
            ctx.speakNow('العدد ' + word.plain);
            ctx.markSlideCompleted({ independent: true, assisted: false });
          });
        }

        ctx.setPrimaryAction({
          mode: 'finish',
          label: 'إنهاء الدرس',
          disabled: false,
          onClick: () => {
            ctx.markSlideCompleted({ independent: true, assisted: false });
            ctx.finishLesson();
          }
        });
        return () => {};
      }
    };
  }

  global.createGrade1ReferenceSampleLesson = function createGrade1ReferenceSampleLesson(opts) {
    const options = opts || {};
    const curriculumId = options.curriculumId || 'g1_u0_l4';
    const storeKey = options.storeKey || 'u0RefSample';
    const viewMode = options.viewMode || 'g1_ref_sample';
    const routes = options.routes || [curriculumId, viewMode];

    const styleEl = injectTestShellStyles();
    let addedTempDigit6 = false;
    if (global.G1DigitDefinitions && !global.G1DigitDefinitions.has('6')) {
      addedTempDigit6 = true;
      global.G1DigitDefinitions.register('6', DIGIT_6_DEF);
    }

    let hostEl = document.getElementById('g1-ref-sample-view');
    if (!hostEl) {
      hostEl = document.createElement('section');
      hostEl.id = 'g1-ref-sample-view';
      hostEl.className = 'g1-lesson-host g1n-host';
      hostEl.hidden = true;
      hostEl.setAttribute('aria-label', 'نموذج مرجعي تجريبي غير منشور');
      hostEl.innerHTML = buildRefHostMarkup();
      const mainEl = document.querySelector('main.desk') || document.body;
      mainEl.appendChild(hostEl);
    }

    const WORDS = {
      0: { ar: 'صِفْرٌ', plain: 'صفر' },
      1: { ar: 'واحِدٌ', plain: 'واحد' },
      2: { ar: 'اثْنانِ', plain: 'اثنان' },
      3: { ar: 'ثَلاثَةٌ', plain: 'ثلاثة' }
    };

    const slides = [
      createReusableExploreScreen({
        id: 'g1_ref_s1_explore',
        title: 'استكشف: كرة واحدة',
        prompt: 'انقل الكرة إلى الصندوق ثم حدّد العدد.',
        answer: 1,
        cardOrder: [0, 1, 2, 3],
        words: WORDS
      }),
      createReusableTraceScreen({
        id: 'g1_ref_s2_trace_guided',
        title: 'أتعلم: كتابة العدد 6 (موجّه)',
        prompt: 'مرّر قلمك على العدد 6 لتتعلّم كتابته.',
        digit: 6,
        tier: 'guided',
        noHints: false
      }),
      createReusableTraceScreen({
        id: 'g1_ref_s3_trace_independent',
        title: 'أتحقق: كتابة العدد 6 (مستقل)',
        prompt: 'اكتب العدد 6 بمفردك دون نقاط مساعدة.',
        digit: 6,
        tier: 'independent',
        noHints: true
      }),
      createSummaryScreen({
        id: 'g1_ref_s4_summary',
        title: 'أتحدث وأنهي'
      })
    ];

    const engine = global.G1SharedEngine.create({
      id: storeKey,
      hostId: 'g1-ref-sample-view',
      manageHostVisibility: true,
      totalSlidesFallback: slides.length,
      getSlides: () => slides,
      iconPreset: 'numbers45',
      progressMode: 'completion',
      progressShape: 'l3',
      summaryShape: 'l3',
      promptMode: 'l3',
      actionAdapter: 'primary',
      primaryLockMs: 140,
      resetStageSceneKind: true,
      stagePropName: 'stageEl',
      audioControlSelector: '.g1n-interactive',
      feedback: { animatePop: false, strictSpeak: false, updateSpeakText: false, resetOnRender: true },
      speech: { speakIndicatorOpts: { useAttributes: false, activeClass: 'is-speaking' } },
      store: {
        getStore: () =>
          typeof global.getGrade1LessonStore === 'function' ? global.getGrade1LessonStore(storeKey) : null,
        fallbackGlobalKey: '_g1RefSampleFallbackStore',
        hasSlideRecords: true,
        hasTableColumns: false
      },
      keyboard: { escape: true, arrows: true },
      focusEntryDefault: false,
      clampOutOfBoundsSlideIndex: true,
      notifyExitDefault: true,
      openRenderViaGoTo: true,
      persistBeforeGoToRender: true,
      persistOnGoNext: true,
      syncMuteInRender: true,
      setStartedOnOpen: true,
      goNextExitsAtEnd: true,
      dom: {
        exitBtnId: 'g1rs-exit-btn',
        prevBtnId: 'g1rs-prev-slide',
        nextBtnId: 'g1rs-next-slide',
        progressFillId: 'g1rs-progress-fill',
        progressTrackId: 'g1rs-progress-track',
        slideBadgeId: 'g1rs-slide-badge',
        speakBtnId: 'g1rs-speak-btn',
        muteBtnId: 'g1rs-mute-btn',
        muteIconId: 'g1rs-mute-icon',
        promptId: 'g1rs-prompt',
        stepDotsId: 'g1rs-step-dots',
        stageId: 'g1rs-stage',
        feedbackId: 'g1rs-feedback',
        feedbackIconId: 'g1rs-feedback-icon',
        feedbackTextId: 'g1rs-feedback-text',
        primaryBtnId: 'g1rs-primary-btn'
      }
    });

    const facade = {
      __usesSharedEngine: true,
      get totalSlides() {
        return engine.getTotalSlides();
      },
      getTotalSlides: engine.getTotalSlides,
      isOpen: engine.isOpen,
      open: engine.open,
      close: engine.close,
      goTo: engine.goTo,
      resetProgress: engine.resetProgress,
      getProgress: engine.getProgress
    };

    global.G1LessonRegistry.register({
      curriculumId,
      storeKey,
      viewMode,
      routes,
      hostId: 'g1-ref-sample-view',
      engine: facade,
      title: 'درس مرجعي: العدد 6 (عينة اختبارية)',
      shortTitle: 'مرجعي 6',
      railLabel: 'النموذج المرجعي',
      pickerTitle: 'نموذج مرجعي (4 شاشات)',
      unitWord: 'شاشة',
      defaultTotalSlides: slides.length,
      hasSlideRecords: true,
      hasTableColumns: false,
      num: 4,
      resumePriority: 50,
      isAvailable: true
    });

    if (typeof global.loadState === 'function') {
      global.loadState();
    }

    function teardown() {
      try {
        if (facade.isOpen()) facade.close({ notifyExit: false });
      } catch (_) {}
      global.G1LessonRegistry.unregister(storeKey);
      if (addedTempDigit6 && global.G1DigitDefinitions) global.G1DigitDefinitions.unregister('6');
      if (hostEl && hostEl.parentNode) hostEl.parentNode.removeChild(hostEl);
      if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
    }

    return {
      facade,
      engine,
      storeKey,
      curriculumId,
      viewMode,
      teardown
    };
  };
})(window);
