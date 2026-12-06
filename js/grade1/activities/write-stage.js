/* ==========================================================================
   Shared Grade 1 Activity Module: Writing Stage Controller (G1DigitTracer)
   - Wraps G1DigitTracer.mount, ink-gated primary CTA sync, evaluation,
     diagnostic error handling, help usage tracking, and idempotent cleanup.
   - Zero modification to G1DigitTracer evaluation algorithms or visuals.
   ========================================================================== */

(function attachG1WriteStage(global) {
  function tracerHelpers() {
    return global.G1DigitTracerHelpers;
  }

  function hasInk(strokeInfo) {
    const H = tracerHelpers();
    if (H && typeof H.hasTracerInk === 'function') return H.hasTracerInk(strokeInfo);
    return Boolean(strokeInfo && typeof strokeInfo === 'object' ? strokeInfo.hasInk : strokeInfo > 0);
  }

  function didUseHelp(tracer, res) {
    const H = tracerHelpers();
    if (H && typeof H.didTracerUseHelp === 'function') return H.didTracerUseHelp(tracer, res);
    if (tracer && typeof tracer.getUsedHelp === 'function' && tracer.getUsedHelp()) return true;
    return Boolean(res && typeof res === 'object' && res.usedHelp);
  }

  /**
   * Mount a managed G1DigitTracer writing stage controller wired cleanly to engine ctx.
   * @param {HTMLElement} mountEl
   * @param {object} ctx
   * @param {object} cfg
   * @returns {{ evaluate: () => any, cleanup: () => void, getTracer: () => any }}
   */
  function mountController(mountEl, ctx, cfg) {
    const opts = cfg && typeof cfg === 'object' ? cfg : {};
    const digitStr = String(opts.digit !== undefined ? opts.digit : '0');
    const primaryMode = opts.primaryMode || 'check';
    const primaryLabel = opts.primaryLabel || 'تحقّق';
    let cleaned = false;
    let done = Boolean(opts.solved);
    let tracer = null;

    function isSolved() {
      if (done) return true;
      return typeof opts.isSolved === 'function' ? Boolean(opts.isSolved()) : false;
    }

    function syncPrimaryButton(disabled) {
      if (cleaned || isSolved() || typeof ctx.setPrimaryAction !== 'function') return;
      ctx.setPrimaryAction({
        mode: primaryMode,
        label: primaryLabel,
        disabled: Boolean(disabled),
        onClick: evaluate
      });
    }

    function evaluate() {
      if (cleaned || isSolved() || !tracer) return { ok: false, reason: 'disposed' };
      const res = tracer.evaluate();
      if (!res || !res.ok) {
        const msg =
          (res && res.message) ||
          opts.fallbackErrorMessage ||
          'مرّر قلمك بوضوح على مسار العدد ثم اضغط تحقّق.';
        if (typeof ctx.playHint === 'function') ctx.playHint();
        if (typeof ctx.setFeedback === 'function') ctx.setFeedback('error', msg);
        if (typeof ctx.speakNow === 'function') ctx.speakNow(msg);
        if (typeof opts.onFail === 'function') opts.onFail(res, msg);
        return res || { ok: false, message: msg };
      }
      done = true;
      const usedHelp = didUseHelp(tracer, res);
      if (typeof opts.onPass === 'function') {
        opts.onPass(res, usedHelp);
      }
      return res;
    }

    if (mountEl && global.G1DigitTracer && typeof global.G1DigitTracer.mount === 'function') {
      tracer = global.G1DigitTracer.mount(mountEl, {
        value: digitStr,
        tier: opts.tier || 'faded',
        label: String(opts.label !== undefined ? opts.label : digitStr),
        title: opts.title,
        timers: opts.timers,
        onHelpToggle: opts.onHelpToggle,
        onStrokeChange(strokeInfo) {
          syncPrimaryButton(!hasInk(strokeInfo));
          if (typeof opts.onStroke === 'function') opts.onStroke(strokeInfo);
        }
      });
    }

    if (!isSolved() && opts.idleMessage && typeof ctx.setFeedback === 'function') {
      ctx.setFeedback('idle', opts.idleMessage);
    }
    if (!isSolved()) {
      syncPrimaryButton(true);
    }

    function cleanup() {
      if (cleaned) return;
      cleaned = true;
      if (tracer && typeof tracer.cleanup === 'function') {
        tracer.cleanup();
      }
      tracer = null;
    }

    if (opts.timers && typeof opts.timers.addCleanup === 'function') {
      opts.timers.addCleanup(cleanup);
    }

    return {
      evaluate,
      cleanup,
      getTracer: () => tracer
    };
  }

  global.G1WriteStage = {
    hasInk,
    didUseHelp,
    mountController
  };
})(window);
