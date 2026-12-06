/**
 * Unified Web Audio feedback tones, haptic pulses, and Arabic Web Speech API service.
 * Replaces legacy imperative `js/core/audio-feedback.js` & voice helpers from `js/core/utils.js`
 * with callback-driven React-compatible APIs.
 */
import {
  getNumberCycles,
  normalizeArabicSpeech,
  words,
  type NumberCycleSpeechPart,
} from '../utils/arabicMath';

let sharedAudioCtx: AudioContext | null = null;
let speechSessionToken = 0;
let activeSpeechTimers: ReturnType<typeof setTimeout>[] = [];
let currentSpeakingNumber: number | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx) {
    const AudioCtxCtor =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtxCtor) {
      sharedAudioCtx = new AudioCtxCtor();
    }
  }
  if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playPureTone(
  ctx: AudioContext,
  freq: number,
  startT: number,
  duration = 0.22,
  peakGain = 0.08,
  waveType: OscillatorType = 'sine',
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = waveType;
  osc.frequency.setValueAtTime(freq, startT);
  gain.gain.setValueAtTime(0.0001, startT);
  gain.gain.exponentialRampToValueAtTime(peakGain, startT + 0.025);
  gain.gain.exponentialRampToValueAtTime(peakGain * 0.72, startT + 0.075);
  const relStart = Math.max(startT + 0.08, startT + duration - 0.08);
  gain.gain.setValueAtTime(peakGain * 0.72, relStart);
  gain.gain.exponentialRampToValueAtTime(0.0001, startT + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startT);
  osc.stop(startT + duration + 0.02);
}

/**
 * Plays synthesized harmonic confirmation, recharge chord, badge fanfare, or gentle downward cue.
 */
export function playFeedbackTone(
  good: boolean,
  customFreq?: number | 'recharge' | 'badge',
  streak = 1,
  muted = false,
): void {
  if (muted) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (good) {
      if (customFreq === 'recharge') {
        const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51];
        chord.forEach((f, idx) => playPureTone(ctx, f, now + idx * 0.065, 0.26, 0.075));
      } else if (customFreq === 'badge') {
        const fanfare = [
          { f: 392.0, t: 0, d: 0.16, g: 0.07 },
          { f: 523.25, t: 0.08, d: 0.18, g: 0.08 },
          { f: 659.25, t: 0.16, d: 0.2, g: 0.08 },
          { f: 783.99, t: 0.24, d: 0.22, g: 0.09 },
          { f: 1046.5, t: 0.32, d: 0.48, g: 0.1 },
        ];
        fanfare.forEach((note) => playPureTone(ctx, note.f, now + note.t, note.d, note.g));
      } else if (typeof customFreq === 'number') {
        playPureTone(ctx, customFreq, now, 0.22, 0.08);
      } else {
        const curStreak = streak || 1;
        if (curStreak <= 1) {
          playPureTone(ctx, 523.25, now, 0.22, 0.08);
        } else if (curStreak === 2) {
          playPureTone(ctx, 659.25, now, 0.24, 0.085);
        } else if (curStreak === 3) {
          playPureTone(ctx, 783.99, now, 0.26, 0.09);
        } else {
          playPureTone(ctx, 523.25, now, 0.14, 0.05);
          playPureTone(ctx, 659.25, now + 0.05, 0.15, 0.06);
          playPureTone(ctx, 783.99, now + 0.1, 0.17, 0.07);
          playPureTone(ctx, 1046.5, now + 0.15, 0.36, 0.095);
        }
      }
      return;
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(185, now + 0.18);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  } catch {
    // Web Audio may be blocked in headless or restricted browsers; fail silently.
  }
}

/** Triggers a subtle device haptic pulse when supported by the browser. */
export function hapticFeedback(good: boolean): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(good ? 20 : 60);
    }
  } catch {
    // Ignore vibration permission failures.
  }
}

/** Returns available Arabic SpeechSynthesis voices sorted cleanly. */
export function getArabicVoices(): SpeechSynthesisVoice[] {
  try {
    if (
      typeof window === 'undefined' ||
      !window.speechSynthesis ||
      typeof window.speechSynthesis.getVoices !== 'function'
    ) {
      return [];
    }
    const voices = window.speechSynthesis.getVoices() || [];
    return voices.filter(
      (v) =>
        v &&
        ((v.lang && /^(?:ar(?:[-_]|$)|ara\b)/i.test(v.lang)) ||
          (v.name && /arabic|العربية/i.test(v.name))),
    );
  } catch {
    return [];
  }
}

