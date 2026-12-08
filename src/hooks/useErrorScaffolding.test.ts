import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialScaffoldingState,
  errorScaffoldingReducer,
} from './useErrorScaffolding.ts';

describe('useErrorScaffolding reducer (AGENTS.md 2-level scaffolding)', () => {
  it('starts clean on Attempt 1, opens visual helper on Error 1, and reveals guided choices on Error 2+', () => {
    let state = createInitialScaffoldingState();
    assert.equal(state.errorCount, 0);
    assert.equal(state.helperOpen, false);
    assert.equal(state.guidedChoicesOpen, false);
    assert.equal(state.usedHelp, false);

    // Error 1: auto-opens visual helper + marks assisted
    state = errorScaffoldingReducer(state, {
      type: 'RECORD_ERROR',
      noHints: false,
      diagnosticMessage: 'عدّ العناصر من جديد.',
      invalidValue: 5,
    });
    assert.equal(state.errorCount, 1);
    assert.equal(state.helperOpen, true);
    assert.equal(state.guidedChoicesOpen, false);
    assert.equal(state.usedHelp, true);
    assert.equal(state.diagnosticMessage, 'عدّ العناصر من جديد.');
    assert.deepEqual(state.invalidValues, [5]);

    // Error 2: reveals guided choice chips alongside visual helper
    state = errorScaffoldingReducer(state, {
      type: 'RECORD_ERROR',
      noHints: false,
      diagnosticMessage: 'اختر من البطاقات الإرشادية.',
      invalidValue: 7,
    });
    assert.equal(state.errorCount, 2);
    assert.equal(state.helperOpen, true);
    assert.equal(state.guidedChoicesOpen, true);
    assert.deepEqual(state.invalidValues, [5, 7]);
  });

  it('strictly disables auto-scaffolding and manual helper when noHints is true (exit tickets)', () => {
    let state = createInitialScaffoldingState({
      noHints: true,
      initialState: { helperOpen: true, guidedChoicesOpen: true },
    });
    assert.equal(state.helperOpen, false);
    assert.equal(state.guidedChoicesOpen, false);

    state = errorScaffoldingReducer(state, { type: 'OPEN_HELPER_MANUALLY', noHints: true });
    assert.equal(state.helperOpen, false);
    assert.equal(state.usedHelp, false);

    state = errorScaffoldingReducer(state, {
      type: 'RECORD_ERROR',
      noHints: true,
      invalidValue: 3,
    });
    state = errorScaffoldingReducer(state, {
      type: 'RECORD_ERROR',
      noHints: true,
      invalidValue: 4,
    });
    assert.equal(state.errorCount, 2);
    assert.equal(state.helperOpen, false);
    assert.equal(state.guidedChoicesOpen, false);
    assert.equal(state.usedHelp, false);
  });

  it('supports manual helper open and clean reset', () => {
    let state = createInitialScaffoldingState();
    state = errorScaffoldingReducer(state, { type: 'OPEN_HELPER_MANUALLY', noHints: false });
    assert.equal(state.helperOpen, true);
    assert.equal(state.usedHelp, true);
    assert.equal(state.guidedChoicesOpen, false);

    state = errorScaffoldingReducer(state, { type: 'RESET', noHints: false });
    assert.equal(state.errorCount, 0);
    assert.equal(state.helperOpen, false);
    assert.equal(state.usedHelp, false);
  });
});
