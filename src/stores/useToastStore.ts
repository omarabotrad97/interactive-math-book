/**
 * Global guide/toast notification store replacing legacy `#guide` toast timers.
 */
import { create } from 'zustand';

export type ToastTone = 'info' | 'success' | 'warning';

export interface ToastStoreState {
  visible: boolean;
  message: string;
  tone: ToastTone;
  showGuide: (message: string, durationMs?: number, tone?: ToastTone) => void;
  hideGuide: () => void;
}

let activeTimer: ReturnType<typeof setTimeout> | null = null;

export const useToastStore = create<ToastStoreState>((set) => ({
  visible: false,
  message: '',
  tone: 'info',

  showGuide: (message, durationMs = 5500, tone = 'info') => {
    if (activeTimer) {
      clearTimeout(activeTimer);
      activeTimer = null;
    }
    set({ visible: true, message, tone });
    if (durationMs > 0) {
      activeTimer = setTimeout(() => {
        activeTimer = null;
        set({ visible: false });
      }, durationMs);
    }
  },

  hideGuide: () => {
    if (activeTimer) {
      clearTimeout(activeTimer);
      activeTimer = null;
    }
    set({ visible: false });
  },
}));