/** Selects the highest-quality Arabic SpeechSynthesis voice available on the device. */
export function pickArabicVoice(opts?: { preferNatural?: boolean }): SpeechSynthesisVoice | null {
  try {
    const arVoices = getArabicVoices();
    if (!arVoices.length) return null;

    if (opts?.preferNatural) {
      return (
        arVoices.find(
          (v) => /natural|online|google/i.test(v.name) && /^ar[-_](JO|SA)/i.test(v.lang),
        ) ||
        arVoices.find((v) => /^ar[-_]JO/i.test(v.lang)) ||
        arVoices.find((v) => /^ar[-_]SA/i.test(v.lang)) ||
        arVoices.find((v) => /natural|online|google/i.test(v.name)) ||
        arVoices[0]
      );
    }

    const scoreVoice = (v: SpeechSynthesisVoice): number => {
      const lang = String(v.lang || '')
        .toLowerCase()
        .replace(/_/g, '-');
      let score = 0;
      if (lang === 'ar-sa' || lang.startsWith('ar-sa-')) score += 100;
      else if (
        lang === 'ar-jo' ||
        lang.startsWith('ar-eg') ||
        lang.startsWith('ar-ae') ||
        lang.startsWith('ar-kw') ||
        lang.startsWith('ar-qa')
      ) {
        score += 80;
      } else if (lang.startsWith('ar')) {
        score += 60;
      } else {
        score += 30;
      }
      if (v.localService) score += 20;
      if (v.name && !/network/i.test(v.name)) score += 5;
      return score;
    };

    return arVoices.slice().sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] ?? null;
  } catch {
    return null;
  }
}

/** Cancels active speech synthesis utterances, cycle timers, and optional Gemini TTS playback. */
export function stopAllSpeech(): void {
  speechSessionToken++;
  activeSpeechTimers.forEach(clearTimeout);
  activeSpeechTimers = [];
  currentSpeakingNumber = null;
  try {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore cancellation exceptions.
  }
  try {
    const win = window as Window & { stopGeminiAudio?: () => void };
    if (typeof win.stopGeminiAudio === 'function') {
      win.stopGeminiAudio();
    }
  } catch {
    // Ignore missing Gemini audio hook.
  }
}

