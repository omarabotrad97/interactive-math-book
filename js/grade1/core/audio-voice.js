/* ==========================================================================
   Shared Optional Audio & Automatic Arabic Read-Aloud Service — Grade 1
   - Framework/lesson-agnostic singleton speech & Web Audio feedback service.
   - Automatically speaks slide prompts (with Safari/Chrome autoplay-unlock
     resilience) and feedback cues without overlapping or leaking across slides.
   - Respects saved mute state cleanly across all Grade 1 lessons.
   - Zero harsh error buzzers: gentle warm chimes & cues using Web Audio API.
   ========================================================================== */

(function attachG1Audio(global) {
  'use strict';

  if (global.G1Audio && global.G1Audio.__isSharedService) {
    return;
  }

  const MUTE_KEY = 'g1_position_muted_v1';
  const AUDIO_ROLES = new Set(['speak', 'mute', 'nav', 'action', 'interactive', 'skip']);
  const INTERACTIVE_FALLBACK_SELECTOR =
    'button, a[href], input, textarea, select, summary, [role="button"], [role="option"], [role="radio"], [role="checkbox"], [role="switch"], [role="menuitem"], [role="slider"], [role="tab"], [role="application"], [tabindex]:not([tabindex="-1"])';
  const NON_UNLOCK_KEYS = new Set([
    'Tab',
    'Shift',
    'Control',
    'Alt',
    'Meta',
    'CapsLock',
    'Escape',
    'ArrowLeft',
    'ArrowRight',
    'ArrowUp',
    'ArrowDown',
    'Home',
    'End',
    'PageUp',
    'PageDown'
  ]);

  let audioCtx = null;
  let muted = false;
  let speechSession = 0;
  let activeUtterance = null;
  let activeStateCb = null;
  let activeBlockedCb = null;
  let voicesWaitTimer = null;
  let activeVoicesFinish = null;
  let autoplayWatchdog = null;
  let pendingAutoText = '';
  let pendingStateCb = null;
  let pendingBlockedCb = null;
  let pendingCanSpeakCb = null;
  let unlockListenerAttached = false;
  const registeredControls = [];

  try {
    muted = global.localStorage.getItem(MUTE_KEY) === 'true';
  } catch (_) {
    muted = false;
  }

  function isMuted() {
    return muted;
  }

  function isSpeaking() {
    return Boolean(
      activeUtterance ||
        (global.speechSynthesis && (global.speechSynthesis.speaking || global.speechSynthesis.pending))
    );
  }

  function clearVoicesListener() {
    if (voicesWaitTimer) {
      global.clearTimeout(voicesWaitTimer);
      voicesWaitTimer = null;
    }
    if (activeVoicesFinish && global.speechSynthesis && typeof global.speechSynthesis.removeEventListener === 'function') {
      try {
        global.speechSynthesis.removeEventListener('voiceschanged', activeVoicesFinish);
      } catch (_) {
        /* Ignore browser speech errors */
      }
    }
    activeVoicesFinish = null;
  }

  function clearPendingAuto() {
    pendingAutoText = '';
    pendingStateCb = null;
    pendingBlockedCb = null;
    pendingCanSpeakCb = null;
    clearVoicesListener();
    if (autoplayWatchdog) {
      global.clearTimeout(autoplayWatchdog);
      autoplayWatchdog = null;
    }
  }

  function notifyInactiveCallbacks() {
    const stateCb = activeStateCb;
    const blockedCb = activeBlockedCb;
    activeStateCb = null;
    activeBlockedCb = null;
    if (typeof stateCb === 'function') {
      try {
        stateCb(false);
      } catch (_) {
        /* Ignore callback errors */
      }
    }
    if (typeof blockedCb === 'function') {
      try {
        blockedCb(false);
      } catch (_) {
        /* Ignore callback errors */
      }
    }
  }

  function stopSpeech() {
    speechSession += 1;
    clearPendingAuto();
    activeUtterance = null;
    notifyInactiveCallbacks();
    try {
      if (global.speechSynthesis) {
        global.speechSynthesis.cancel();
      }
    } catch (_) {
      /* Ignore browser speech errors */
    }
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    if (muted) {
      stopSpeech();
    }
    try {
      global.localStorage.setItem(MUTE_KEY, String(muted));
    } catch (_) {
      /* Ignore storage errors in restricted contexts */
    }
    return muted;
  }

  function toggleMuted() {
    return setMuted(!muted);
  }

  function filterArabicVoicesLocal() {
    try {
      if (!global.speechSynthesis || typeof global.speechSynthesis.getVoices !== 'function') {
        return [];
      }
      const voices = global.speechSynthesis.getVoices() || [];
      return voices.filter(
        (v) =>
          v &&
          ((v.lang && /^(?:ar(?:[-_]|$)|ara\b)/i.test(v.lang)) ||
            (v.name && /arabic|العربية/i.test(v.name)))
      );
    } catch (_) {
      return [];
    }
  }

  function selectNaturalArabicVoice(arVoices) {
    if (!Array.isArray(arVoices) || !arVoices.length) return null;
    return (
      arVoices.find((v) => /natural|online|google/i.test(v.name) && /^ar[-_](JO|SA)/i.test(v.lang)) ||
      arVoices.find((v) => /^ar[-_]JO/i.test(v.lang)) ||
      arVoices.find((v) => /^ar[-_]SA/i.test(v.lang)) ||
      arVoices.find((v) => /natural|online|google/i.test(v.name)) ||
      arVoices[0]
    );
  }

  function pickArabicVoice() {
    if (typeof global.pickArabicVoice === 'function') {
      return global.pickArabicVoice({ preferNatural: true });
    }
    const arVoices =
      typeof global.getArabicVoices === 'function'
        ? global.getArabicVoices()
        : filterArabicVoicesLocal();
    return selectNaturalArabicVoice(arVoices);
  }

  function whenVoicesReady(callback) {
    if (!global.speechSynthesis || typeof global.speechSynthesis.getVoices !== 'function') {
      callback();
      return;
    }
    const existing = global.speechSynthesis.getVoices() || [];
    if (existing.length > 0) {
      callback();
      return;
    }

    clearVoicesListener();
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearVoicesListener();
      callback();
    };
    activeVoicesFinish = finish;

    try {
      global.speechSynthesis.addEventListener('voiceschanged', finish, { once: true });
    } catch (_) {
      /* Older Safari fallback handled by timeout */
    }
    voicesWaitTimer = global.setTimeout(finish, 220);
  }

  function normalizeRole(role) {
    const clean = typeof role === 'string' ? role.trim().toLowerCase() : '';
    return AUDIO_ROLES.has(clean) ? clean : 'interactive';
  }

  function registerControl(selector, role) {
    const cleanSelector = typeof selector === 'string' ? selector.trim() : '';
    if (!cleanSelector) return () => {};
    const cleanRole = normalizeRole(role);
    const existing = registeredControls.find((item) => item.selector === cleanSelector);
    if (existing) {
      existing.role = cleanRole;
    } else {
      registeredControls.push({ selector: cleanSelector, role: cleanRole });
    }
    return function unregister() {
      unregisterControl(cleanSelector);
    };
  }

  function unregisterControl(selector) {
    const cleanSelector = typeof selector === 'string' ? selector.trim() : '';
    if (!cleanSelector) return false;
    const idx = registeredControls.findIndex((item) => item.selector === cleanSelector);
    if (idx === -1) return false;
    registeredControls.splice(idx, 1);
    return true;
  }

  function getRegisteredControls() {
    return registeredControls.map((item) => ({ selector: item.selector, role: item.role }));
  }

  function registerUnlockSkipSelector(selector) {
    return registerControl(selector, 'interactive');
  }

  function resolveElementNode(target) {
    if (!target) return null;
    if (target.nodeType === 1 && typeof target.closest === 'function') return target;
    if (target.parentElement && typeof target.parentElement.closest === 'function') {
      return target.parentElement;
    }
    return null;
  }

  function safeClosest(el, selector) {
    if (!el || !selector || typeof el.closest !== 'function') return null;
    try {
      return el.closest(selector);
    } catch (_) {
      return null;
    }
  }

  function classifyTarget(rawTarget) {
    const el = resolveElementNode(rawTarget);
    if (!el) {
      return { skipAutoplayUnlock: false, role: null, reason: 'none' };
    }

    const explicitAttrEl = safeClosest(el, '[data-audio-unlock], [data-audio-role]');
    const explicitUnlock = explicitAttrEl ? explicitAttrEl.getAttribute('data-audio-unlock') : null;
    if (explicitUnlock === 'allow' && !explicitAttrEl.hasAttribute('data-audio-role')) {
      return { skipAutoplayUnlock: false, role: null, reason: 'explicit-allow' };
    }

    for (let i = 0; i < registeredControls.length; i += 1) {
      const reg = registeredControls[i];
      const matched = safeClosest(el, reg.selector);
      if (matched) {
        if (explicitAttrEl && explicitUnlock === 'allow' && matched.contains(explicitAttrEl) && matched !== explicitAttrEl) {
          return { skipAutoplayUnlock: false, role: null, reason: 'explicit-allow' };
        }
        return { skipAutoplayUnlock: true, role: reg.role, reason: 'registered' };
      }
    }

    if (explicitAttrEl) {
      if (explicitUnlock === 'skip') {
        const roleAttr = explicitAttrEl.getAttribute('data-audio-role');
        return {
          skipAutoplayUnlock: true,
          role: roleAttr ? normalizeRole(roleAttr) : 'skip',
          reason: 'data-audio-unlock'
        };
      }
      const roleAttr = explicitAttrEl.getAttribute('data-audio-role');
      if (roleAttr) {
        return {
          skipAutoplayUnlock: true,
          role: normalizeRole(roleAttr),
          reason: 'data-audio-role'
        };
      }
    }

    if (safeClosest(el, INTERACTIVE_FALLBACK_SELECTOR)) {
      return { skipAutoplayUnlock: true, role: 'interactive', reason: 'accessible-control' };
    }

    return { skipAutoplayUnlock: false, role: null, reason: 'surface' };
  }

  function attachAutoplayUnlock() {
    if (unlockListenerAttached || !global.document) return;
    unlockListenerAttached = true;

    const handleFirstGesture = (ev) => {
      if (!pendingAutoText) {
        return;
      }
      if (ev && ev.type === 'keydown' && NON_UNLOCK_KEYS.has(ev.key)) {
        return;
      }

      const info = classifyTarget(ev && ev.target);
      if (info.skipAutoplayUnlock) {
        clearPendingAuto();
        return;
      }

      const textToSpeak = pendingAutoText;
      const stateCb = pendingStateCb;
      const blockedCb = pendingBlockedCb;
      const canSpeakCb = pendingCanSpeakCb;
      clearPendingAuto();

      if (muted || (canSpeakCb && !canSpeakCb())) {
        return;
      }
      speakArabic(textToSpeak, {
        onStateChange: stateCb,
        onBlocked: blockedCb,
        canSpeak: canSpeakCb
      });
    };

    global.document.addEventListener('pointerdown', handleFirstGesture, { capture: true, passive: true });
    global.document.addEventListener('keydown', handleFirstGesture, { capture: true });
  }

  function normalizeArabicSpeech(rawText) {
    if (typeof global.normalizeArabicSpeech === 'function') {
      return global.normalizeArabicSpeech(rawText);
    }
    return String(rawText || '').replace(/\s{2,}/g, ' ').trim();
  }

  /**
   * Speaks Arabic text synchronously when invoked from a user gesture
   * (mobile Safari & Chrome gesture-safe).
   *
   * @param {string} text
   * @param {object|function} [opts] Either options object or onStateChange callback
   */
  function speakArabic(text, opts) {
    const options = typeof opts === 'function' ? { onStateChange: opts } : opts || {};
    const onStateChange = typeof options.onStateChange === 'function' ? options.onStateChange : null;
    const onBlocked = typeof options.onBlocked === 'function' ? options.onBlocked : null;
    const canSpeak = typeof options.canSpeak === 'function' ? options.canSpeak : null;
    const isAuto = Boolean(options.auto);
    const spokenText = normalizeArabicSpeech(text);

    stopSpeech();

    if (muted || !spokenText || (canSpeak && !canSpeak())) {
      if (onStateChange) onStateChange(false);
      if (onBlocked) onBlocked(false);
      return false;
    }
    if (!global.speechSynthesis || typeof global.SpeechSynthesisUtterance !== 'function') {
      if (onStateChange) onStateChange(false);
      if (onBlocked) onBlocked(false);
      return false;
    }

    const mySession = speechSession;

    let utterance;
    try {
      utterance = new global.SpeechSynthesisUtterance(spokenText);
      utterance.lang = 'ar-SA';
      utterance.rate = 0.88;
      utterance.pitch = 1.04;

      const voice = pickArabicVoice();
      if (voice) {
        try {
          utterance.voice = voice;
          utterance.lang = voice.lang ? String(voice.lang).replace(/_/g, '-') : 'ar-SA';
        } catch (_) {
          /* Fallback to lang='ar-SA' if browser rejects voice object */
        }
      }
    } catch (_) {
      if (onStateChange) onStateChange(false);
      if (onBlocked) onBlocked(false);
      return false;
    }

    let started = false;
    activeUtterance = utterance;
    activeStateCb = onStateChange;
    activeBlockedCb = onBlocked;

    utterance.onstart = () => {
      if (mySession !== speechSession || (canSpeak && !canSpeak())) {
        if (mySession === speechSession) {
          stopSpeech();
        }
        return;
      }
      started = true;
      if (autoplayWatchdog) {
        global.clearTimeout(autoplayWatchdog);
        autoplayWatchdog = null;
      }
      if (onBlocked) onBlocked(false);
      if (onStateChange) onStateChange(true);
    };

    utterance.onend = () => {
      if (mySession !== speechSession) return;
      activeUtterance = null;
      activeStateCb = null;
      activeBlockedCb = null;
      if (canSpeak && !canSpeak()) return;
      if (onStateChange) onStateChange(false);
    };

    utterance.onerror = (ev) => {
      if (mySession !== speechSession) return;
      activeUtterance = null;
      activeStateCb = null;
      activeBlockedCb = null;
      if (autoplayWatchdog) {
        global.clearTimeout(autoplayWatchdog);
        autoplayWatchdog = null;
      }
      if (canSpeak && !canSpeak()) return;
      if (onStateChange) onStateChange(false);

      const errCode = ev && ev.error ? String(ev.error) : '';
      if (isAuto && !started && (errCode === 'not-allowed' || errCode === 'audio-busy')) {
        pendingAutoText = spokenText;
        pendingStateCb = onStateChange;
        pendingBlockedCb = onBlocked;
        pendingCanSpeakCb = canSpeak;
        attachAutoplayUnlock();
        if (onBlocked) onBlocked(true);
      }
    };

    if (isAuto) {
      autoplayWatchdog = global.setTimeout(() => {
        if (mySession !== speechSession || started) return;
        if (canSpeak && !canSpeak()) return;
        const activelySpeaking = Boolean(
          global.speechSynthesis && (global.speechSynthesis.speaking || global.speechSynthesis.pending)
        );
        if (!activelySpeaking && !muted) {
          pendingAutoText = spokenText;
          pendingStateCb = onStateChange;
          pendingBlockedCb = onBlocked;
          pendingCanSpeakCb = canSpeak;
          attachAutoplayUnlock();
          if (onBlocked) onBlocked(true);
        }
      }, 650);
    }

    try {
      global.speechSynthesis.speak(utterance);
      return true;
    } catch (_) {
      activeUtterance = null;
      activeStateCb = null;
      activeBlockedCb = null;
      if (onStateChange) onStateChange(false);
      return false;
    }
  }

  /**
   * Automatically speaks the slide question on open (waits briefly for
   * browser voice list initialization when needed).
   */
  function speakPromptOnOpen(text, opts) {
    const options = typeof opts === 'function' ? { onStateChange: opts } : opts || {};
    const onStateChange = typeof options.onStateChange === 'function' ? options.onStateChange : null;
    const onBlocked = typeof options.onBlocked === 'function' ? options.onBlocked : null;
    const canSpeak = typeof options.canSpeak === 'function' ? options.canSpeak : null;

    stopSpeech();

    if (muted || !text || (canSpeak && !canSpeak())) {
      if (onStateChange) onStateChange(false);
      if (onBlocked) onBlocked(false);
      return false;
    }

    const tokenAtSchedule = speechSession;
    whenVoicesReady(() => {
      if (muted || tokenAtSchedule !== speechSession) return;
      if (canSpeak && !canSpeak()) return;
      speakArabic(text, {
        auto: true,
        onStateChange,
        onBlocked,
        canSpeak
      });
    });
    return true;
  }

  function ensureAudioContext() {
    if (muted) return null;
    try {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx || audioCtx.state === 'closed') {
        audioCtx = new Ctx();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  function playNote(ctx, freq, startOffset, duration, peakGain) {
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(peakGain * 0.65, now + duration * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  /* Soft cheerful rising triad on correct answer */
  function playSuccessChime() {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    try {
      playNote(ctx, 523.25, 0, 0.2, 0.055);
      playNote(ctx, 659.25, 0.08, 0.22, 0.06);
      playNote(ctx, 783.99, 0.16, 0.3, 0.065);
    } catch (_) {
      /* Ignore audio scheduling error */
    }
  }

  /* Very subtle neutral wooden tap for gentle hint — never a harsh buzzer */
  function playGentleHintCue() {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    try {
      playNote(ctx, 392.0, 0, 0.12, 0.03);
    } catch (_) {
      /* Ignore audio scheduling error */
    }
  }

  /* Playful soft rising pop when picking up a draggable character */
  function playPickupPop() {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    try {
      playNote(ctx, 415.3, 0, 0.08, 0.04);
      playNote(ctx, 554.37, 0.045, 0.1, 0.045);
    } catch (_) {
      /* Ignore audio scheduling error */
    }
  }

  /* Gentle soft plop when setting a draggable character down */
  function playSoftDrop() {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    try {
      playNote(ctx, 349.23, 0, 0.09, 0.032);
    } catch (_) {
      /* Ignore audio scheduling error */
    }
  }

  /* Soft cheerful kitty chirp when child taps the cat illustration */
  function playCatChirp() {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(720, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(590, now + 0.22);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    } catch (_) {
      /* Ignore audio scheduling error */
    }
  }

  /* Cheerful soft 3-note rooster morning chirp when child taps the rooster */
  function playRoosterChirp() {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    try {
      playNote(ctx, 493.88, 0, 0.09, 0.04);
      playNote(ctx, 659.25, 0.08, 0.11, 0.048);
      playNote(ctx, 783.99, 0.17, 0.16, 0.05);
    } catch (_) {
      /* Ignore audio scheduling error */
    }
  }

  /* Light playful bouncy hop cue when child taps the rabbit */
  function playBunnyHopCue() {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    try {
      playNote(ctx, 440.0, 0, 0.08, 0.042);
      playNote(ctx, 587.33, 0.07, 0.12, 0.048);
    } catch (_) {
      /* Ignore audio scheduling error */
    }
  }

  /* Sweet soft double peep-peep when child taps the baby chick */
  function playChickPeep() {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    try {
      playNote(ctx, 880.0, 0, 0.08, 0.036);
      playNote(ctx, 1046.5, 0.09, 0.09, 0.038);
    } catch (_) {
      /* Ignore audio scheduling error */
    }
  }

  /* Crisp rising wooden xylophone step tone when advancing along the flower path */
  function playStepHop(stepNum) {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    const notes = [392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 739.99, 783.99, 880.0];
    const idx = Math.max(0, Math.min(notes.length - 1, (Number(stepNum) || 1) - 1));
    try {
      playNote(ctx, notes[idx], 0, 0.14, 0.048);
    } catch (_) {
      /* Ignore audio scheduling error */
    }
  }

  /* Joyful 4-note rising garden fanfare upon reaching the blooming pink flower */
  function playFlowerFanfare() {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    try {
      playNote(ctx, 523.25, 0, 0.18, 0.052);
      playNote(ctx, 659.25, 0.09, 0.18, 0.056);
      playNote(ctx, 783.99, 0.18, 0.22, 0.06);
      playNote(ctx, 1046.5, 0.28, 0.36, 0.065);
    } catch (_) {
      /* Ignore audio scheduling error */
    }
  }

  global.G1Audio = {
    __isSharedService: true,
    isMuted,
    setMuted,
    toggleMuted,
    isSpeaking,
    selectNaturalArabicVoice,
    stopSpeech,
    normalizeArabicSpeech,
    speakArabic,
    speakPromptOnOpen,
    registerControl,
    unregisterControl,
    getRegisteredControls,
    registerUnlockSkipSelector,
    classifyTarget,
    playSuccessChime,
    playGentleHintCue,
    playPickupPop,
    playSoftDrop,
    playCatChirp,
    playRoosterChirp,
    playBunnyHopCue,
    playChickPeep,
    playStepHop,
    playFlowerFanfare
  };
})(window);
