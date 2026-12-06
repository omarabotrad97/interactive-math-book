/* ==========================================================================
   Shared Grade 1 Topbar Progress & Navigation Sync (Step C1)
   - Supports two explicit progress calculation modes without altering formulas:
     * 'positional' (L1: 12% min width, currentIndex + partial slide progress)
     * 'completion' (L2/L3: completedCount / total, 6% floor when > 0 done)
   - Preserves identical DOM updates, ARIA attributes, <bdi dir="ltr"> badges,
     prev/next disabled states, and optional single-slide navWrap hiding.
   ========================================================================== */

(function attachG1TopbarSync(global) {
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
   * Compute normalized topbar progress, ARIA text, badge HTML, and nav flags.
   * @param {object} [opts]
   * @returns {object}
   */
  function computeProgressState(opts) {
    const cfg = opts && typeof opts === 'object' ? opts : {};
    const mode = cfg.mode === 'positional' ? 'positional' : 'completion';
    const total = Math.max(1, Number(cfg.total) || 1);
    const rawIdx = Number(cfg.currentIndex);
    const currentIndex = Number.isFinite(rawIdx)
      ? Math.max(0, Math.min(total - 1, Math.trunc(rawIdx)))
      : 0;

    let pct = 0;
    let widthPct = 0;
    let valueNow = '0';
    let valueText = '';

    if (mode === 'positional') {
      const slideDone = Boolean(cfg.slideDone);
      const minWidthPct = typeof cfg.minWidthPct === 'number' ? cfg.minWidthPct : 12;
      const singleFallback =
        typeof cfg.singleSlideFallbackPct === 'number' ? cfg.singleSlideFallbackPct : 45;
      const rawPct =
        total === 1
          ? slideDone
            ? 100
            : singleFallback
          : Math.round(((currentIndex + (slideDone ? 1 : 0.4)) / total) * 100);
      pct = Math.min(100, Math.max(0, rawPct));
      widthPct = Math.min(100, Math.max(minWidthPct, pct));
      valueNow = String(pct);
      valueText =
        typeof cfg.formatValueText === 'function'
          ? String(cfg.formatValueText({ mode, currentIndex, total, pct, slideDone }))
          : 'الشريحة ' + (currentIndex + 1) + ' من ' + total;
    } else {
      const rawCompleted = Number(cfg.completedCount);
      const completedCount = Number.isFinite(rawCompleted) ? Math.max(0, Math.trunc(rawCompleted)) : 0;
      const minWidthPct = typeof cfg.minWidthPct === 'number' ? cfg.minWidthPct : 6;
      const rawPct = Math.round((completedCount / total) * 100);
      const unclampedPct = Math.max(0, rawPct);
      pct =
        typeof cfg.maxPct === 'number'
          ? Math.min(cfg.maxPct, unclampedPct)
          : unclampedPct;
      const rawWidth = Math.max(pct, completedCount > 0 ? minWidthPct : 0);
      widthPct =
        typeof cfg.maxPct === 'number'
          ? Math.min(cfg.maxPct, rawWidth)
          : rawWidth;
      valueNow = String(pct);
      valueText =
        typeof cfg.formatValueText === 'function'
          ? String(cfg.formatValueText({ mode, currentIndex, total, pct, completedCount }))
          : 'أنجزت ' + completedCount + ' من ' + total + ' شاشة';
    }

    return {
      mode,
      total,
      currentIndex,
      pct,
      widthPct,
      valueNow,
      valueText,
      badgeHtml: '<bdi dir="ltr">' + (currentIndex + 1) + ' / ' + total + '</bdi>',
      hideNavWrap: total <= 1,
      prevDisabled: currentIndex <= 0,
      nextDisabled: currentIndex >= total - 1
    };
  }

  /**
   * Synchronize a lesson topbar's progress fill, ARIA attributes, badge, and nav buttons.
   * @param {object} [config]
   * @returns {object}
   */
  function sync(config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const state = computeProgressState(cfg);

    const fill = resolveEl(cfg.fill || cfg.fillId);
    const track = resolveEl(cfg.track || cfg.trackId);
    const badge = resolveEl(cfg.badge || cfg.badgeId);
    const navWrap = resolveEl(cfg.navWrap || cfg.navWrapId);
    const prevBtn = resolveEl(cfg.prevBtn || cfg.prevBtnId);
    const nextBtn = resolveEl(cfg.nextBtn || cfg.nextBtnId);

    if (fill) {
      fill.style.width = state.widthPct + '%';
    }
    if (track) {
      track.setAttribute('aria-valuenow', state.valueNow);
      track.setAttribute('aria-valuetext', state.valueText);
    }
    if (badge) {
      badge.innerHTML = state.badgeHtml;
    }
    if (navWrap) {
      navWrap.hidden = state.hideNavWrap;
    }
    if (prevBtn) {
      prevBtn.disabled = state.prevDisabled;
    }
    if (nextBtn) {
      nextBtn.disabled = state.nextDisabled;
    }

    return state;
  }

  /**
   * Create a bound topbar controller for a lesson container.
   * @param {object} [baseConfig]
   */
  function createController(baseConfig) {
    const base = baseConfig && typeof baseConfig === 'object' ? Object.assign({}, baseConfig) : {};
    return {
      computeProgressState(runtimeOpts) {
        return computeProgressState(Object.assign({}, base, runtimeOpts || {}));
      },
      sync(runtimeOpts) {
        return sync(Object.assign({}, base, runtimeOpts || {}));
      }
    };
  }

  global.G1TopbarSync = {
    __isSharedService: true,
    computeProgressState,
    sync,
    createController
  };
})(window);