export interface SpeakTextOptions {
  muted?: boolean;
  rate?: number;
  preferNatural?: boolean;
  useGeminiIfAvailable?: boolean;
  onMutedNotice?: (message: string) => void;
  onUnsupported?: (message: string) => void;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

/** Reads an Arabic text snippet aloud after normalizing numerals and mathematical operators. */
export function speakArabicText(rawText: string, opts: SpeakTextOptions = {}): void {
  const cleaned = String(rawText || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return;

  if (opts.muted) {
    opts.onMutedNotice?.('الصوت مكتوم الآن. اضغط زر الصوت في أعلى الصفحة لتشغيله.');
    return;
  }

  stopAllSpeech();
  const spoken = normalizeArabicSpeech(cleaned);
  if (!spoken) return;

  const win = typeof window !== 'undefined'
    ? (window as Window & { speakWithGeminiFirst?: (txt: string) => void })
    : undefined;

  if (opts.useGeminiIfAvailable !== false && win?.speakWithGeminiFirst) {
    win.speakWithGeminiFirst(spoken);
    return;
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    opts.onUnsupported?.('متصفحك لا يدعم القراءة الصوتية. اقرأ النص أمامك.');
    opts.onEnd?.();
    return;
  }

  try {
    const token = ++speechSessionToken;
    const u = new SpeechSynthesisUtterance(spoken);
    u.lang = 'ar-SA';
    u.rate = opts.rate ?? 0.9;
    const voice = pickArabicVoice({ preferNatural: opts.preferNatural });
    if (voice) u.voice = voice;

    u.onstart = () => {
      if (token !== speechSessionToken) return;
      opts.onStart?.();
    };
    u.onend = () => {
      if (token !== speechSessionToken) return;
      opts.onEnd?.();
    };
    u.onerror = () => {
      if (token !== speechSessionToken) return;
      opts.onError?.();
    };

    window.speechSynthesis.speak(u);
  } catch {
    opts.onError?.();
  }
}

export interface SpeakNumberCyclesOptions {
  muted?: boolean;
  rate?: number;
  streak?: number;
  onCycleHighlight?: (cycle: NumberCycleSpeechPart | null, fullWords: string) => void;
  onGuide?: (message: string, durationMs?: number) => void;
  onDone?: () => void;
}

/**
 * Speaks a large number cycle-by-cycle (billions, millions, thousands, ones),
 * calling `onCycleHighlight` for each active cycle and clearing when done or stopped.
 * Calling again with the same active number toggles playback off cleanly.
 */
export function speakNumberByCycles(n: number, opts: SpeakNumberCyclesOptions = {}): void {
  if (currentSpeakingNumber === n) {
    stopAllSpeech();
    opts.onCycleHighlight?.(null, words(n));
    opts.onDone?.();
    return;
  }

  stopAllSpeech();
  const sessionToken = ++speechSessionToken;
  const fullWords = words(n);
  const parts = getNumberCycles(n);
  if (!parts.length) return;

  currentSpeakingNumber = n;

  const finish = () => {
    currentSpeakingNumber = null;
    opts.onCycleHighlight?.(null, fullWords);
    opts.onDone?.();
  };

  if (opts.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (opts.muted) {
      opts.onGuide?.('الصوت مكتوم الآن. اضغط زر الصوت أعلى الصفحة لتشغيله.', 3200);
    }
    let idx = 0;
    const stepMuted = () => {
      if (sessionToken !== speechSessionToken) return;
      if (idx >= parts.length) {
        finish();
        return;
      }
      const part = parts[idx];
      opts.onCycleHighlight?.(part, fullWords);
      opts.onGuide?.(`${part.label}: «${part.text}»  ·  القراءة الكاملة: ${fullWords}`, 5000);
      idx++;
      const delay = Math.max(1200, Math.min(2600, part.text.length * 85));
      activeSpeechTimers.push(setTimeout(stepMuted, delay));
    };
    stepMuted();
    return;
  }

  let currentIdx = 0;

  const speakNextCycle = () => {
    if (sessionToken !== speechSessionToken) return;
    if (currentIdx >= parts.length) {
      finish();
      return;
    }

    const part = parts[currentIdx];
    const phrase = normalizeArabicSpeech(part.spokenText);
    if (!phrase) {
      finish();
      return;
    }

    const u = new SpeechSynthesisUtterance(phrase);
    u.lang = 'ar-SA';
    u.rate = opts.rate ?? 0.95;
    const arVoice = pickArabicVoice();
    if (arVoice) u.voice = arVoice;

    let started = false;
    let ended = false;
    let watchdog: ReturnType<typeof setTimeout> | null = null;

    const clearWatchdog = () => {
      if (watchdog) {
        clearTimeout(watchdog);
        watchdog = null;
      }
    };

    const onCycleStart = () => {
      if (sessionToken !== speechSessionToken || started) return;
      started = true;
      clearWatchdog();
      opts.onCycleHighlight?.(part, fullWords);
      playFeedbackTone(true, part.freq, opts.streak ?? 1, Boolean(opts.muted));
      opts.onGuide?.(`${part.label}: «${part.text}»  ·  القراءة الكاملة: ${fullWords}`, 6500);
    };

    const onCycleEnd = () => {
      if (sessionToken !== speechSessionToken || ended) return;
      ended = true;
      clearWatchdog();
      opts.onCycleHighlight?.(null, fullWords);
      currentIdx++;
      speakNextCycle();
    };

    u.onstart = onCycleStart;
    u.onend = onCycleEnd;
    u.onerror = (e) => {
      if (sessionToken !== speechSessionToken || ended) return;
      clearWatchdog();
      ended = true;
      opts.onCycleHighlight?.(null, fullWords);
      if (e && (e.error === 'canceled' || e.error === 'interrupted')) {
        currentSpeakingNumber = null;
        return;
      }
      currentIdx++;
      speakNextCycle();
    };

    watchdog = setTimeout(() => {
      if (!started && sessionToken === speechSessionToken) {
        onCycleStart();
      }
    }, 1500);
    activeSpeechTimers.push(watchdog);

    window.speechSynthesis.speak(u);
  };

  speakNextCycle();
}
