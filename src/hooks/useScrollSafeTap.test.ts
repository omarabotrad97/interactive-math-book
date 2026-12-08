import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { isScrollSafeTap } from './useScrollSafeTap.ts';

describe('isScrollSafeTap', () => {
  it('accepts stationary taps with minor finger jitter (< 10px)', () => {
    assert.equal(
      isScrollSafeTap(
        { x: 100, y: 200, scrollY: 0, scrollTop: 0 },
        { x: 104, y: 205, scrollY: 0, scrollTop: 0 },
      ),
      true,
    );
  });

  it('rejects drag/scroll gestures when pointer moves >= 10px', () => {
    assert.equal(
      isScrollSafeTap(
        { x: 100, y: 200, scrollY: 0, scrollTop: 0 },
        { x: 100, y: 212, scrollY: 0, scrollTop: 0 },
      ),
      false,
    );
  });

  it('rejects taps when container or window scrolled >= 4px', () => {
    assert.equal(
      isScrollSafeTap(
        { x: 100, y: 200, scrollY: 0, scrollTop: 10 },
        { x: 101, y: 201, scrollY: 0, scrollTop: 18 },
      ),
      false,
    );
    assert.equal(
      isScrollSafeTap(
        { x: 100, y: 200, scrollY: 0, scrollTop: 0 },
        { x: 100, y: 200, scrollY: 12, scrollTop: 0 },
      ),
      false,
    );
  });
});
