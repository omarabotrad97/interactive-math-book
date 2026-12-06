/* ==========================================================================
   Shared Grade 1 UI Chrome & Geometry Utilities (Step A1)
   - Stateless helpers shared across Grade 1 lesson engines without altering
     visual design, SVG shapes, animations, CSS selectors, or audio storage.
   ========================================================================== */

(function attachG1EngineChrome(global) {
  'use strict';

  const SPEAKER_SVG =
    '<svg class="g1-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>' +
    '<path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>' +
    '<path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>' +
    '</svg>';

  const DEFAULT_ICONS = Object.freeze({
    speaker: SPEAKER_SVG,
    muted:
      '<svg class="g1-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>' +
      '<line x1="22" y1="9" x2="16" y2="15"/>' +
      '<line x1="16" y1="9" x2="22" y2="15"/>' +
      '</svg>',
    success:
      '<svg class="g1-feedback-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="9.5"/>' +
      '<path d="M8.5 12.5l2.4 2.4 4.8-5.2"/>' +
      '</svg>',
    hint:
      '<svg class="g1-feedback-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="9.5"/>' +
      '<path d="M12 8v4"/>' +
      '<circle cx="12" cy="16" r="0.8" fill="currentColor"/>' +
      '</svg>'
  });

  const NUMBERS45_ICONS = Object.freeze({
    speaker: SPEAKER_SVG,
    muted:
      '<svg class="g1-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>' +
      '<line x1="23" y1="9" x2="17" y2="15"/>' +
      '<line x1="17" y1="9" x2="23" y2="15"/>' +
      '</svg>',
    success:
      '<svg class="g1-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="9.5"/>' +
      '<polyline points="8 12.5 11 15.5 16.5 9.5"/>' +
      '</svg>',
    hint:
      '<svg class="g1-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="9.5"/>' +
      '<line x1="12" y1="8" x2="12" y2="12.5"/>' +
      '<circle cx="12" cy="16" r="0.8" fill="currentColor"/>' +
      '</svg>'
  });

  const ICON_PRESETS = {
    default: DEFAULT_ICONS,
    standard: DEFAULT_ICONS,
    numbers45: NUMBERS45_ICONS
  };

  /**
   * Look up a DOM element by ID cleanly.
   * @param {string} id
   * @returns {HTMLElement|null}
   */
  function byId(id) {
    if (!id || typeof document === 'undefined') return null;
    return document.getElementById(id);
  }

  /**
   * Return an immutable/customizable SVG icon set preserving lesson-specific shapes.
   * @param {string|object} [presetOrOverrides]
   * @param {object} [overrides]
   * @returns {{speaker: string, muted: string, success: string, hint: string}}
   */
  function getIcons(presetOrOverrides, overrides) {
    if (presetOrOverrides && typeof presetOrOverrides === 'object') {
      return Object.assign({}, DEFAULT_ICONS, presetOrOverrides);
    }
    const base = ICON_PRESETS[presetOrOverrides] || DEFAULT_ICONS;
    if (overrides && typeof overrides === 'object') {
      return Object.assign({}, base, overrides);
    }
    return Object.assign({}, base);
  }

  /**
   * Convert pointer client coordinates into SVG viewBox coordinates cleanly.
   * @param {SVGSVGElement} svg
   * @param {number} clientX
   * @param {number} clientY
   * @returns {{x: number, y: number}}
   */
  function getSvgPoint(svg, clientX, clientY) {
    if (!svg) return { x: 0, y: 0 };
    if (typeof svg.getScreenCTM === 'function' && typeof svg.createSVGPoint === 'function') {
      const ctm = svg.getScreenCTM();
      if (ctm) {
        const pt = svg.createSVGPoint();
        pt.x = clientX;
        pt.y = clientY;
        const mapped = pt.matrixTransform(ctm.inverse());
        return { x: mapped.x, y: mapped.y };
      }
    }
    const rect = svg.getBoundingClientRect();
    const vb =
      svg.viewBox && svg.viewBox.baseVal
        ? svg.viewBox.baseVal
        : { x: 0, y: 0, width: rect.width, height: rect.height };
    if (!rect.width || !rect.height) return { x: 0, y: 0 };
    return {
      x: vb.x + ((clientX - rect.left) / rect.width) * vb.width,
      y: vb.y + ((clientY - rect.top) / rect.height) * vb.height
    };
  }

  function resolveEl(targetOrId) {
    if (!targetOrId) return null;
    if (typeof targetOrId === 'string') return byId(targetOrId);
    return targetOrId;
  }

  /**
   * Update visual speaking indicator on a speak button with lesson-specific attrs/classes.
   * @param {HTMLElement|string} targetOrId
   * @param {boolean} isSpeaking
   * @param {object} [opts]
   */
  function setSpeakingIndicator(targetOrId, isSpeaking, opts) {
    const btn = resolveEl(targetOrId);
    if (!btn) return;
    const cfg = opts && typeof opts === 'object' ? opts : {};
    const active = Boolean(isSpeaking);
    const useAttrs = cfg.useAttributes !== false;
    const useAriaBusy = cfg.useAriaBusy !== undefined ? Boolean(cfg.useAriaBusy) : useAttrs;
    const useDataSpeaking = cfg.useDataSpeaking !== undefined ? Boolean(cfg.useDataSpeaking) : useAttrs;

    if (useAriaBusy) {
      btn.setAttribute('aria-busy', String(active));
    }
    if (useDataSpeaking) {
      btn.setAttribute('data-speaking', String(active));
    }
    if (cfg.activeClass) {
      btn.classList.toggle(cfg.activeClass, active);
    }
    if (active && cfg.clearAttentionWhenActive) {
      btn.setAttribute('data-attention', 'false');
    }
  }

  /**
   * Synchronize mute button ARIA state, icon, optional text label, and speaking indicator.
   * @param {object} config
   */
  function syncMuteUI(config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const muteBtn = resolveEl(cfg.muteBtn || cfg.muteBtnId);
    const iconEl = resolveEl(cfg.iconEl || cfg.iconId);
    const labelEl = resolveEl(cfg.labelEl || cfg.labelId);
    const speakBtn = resolveEl(cfg.speakBtn || cfg.speakBtnId);
    const audio = cfg.audio !== undefined ? cfg.audio : global.G1Audio;
    const hasExplicitMuted = typeof cfg.muted === 'boolean';

    if (!muteBtn || (!hasExplicitMuted && !audio)) return;

    const muted = hasExplicitMuted ? cfg.muted : Boolean(audio.isMuted());
    const labels = cfg.labels && typeof cfg.labels === 'object' ? cfg.labels : {};
    const ariaUnmute = labels.unmute || 'تشغيل الصوت';
    const ariaMute = labels.mute || 'كتم الصوت';
    const textMuted = labels.mutedText || 'الصوت مكتوم';
    const textUnmuted = labels.unmutedText || 'كتم';
    const iconSet = cfg.icons || DEFAULT_ICONS;
    const indicatorOpts = cfg.speakIndicatorOpts || {};

    muteBtn.setAttribute('aria-pressed', String(muted));
    muteBtn.setAttribute('aria-label', muted ? ariaUnmute : ariaMute);
    muteBtn.setAttribute('title', muted ? ariaUnmute : ariaMute);

    if (iconEl) {
      iconEl.innerHTML = muted ? iconSet.muted : iconSet.speaker;
    }
    if (labelEl) {
      labelEl.textContent = muted ? textMuted : textUnmuted;
    }
    if (muted) {
      setSpeakingIndicator(speakBtn, false, indicatorOpts);
      if (speakBtn && indicatorOpts.clearAttentionOnMute) {
        speakBtn.setAttribute('data-attention', 'false');
      }
      if (typeof cfg.onMuted === 'function') {
        cfg.onMuted();
      }
    }
  }

  /**
   * Speak text cleanly from a user gesture: unmute if needed, sync mute UI,
   * stop previous/pending speech to avoid overlap, and update speaking indicator.
   * @param {object} config
   * @returns {boolean}
   */
  function speakWithUnmute(config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const text = cfg.text ? String(cfg.text) : '';
    const audio = cfg.audio !== undefined ? cfg.audio : global.G1Audio;
    const onStateChange = typeof cfg.onStateChange === 'function' ? cfg.onStateChange : undefined;
    const onBlocked = typeof cfg.onBlocked === 'function' ? cfg.onBlocked : undefined;
    const canSpeak = typeof cfg.canSpeak === 'function' ? cfg.canSpeak : undefined;
    if (!audio || !text) {
      if (onStateChange) onStateChange(false);
      return false;
    }
    if (typeof audio.isMuted === 'function' && audio.isMuted()) {
      if (typeof audio.setMuted === 'function') audio.setMuted(false);
      if (typeof cfg.syncMuteUI === 'function') cfg.syncMuteUI();
    }
    if (typeof audio.stopSpeech === 'function') {
      audio.stopSpeech();
    }
    if (typeof audio.speakArabic === 'function') {
      return Boolean(
        audio.speakArabic(text, {
          onStateChange,
          onBlocked,
          canSpeak
        })
      );
    }
    return false;
  }

  /**
   * Shared UI speech coordinator binding G1Audio playback with slide-epoch
   * protection, lesson-active guards, mute UI sync, and indicator updates.
   * @param {object} config
   */
  function createSpeechController(config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const getAudio =
      typeof cfg.getAudio === 'function'
        ? cfg.getAudio
        : () => (cfg.audio !== undefined ? cfg.audio : global.G1Audio);
    const isLessonActive =
      typeof cfg.isLessonActive === 'function' ? cfg.isLessonActive : () => true;
    const speakIndicatorOpts = cfg.speakIndicatorOpts || {};
    const onBlocked = typeof cfg.onBlocked === 'function' ? cfg.onBlocked : null;
    let slideEpoch = 0;

    function getSpeakBtn() {
      return resolveEl(cfg.speakBtn || cfg.speakBtnId);
    }

    function setSpeaking(active) {
      const btn = getSpeakBtn();
      if (!btn) return;
      const shouldActivate = Boolean(active) && Boolean(isLessonActive());
      setSpeakingIndicator(btn, shouldActivate, speakIndicatorOpts);
    }

    function setAttention(blocked) {
      const activeBlocked = Boolean(blocked) && Boolean(isLessonActive());
      if (cfg.useAttentionAttr) {
        const btn = getSpeakBtn();
        if (btn) btn.setAttribute('data-attention', String(activeBlocked));
      }
      if (onBlocked) {
        onBlocked(activeBlocked);
      }
    }

    function syncMute() {
      syncMuteUI({
        muteBtn: cfg.muteBtn,
        muteBtnId: cfg.muteBtnId,
        iconEl: cfg.iconEl,
        iconId: cfg.iconId,
        labelEl: cfg.labelEl,
        labelId: cfg.labelId,
        speakBtn: cfg.speakBtn,
        speakBtnId: cfg.speakBtnId,
        audio: getAudio(),
        icons: cfg.icons,
        labels: cfg.labels,
        speakIndicatorOpts,
        onMuted: () => setAttention(false)
      });
    }

    function makeGuardedCallbacks(myEpoch, extraOpts) {
      const ext = extraOpts && typeof extraOpts === 'object' ? extraOpts : {};
      const extState = typeof ext.onStateChange === 'function' ? ext.onStateChange : null;
      const extBlocked = typeof ext.onBlocked === 'function' ? ext.onBlocked : null;
      const valid = () => myEpoch === slideEpoch && Boolean(isLessonActive());
      return {
        canSpeak: valid,
        onStateChange(active) {
          if (!valid()) return;
          setSpeaking(active);
          if (extState) extState(active);
        },
        onBlocked(blocked) {
          if (!valid()) return;
          setAttention(blocked);
          if (extBlocked) extBlocked(blocked);
        }
      };
    }

    function stop() {
      slideEpoch += 1;
      const audio = getAudio();
      if (audio && typeof audio.stopSpeech === 'function') {
        audio.stopSpeech();
      }
      setSpeakingIndicator(getSpeakBtn(), false, speakIndicatorOpts);
      if (cfg.useAttentionAttr) {
        const btn = getSpeakBtn();
        if (btn) btn.setAttribute('data-attention', 'false');
      }
      if (onBlocked) onBlocked(false);
    }

    function speakNow(text, opts) {
      const audio = getAudio();
      if (!audio || !text || !isLessonActive()) {
        setSpeaking(false);
        return false;
      }
      setAttention(false);
      const myEpoch = slideEpoch;
      const guarded = makeGuardedCallbacks(myEpoch, opts);
      return Boolean(
        audio.speakArabic(text, Object.assign({}, opts || {}, guarded))
      );
    }

    function speakAuto(text, opts) {
      const audio = getAudio();
      if (!audio || !text || !isLessonActive()) {
        setSpeaking(false);
        return false;
      }
      const myEpoch = slideEpoch;
      const guarded = makeGuardedCallbacks(myEpoch, opts);
      if (typeof audio.isMuted === 'function' && audio.isMuted()) {
        setSpeaking(false);
        return false;
      }
      return Boolean(
        audio.speakPromptOnOpen(text, Object.assign({}, opts || {}, guarded))
      );
    }

    function speakFromGesture(text, opts) {
      const audio = getAudio();
      if (!audio || !text || !isLessonActive()) {
        setSpeaking(false);
        return false;
      }
      setAttention(false);
      const myEpoch = slideEpoch;
      const guarded = makeGuardedCallbacks(myEpoch, opts);
      return speakWithUnmute({
        text,
        audio,
        syncMuteUI: syncMute,
        canSpeak: guarded.canSpeak,
        onStateChange: guarded.onStateChange,
        onBlocked: guarded.onBlocked
      });
    }

    function toggleMute() {
      const audio = getAudio();
      if (!audio || typeof audio.toggleMuted !== 'function') return false;
      const mutedNow = audio.toggleMuted();
      syncMute();
      return mutedNow;
    }

    return {
      advanceSlide() {
        stop();
        return slideEpoch;
      },
      setSpeaking,
      setAttention,
      syncMuteUI: syncMute,
      speakNow,
      speakAuto,
      speakFromGesture,
      toggleMute,
      stop
    };
  }

  function hasOpenModalDialog() {
    if (document.querySelector('dialog[open]')) return true;
    const modals = document.querySelectorAll('[role="dialog"], [aria-modal="true"]');
    for (let i = 0; i < modals.length; i += 1) {
      const el = modals[i];
      if (!el || el.hidden || el.getAttribute('aria-hidden') === 'true') continue;
      if (typeof el.closest === 'function' && el.closest('[hidden]')) continue;
      if (typeof global.getComputedStyle === 'function') {
        const cs = global.getComputedStyle(el);
        if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) continue;
      }
      return true;
    }
    return false;
  }

  function shouldIgnoreEscape(ev) {
    if (!ev || ev.defaultPrevented || hasOpenModalDialog()) return true;
    const target = ev.target && ev.target.nodeType === 1 ? ev.target : null;
    if (target) {
      const tag = target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
        return true;
      }
      if (typeof target.closest === 'function' && target.closest('[data-capture-escape="true"], [aria-expanded="true"]')) {
        return true;
      }
    }
    if (document.querySelector('[data-capture-escape="true"], [data-dragging="true"]')) {
      return true;
    }
    return false;
  }

  global.G1EngineChrome = {
    byId,
    ICONS: DEFAULT_ICONS,
    getIcons,
    getSvgPoint,
    setSpeakingIndicator,
    syncMuteUI,
    speakWithUnmute,
    createSpeechController,
    hasOpenModalDialog,
    shouldIgnoreEscape
  };
})(window);
