import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeVerticalOp } from './verticalAddSub.ts';

describe('computeVerticalOp', () => {
  it('computes vertical addition with carry propagation accurately', () => {
    const meta = computeVerticalOp('add', 3421664, 1897632);
    assert.equal(meta.exact, 5319296);
    assert.equal(meta.columns[0].resultDigit, 6);
    assert.equal(meta.columns[2].carryOut, 1); // 6 + 6 = 12
    assert.equal(meta.columns[3].carryIn, 1);
  });

  it('computes vertical subtraction with cascading borrow across zeros', () => {
    const meta = computeVerticalOp('sub', 5000000, 1234567);
    assert.equal(meta.exact, 3765433);
    assert.equal(meta.columns[0].borrowedFromLeft, true);
    assert.equal(meta.columns[0].resultDigit, 3);
    assert.equal(meta.columns[6].resultDigit, 3);
  });

  it('swaps operands when bottom > top in subtraction', () => {
    const meta = computeVerticalOp('sub', 1200, 3500);
    assert.equal(meta.swapped, true);
    assert.equal(meta.exact, 2300);
  });
});
