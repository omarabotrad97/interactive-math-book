/* ==========================================================================
   Shared Grade 1 DigitTracer Feedback & Contract Helpers (Step B2)
   - Extracted from Lesson 3 Step A2 contract fixes into reusable helpers.
   - Customizable per activity via options so lessons keep distinct feedback flows.
   ========================================================================== */

(function attachG1DigitTracerHelpers(global) {
  'use strict';

  /**
   * Determine whether a DigitTracer stroke update contains actual ink.
   * Supports the real `{ hasInk, strokeCount }` contract safely.
   * @param {object|number} strokeInfo
   * @returns {boolean}
   */
  function hasTracerInk(strokeInfo) {
    if (strokeInfo && typeof strokeInfo === 'object') {
      return Boolean(strokeInfo.hasInk);
    }
    return typeof strokeInfo === 'number' ? strokeInfo > 0 : false;
  }

  /**
   * Read tracer assistance status via `getUsedHelp()` first, then `res.usedHelp`.
   * @param {object|null} tracer
   * @param {object|null} res
   * @returns {boolean}
   */
  function didTracerUseHelp(tracer, res) {
    if (tracer && typeof tracer.getUsedHelp === 'function' && tracer.getUsedHelp()) {
      return true;
    }
    return Boolean(res && typeof res === 'object' && res.usedHelp);
  }

  /**
   * Resolve a valid child-friendly Arabic message from DigitTracer evaluate() results.
   * Guards against undefined, null, empty strings, or non-Arabic technical strings.
   * @param {object|null} res
   * @param {number|string} digit
   * @param {string} [tier]
   * @param {object} [opts]
   * @returns {string}
   */
  function resolveTracerFeedback(res, digit, tier, opts) {
    const raw = res && typeof res.message === 'string' ? res.message.trim() : '';
    const isInvalid = !raw || raw === 'undefined' || raw === 'null' || !/[\u0600-\u06FF]/.test(raw);
    if (!isInvalid) return raw;
    const cfg = opts && typeof opts === 'object' ? opts : {};
    if (typeof cfg.fallbackFeedback === 'string' && cfg.fallbackFeedback.trim()) {
      return cfg.fallbackFeedback;
    }
    const label = digit !== undefined && digit !== null ? digit : '';
    if (tier === 'independent') {
      return 'اكتب العدد ' + label + ' بوضوح بين السطر العلوي والسطر السفلي.';
    }
    return 'ابدأ من النقطة الزرقاء واتبع مسار العدد ' + label + ' بوضوح.';
  }

  function resolveRetryPrompt(reason, digit, tier, cfg) {
    if (cfg.retryPrompts && typeof cfg.retryPrompts[reason] === 'string') {
      return cfg.retryPrompts[reason];
    }
    if (typeof cfg.retryPrompt === 'string') {
      return cfg.retryPrompt;
    }
    const num = Number(digit);
    if (reason === 'too_short') {
      return 'مرّر قلمك على طول مسار العدد ' + digit + ' دون توقف مبكر.';
    }
    if (reason === 'too_small') {
      return 'اكتب العدد ' + digit + ' بحجم واضح بين السطرين العلوي والسفلي.';
    }
    if (reason === 'wrong_start') {
      return 'ابدأ من النقطة الزرقاء واتبع اتجاه السهم للعدد ' + digit + '.';
    }
    if (reason === 'missing_stroke') {
      if (num === 4) return 'تذكّر رسم جزئي العدد 4: الخط المائل ثم الخط العمودي.';
      if (num === 5) return 'تذكّر رسم جزئي العدد 5: الشرطة العلوية ثم جسم العدد.';
      return 'تذكّر إكمال جميع أجزاء العدد ' + digit + '.';
    }
    if (reason === 'off_track') {
      return tier === 'independent'
        ? 'أعد كتابة العدد ' + digit + ' بهدوء داخل الإطار.'
        : 'شاهد الحركة ثم تتبّع المسار المنقّط للعدد ' + digit + '.';
    }
    if (reason === 'incomplete') {
      return 'أكمل مسار العدد ' + digit + ' كاملًا حتى النهاية.';
    }
    return tier === 'independent'
      ? 'أعد كتابة العدد ' + digit + ' بوضوح ثم اضغط «تحقّق من الكتابة».'
      : 'ابدأ من النقطة الزرقاء وتتبّع الخط المنقّط.';
  }

  /**
   * Apply differentiated pedagogical guidance for each real DigitTracer failure reason.
   * Customizable via options so different lessons retain their own feedback flow.
   * @param {object} ctx
   * @param {object} tracer
   * @param {object|null} res
   * @param {object} [opts]
   */
  function handleTracerFailure(ctx, tracer, res, opts) {
    const cfg = opts && typeof opts === 'object' ? opts : {};
    const digit = cfg.digit;
    const tier = cfg.tier || 'guided';
    const reason = res && typeof res.reason === 'string' ? res.reason : '';
    const message = resolveTracerFeedback(res, digit, tier, cfg);
    const retryPrompt = resolveRetryPrompt(reason, digit, tier, cfg);
    const showModelOn = cfg.showModelOn && typeof cfg.showModelOn === 'object' ? cfg.showModelOn : {};
    const playDemoOn = cfg.playDemoOn && typeof cfg.playDemoOn === 'object' ? cfg.playDemoOn : {};

    if (cfg.playCue !== false && ctx && typeof ctx.playHint === 'function') {
      ctx.playHint();
    }

    const shouldPlayDemo =
      reason in playDemoOn
        ? Boolean(playDemoOn[reason])
        : reason === 'too_short' || reason === 'wrong_start' || reason === 'incomplete';
    const shouldShowModel =
      reason in showModelOn
        ? Boolean(showModelOn[reason])
        : reason !== 'too_short' && reason !== 'wrong_start';

    if (shouldShowModel && tracer && typeof tracer.showComparisonModel === 'function') {
      tracer.showComparisonModel();
    }
    if (shouldPlayDemo && tracer && typeof tracer.playDemo === 'function') {
      tracer.playDemo();
    }

    const speakFb = cfg.speakFeedback !== undefined ? Boolean(cfg.speakFeedback) : true;
    if (ctx && typeof ctx.setFeedback === 'function') {
      ctx.setFeedback('hint', message, { speak: speakFb });
    }
    if (ctx && typeof ctx.setPrimaryAction === 'function') {
      ctx.setPrimaryAction({
        mode: 'retry',
        label: cfg.retryLabel || 'حاول مجددًا',
        disabled: false,
        onClick: () => {
          if (tracer && typeof tracer.clear === 'function') tracer.clear();
          const demoOnRetry =
            typeof cfg.playDemoOnRetry === 'boolean'
              ? cfg.playDemoOnRetry
              : reason === 'off_track' && tier !== 'independent';
          if (demoOnRetry && tracer && typeof tracer.playDemo === 'function') {
            tracer.playDemo();
          }
          if (cfg.resetFeedbackOnRetry !== false && typeof ctx.setFeedback === 'function') {
            ctx.setFeedback('idle', retryPrompt);
          }
          if (typeof cfg.onResetCheck === 'function') {
            cfg.onResetCheck();
          }
          if (typeof cfg.onRetry === 'function') {
            cfg.onRetry(reason);
          }
        }
      });
    }
  }

  global.G1DigitTracerHelpers = {
    hasTracerInk,
    didTracerUseHelp,
    resolveTracerFeedback,
    handleTracerFailure
  };
})(window);
