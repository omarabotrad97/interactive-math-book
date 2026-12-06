/* ==========================================================================
   Shared Grade 1 Feedback Presenter & Attribute Animation Helper (Step C2)
   - Preserves lesson-specific feedback contracts explicitly:
     * L1: animatePop=true ('data-pop'), strictSpeak=true (speak===true),
           updateSpeakText=true (updates currentSpeakText on spoken feedback)
     * L2/L3: animatePop=false (no data-pop), strictSpeak=false,
              updateSpeakText=false (preserves question prompt for Speak button)
     * L3 calls presenter.reset() on screen transition; L1/L2 keep slide-owned timing.
   ========================================================================== */

(function attachG1FeedbackPresenter(global) {
  'use strict';

  function resolveEl(elOrId) {
    if (!elOrId) return null;
    if (typeof elOrId === 'string') {
      if (global.G1EngineChrome && typeof global.G1EngineChrome.byId === 'function') {
        return global.G1EngineChrome.byId(elOrId);
      }
      return typeof document !== 'undefined' ? document.getElementById(elOrId) : null;
    }
    return elOrId;
  }

  /**
   * Re-trigger a CSS keyframe transition driven by an idle -> play attribute.
   * @param {HTMLElement|null} el
   * @param {string} attr
   */
  function triggerAttrAnim(el, attr) {
    if (!el || !attr) return;
    el.setAttribute(attr, 'idle');
    void el.getBoundingClientRect();
    el.setAttribute(attr, 'play');
  }

  /**
   * Create a presenter managing feedback tone, message text, icon SVG,
   * optional pop animation, and configurable speech hooks.
   * @param {object} [config]
   */
  function createPresenter(config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const defaultIcons =
      global.G1EngineChrome && global.G1EngineChrome.ICONS
        ? global.G1EngineChrome.ICONS
        : { success: '', hint: '' };
    const icons = cfg.icons || defaultIcons;
    const animatePop = Boolean(cfg.animatePop);
    const popAttr = cfg.popAttr || 'data-pop';
    const popTones = Array.isArray(cfg.popTones) ? cfg.popTones : ['hint', 'correct'];
    const strictSpeak = Boolean(cfg.strictSpeak);
    const updateSpeakText = Boolean(cfg.updateSpeakText);
    const defaultTone = cfg.defaultTone || 'idle';

    function getRefs() {
      return {
        feedbackEl: resolveEl(cfg.feedbackEl || cfg.feedbackId),
        textEl: resolveEl(cfg.textEl || cfg.textId),
        iconEl: resolveEl(cfg.iconEl || cfg.iconId)
      };
    }

    /**
     * Reset feedback DOM to idle without triggering pop animation or speech.
     * @returns {boolean}
     */
    function reset() {
      const { feedbackEl, textEl, iconEl } = getRefs();
      if (!feedbackEl) return false;
      feedbackEl.setAttribute('data-tone', defaultTone);
      if (animatePop) {
        feedbackEl.setAttribute(popAttr, 'idle');
      }
      if (textEl) textEl.textContent = '';
      if (iconEl) iconEl.innerHTML = '';
      return true;
    }

    /**
     * Present a feedback state and optionally speak it according to lesson rules.
     * @param {string} tone
     * @param {string} [message]
     * @param {object} [feedbackOpts]
     * @returns {boolean}
     */
    function setFeedback(tone, message, feedbackOpts) {
      const { feedbackEl, textEl, iconEl } = getRefs();
      if (!feedbackEl) return false;
      const resolvedTone = tone || defaultTone;
      const text = message || '';

      feedbackEl.setAttribute('data-tone', resolvedTone);
      if (textEl) textEl.textContent = text;
      if (iconEl) {
        if (resolvedTone === 'correct') {
          iconEl.innerHTML = icons.success || '';
        } else if (resolvedTone === 'hint') {
          iconEl.innerHTML = icons.hint || '';
        } else {
          iconEl.innerHTML = '';
        }
      }

      if (animatePop) {
        if (popTones.indexOf(resolvedTone) !== -1) {
          triggerAttrAnim(feedbackEl, popAttr);
        } else {
          feedbackEl.setAttribute(popAttr, 'idle');
        }
      }

      const opts = feedbackOpts && typeof feedbackOpts === 'object' ? feedbackOpts : null;
      const shouldSpeak = strictSpeak
        ? Boolean(opts && opts.speak === true)
        : Boolean(opts && opts.speak);
      if (shouldSpeak && text) {
        if (updateSpeakText && typeof cfg.onUpdateSpeakText === 'function') {
          cfg.onUpdateSpeakText(text);
        }
        if (typeof cfg.onSpeak === 'function') {
          cfg.onSpeak(text, opts);
        }
      }
      return true;
    }

    return {
      setFeedback,
      present: setFeedback,
      reset
    };
  }

  global.G1FeedbackPresenter = {
    __isSharedService: true,
    triggerAttrAnim,
    createPresenter
  };
})(window);
