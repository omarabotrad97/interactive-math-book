/**
 * React hook wrapping `audioService.ts` with Zustand mute state, streak pitch,
 * and automatic guide toast feedback.
 */
import { useCallback } from 'react';
import {
  hapticFeedback,
  playFeedbackTone,
  speakArabicText,
  speakNumberByCycles,
  stopAllSpeech,
  type SpeakNumberCyclesOptions,
  type SpeakTextOptions,
} from '../services/audioService';
import { useBookStore } from '../stores/useBookStore';
import { useToastStore } from '../stores/useToastStore';

export function useAudioFeedback() {
  const muted = useBookStore((s) => s.book.muted);
  const streak = useBookStore((s) => s.book.streak);
  const showGuide = useToastStore((s) => s.showGuide);

  const playTone = useCallback(
    (good: boolean, customFreq?: number | 'recharge' | 'badge') => {
      playFeedbackTone(good, customFreq, streak || 1, muted);
    },
    [muted, streak],
  );

  const haptic = useCallback((good: boolean) => {
    hapticFeedback(good);
  }, []);

  const speakText = useCallback(
    (text: string, opts: Omit<SpeakTextOptions, 'muted'> = {}) => {
      speakArabicText(text, {
        ...opts,
        muted,
        onMutedNotice: (msg) => {
          showGuide(msg, 3500, 'warning');
          opts.onMutedNotice?.(msg);
        },
        onUnsupported: (msg) => {
          showGuide(msg, 3500, 'warning');
          opts.onUnsupported?.(msg);
        },
      });
    },
    [muted, showGuide],
  );

  const speakNumber = useCallback(
    (n: number, opts: Omit<SpeakNumberCyclesOptions, 'muted' | 'streak'> = {}) => {
      speakNumberByCycles(n, {
        ...opts,
        muted,
        streak: streak || 1,
        onGuide: (msg, durationMs) => {
          showGuide(msg, durationMs);
          opts.onGuide?.(msg, durationMs);
        },
      });
    },
    [muted, streak, showGuide],
  );

  const stopSpeech = useCallback(() => {
    stopAllSpeech();
  }, []);

  return {
    muted,
    playTone,
    haptic,
    speakText,
    speakNumber,
    stopSpeech,
  };
}
