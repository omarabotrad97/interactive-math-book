/* ==========================================================================
   Shared Grade 1 Lesson Engine Core (Step D1)
   - Composes G1EngineChrome, G1TopbarSync, G1FeedbackPresenter, G1TimerBag,
     and G1Audio behind explicit per-lesson compatibility adapters.
   - Preserves lesson-specific contracts without imposing one rigid template:
     * Progress mode: 'completion' (L2/L3) vs 'positional' (L1)
     * Action bar adapter: 'primary' (L2/L3) vs 'legacyRow' (L1 in Stage E)
     * Prompt contracts ('l3', 'l2', 'l1'), feedback presets, keyboard maps,
       and legacy store / progress summary shapes.
   ========================================================================== */

(function attachG1SharedEngine(global) {
  'use strict';

  function resolveEl(id) {
    if (!id) return null;
    if (global.G1EngineChrome && typeof global.G1EngineChrome.byId === 'function') {
      return global.G1EngineChrome.byId(id);
    }
    return typeof document !== 'undefined' ? document.getElementById(id) : null;
  }

  /**
   * Default primary-CTA bottom bar adapter (used by L2 and L3).
   * @param {object} opts
   */
  function createPrimaryActionAdapter(opts) {
    const primaryBtnId = opts.primaryBtnId;
    const lockMs = Number(opts.primaryLockMs) || 0;
    const getEngineTimers = opts.getEngineTimers;
    let actionHandler = null;
    let actionLocked = false;

    function setAction(spec) {
      const btn = resolveEl(primaryBtnId);
      if (!btn) return;
      const mode = (spec && spec.mode) || 'check';
      btn.dataset.mode = mode;
      btn.textContent = (spec && spec.label) || 'تحقّق';
      btn.disabled = Boolean(spec && spec.disabled);
      actionHandler = spec && typeof spec.onClick === 'function' ? spec.onClick : null;
      actionLocked = false;
    }

    function bind() {
      const btn = resolveEl(primaryBtnId);
      if (!btn) return;
      btn.addEventListener('click', () => {
        if (actionLocked || btn.disabled || typeof actionHandler !== 'function') {
          return;
        }
        actionLocked = true;
        if (lockMs <= 0) {
          try {
            actionHandler();
          } finally {
            actionLocked = false;
          }
          return;
        }
        try {
          actionHandler();
        } finally {
          const timers = typeof getEngineTimers === 'function' ? getEngineTimers() : null;
          if (timers && typeof timers.setTimeout === 'function') {
            timers.setTimeout(() => {
              actionLocked = false;
            }, lockMs);
          } else {
            global.setTimeout(() => {
              actionLocked = false;
            }, lockMs);
          }
        }
      });
    }

    function resetLock() {
      actionLocked = false;
    }

    return { bind, setAction, resetLock };
  }

  /**
   * Legacy action-row adapter preserving L1's retry + next buttons cleanly.
   * Wired for L1 in Stage E without altering any slide file.
   * @param {object} opts
   */
  function createLegacyActionRowAdapter(opts) {
    const onNext = typeof opts.onNext === 'function' ? opts.onNext : null;
    const triggerAnim =
      global.G1FeedbackPresenter && typeof global.G1FeedbackPresenter.triggerAttrAnim === 'function'
        ? global.G1FeedbackPresenter.triggerAttrAnim
        : null;

    function setRetryVisible(visible, labelText, hasNext) {
      const actionRow = resolveEl(opts.actionRowId);
      const retryBtn = resolveEl(opts.retryBtnId);
      const retryLabel = resolveEl(opts.retryLabelId);
      const nextActionBtn = resolveEl(opts.nextActionBtnId);

      if (actionRow) {
        const wasHidden = actionRow.hidden;
        actionRow.hidden = !visible;
        if (visible && wasHidden && triggerAnim) {
          triggerAnim(actionRow, 'data-pop');
        } else if (!visible) {
          actionRow.setAttribute('data-pop', 'idle');
        }
      }
      if (retryLabel && labelText) retryLabel.textContent = labelText;
      if (nextActionBtn) {
        nextActionBtn.hidden = !(visible && hasNext);
      }
      if (retryBtn) {
        retryBtn.classList.toggle('g1-btn-primary', !hasNext);
      }
    }

    function bind() {
      const nextActionBtn = resolveEl(opts.nextActionBtnId);
      if (nextActionBtn && onNext) {
        nextActionBtn.addEventListener('click', onNext);
      }
    }

    return { bind, setRetryVisible };
  }

  /**
   * Create a managed Grade 1 lesson engine backed by shared core primitives.
   * @param {object} config
   */
  function create(config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const Chrome = global.G1EngineChrome;
    const ICONS = cfg.icons || (Chrome ? Chrome.getIcons(cfg.iconPreset || 'default') : {});
    const dom = cfg.dom && typeof cfg.dom === 'object' ? cfg.dom : {};
    const storeCfg = cfg.store && typeof cfg.store === 'object' ? cfg.store : {};
    const fbCfg = cfg.feedback && typeof cfg.feedback === 'object' ? cfg.feedback : {};
    const speechCfg = cfg.speech && typeof cfg.speech === 'object' ? cfg.speech : {};
    const kbCfg = cfg.keyboard && typeof cfg.keyboard === 'object' ? cfg.keyboard : {};

    let slides = Array.isArray(cfg.slides) ? cfg.slides.slice() : [];
    let currentIndex = 0;
    let isLessonOpen = false;
    let chromeBound = false;
    let boundExitBtn = null;
    let keyboardBound = false;
    let onExitCallback = null;
    let activeCleanup = null;
    let activeSlideObj = null;
    let activeTimerBag = null;
    let currentSpeakText = '';
    let externalSlideIds = new Set();
    let onExternalSlideCallback = null;

    function handleExternalSlideHandoff(targetIdx) {
      const list = ensureSlides();
      const target = list[targetIdx];
      if (!target || !externalSlideIds.has(target.id)) return false;
      if (typeof onExternalSlideCallback !== 'function') return false;
      const store = ensureStore();
      currentIndex = targetIdx;
      if (store) {
        store.lastSlideIndex = targetIdx;
        store.started = true;
      }
      persistState(true);
      disposeActiveSlide();
      isLessonOpen = false;
      if (engineTimerBag && typeof engineTimerBag.reset === 'function') {
        engineTimerBag.reset();
      }
      if (speech) speech.stop();
      else if (global.G1Audio) global.G1Audio.stopSpeech();
      const cb = onExternalSlideCallback;
      cb(targetIdx, target.id);
      return true;
    }

    const completedSet = new Set();
    const engineTimerBag =
      global.G1TimerBag && typeof global.G1TimerBag.create === 'function'
        ? global.G1TimerBag.create()
        : null;

    function createSlideTimers() {
      return global.G1TimerBag && typeof global.G1TimerBag.create === 'function'
        ? global.G1TimerBag.create()
        : null;
    }

    function ensureSlides() {
      if (!slides.length && typeof cfg.getSlides === 'function') {
        slides = cfg.getSlides() || [];
      }
      return slides;
    }

    function ensureStore() {
      if (typeof storeCfg.getStore === 'function') {
        const s = storeCfg.getStore();
        if (s && typeof s === 'object') return s;
      }
      const fbKey = storeCfg.fallbackGlobalKey || '_g1SharedFallbackStore_' + (cfg.id || 'default');
      if (!global[fbKey] || typeof global[fbKey] !== 'object') {
        const base = {
          completedSlides: [],
          lastSlideIndex: 0,
          started: false
        };
        if (storeCfg.hasSlideRecords !== false) base.slideRecords = {};
        if (storeCfg.hasTableColumns) base.tableColumns = {};
        global[fbKey] = base;
      }
      return global[fbKey];
    }

    function syncCompletedSetFromStore(store) {
      completedSet.clear();
      if (store && Array.isArray(store.completedSlides)) {
        for (let i = 0; i < store.completedSlides.length; i += 1) {
          const sid = store.completedSlides[i];
          if (typeof sid === 'string' && sid) completedSet.add(sid);
        }
      }
    }

    function persistState(markStarted) {
      const store = ensureStore();
      if (!store) return;
      if (storeCfg.useCompletedSet) {
        store.completedSlides = Array.from(completedSet);
      }
      store.lastSlideIndex = currentIndex;
      if (markStarted) store.started = true;
      if (typeof global.saveState === 'function') {
        global.saveState();
      }
    }

    const speech = Chrome
      ? Chrome.createSpeechController({
          speakBtnId: dom.speakBtnId,
          muteBtnId: dom.muteBtnId,
          iconId: dom.muteIconId,
          labelId: dom.muteLabelId,
          icons: ICONS,
          labels: speechCfg.labels,
          useAttentionAttr: Boolean(speechCfg.useAttentionAttr),
          speakIndicatorOpts: speechCfg.speakIndicatorOpts || {},
          isLessonActive: () => isLessonOpen
        })
      : null;

    function speakNow(text, opts) {
      if (speech) speech.speakNow(text, opts);
      else if (global.G1Audio && text) global.G1Audio.speakArabic(text, opts);
    }

    function speakAuto(text) {
      if (speech) speech.speakAuto(text);
      else if (global.G1Audio && text && !global.G1Audio.isMuted()) {
        global.G1Audio.speakPromptOnOpen(text);
      }
    }

    function syncMuteUI() {
      if (speech) speech.syncMuteUI();
    }

    const topbar = global.G1TopbarSync
      ? global.G1TopbarSync.createController({
          mode: cfg.progressMode === 'positional' ? 'positional' : 'completion',
          fillId: dom.progressFillId,
          trackId: dom.progressTrackId,
          badgeId: dom.slideBadgeId,
          navWrapId: cfg.hideSingleSlideNav ? dom.navWrapId : undefined,
          prevBtnId: dom.prevBtnId,
          nextBtnId: dom.nextBtnId
        })
      : null;

    function syncTopbar() {
      const list = ensureSlides();
      const total = Math.max(1, list.length || cfg.totalSlidesFallback || 1);
      const store = ensureStore();
      if (cfg.progressMode === 'positional') {
        const curSlide = list[currentIndex];
        const slideDone = Boolean(curSlide && completedSet.has(curSlide.id));
        if (topbar) {
          topbar.sync({ total, currentIndex, slideDone });
        }
        return;
      }
      const completedCount = Array.isArray(store.completedSlides) ? store.completedSlides.length : 0;
      if (topbar) {
        topbar.sync({ total, currentIndex, completedCount });
      }
    }

    const isLegacyAction = cfg.actionAdapter === 'legacyRow';
    const primaryAdapter = !isLegacyAction
      ? createPrimaryActionAdapter({
          primaryBtnId: dom.primaryBtnId,
          primaryLockMs: cfg.primaryLockMs || 0,
          getEngineTimers: () => engineTimerBag
        })
      : null;
    const legacyRowAdapter = isLegacyAction
      ? createLegacyActionRowAdapter({
          actionRowId: dom.actionRowId,
          retryBtnId: dom.retryBtnId,
          retryLabelId: dom.retryLabelId,
          nextActionBtnId: dom.nextActionBtnId,
          onNext() {
            const list = ensureSlides();
            if (currentIndex < list.length - 1) {
              goToSlide(currentIndex + 1, { fromUserGesture: true });
            }
          }
        })
      : null;

    function disposeActiveSlide() {
      if (activeSlideObj && typeof activeSlideObj.cleanup === 'function') {
        try {
          activeSlideObj.cleanup();
        } catch (_) {
          /* Preserve safe cleanup */
        }
      }
      activeSlideObj = null;

      if (typeof activeCleanup === 'function') {
        try {
          activeCleanup();
        } catch (_) {
          /* Preserve safe cleanup */
        }
        activeCleanup = null;
      }

      if (activeTimerBag && typeof activeTimerBag.clear === 'function') {
        activeTimerBag.clear();
        activeTimerBag = null;
      }
    }

    function triggerAttrAnim(el, attr) {
      if (global.G1FeedbackPresenter && typeof global.G1FeedbackPresenter.triggerAttrAnim === 'function') {
        global.G1FeedbackPresenter.triggerAttrAnim(el, attr);
      } else if (el && attr) {
        el.setAttribute(attr, 'idle');
        void el.getBoundingClientRect();
        el.setAttribute(attr, 'play');
      }
    }

    function renderStepDotsL3(stepDotsEl, totalSteps, activeStep) {
      if (!stepDotsEl) return;
      if (totalSteps > 1) {
        stepDotsEl.hidden = false;
        let dots = '';
        for (let i = 0; i < totalSteps; i += 1) {
          const cls = i < activeStep ? ' is-done' : i === activeStep ? ' is-active' : '';
          dots += '<span class="g1n-step-dot' + cls + '" aria-hidden="true"></span>';
        }
        stepDotsEl.innerHTML =
          dots +
          '<span class="g1n-step-label"><bdi dir="ltr">' +
          Math.min(activeStep + 1, totalSteps) +
          ' / ' +
          totalSteps +
          '</bdi></span>';
      } else {
        stepDotsEl.hidden = true;
        stepDotsEl.innerHTML = '';
      }
    }

    function renderStepDotsL2(stepDotsEl, stepMeta) {
      if (!stepDotsEl) return;
      if (stepMeta && stepMeta.totalSteps > 1) {
        stepDotsEl.hidden = false;
        let dots = '';
        for (let i = 0; i < stepMeta.totalSteps; i += 1) {
          const cls =
            i < stepMeta.stepIndex
              ? ' is-done'
              : i === stepMeta.stepIndex
                ? ' is-active'
                : '';
          dots += '<span class="g1n-step-dot' + cls + '" aria-hidden="true"></span>';
        }
        stepDotsEl.innerHTML =
          dots +
          (stepMeta.stepLabel
            ? '<span class="g1n-step-label">' + stepMeta.stepLabel + '</span>'
            : '');
      } else {
        stepDotsEl.hidden = true;
        stepDotsEl.innerHTML = '';
      }
    }

    function renderCurrentScreen(opts) {
      if (handleExternalSlideHandoff(currentIndex)) return;
      const list = ensureSlides();
      const screen = list[currentIndex];
      if (!screen) return;
      const fromUserGesture = Boolean(opts && opts.fromUserGesture);

      disposeActiveSlide();
      if (speech) speech.stop();
      else if (global.G1Audio) global.G1Audio.stopSpeech();

      const slideTimers = createSlideTimers();
      activeTimerBag = slideTimers;
      if (cfg.hasCleanupMethodOnSlide === 'obj') {
        activeSlideObj = screen;
      }

      const promptEl = resolveEl(dom.promptId);
      const stepDotsEl = resolveEl(dom.stepDotsId);
      const stageEl = resolveEl(dom.stageId || dom.sceneId);
      if (cfg.resetStageSceneKind && stageEl) {
        stageEl.setAttribute('data-scene-kind', 'default');
      }

      const feedbackEl = resolveEl(dom.feedbackId);
      const feedbackIcon = resolveEl(dom.feedbackIconId);
      const feedbackText = resolveEl(dom.feedbackTextId);

      const feedbackPresenter =
        global.G1FeedbackPresenter && typeof global.G1FeedbackPresenter.createPresenter === 'function'
          ? global.G1FeedbackPresenter.createPresenter({
              feedbackEl,
              iconEl: feedbackIcon,
              textEl: feedbackText,
              icons: ICONS,
              animatePop: Boolean(fbCfg.animatePop),
              strictSpeak: Boolean(fbCfg.strictSpeak),
              updateSpeakText: Boolean(fbCfg.updateSpeakText),
              onUpdateSpeakText(msg) {
                currentSpeakText = msg;
              },
              onSpeak(msg) {
                speakNow(msg);
              }
            })
          : null;

      if (fbCfg.resetOnRender && feedbackPresenter) {
        feedbackPresenter.reset();
      }

      const store = ensureStore();
      const promptMode = cfg.promptMode || 'l3';
      const stageKey = cfg.stagePropName === 'sceneRoot' ? 'sceneRoot' : 'stageEl';

      const ctx = {
        timers: slideTimers,
        setStageSceneKind(kind) {
          if (stageEl) stageEl.setAttribute('data-scene-kind', kind || 'default');
        },
        setPrompt(arg1, arg2, arg3) {
          if (promptMode === 'l1') {
            if (promptEl) {
              promptEl.innerHTML = arg1;
              triggerAttrAnim(promptEl, 'data-enter');
            }
            currentSpeakText = arg2 || '';
            return;
          }
          if (promptMode === 'l2') {
            if (promptEl) promptEl.textContent = arg1 || '';
            currentSpeakText = arg2 || arg1 || '';
            renderStepDotsL2(stepDotsEl, arg3);
            return;
          }
          if (promptEl) promptEl.textContent = arg1 || '';
          const pOpts = arg2;
          const speakText = (pOpts && pOpts.speakText) || arg1 || '';
          currentSpeakText = speakText;
          if (pOpts && pOpts.speak && speakText) {
            if (fromUserGesture) speakNow(speakText);
            else speakAuto(speakText);
          }
        },
        setSteps(totalSteps, activeStep) {
          renderStepDotsL3(stepDotsEl, totalSteps, activeStep);
        },
        setSceneHtml(svgHtml) {
          if (stageEl) {
            stageEl.innerHTML = svgHtml;
            triggerAttrAnim(stageEl, 'data-enter');
          }
        },
        setFeedback(tone, message, feedbackOpts) {
          if (feedbackPresenter) {
            feedbackPresenter.setFeedback(tone, message, feedbackOpts);
          }
        },
        speakNow(text, speakOpts) {
          if (cfg.ctxSpeakNowUpdatesText) {
            const phrase = text || currentSpeakText;
            if (phrase) {
              currentSpeakText = phrase;
              speakNow(phrase, speakOpts);
            }
            return;
          }
          speakNow(text, speakOpts);
        },
        speakAuto(text) {
          const phrase = text || currentSpeakText;
          if (!phrase) return;
          currentSpeakText = phrase;
          if (cfg.ctxSpeakAutoAlwaysAuto) {
            speakAuto(phrase);
            return;
          }
          if (fromUserGesture) speakNow(phrase);
          else speakAuto(phrase);
        },
        setSpeakText(plainText) {
          currentSpeakText = plainText || '';
        },
        playSuccess() {
          if (global.G1Audio) global.G1Audio.playSuccessChime();
        },
        playHint() {
          if (global.G1Audio) global.G1Audio.playGentleHintCue();
        },
        playPickup() {
          if (global.G1Audio) global.G1Audio.playPickupPop();
        },
        playPop() {
          if (global.G1Audio) global.G1Audio.playPickupPop();
        },
        playSoftDrop() {
          if (global.G1Audio) global.G1Audio.playSoftDrop();
        },
        playDrop() {
          if (global.G1Audio) global.G1Audio.playSoftDrop();
        },
        playStepHop(n) {
          if (global.G1Audio) global.G1Audio.playStepHop(n);
        },
        playFanfare() {
          if (global.G1Audio) global.G1Audio.playFlowerFanfare();
        },
        getSlideRecord() {
          if (!store.slideRecords || typeof store.slideRecords !== 'object') store.slideRecords = {};
          return store.slideRecords[screen.id] || null;
        },
        saveSlideState(partial) {
          if (!store.slideRecords || typeof store.slideRecords !== 'object') store.slideRecords = {};
          const prev = store.slideRecords[screen.id] || {
            status: 'in_progress',
            independent: false,
            assisted: false,
            data: {}
          };
          prev.data = Object.assign({}, prev.data || {}, partial || {});
          store.slideRecords[screen.id] = prev;
          persistState(true);
        },
        updateSlideData(partial) {
          ctx.saveSlideState(partial);
        },
        getTableColumns() {
          if (!store.tableColumns || typeof store.tableColumns !== 'object') store.tableColumns = {};
          return store.tableColumns;
        },
        setTableColumn(colNum, itemsArr) {
          if (!store.tableColumns || typeof store.tableColumns !== 'object') store.tableColumns = {};
          store.tableColumns[colNum] = Array.isArray(itemsArr) ? itemsArr : [];
          persistState(true);
        },
        markSlideCompleted(info) {
          const meta = info || {};
          if (!Array.isArray(store.completedSlides)) store.completedSlides = [];
          if (!store.completedSlides.includes(screen.id)) {
            store.completedSlides.push(screen.id);
          }
          if (storeCfg.useCompletedSet) {
            completedSet.add(screen.id);
          }
          if (storeCfg.hasSlideRecords !== false) {
            if (!store.slideRecords || typeof store.slideRecords !== 'object') store.slideRecords = {};
            const prev = store.slideRecords[screen.id] || { data: {} };
            const wasIndependent = prev.status === 'completed_independent';
            const isAssisted = !wasIndependent && Boolean(meta.assisted);
            const isIndependent = wasIndependent || (Boolean(meta.independent) && !isAssisted);
            store.slideRecords[screen.id] = Object.assign({}, prev, {
              status: isAssisted ? 'completed_assisted' : 'completed_independent',
              independent: isIndependent,
              assisted: isAssisted,
              extra: Object.assign({}, prev.extra || {}, meta.extra || {})
            });
          }
          persistState(true);
          syncTopbar();
        },
        markCompleted() {
          if (storeCfg.useCompletedSet) {
            completedSet.add(screen.id);
          } else if (store) {
            if (!Array.isArray(store.completedSlides)) store.completedSlides = [];
            if (!store.completedSlides.includes(screen.id)) store.completedSlides.push(screen.id);
          }
          persistState(true);
          syncTopbar();
        },
        getLessonSummary() {
          const recs = Object.values(store.slideRecords || {});
          const completed = Array.isArray(store.completedSlides) ? store.completedSlides.length : 0;
          const independentCount = recs.filter((r) => r && r.status === 'completed_independent').length;
          const assistedCount = recs.filter((r) => r && r.status === 'completed_assisted').length;
          if (cfg.summaryShape === 'l2') {
            return {
              totalSlides: list.length,
              completedCount: completed,
              independentCount,
              assistedCount
            };
          }
          return {
            total: list.length,
            completed,
            independentCount,
            assistedCount
          };
        },
        goNext() {
          if (currentIndex < list.length - 1) {
            if (cfg.persistOnGoNext) {
              goToSlide(currentIndex + 1, { fromUserGesture: true });
            } else {
              currentIndex += 1;
              renderCurrentScreen({ fromUserGesture: true });
            }
          } else if (cfg.goNextExitsAtEnd) {
            close({ notifyExit: true });
          }
        },
        finishLesson() {
          close({ notifyExit: true });
        }
      };

      ctx[stageKey] = stageEl;

      if (primaryAdapter) {
        ctx.setPrimaryAction = primaryAdapter.setAction;
      }
      if (legacyRowAdapter) {
        const retryBtnEl = resolveEl(dom.retryBtnId);
        ctx.retryBtn = retryBtnEl || null;
        ctx.setRetryVisible = (visible, labelText) => {
          legacyRowAdapter.setRetryVisible(visible, labelText, currentIndex < list.length - 1);
        };
      }

      if (!cfg.persistAfterMount) {
        persistState(true);
        syncTopbar();
      }
      if (cfg.syncMuteInRender) {
        syncMuteUI();
      }
      const mountedRet = screen.mount(ctx);
      if (typeof mountedRet === 'function') {
        activeCleanup = mountedRet;
      }
      if (cfg.persistAfterMount) {
        persistState(true);
        syncTopbar();
      }

      if (cfg.autoSpeakPromptOnRender && currentSpeakText) {
        if (fromUserGesture) speakNow(currentSpeakText);
        else speakAuto(currentSpeakText);
      }
    }

    function goToSlide(idx, opts) {
      const list = ensureSlides();
      const maxIdx = Math.max(0, list.length - 1);
      const nextIndex = Math.max(0, Math.min(maxIdx, Number(idx) || 0));
      if (handleExternalSlideHandoff(nextIndex)) return;
      currentIndex = nextIndex;
      if (cfg.persistBeforeGoToRender) {
        persistState(true);
      }
      renderCurrentScreen(opts || { fromUserGesture: true });
    }

    function bindChrome() {
      const exitBtn = resolveEl(dom.exitBtnId);
      if (chromeBound && (!exitBtn || boundExitBtn === exitBtn)) return;
      chromeBound = true;
      boundExitBtn = exitBtn || null;
      const prevBtn = resolveEl(dom.prevBtnId);
      const nextBtn = resolveEl(dom.nextBtnId);
      const speakBtn = resolveEl(dom.speakBtnId);
      const muteBtn = resolveEl(dom.muteBtnId);

      if (exitBtn) {
        exitBtn.addEventListener('click', () => close({ notifyExit: true }));
      }
      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          if (currentIndex > 0) {
            goToSlide(currentIndex - 1, { fromUserGesture: true });
          }
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          const list = ensureSlides();
          if (currentIndex < list.length - 1) {
            goToSlide(currentIndex + 1, { fromUserGesture: true });
          }
        });
      }

      if (
        cfg.audioControlSelector &&
        global.G1Audio &&
        typeof global.G1Audio.registerControl === 'function'
      ) {
        global.G1Audio.registerControl(cfg.audioControlSelector, 'interactive');
      }

      if (speakBtn) {
        speakBtn.addEventListener('click', () => {
          if (!currentSpeakText) return;
          if (speech) {
            speech.speakFromGesture(currentSpeakText);
          } else if (global.G1Audio) {
            if (global.G1Audio.isMuted()) {
              global.G1Audio.setMuted(false);
              syncMuteUI();
            }
            speakNow(currentSpeakText);
          }
        });
      }

      if (muteBtn) {
        muteBtn.addEventListener('click', () => {
          if (speech) speech.toggleMute();
          else if (global.G1Audio) {
            global.G1Audio.toggleMuted();
            syncMuteUI();
          }
        });
      }

      if (primaryAdapter) primaryAdapter.bind();
      if (legacyRowAdapter) legacyRowAdapter.bind();

      if (!keyboardBound && (kbCfg.escape !== false || kbCfg.arrows)) {
        keyboardBound = true;
        document.addEventListener('keydown', (e) => {
          if (!isLessonOpen) return;
          if (kbCfg.escape !== false && e.key === 'Escape') {
            if (Chrome && typeof Chrome.shouldIgnoreEscape === 'function') {
              if (Chrome.shouldIgnoreEscape(e)) return;
            } else if (e.defaultPrevented || document.querySelector('dialog[open]')) {
              return;
            }
            e.preventDefault();
            close({ notifyExit: true });
            return;
          }
          if (!kbCfg.arrows) return;
          if (e.defaultPrevented) return;
          if (Chrome && typeof Chrome.hasOpenModalDialog === 'function' && Chrome.hasOpenModalDialog()) return;
          if (!Chrome && document.querySelector('dialog[open]')) return;
          const target = e.target && e.target.nodeType === 1 ? e.target : null;
          const tag = target && target.tagName;
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (target && target.isContentEditable)) {
            return;
          }
          if (target && typeof target.closest === 'function' && target.closest('[data-capture-escape="true"]')) {
            return;
          }
          const list = ensureSlides();
          if (e.key === 'ArrowLeft') {
            if (target && typeof target.closest === 'function' && target.closest('svg')) return;
            if (currentIndex < list.length - 1) {
              e.preventDefault();
              goToSlide(currentIndex + 1, { fromUserGesture: true });
            }
          } else if (e.key === 'ArrowRight') {
            if (target && typeof target.closest === 'function' && target.closest('svg')) return;
            if (currentIndex > 0) {
              e.preventDefault();
              goToSlide(currentIndex - 1, { fromUserGesture: true });
            }
          }
        });
      }
    }

    function open(opts) {
      const options = opts && typeof opts === 'object' ? opts : {};
      externalSlideIds = new Set(
        Array.isArray(options.externalSlideIds) ? options.externalSlideIds : []
      );
      onExternalSlideCallback =
        typeof options.onExternalSlide === 'function' ? options.onExternalSlide : null;
      const list = ensureSlides();
      bindChrome();

      if (cfg.manageHostVisibility && cfg.hostId) {
        const host = resolveEl(cfg.hostId);
        if (host) host.hidden = false;
      }

      const store = ensureStore();
      if (storeCfg.useCompletedSet) {
        syncCompletedSetFromStore(store);
      }
      if (cfg.setStartedOnOpen && store) {
        store.started = true;
      }
      if (typeof options.onExit === 'function') {
        onExitCallback = options.onExit;
      }

      const maxIdx = Math.max(0, list.length - 1);
      if (Number.isInteger(options.slideIndex)) {
        if (cfg.clampOutOfBoundsSlideIndex) {
          currentIndex = Math.max(0, Math.min(maxIdx, options.slideIndex));
        } else if (options.slideIndex >= 0 && options.slideIndex <= maxIdx) {
          currentIndex = options.slideIndex;
        } else {
          currentIndex = Math.max(0, Math.min(maxIdx, Number(store && store.lastSlideIndex) || 0));
        }
      } else {
        currentIndex = Math.max(0, Math.min(maxIdx, Number(store && store.lastSlideIndex) || 0));
      }

      if (handleExternalSlideHandoff(currentIndex)) {
        return;
      }

      isLessonOpen = true;
      if (!cfg.syncMuteInRender) {
        syncMuteUI();
      }

      if (cfg.openRenderViaGoTo) {
        goToSlide(currentIndex, { fromUserGesture: options.fromUserGesture !== false });
      } else {
        renderCurrentScreen({ fromUserGesture: Boolean(options.fromUserGesture) });
      }

      const shouldFocus =
        cfg.focusEntryDefault ? options.focusEntry !== false : options.focusEntry === true;
      if (shouldFocus && dom.exitBtnId) {
        const scheduleRaf =
          engineTimerBag && typeof engineTimerBag.requestAnimationFrame === 'function'
            ? (cb) => engineTimerBag.requestAnimationFrame(cb)
            : (cb) => requestAnimationFrame(cb);
        scheduleRaf(() => {
          if (!isLessonOpen) return;
          const exitBtn = resolveEl(dom.exitBtnId);
          if (exitBtn && typeof exitBtn.focus === 'function') {
            try {
              exitBtn.focus({ preventScroll: true });
            } catch (_) {
              exitBtn.focus();
            }
          }
        });
      }
    }

    function close(opts) {
      const options = opts && typeof opts === 'object' ? opts : {};
      const wasOpen = isLessonOpen;
      isLessonOpen = false;
      onExternalSlideCallback = null;
      externalSlideIds = new Set();
      if (engineTimerBag && typeof engineTimerBag.reset === 'function') {
        engineTimerBag.reset();
      }
      if (primaryAdapter) {
        primaryAdapter.resetLock();
      }
      disposeActiveSlide();
      if (speech) speech.stop();
      else if (global.G1Audio) global.G1Audio.stopSpeech();

      if (cfg.manageHostVisibility && cfg.hostId) {
        const host = resolveEl(cfg.hostId);
        if (host) host.hidden = true;
      }

      persistState(false);

      const notifyExit = cfg.notifyExitDefault
        ? options.notifyExit !== false
        : Boolean(options.notifyExit);
      if (notifyExit && wasOpen && typeof onExitCallback === 'function') {
        const cb = onExitCallback;
        cb();
      }
    }

    function resetProgress() {
      currentIndex = 0;
      completedSet.clear();
      const store = ensureStore();
      if (store) {
        store.completedSlides = [];
        store.lastSlideIndex = 0;
        store.started = false;
        if (storeCfg.hasSlideRecords !== false) store.slideRecords = {};
        if (storeCfg.hasTableColumns) store.tableColumns = {};
      }
      if (isLessonOpen) {
        close({ notifyExit: false });
      } else if (cfg.persistOnClosedReset) {
        persistState(false);
      }
    }

    function getProgress() {
      const list = ensureSlides();
      const store = ensureStore();
      if (storeCfg.useCompletedSet) {
        syncCompletedSetFromStore(store);
      }
      if (cfg.hydrateIndexOnProgress && store) {
        const maxIdx = Math.max(0, (list.length || cfg.totalSlidesFallback || 1) - 1);
        currentIndex = Math.max(0, Math.min(maxIdx, Number(store.lastSlideIndex) || 0));
      }
      if (cfg.progressShape === 'l3') {
        return {
          totalSlides: list.length || cfg.totalSlidesFallback || 1,
          completedCount: store && Array.isArray(store.completedSlides) ? store.completedSlides.length : 0,
          lastSlideIndex: Number(store && store.lastSlideIndex) || 0
        };
      }
      const total = Math.max(1, list.length || cfg.totalSlidesFallback || 1);
      const done = storeCfg.useCompletedSet
        ? completedSet.size
        : Math.min(total, store && Array.isArray(store.completedSlides) ? store.completedSlides.length : 0);
      const pct = done === 0 ? 0 : done >= total ? 100 : Math.max(1, Math.min(99, Math.round((done / total) * 100)));
      const lastIdx = storeCfg.useCompletedSet
        ? currentIndex
        : Math.max(0, Math.min(total - 1, Number(store && store.lastSlideIndex) || 0));
      return {
        done,
        total,
        pct,
        lastSlideIndex: lastIdx,
        started: Boolean((store && store.started) || done > 0 || lastIdx > 0),
        completedIds: storeCfg.useCompletedSet
          ? Array.from(completedSet)
          : Array.isArray(store && store.completedSlides)
            ? store.completedSlides.slice()
            : []
      };
    }

    return {
      getTotalSlides() {
        const list = ensureSlides();
        return list.length || cfg.totalSlidesFallback || 0;
      },
      isOpen() {
        return isLessonOpen;
      },
      open,
      close,
      goTo(idx, opts) {
        goToSlide(idx, opts);
      },
      resetProgress,
      getProgress
    };
  }

  global.G1SharedEngine = {
    __isSharedService: true,
    create,
    createPrimaryActionAdapter,
    createLegacyActionRowAdapter
  };
})(window);
