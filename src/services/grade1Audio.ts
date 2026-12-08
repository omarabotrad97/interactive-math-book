import { G1_MUTE_KEY } from '../stores/persistence';
import { speakArabicText, stopAllSpeech } from './audioService';

let audioCtx: AudioContext | null = null;
let mutedState = false;

try {
  if (typeof window !== 'undefined' && window.localStorage) {
    mutedState = window.localStorage.getItem(G1_MUTE_KEY) === 'true';
  }
} catch {
  mutedState = false;
}

function ensureAudioContext(): AudioContext | null {
  if (mutedState || typeof window === 'undefined') return null;
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx || audioCtx.state === 'closed') {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playNote(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  peakGain: number,
) {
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

export function isGrade1Muted(): boolean {
  return mutedState;
}

export function setGrade1Muted(nextMuted: boolean): boolean {
  mutedState = Boolean(nextMuted);
  if (mutedState) {
    stopAllSpeech();
  }
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(G1_MUTE_KEY, String(mutedState));
    }
  } catch {
    // Ignore storage errors
  }
  return mutedState;
}

export function stopGrade1Speech(): void {
  stopAllSpeech();
}

export function speakGrade1Arabic(
  text: string,
  opts?: { onEnd?: () => void },
): void {
  if (mutedState || !text) {
    opts?.onEnd?.();
    return;
  }
  speakArabicText(text, { onEnd: opts?.onEnd });
}

/** Soft cheerful rising triad on correct answer */
export function playSuccessChime(): void {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    playNote(ctx, 523.25, 0, 0.2, 0.055);
    playNote(ctx, 659.25, 0.08, 0.22, 0.06);
    playNote(ctx, 783.99, 0.16, 0.3, 0.065);
  } catch {
    // Ignore scheduling errors
  }
}

/** Subtle warm wooden tap for gentle hint — never a harsh buzzer */
export function playGentleHintCue(): void {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    playNote(ctx, 392.0, 0, 0.12, 0.03);
  } catch {
    // Ignore scheduling errors
  }
}

/** Playful soft rising pop when picking up a draggable character */
export function playPickupPop(): void {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    playNote(ctx, 415.3, 0, 0.08, 0.04);
    playNote(ctx, 554.37, 0.045, 0.1, 0.045);
  } catch {
    // Ignore scheduling errors
  }
}

/** Gentle soft plop when setting a draggable character down */
export function playSoftDrop(): void {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    playNote(ctx, 349.23, 0, 0.09, 0.032);
  } catch {
    // Ignore scheduling errors
  }
}

/** Crisp rising xylophone step tone when advancing along a path or counting */
export function playStepHop(stepNum: number): void {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  const notes = [392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 739.99, 783.99, 880.0];
  const idx = Math.max(0, Math.min(notes.length - 1, (Number(stepNum) || 1) - 1));
  try {
    playNote(ctx, notes[idx], 0, 0.14, 0.048);
  } catch {
    // Ignore scheduling errors
  }
}

/** Joyful 4-note rising garden fanfare upon reaching the goal */
export function playFlowerFanfare(): void {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    playNote(ctx, 523.25, 0, 0.18, 0.052);
    playNote(ctx, 659.25, 0.09, 0.18, 0.056);
    playNote(ctx, 783.99, 0.18, 0.22, 0.06);
    playNote(ctx, 1046.5, 0.28, 0.36, 0.065);
  } catch {
    // Ignore scheduling errors
  }
}

export function playCatChirp(): void {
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
  } catch {
    // Ignore scheduling errors
  }
}

export function playRoosterChirp(): void {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    playNote(ctx, 493.88, 0, 0.09, 0.04);
    playNote(ctx, 659.25, 0.08, 0.11, 0.048);
    playNote(ctx, 783.99, 0.17, 0.16, 0.05);
  } catch {
    // Ignore scheduling errors
  }
}

export function playBunnyHopCue(): void {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    playNote(ctx, 440.0, 0, 0.08, 0.042);
    playNote(ctx, 587.33, 0.07, 0.12, 0.048);
  } catch {
    // Ignore scheduling errors
  }
}

export function playChickPeep(): void {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    playNote(ctx, 880.0, 0, 0.08, 0.036);
    playNote(ctx, 1046.5, 0.09, 0.09, 0.038);
  } catch {
    // Ignore scheduling errors
  }
}

export const grade1Audio = {
  isMuted: isGrade1Muted,
  setMuted: setGrade1Muted,
  stopSpeech: stopGrade1Speech,
  speakArabic: speakGrade1Arabic,
  playSuccessChime,
  playGentleHintCue,
  playPickupPop,
  playSoftDrop,
  playStepHop,
  playFlowerFanfare,
  playCatChirp,
  playRoosterChirp,
  playBunnyHopCue,
  playChickPeep,
};
