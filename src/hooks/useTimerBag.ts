import { useEffect, useRef } from 'react';

export interface TimerBag {
  readonly isDisposed: () => boolean;
  setTimeout: (fn: () => void, ms: number) => number;
  clearTimeout: (id: number | null | undefined) => void;
  setInterval: (fn: () => void, ms: number) => number;
  clearInterval: (id: number | null | undefined) => void;
  requestAnimationFrame: (fn: FrameRequestCallback) => number;
  cancelAnimationFrame: (id: number | null | undefined) => void;
  on: <K extends keyof WindowEventMap>(
    target: EventTarget | null | undefined,
    type: K | string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ) => () => void;
  addCleanup: (fn: () => void) => () => void;
  clearAll: () => void;
  dispose: () => void;
}

/**
 * Framework-agnostic timer, RAF, event-listener, and cleanup bag.
 * Enforces book-motion teardown rules so animations and timeouts never leak
 * across slide transitions or rapid exit/re-entry.
 */
export function createTimerBag(): TimerBag {
  let disposed = false;
  const timeouts = new Set<number>();
  const intervals = new Set<number>();
  const rafs = new Set<number>();
  const cleanups = new Set<() => void>();

  const clearTimeoutSafe = (id: number | null | undefined) => {
    if (typeof id !== 'number') return;
    timeouts.delete(id);
    globalThis.clearTimeout(id);
  };

  const clearIntervalSafe = (id: number | null | undefined) => {
    if (typeof id !== 'number') return;
    intervals.delete(id);
    globalThis.clearInterval(id);
  };

  const cancelRafSafe = (id: number | null | undefined) => {
    if (typeof id !== 'number') return;
    rafs.delete(id);
    if (typeof globalThis.cancelAnimationFrame === 'function') {
      globalThis.cancelAnimationFrame(id);
    }
  };

  const addCleanup = (fn: () => void): (() => void) => {
    if (typeof fn !== 'function') return () => {};
    if (disposed) {
      try {
        fn();
      } catch {
        // Ignore cleanup errors during disposed teardown
      }
      return () => {};
    }
    cleanups.add(fn);
    return () => {
      cleanups.delete(fn);
    };
  };

  const clearAll = () => {
    for (const id of Array.from(timeouts)) {
      globalThis.clearTimeout(id);
    }
    timeouts.clear();

    for (const id of Array.from(intervals)) {
      globalThis.clearInterval(id);
    }
    intervals.clear();

    for (const id of Array.from(rafs)) {
      if (typeof globalThis.cancelAnimationFrame === 'function') {
        globalThis.cancelAnimationFrame(id);
      }
    }
    rafs.clear();

    for (const fn of Array.from(cleanups)) {
      cleanups.delete(fn);
      try {
        fn();
      } catch {
        // Isolate cleanup errors so remaining teardowns still run
      }
    }
  };

  return {
    isDisposed: () => disposed,

    setTimeout(fn, ms) {
      if (disposed) return -1;
      const id = globalThis.setTimeout(() => {
        timeouts.delete(id);
        if (!disposed) fn();
      }, ms) as unknown as number;
      timeouts.add(id);
      return id;
    },

    clearTimeout: clearTimeoutSafe,

    setInterval(fn, ms) {
      if (disposed) return -1;
      const id = globalThis.setInterval(() => {
        if (disposed) {
          clearIntervalSafe(id);
          return;
        }
        fn();
      }, ms) as unknown as number;
      intervals.add(id);
      return id;
    },

    clearInterval: clearIntervalSafe,

    requestAnimationFrame(fn) {
      if (disposed || typeof globalThis.requestAnimationFrame !== 'function') {
        return -1;
      }
      const id = globalThis.requestAnimationFrame((ts) => {
        rafs.delete(id);
        if (!disposed) fn(ts);
      });
      rafs.add(id);
      return id;
    },

    cancelAnimationFrame: cancelRafSafe,

    on(target, type, listener, options) {
      if (disposed || !target || typeof target.addEventListener !== 'function') {
        return () => {};
      }
      target.addEventListener(type, listener, options);
      let removed = false;
      const off = () => {
        if (removed) return;
        removed = true;
        target.removeEventListener(type, listener, options);
      };
      const unregister = addCleanup(off);
      return () => {
        unregister();
        off();
      };
    },

    addCleanup,

    clearAll,

    dispose() {
      if (disposed) return;
      disposed = true;
      clearAll();
    },
  };
}

/**
 * React hook returning a stable `TimerBag` that automatically cancels all
 * pending timeouts, intervals, RAF loops, listeners, and custom cleanups on unmount.
 */
export function useTimerBag(): TimerBag {
  const bagRef = useRef<TimerBag | null>(null);
  if (!bagRef.current || bagRef.current.isDisposed()) {
    bagRef.current = createTimerBag();
  }

  useEffect(() => {
    if (!bagRef.current || bagRef.current.isDisposed()) {
      bagRef.current = createTimerBag();
    }
    const bag = bagRef.current;
    return () => {
      bag.dispose();
    };
  }, []);

  return bagRef.current;
}
