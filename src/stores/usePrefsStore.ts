/**
 * Display preferences Zustand store (`rihla-prefs-v1`):
 * zoom scale, high contrast (`html.hc`), calm reduced-motion mode (`html.calm`),
 * onboarding tour seen flag, and Arabic voice warning state.
 */
import { create } from 'zustand';
import {
  ZOOM_LEVELS,
  readDisplayPrefs,
  writeDisplayPrefs,
} from './persistence';
import type { DisplayPrefs } from '../types/book';

export interface PrefsStoreState extends DisplayPrefs {
  zoomFactor: number;
  zoomPct: number;
  applyToDocument: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  toggleHighContrast: () => void;
  toggleCalmMode: () => void;
  resetDisplayPrefs: () => void;
  markTourSeen: () => void;
  markVoiceWarned: () => void;
}

function applyPrefsToDom(prefs: DisplayPrefs): void {
  if (typeof document === 'undefined') return;
  const factor = ZOOM_LEVELS[prefs.zi] ?? 1;
  document.documentElement.classList.toggle('hc', Boolean(prefs.hc));
  document.documentElement.classList.toggle('calm', Boolean(prefs.calm));
  document.body.style.zoom = factor === 1 ? '' : String(factor);
}

const initialPrefs = readDisplayPrefs();
applyPrefsToDom(initialPrefs);

function computeZoomMeta(zi: number): { zoomFactor: number; zoomPct: number } {
  const safeZi = Math.max(0, Math.min(ZOOM_LEVELS.length - 1, zi));
  const factor = ZOOM_LEVELS[safeZi] ?? 1;
  return { zoomFactor: factor, zoomPct: Math.round(factor * 100) };
}

export const usePrefsStore = create<PrefsStoreState>((set, get) => ({
  ...initialPrefs,
  ...computeZoomMeta(initialPrefs.zi),

  applyToDocument: () => {
    const s = get();
    applyPrefsToDom({
      zi: s.zi,
      hc: s.hc,
      calm: s.calm,
      tour: s.tour,
      voiceWarned: s.voiceWarned,
    });
  },

  zoomIn: () =>
    set((s) => {
      const nextZi = Math.min(ZOOM_LEVELS.length - 1, s.zi + 1);
      const next: DisplayPrefs = {
        zi: nextZi,
        hc: s.hc,
        calm: s.calm,
        tour: s.tour,
        voiceWarned: s.voiceWarned,
      };
      writeDisplayPrefs(next);
      applyPrefsToDom(next);
      return { ...next, ...computeZoomMeta(nextZi) };
    }),

  zoomOut: () =>
    set((s) => {
      const nextZi = Math.max(0, s.zi - 1);
      const next: DisplayPrefs = {
        zi: nextZi,
        hc: s.hc,
        calm: s.calm,
        tour: s.tour,
        voiceWarned: s.voiceWarned,
      };
      writeDisplayPrefs(next);
      applyPrefsToDom(next);
      return { ...next, ...computeZoomMeta(nextZi) };
    }),

  toggleHighContrast: () =>
    set((s) => {
      const next: DisplayPrefs = {
        zi: s.zi,
        hc: !s.hc,
        calm: s.calm,
        tour: s.tour,
        voiceWarned: s.voiceWarned,
      };
      writeDisplayPrefs(next);
      applyPrefsToDom(next);
      return next;
    }),

  toggleCalmMode: () =>
    set((s) => {
      const next: DisplayPrefs = {
        zi: s.zi,
        hc: s.hc,
        calm: !s.calm,
        tour: s.tour,
        voiceWarned: s.voiceWarned,
      };
      writeDisplayPrefs(next);
      applyPrefsToDom(next);
      return next;
    }),

  resetDisplayPrefs: () =>
    set((s) => {
      const next: DisplayPrefs = {
        zi: 1,
        hc: false,
        calm: false,
        tour: s.tour,
        voiceWarned: s.voiceWarned,
      };
      writeDisplayPrefs(next);
      applyPrefsToDom(next);
      return { ...next, ...computeZoomMeta(1) };
    }),

  markTourSeen: () =>
    set((s) => {
      const next: DisplayPrefs = {
        zi: s.zi,
        hc: s.hc,
        calm: s.calm,
        tour: true,
        voiceWarned: s.voiceWarned,
      };
      writeDisplayPrefs(next);
      return next;
    }),

  markVoiceWarned: () =>
    set((s) => {
      const next: DisplayPrefs = {
        zi: s.zi,
        hc: s.hc,
        calm: s.calm,
        tour: s.tour,
        voiceWarned: true,
      };
      writeDisplayPrefs(next);
      return next;
    }),
}));
