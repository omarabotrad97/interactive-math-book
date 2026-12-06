/* ==========================================================================
   Shared Grade 1 Slide & Engine Lifecycle TimerBag (Step C3)
   - Tracks and cancels setTimeout, setInterval, requestAnimationFrame,
     event listeners (target.addEventListener), and custom cleanups.
   - Prevents late callbacks after reset() or clear()/dispose().
   - Idempotent: repeated clear()/dispose() calls are safe and side-effect free.
   ========================================================================== */

(function attachG1TimerBag(global) {
  'use strict';

  function safeInvoke(fn) {
    if (typeof fn !== 'function') return;
    try {
      fn();
    } catch (_) {
      /* Preserve safe teardown across cleanup callbacks */
    }
  }

  /**
   * Create an isolated lifecycle resource bag for a slide or lesson controller.
   */
  function create() {
    const activeTimeouts = new Set();
    const activeIntervals = new Set();
    const activeRafs = new Set();
    const cleanups = [];
    let disposed = false;
    let draining = false;

    function isRegistrationBlocked() {
      return disposed || draining;
    }

    function cancelTimeout(id) {
      if (id === null || id === undefined) return;
      activeTimeouts.delete(id);
      if (typeof global.clearTimeout === 'function') {
        global.clearTimeout(id);
      }
    }

    function cancelInterval(id) {
      if (id === null || id === undefined) return;
      activeIntervals.delete(id);
      if (typeof global.clearInterval === 'function') {
        global.clearInterval(id);
      }
    }

    function cancelRaf(id) {
      if (id === null || id === undefined) return;
      if (activeRafs.delete(id)) {
        if (typeof global.cancelAnimationFrame === 'function') {
          global.cancelAnimationFrame(id);
        } else if (typeof global.clearTimeout === 'function') {
          global.clearTimeout(id);
        }
      }
    }

    function drainAll() {
      if (draining) return;
      draining = true;
      try {
        activeTimeouts.forEach((id) => {
          if (typeof global.clearTimeout === 'function') global.clearTimeout(id);
        });
        activeTimeouts.clear();

        activeIntervals.forEach((id) => {
          if (typeof global.clearInterval === 'function') global.clearInterval(id);
        });
        activeIntervals.clear();

        activeRafs.forEach((id) => {
          if (typeof global.cancelAnimationFrame === 'function') {
            global.cancelAnimationFrame(id);
          } else if (typeof global.clearTimeout === 'function') {
            global.clearTimeout(id);
          }
        });
        activeRafs.clear();

        while (cleanups.length) {
          const fn = cleanups.pop();
          safeInvoke(fn);
        }
      } finally {
        draining = false;
      }
    }

    const bag = {
      /**
       * Schedule a tracked timeout blocked once the bag is resetting or disposed.
       * @param {Function} fn
       * @param {number} [delay]
       * @returns {number|null}
       */
      setTimeout(fn, delay) {
        if (isRegistrationBlocked() || typeof fn !== 'function') return null;
        const id = global.setTimeout(() => {
          activeTimeouts.delete(id);
          if (!disposed) fn();
        }, delay);
        activeTimeouts.add(id);
        return id;
      },

      clearTimeout: cancelTimeout,

      /**
       * Schedule a tracked interval automatically stopped on reset or dispose.
       * @param {Function} fn
       * @param {number} [delay]
       * @returns {number|null}
       */
      setInterval(fn, delay) {
        if (isRegistrationBlocked() || typeof fn !== 'function') return null;
        const id = global.setInterval(() => {
          if (!disposed) fn();
        }, delay);
        activeIntervals.add(id);
        return id;
      },

      clearInterval: cancelInterval,

      /**
       * Schedule a tracked animation frame blocked once the bag is resetting or disposed.
       * @param {Function} fn
       * @returns {number|null}
       */
      requestAnimationFrame(fn) {
        if (isRegistrationBlocked() || typeof fn !== 'function') return null;
        const schedule =
          typeof global.requestAnimationFrame === 'function'
            ? global.requestAnimationFrame
            : (cb) => global.setTimeout(() => cb(Date.now()), 16);
        const id = schedule((ts) => {
          activeRafs.delete(id);
          if (!disposed) fn(ts);
        });
        activeRafs.add(id);
        return id;
      },

      cancelAnimationFrame: cancelRaf,

      raf(fn) {
        return bag.requestAnimationFrame(fn);
      },

      /**
       * Attach an event listener and register its automatic removal on teardown.
       * @param {EventTarget|null} target
       * @param {string} type
       * @param {EventListenerOrEventListenerObject} listener
       * @param {boolean|AddEventListenerOptions} [options]
       * @returns {Function}
       */
      on(target, type, listener, options) {
        if (
          isRegistrationBlocked() ||
          !target ||
          typeof target.addEventListener !== 'function' ||
          typeof listener !== 'function'
        ) {
          return function noop() {};
        }
        let active = true;
        target.addEventListener(type, listener, options);
        const unbind = () => {
          if (!active) return;
          active = false;
          if (typeof target.removeEventListener === 'function') {
            try {
              target.removeEventListener(type, listener, options);
            } catch (_) {
              /* Ignore detached target cleanup error */
            }
          }
        };
        cleanups.push(unbind);
        return unbind;
      },

      addEventListener(target, type, listener, options) {
        return bag.on(target, type, listener, options);
      },

      /**
       * Register an arbitrary teardown callback; runs immediately if already disposed,
       * and blocks re-entrant registration while actively draining during reset().
       * @param {Function} fn
       */
      addCleanup(fn) {
        if (typeof fn !== 'function') return;
        if (disposed) {
          safeInvoke(fn);
          return;
        }
        if (draining) return;
        cleanups.push(fn);
      },

      add(fn) {
        bag.addCleanup(fn);
      },

      /**
       * Cancel all tracked async handles & listeners while keeping bag reusable.
       */
      reset() {
        drainAll();
        disposed = false;
      },

      /**
       * Permanently cancel all tracked async handles & listeners (idempotent).
       */
      clear() {
        disposed = true;
        drainAll();
      },

      dispose() {
        bag.clear();
      },

      cleanup() {
        bag.clear();
      },

      isDisposed() {
        return disposed;
      },

      getStats() {
        return {
          disposed,
          timeouts: activeTimeouts.size,
          intervals: activeIntervals.size,
          rafs: activeRafs.size,
          cleanups: cleanups.length
        };
      }
    };

    return bag;
  }

  global.G1TimerBag = {
    __isSharedService: true,
    create
  };
})(window);
