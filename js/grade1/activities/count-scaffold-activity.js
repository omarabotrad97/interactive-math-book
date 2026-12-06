/* ==========================================================================
   Shared Grade 1 Activity Module: Count Scaffolding (AGENTS.md Sec 3) +
   Declarative Count -> Write Slide Factory
   - Attempt 1: Clean visual workspace + mental counter dial (zero pre-shown choices)
   - Error 1: Auto-opens visual diagnostic helper + persists assisted=true immediately
   - Error 2+: Auto-opens 3-4 guided G1NumberCards alongside helper
   - noHints: true: Strictly blocks auto-helper & guided cards on all errors
   - Optional writeStage: Delegates Stage 2 writing cleanly to G1WriteStage
   ========================================================================== */

(function attachG1CountScaffoldActivity(global) {
  const DEFAULT_NUM_WORDS = {
    0: { ar: 'صِفْرٌ', plain: 'صفر' },
    1: { ar: 'واحِدٌ', plain: 'واحد' },
    2: { ar: 'اثْنانِ', plain: 'اثنان' },
    3: { ar: 'ثَلاثَةٌ', plain: 'ثلاثة' },
    4: { ar: 'أَرْبَعَةٌ', plain: 'أربعة' },
    5: { ar: 'خَمْسَةٌ', plain: 'خمسة' },
    6: { ar: 'سِتَّةٌ', plain: 'ستة' },
    7: { ar: 'سَبْعَةٌ', plain: 'سبعة' },
    8: { ar: 'ثَمانِيَةٌ', plain: 'ثمانية' },
    9: { ar: 'تِسْعَةٌ', plain: 'تسعة' },
    10: { ar: 'عَشَرَةٌ', plain: 'عشرة' }
  };

  function resolveWordsMap(customWords) {
    return customWords ? Object.assign({}, DEFAULT_NUM_WORDS, customWords) : DEFAULT_NUM_WORDS;
  }

  /**
   * Stateful 2-Level Error Scaffolding & Counter Dial Controller.
   * Reusable across single-question slides and multi-step problems (e.g., Q5 branches).
   */
  function createScaffoldController(ctx, cfg) {
    const opts = cfg && typeof cfg === 'object' ? cfg : {};
    const wordsMap = resolveWordsMap(opts.words);
    const minVal = typeof opts.minVal === 'number' ? opts.minVal : 0;
    const maxVal = typeof opts.maxVal === 'number' ? opts.maxVal : 5;
    const noHints = Boolean(opts.noHints);
    const suffix = String(opts.id || 'activity');
    const domCfg = opts.domIds || {};
    const minusId = domCfg.minusId || 'g1z-dial-minus-' + suffix;
    const plusId = domCfg.plusId || 'g1z-dial-plus-' + suffix;
    const readoutId = domCfg.readoutId || 'g1z-dial-readout-' + suffix;
    const helpBtnId = domCfg.helpBtnId || 'g1z-opt-help-' + suffix;
    const helperBoxId = domCfg.helperBoxId || 'g1z-helper-' + suffix;
    const cardsDockId = domCfg.cardsDockId || 'g1z-guided-cards-' + suffix;
    const helpBtnLabel = domCfg.helperLabel || 'تلميح بصري';

    const saved = typeof ctx.getSlideRecord === 'function' ? ctx.getSlideRecord() : null;
    const savedData = (saved && saved.data) || {};

    const state = {
      pickedVal:
        typeof savedData.pickedVal === 'number' && Number.isFinite(savedData.pickedVal)
          ? savedData.pickedVal
          : minVal,
      errCount: Number(savedData.errCount) || 0,
      visualHelperOpen: !noHints && Boolean(savedData.visualHelperOpen),
      guidedChoicesVisible: !noHints && Boolean(savedData.guidedChoicesVisible),
      usedHelp: Boolean((saved && saved.assisted) || savedData.assisted),
      invalidCardVal: null
    };

    function persist(extra) {
      const payload = Object.assign(
        {
          pickedVal: state.pickedVal,
          errCount: state.errCount,
          visualHelperOpen: state.visualHelperOpen,
          guidedChoicesVisible: state.guidedChoicesVisible,
          assisted: state.usedHelp
        },
        extra || {}
      );
      if (typeof ctx.saveSlideState === 'function') {
        ctx.saveSlideState(payload);
      }
      if (state.usedHelp && typeof ctx.getSlideRecord === 'function') {
        const rec = ctx.getSlideRecord();
        if (rec && !rec.assisted) {
          rec.assisted = true;
          ctx.saveSlideState({});
        }
      }
    }

    function resetStepState() {
      state.pickedVal = minVal;
      state.errCount = 0;
      state.visualHelperOpen = false;
      state.guidedChoicesVisible = false;
      state.invalidCardVal = null;
    }

    function renderEntryHtml(renderOpts) {
      const rOpts = renderOpts && typeof renderOpts === 'object' ? renderOpts : {};
      const locked = Boolean(rOpts.locked);
      const helperTitle = rOpts.helperTitle !== undefined ? rOpts.helperTitle : opts.helperTitle || '';
      const helperTokens = rOpts.helperTokens !== undefined ? rOpts.helperTokens : opts.helperTokens || '';
      const choiceOrder = rOpts.choiceOrder || opts.choiceOrder || [0, 1, 2, 4];

      const helperHtml =
        state.visualHelperOpen && !noHints
          ? '<div class="g1z-visual-helper" id="' +
            helperBoxId +
            '" data-visual-helper="open">' +
            '<div>' +
            helperTitle +
            '</div>' +
            (helperTokens ? '<div class="g1z-helper-chips">' + helperTokens + '</div>' : '') +
            '</div>'
          : '';

      const cardsHtml =
        state.guidedChoicesVisible && !noHints && global.G1NumberCards
          ? '<div class="g1n-choice-dock" id="' +
            cardsDockId +
            '" data-guided-choices="open">' +
            global.G1NumberCards.renderHtml(
              choiceOrder,
              state.pickedVal,
              state.invalidCardVal !== null ? { [state.invalidCardVal]: 'wrong' } : {},
              { words: wordsMap }
            ) +
            '</div>'
          : '';

      const optionalHelpBtn =
        !noHints && !state.visualHelperOpen && !locked
          ? '<button type="button" class="g1z-helper-toggle" id="' +
            helpBtnId +
            '" data-audio-role="action">' +
            helpBtnLabel +
            '</button>'
          : '';

      const minusDisabled = locked || state.pickedVal === null || state.pickedVal <= minVal;
      const plusDisabled = locked || (state.pickedVal !== null && state.pickedVal >= maxVal);
      const readoutVal = state.pickedVal === null ? minVal : state.pickedVal;

      return (
        '<div class="g1z-entry-zone">' +
        '<div class="g1z-dial-row">' +
        '<button type="button" class="g1z-dial-btn" id="' +
        minusId +
        '" data-audio-role="action" aria-label="إنقاص العدد"' +
        (minusDisabled ? ' disabled' : '') +
        '><span aria-hidden="true">-</span></button>' +
        '<div class="g1z-dial-readout" id="' +
        readoutId +
        '" data-unset="false" aria-live="polite" aria-label="العدد المختار ' +
        readoutVal +
        '"><bdi dir="ltr">' +
        String(readoutVal) +
        '</bdi></div>' +
        '<button type="button" class="g1z-dial-btn" id="' +
        plusId +
        '" data-audio-role="action" aria-label="زيادة العدد"' +
        (plusDisabled ? ' disabled' : '') +
        '><span aria-hidden="true">+</span></button>' +
        optionalHelpBtn +
        '</div>' +
        helperHtml +
        cardsHtml +
        '</div>'
      );
    }

    function speakValue(val) {
      if (typeof ctx.speakNow !== 'function') return;
      const w = wordsMap[val];
      ctx.speakNow(w ? w.ar : String(val));
    }

    function bindEntryEvents(container, bag, hooks) {
      if (!container) return;
      const h = hooks && typeof hooks === 'object' ? hooks : {};
      const listen = (el, ev, fn) => {
        if (!el) return;
        if (bag && typeof bag.on === 'function') bag.on(el, ev, fn);
        else el.addEventListener(ev, fn);
      };

      const minusBtn = container.querySelector('#' + minusId);
      const plusBtn = container.querySelector('#' + plusId);
      const helpBtn = container.querySelector('#' + helpBtnId);

      listen(minusBtn, 'click', () => {
        if (h.isLocked && h.isLocked()) return;
        state.invalidCardVal = null;
        state.pickedVal = state.pickedVal === null ? minVal : Math.max(minVal, state.pickedVal - 1);
        if (typeof h.onChange === 'function') h.onChange(state);
        if (typeof ctx.playPop === 'function') ctx.playPop();
        speakValue(state.pickedVal);
        if (typeof h.onRender === 'function') h.onRender(false);
      });

      listen(plusBtn, 'click', () => {
        if (h.isLocked && h.isLocked()) return;
        state.invalidCardVal = null;
        state.pickedVal = state.pickedVal === null ? minVal : Math.min(maxVal, state.pickedVal + 1);
        if (typeof h.onChange === 'function') h.onChange(state);
        if (typeof ctx.playPop === 'function') ctx.playPop();
        speakValue(state.pickedVal);
        if (typeof h.onRender === 'function') h.onRender(false);
      });

      if (helpBtn && !noHints) {
        listen(helpBtn, 'click', () => {
          if (h.isLocked && h.isLocked()) return;
          state.visualHelperOpen = true;
          state.usedHelp = true;
          if (typeof h.onHelp === 'function') h.onHelp(state);
          if (typeof ctx.playHint === 'function') ctx.playHint();
          if (typeof h.onRender === 'function') h.onRender(false);
        });
      }

      if (state.guidedChoicesVisible && !noHints) {
        container.querySelectorAll('.g1n-num-card').forEach((cardBtn) => {
          listen(cardBtn, 'click', () => {
            if (h.isLocked && h.isLocked()) return;
            state.pickedVal = Number(cardBtn.getAttribute('data-num-choice'));
            state.invalidCardVal = null;
            if (typeof h.onChange === 'function') h.onChange(state);
            if (typeof ctx.playPop === 'function') ctx.playPop();
            speakValue(state.pickedVal);
            if (typeof h.onRender === 'function') h.onRender(false);
          });
        });
      }
    }

    function submitGuess(targetCount, callbacks) {
      if (state.pickedVal === null) return false;
      const cb = callbacks && typeof callbacks === 'object' ? callbacks : {};
      if (state.pickedVal === targetCount) {
        state.invalidCardVal = null;
        if (typeof cb.onCorrect === 'function') cb.onCorrect(state);
        return true;
      }

      state.errCount += 1;
      state.invalidCardVal = state.pickedVal;
      if (noHints) {
        state.visualHelperOpen = false;
        state.guidedChoicesVisible = false;
        if (typeof cb.onNoHintsError === 'function') cb.onNoHintsError(state);
        return false;
      }

      state.visualHelperOpen = true;
      state.usedHelp = true;
      if (state.errCount >= 2) {
        state.guidedChoicesVisible = true;
      }
      if (typeof cb.onScaffoldError === 'function') cb.onScaffoldError(state, state.errCount >= 2);
      return false;
    }

    return {
      state,
      wordsMap,
      persist,
      resetStepState,
      renderEntryHtml,
      bindEntryEvents,
      submitGuess
    };
  }

  /**
   * Reusable Tap-to-Count controller for SVG counting exercises.
   * Tapping or pressing Enter/Space on any [data-count-item] assigns
   * consecutive numbers (1, 2, 3...) above the item, speaks the count,
   * toggles off & renumbers smoothly on re-tap, and persists tapped IDs.
   */
  function attachTapToCount(svg, opts) {
    if (!svg) return { sync() {}, destroy() {} };
    const cfg = opts && typeof opts === 'object' ? opts : {};
    const bag = cfg.bag || null;
    const ctx = cfg.ctx || null;
    const wordsMap = resolveWordsMap(cfg.words);
    const itemSelector = cfg.itemSelector || '[data-count-item]';
    const idAttr = cfg.idAttr || 'data-count-item';
    const localListeners = [];
    let destroyed = false;

    function listen(target, type, fn) {
      if (!target || destroyed) return;
      if (bag && typeof bag.on === 'function') {
        bag.on(target, type, fn);
      } else {
        target.addEventListener(type, fn);
        localListeners.push(() => target.removeEventListener(type, fn));
      }
    }

    function readIds() {
      const list = typeof cfg.getTappedIds === 'function' ? cfg.getTappedIds() : [];
      return Array.isArray(list) ? list.slice() : [];
    }

    function sync() {
      const list = readIds();
      const locked = typeof cfg.isLocked === 'function' ? Boolean(cfg.isLocked()) : false;
      svg.querySelectorAll(itemSelector).forEach((el) => {
        const id = el.getAttribute(idAttr);
        const idx = id ? list.indexOf(id) : -1;
        const userNum = idx >= 0 ? idx + 1 : 0;
        const helperNum = Number(el.getAttribute('data-helper-num')) || 0;
        const shownNum = userNum > 0 ? userNum : helperNum;
        const source = userNum > 0 ? 'user' : helperNum > 0 ? 'helper' : 'none';
        const baseLabel = el.getAttribute('data-count-label') || 'عنصر';
        const customAria =
          typeof cfg.formatAriaLabel === 'function' ? cfg.formatAriaLabel(el, userNum, id) : null;
        el.setAttribute('data-counted', String(userNum > 0));
        el.setAttribute('data-locked', String(locked));
        el.setAttribute('aria-pressed', String(userNum > 0));
        el.setAttribute(
          'aria-label',
          customAria || (userNum > 0 ? baseLabel + ' — مرقّم ' + String(userNum) : baseLabel + ': اضغط للعد')
        );
        const badge = el.querySelector('[data-count-badge]');
        if (badge) {
          badge.setAttribute('data-visible', String(shownNum > 0));
          badge.setAttribute('data-source', source);
          const circleEl = badge.querySelector('[data-count-badge-circle]');
          const textEl = badge.querySelector('[data-count-badge-text]');
          if (circleEl) {
            circleEl.setAttribute('fill', source === 'user' ? 'var(--g1-primary)' : 'var(--g1-surface)');
            circleEl.setAttribute('stroke', source === 'user' ? 'var(--g1-surface)' : 'var(--g1-primary)');
          }
          if (textEl) {
            textEl.setAttribute('fill', source === 'user' ? 'var(--g1-ink-on-primary)' : 'var(--g1-ink)');
            textEl.textContent = shownNum > 0 ? String(shownNum) : '';
          }
        }
      });
    }

    const allowToggle = cfg.allowToggle !== false;
    const scrollGuardPx = Number(cfg.scrollGuardPx) > 0 ? Number(cfg.scrollGuardPx) : 0;
    let suppressClickUntil = 0;

    function findScrollOffset(el) {
      let totalY =
        global.scrollY ||
        (global.document && global.document.documentElement ? global.document.documentElement.scrollTop : 0) ||
        0;
      let cur = el ? el.parentElement : null;
      while (cur) {
        if (cur.scrollTop) totalY += cur.scrollTop;
        cur = cur.parentElement;
      }
      return totalY;
    }

    function toggleItem(id, viaKeyboard, triggerEl) {
      if (!id || destroyed) return;
      if (typeof cfg.isLocked === 'function' && cfg.isLocked()) return;
      const el = triggerEl || svg.querySelector(itemSelector + '[' + idAttr + '="' + id + '"]');
      if (typeof cfg.canCount === 'function' && !cfg.canCount(id, el, Boolean(viaKeyboard))) {
        if (typeof cfg.onRejected === 'function') {
          cfg.onRejected(id, el, Boolean(viaKeyboard));
        }
        return;
      }

      const list = readIds();
      const existingIdx = list.indexOf(id);
      if (existingIdx >= 0 && !allowToggle) {
        if (typeof cfg.onAlreadyCounted === 'function') {
          cfg.onAlreadyCounted(id, existingIdx + 1, el, Boolean(viaKeyboard));
        }
        if (viaKeyboard && el) el.focus();
        return;
      }

      let spokenNum = 0;
      if (existingIdx >= 0) {
        list.splice(existingIdx, 1);
      } else {
        list.push(id);
        spokenNum = list.length;
      }
      if (typeof cfg.setTappedIds === 'function') cfg.setTappedIds(list);
      if (typeof cfg.onChange === 'function') cfg.onChange(list);
      sync();

      if (ctx) {
        if (typeof ctx.playPop === 'function') ctx.playPop();
        if (spokenNum > 0 && typeof ctx.speakNow === 'function') {
          const w = wordsMap[spokenNum];
          ctx.speakNow(w ? w.plain || w.ar : String(spokenNum));
        }
      }
      if (viaKeyboard && el) {
        el.focus();
      }
    }

    svg.querySelectorAll(itemSelector).forEach((el) => {
      const id = el.getAttribute(idAttr);
      if (!id) return;
      if (scrollGuardPx > 0) {
        let downX = 0;
        let downY = 0;
        let downScrollY = 0;
        let activePointerId = null;
        let movedDuringGesture = false;
        listen(el, 'pointerdown', (e) => {
          if (e.button !== undefined && e.button !== 0) return;
          activePointerId = e.pointerId;
          downX = e.clientX;
          downY = e.clientY;
          downScrollY = findScrollOffset(el);
          movedDuringGesture = false;
        });
        listen(el, 'pointermove', (e) => {
          if (activePointerId !== e.pointerId || movedDuringGesture) return;
          const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
          const scrollDelta = Math.abs(findScrollOffset(el) - downScrollY);
          if (dist >= scrollGuardPx || scrollDelta >= 4) {
            movedDuringGesture = true;
            suppressClickUntil = Date.now() + 360;
          }
        });
        listen(el, 'pointercancel', (e) => {
          if (activePointerId !== e.pointerId) return;
          activePointerId = null;
          if (movedDuringGesture) suppressClickUntil = Date.now() + 360;
        });
        listen(el, 'pointerup', (e) => {
          if (activePointerId !== e.pointerId) return;
          const scrollDelta = Math.abs(findScrollOffset(el) - downScrollY);
          if (movedDuringGesture || scrollDelta >= 4) {
            suppressClickUntil = Date.now() + 360;
          }
          activePointerId = null;
        });
      }
      listen(el, 'click', (e) => {
        if (scrollGuardPx > 0 && Date.now() < suppressClickUntil && e && e.detail !== 0) {
          suppressClickUntil = 0;
          return;
        }
        suppressClickUntil = 0;
        toggleItem(id, false, el);
      });
      listen(el, 'keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleItem(id, true, el);
        }
      });
    });

    sync();

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      while (localListeners.length) {
        const off = localListeners.pop();
        try {
          off();
        } catch (_) {
          /* ignore */
        }
      }
    }

    if (bag && typeof bag.addCleanup === 'function') {
      bag.addCleanup(destroy);
    }

    return { sync, destroy };
  }

  /**
   * Build a declarative Count + (Optional) Write slide sharing all scaffolding,
   * DigitTracer transition, persistence, noHints, and resource teardown contracts.
   */
  function createCountAndWriteSlide(cfg) {
    return {
      id: cfg.id,
      title: cfg.title,
      mount(ctx) {
        const bag =
          global.G1TimerBag && typeof global.G1TimerBag.create === 'function'
            ? global.G1TimerBag.create()
            : null;
        const saved = typeof ctx.getSlideRecord === 'function' ? ctx.getSlideRecord() : null;
        const savedData = (saved && saved.data) || {};

        let solved = Boolean(
          saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted')
        );
        const scaffold = createScaffoldController(ctx, cfg);
        if (solved && scaffold.state.pickedVal === null) {
          scaffold.state.pickedVal = cfg.targetCount;
        }

        let stagePhase =
          cfg.writeStage && savedData.stagePhase === 'write' && !solved
            ? 'write'
            : solved && cfg.writeStage
              ? 'done'
              : 'count';
        let tappedIds = Array.isArray(savedData.tappedIds) ? savedData.tappedIds.slice() : [];
        let writeCtrl = null;

        function cleanupWrite() {
          if (writeCtrl && typeof writeCtrl.cleanup === 'function') {
            writeCtrl.cleanup();
          }
          writeCtrl = null;
        }

        function persistProgress() {
          const extra = { stagePhase };
          if (cfg.tapCount) extra.tappedIds = tappedIds;
          scaffold.persist(extra);
        }

        function render(speakPrompt) {
          if (bag) bag.reset();
          cleanupWrite();

          const showWrite = Boolean(cfg.writeStage && (stagePhase === 'write' || (solved && stagePhase === 'done')));
          if (cfg.writeStage) {
            ctx.setSteps(2, showWrite ? 1 : 0);
          } else {
            ctx.setSteps(0, 0);
          }

          ctx.setStageSceneKind(showWrite ? 'tracer' : 'default');
          const promptText = showWrite ? cfg.writeStage.prompt || cfg.prompt : cfg.prompt;
          ctx.setPrompt(promptText, { speak: speakPrompt, speakText: promptText });

          if (showWrite) {
            const wSpec = cfg.writeStage;
            const tracerMountId = 'g1z-tracer-mount-' + cfg.id;
            ctx.stageEl.innerHTML =
              '<div class="g1z-layout">' +
              '<div class="g1z-trace-header">' +
              '<span>' +
              wSpec.headerLabel +
              '</span>' +
              '<bdi dir="ltr">' +
              wSpec.digit +
              '</bdi>' +
              '</div>' +
              '<div id="' +
              tracerMountId +
              '"></div>' +
              '</div>';

            const mountEl = ctx.stageEl.querySelector('#' + tracerMountId);
            writeCtrl = global.G1WriteStage.mountController(mountEl, ctx, {
              digit: String(wSpec.digit),
              tier: wSpec.tier || 'faded',
              label: String(wSpec.digit),
              title: wSpec.title,
              timers: bag,
              solved,
              idleMessage: wSpec.idleMessage || 'مرّر قلمك فوق المسار ثم اضغط تحقّق.',
              fallbackErrorMessage: 'مرّر قلمك بوضوح على مسار العدد ثم اضغط تحقّق.',
              onPass(res, usedTracerHelp) {
                if (usedTracerHelp) scaffold.state.usedHelp = true;
                solved = true;
                stagePhase = 'done';
                persistProgress();
                ctx.markSlideCompleted({
                  independent: !scaffold.state.usedHelp,
                  assisted: scaffold.state.usedHelp
                });
                ctx.playSuccess();
                const doneMsg = cfg.solvedMessage || res.message || 'رائع! قرأت العدد وكتبته بنجاح.';
                ctx.setFeedback('correct', doneMsg);
                ctx.speakNow(doneMsg);
                ctx.setPrimaryAction({
                  mode: 'continue',
                  label: 'التالي',
                  disabled: false,
                  onClick: () => ctx.goNext()
                });
              }
            });

            if (solved) {
              ctx.setFeedback('correct', cfg.solvedMessage || 'ممتاز! أكملت هذا التدريب بنجاح.');
              ctx.setPrimaryAction({
                mode: 'continue',
                label: 'التالي',
                disabled: false,
                onClick: () => ctx.goNext()
              });
            }
            return;
          }

          const hasScaffold = Boolean(scaffold.state.visualHelperOpen || scaffold.state.guidedChoicesVisible);
          ctx.stageEl.innerHTML =
            '<div class="g1z-layout' +
            (hasScaffold ? ' has-scaffold' : '') +
            '" data-no-hints="' +
            String(Boolean(cfg.noHints)) +
            '">' +
            '<div class="g1z-scene-box">' +
            cfg.renderScene(scaffold.state.pickedVal, scaffold.state.visualHelperOpen, tappedIds) +
            '</div>' +
            scaffold.renderEntryHtml({ locked: solved }) +
            '</div>';

          if (cfg.tapCount) {
            const countSvg = ctx.stageEl.querySelector('.g1z-scene-box svg');
            attachTapToCount(countSvg, {
              bag,
              ctx,
              words: scaffold.wordsMap,
              getTappedIds: () => tappedIds,
              setTappedIds(nextIds) {
                tappedIds = nextIds;
              },
              isLocked: () => solved,
              onChange: () => persistProgress()
            });
          }

          scaffold.bindEntryEvents(ctx.stageEl, bag, {
            isLocked: () => solved,
            onChange: () => persistProgress(),
            onHelp: () => {
              persistProgress();
              ctx.setFeedback('hint', cfg.err1Diagnostic);
            },
            onRender: (speak) => render(speak)
          });

          if (solved) {
            ctx.setFeedback('correct', cfg.solvedMessage || 'أحسنت! إجابة صحيحة.');
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'التالي',
              disabled: false,
              onClick: () => ctx.goNext()
            });
          } else {
            if (scaffold.state.errCount > 0 && scaffold.state.visualHelperOpen && !cfg.noHints) {
              ctx.setFeedback(
                'hint',
                scaffold.state.guidedChoicesVisible
                  ? cfg.err2Diagnostic || cfg.err1Diagnostic
                  : cfg.err1Diagnostic
              );
            } else if (scaffold.state.errCount > 0 && cfg.noHints) {
              ctx.setFeedback('error', cfg.wrongRetryMsg || 'تأمّل المشهد جيداً ثم جرّب عدداً آخر.');
            } else {
              ctx.setFeedback('idle', cfg.idleMessage || 'اختر العدد المناسب ثم اضغط تحقّق.');
            }
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: scaffold.state.pickedVal === null,
              onClick: verifyCount
            });
          }
        }

        function verifyCount() {
          if (solved || scaffold.state.pickedVal === null) return;
          scaffold.submitGuess(cfg.targetCount, {
            onCorrect() {
              if (cfg.writeStage) {
                stagePhase = 'write';
                persistProgress();
                ctx.playSuccess();
                const w = scaffold.wordsMap[cfg.targetCount];
                ctx.speakNow('صحيح! والآن نكتب العدد ' + (w ? w.ar : cfg.targetCount));
                render(false);
                return;
              }
              solved = true;
              persistProgress();
              ctx.markSlideCompleted({
                independent: !scaffold.state.usedHelp,
                assisted: scaffold.state.usedHelp
              });
              ctx.playSuccess();
              ctx.setFeedback('correct', cfg.solvedMessage || 'أحسنت! الإجابة صحيحة.');
              ctx.speakNow(cfg.solvedSpeech || cfg.solvedMessage || 'أحسنت!');
              ctx.setPrimaryAction({
                mode: 'continue',
                label: 'التالي',
                disabled: false,
                onClick: () => ctx.goNext()
              });
            },
            onNoHintsError() {
              persistProgress();
              ctx.playHint();
              ctx.setFeedback('error', cfg.wrongRetryMsg || 'تأمّل الصورة ثم اختر العدد الصحيح.');
              ctx.speakNow(cfg.wrongRetryMsg || 'حاول مرة أخرى');
              render(false);
            },
            onScaffoldError(_st, isErr2) {
              if (cfg.tapCount && tappedIds.length > 0 && tappedIds.length < cfg.targetCount) {
                tappedIds = [];
              }
              persistProgress();
              ctx.playHint();
              const diagMsg = isErr2 ? cfg.err2Diagnostic || cfg.err1Diagnostic : cfg.err1Diagnostic;
              ctx.setFeedback('hint', diagMsg);
              ctx.speakNow(diagMsg);
              render(false);
            }
          });
        }

        render(true);
        return () => {
          if (bag) bag.clear();
          cleanupWrite();
        };
      }
    };
  }

  global.G1CountScaffoldActivity = {
    DEFAULT_NUM_WORDS,
    createScaffoldController,
    createCountAndWriteSlide,
    attachTapToCount
  };
})(window);
