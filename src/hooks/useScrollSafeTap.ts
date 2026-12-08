import { useCallback, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent, MouseEvent as ReactMouseEvent } from 'react';

export interface ScrollSafeTapStart {
  x: number;
  y: number;
  scrollY: number;
  scrollTop: number;
}

export interface ScrollSafeTapEnd {
  x: number;
  y: number;
  scrollY: number;
  scrollTop: number;
}

/**
 * Pure threshold check matching book-mobile-rtl scroll-safe tap rules:
 * If the pointer moved >= 10px OR the scroll container scrolled >= 4px
 * between pointerdown and pointerup, treat the gesture as scrolling, not a tap.
 */
export function isScrollSafeTap(
  start: ScrollSafeTapStart | null,
  end: ScrollSafeTapEnd,
  moveThresholdPx = 10,
  scrollThresholdPx = 4,
): boolean {
  if (!start) return true;
  const dx = Math.abs(end.x - start.x);
  const dy = Math.abs(end.y - start.y);
  const movedDist = Math.hypot(dx, dy);
  if (movedDist >= moveThresholdPx) return false;
  if (Math.abs(end.scrollY - start.scrollY) >= scrollThresholdPx) return false;
  if (Math.abs(end.scrollTop - start.scrollTop) >= scrollThresholdPx) return false;
  return true;
}

function getNearestScrollTop(el: EventTarget | null): number {
  let node = el instanceof HTMLElement ? el : null;
  while (node) {
    if (node.scrollHeight > node.clientHeight + 2) {
      return node.scrollTop;
    }
    node = node.parentElement;
  }
  return 0;
}

export interface UseScrollSafeTapOptions {
  moveThresholdPx?: number;
  scrollThresholdPx?: number;
  disabled?: boolean;
}

/**
 * Returns pointer/click handlers that distinguish intentional taps from
 * vertical touch scrolling inside dense interactive grids (e.g. 21 cars).
 * Keyboard activation (`detail === 0`) always passes through cleanly.
 */
export function useScrollSafeTap<T extends HTMLElement = HTMLButtonElement>(
  onTap: (() => void) | undefined,
  options: UseScrollSafeTapOptions = {},
) {
  const { moveThresholdPx = 10, scrollThresholdPx = 4, disabled = false } = options;
  const startRef = useRef<ScrollSafeTapStart | null>(null);
  const cancelledRef = useRef(false);

  const onPointerDown = useCallback(
    (ev: ReactPointerEvent<T>) => {
      if (disabled) return;
      cancelledRef.current = false;
      startRef.current = {
        x: ev.clientX,
        y: ev.clientY,
        scrollY: typeof window !== 'undefined' ? window.scrollY : 0,
        scrollTop: getNearestScrollTop(ev.currentTarget),
      };
    },
    [disabled],
  );

  const onPointerMove = useCallback(
    (ev: ReactPointerEvent<T>) => {
      if (!startRef.current || cancelledRef.current) return;
      const ok = isScrollSafeTap(
        startRef.current,
        {
          x: ev.clientX,
          y: ev.clientY,
          scrollY: typeof window !== 'undefined' ? window.scrollY : 0,
          scrollTop: getNearestScrollTop(ev.currentTarget),
        },
        moveThresholdPx,
        scrollThresholdPx,
      );
      if (!ok) {
        cancelledRef.current = true;
      }
    },
    [moveThresholdPx, scrollThresholdPx],
  );

  const onPointerCancel = useCallback(() => {
    cancelledRef.current = true;
    startRef.current = null;
  }, []);

  const onClick = useCallback(
    (ev: ReactMouseEvent<T>) => {
      if (disabled || !onTap) return;
      // Keyboard activation (Enter/Space on <button>) has detail === 0.
      if (ev.detail === 0) {
        cancelledRef.current = false;
        startRef.current = null;
        onTap();
        return;
      }
      if (cancelledRef.current) {
        cancelledRef.current = false;
        startRef.current = null;
        return;
      }
      const ok = isScrollSafeTap(
        startRef.current,
        {
          x: ev.clientX,
          y: ev.clientY,
          scrollY: typeof window !== 'undefined' ? window.scrollY : 0,
          scrollTop: getNearestScrollTop(ev.currentTarget),
        },
        moveThresholdPx,
        scrollThresholdPx,
      );
      startRef.current = null;
      if (ok) {
        onTap();
      }
    },
    [disabled, moveThresholdPx, onTap, scrollThresholdPx],
  );

  return {
    onPointerDown,
    onPointerMove,
    onPointerCancel,
    onClick,
  };
}
