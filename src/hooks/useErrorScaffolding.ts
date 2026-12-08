import { useCallback, useMemo, useReducer } from 'react';

export interface ErrorScaffoldingState {
  errorCount: number;
  helperOpen: boolean;
  guidedChoicesOpen: boolean;
  usedHelp: boolean;
  diagnosticMessage: string | null;
  invalidValues: Array<string | number>;
}

export interface ErrorScaffoldingConfig {
  /**
   * Independent mastery / exit-ticket mode.
   * When true, automatic and manual error scaffolding is strictly disabled.
   */
  noHints?: boolean;
  initialState?: Partial<ErrorScaffoldingState>;
}

type ScaffoldingAction =
  | {
      type: 'RECORD_ERROR';
      noHints: boolean;
      diagnosticMessage?: string | null;
      invalidValue?: string | number | null;
    }
  | { type: 'OPEN_HELPER_MANUALLY'; noHints: boolean }
  | { type: 'CLOSE_HELPER' }
  | { type: 'CLEAR_DIAGNOSTIC' }
  | { type: 'RESET'; noHints: boolean; next?: Partial<ErrorScaffoldingState> };

export function createInitialScaffoldingState(
  config: ErrorScaffoldingConfig = {},
): ErrorScaffoldingState {
  const noHints = Boolean(config.noHints);
  const init = config.initialState;
  return {
    errorCount: Math.max(0, Number(init?.errorCount) || 0),
    helperOpen: !noHints && Boolean(init?.helperOpen),
    guidedChoicesOpen: !noHints && Boolean(init?.guidedChoicesOpen),
    usedHelp: !noHints && Boolean(init?.usedHelp),
    diagnosticMessage: init?.diagnosticMessage ?? null,
    invalidValues: Array.isArray(init?.invalidValues) ? [...init.invalidValues] : [],
  };
}

/**
 * Pure reducer implementing AGENTS.md Sec 3.5 automatic 2-level error scaffolding:
 * - Attempt 1: clean workspace + optional manual helper toggle
 * - Error 1: auto-opens visual helper + calm diagnostic message + marks assisted
 * - Error 2+: auto-reveals guided choice chips alongside visual helper
 * - noHints: true: never auto-opens helper or guided choices and ignores manual helper
 */
export function errorScaffoldingReducer(
  state: ErrorScaffoldingState,
  action: ScaffoldingAction,
): ErrorScaffoldingState {
  switch (action.type) {
    case 'RECORD_ERROR': {
      const nextCount = state.errorCount + 1;
      const nextInvalid =
        action.invalidValue !== undefined &&
        action.invalidValue !== null &&
        !state.invalidValues.includes(action.invalidValue)
          ? [...state.invalidValues, action.invalidValue]
          : state.invalidValues;

      if (action.noHints) {
        return {
          ...state,
          errorCount: nextCount,
          helperOpen: false,
          guidedChoicesOpen: false,
          usedHelp: false,
          diagnosticMessage: action.diagnosticMessage ?? null,
          invalidValues: nextInvalid,
        };
      }

      const openHelper = nextCount >= 1 ? true : state.helperOpen;
      const openChoices = nextCount >= 2 ? true : state.guidedChoicesOpen;
      return {
        ...state,
        errorCount: nextCount,
        helperOpen: openHelper,
        guidedChoicesOpen: openChoices,
        usedHelp: true,
        diagnosticMessage: action.diagnosticMessage ?? state.diagnosticMessage,
        invalidValues: nextInvalid,
      };
    }

    case 'OPEN_HELPER_MANUALLY': {
      if (action.noHints) return state;
      return {
        ...state,
        helperOpen: true,
        usedHelp: true,
      };
    }

    case 'CLOSE_HELPER': {
      return {
        ...state,
        helperOpen: false,
      };
    }

    case 'CLEAR_DIAGNOSTIC': {
      return {
        ...state,
        diagnosticMessage: null,
      };
    }

    case 'RESET': {
      return createInitialScaffoldingState({
        noHints: action.noHints,
        initialState: action.next,
      });
    }
  }
}

export interface UseErrorScaffoldingReturn extends ErrorScaffoldingState {
  noHints: boolean;
  /** True when the unobtrusive optional helper toggle should be offered on Attempt 1. */
  showManualHelperButton: boolean;
  /** Current pedagogical scaffolding level: 0 (independent), 1 (visual helper), 2 (helper + guided choices). */
  level: 0 | 1 | 2;
  recordError: (opts?: {
    diagnosticMessage?: string | null;
    invalidValue?: string | number | null;
  }) => { nextErrorCount: number; level: 0 | 1 | 2 };
  openHelperManually: () => void;
  closeHelper: () => void;
  clearDiagnostic: () => void;
  reset: (next?: Partial<ErrorScaffoldingState>) => void;
}

export function useErrorScaffolding(
  config: ErrorScaffoldingConfig = {},
): UseErrorScaffoldingReturn {
  const noHints = Boolean(config.noHints);
  const [state, dispatch] = useReducer(
    errorScaffoldingReducer,
    config,
    createInitialScaffoldingState,
  );

  const recordError = useCallback(
    (opts?: {
      diagnosticMessage?: string | null;
      invalidValue?: string | number | null;
    }) => {
      const nextErrorCount = state.errorCount + 1;
      const nextLevel: 0 | 1 | 2 = noHints
        ? 0
        : nextErrorCount >= 2
          ? 2
          : 1;
      dispatch({
        type: 'RECORD_ERROR',
        noHints,
        diagnosticMessage: opts?.diagnosticMessage ?? null,
        invalidValue: opts?.invalidValue ?? null,
      });
      return { nextErrorCount, level: nextLevel };
    },
    [noHints, state.errorCount],
  );

  const openHelperManually = useCallback(() => {
    dispatch({ type: 'OPEN_HELPER_MANUALLY', noHints });
  }, [noHints]);

  const closeHelper = useCallback(() => {
    dispatch({ type: 'CLOSE_HELPER' });
  }, []);

  const clearDiagnostic = useCallback(() => {
    dispatch({ type: 'CLEAR_DIAGNOSTIC' });
  }, []);

  const reset = useCallback(
    (next?: Partial<ErrorScaffoldingState>) => {
      dispatch({ type: 'RESET', noHints, next });
    },
    [noHints],
  );

  const level: 0 | 1 | 2 = useMemo(() => {
    if (noHints) return 0;
    if (state.guidedChoicesOpen) return 2;
    if (state.helperOpen) return 1;
    return 0;
  }, [noHints, state.guidedChoicesOpen, state.helperOpen]);

  return {
    ...state,
    noHints,
    level,
    showManualHelperButton: !noHints && !state.helperOpen,
    recordError,
    openHelperManually,
    closeHelper,
    clearDiagnostic,
    reset,
  };
}
