import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createTimerBag } from './useTimerBag.ts';

describe('createTimerBag', () => {
  it('cancels pending timeouts and runs custom cleanups on dispose', async () => {
    const bag = createTimerBag();
    let fired = false;
    let cleaned = 0;

    bag.setTimeout(() => {
      fired = true;
    }, 30);
    bag.addCleanup(() => {
      cleaned += 1;
    });

    assert.equal(bag.isDisposed(), false);
    bag.dispose();
    assert.equal(bag.isDisposed(), true);
    assert.equal(cleaned, 1);

    await new Promise((r) => setTimeout(r, 60));
    assert.equal(fired, false);
  });

  it('ignores new timers and invokes added cleanups immediately after dispose', () => {
    const bag = createTimerBag();
    bag.dispose();
    const id = bag.setTimeout(() => {}, 10);
    assert.equal(id, -1);

    let immediate = false;
    bag.addCleanup(() => {
      immediate = true;
    });
    assert.equal(immediate, true);
  });

  it('detaches EventTarget listeners on clearAll and allows reuse before dispose', () => {
    const bag = createTimerBag();
    const target = new EventTarget();
    let count = 0;
    bag.on(target, 'ping', () => {
      count += 1;
    });

    target.dispatchEvent(new Event('ping'));
    assert.equal(count, 1);

    bag.clearAll();
    target.dispatchEvent(new Event('ping'));
    assert.equal(count, 1);
    assert.equal(bag.isDisposed(), false);

    // Reusable after clearAll
    bag.on(target, 'ping', () => {
      count += 10;
    });
    target.dispatchEvent(new Event('ping'));
    assert.equal(count, 11);
    bag.dispose();
  });
});
