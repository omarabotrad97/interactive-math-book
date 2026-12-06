/**
 * Primary application progress, navigation state, and settings Zustand store.
 * Synchronizes losslessly with `localStorage` (`rihlat_almalayeen_state_v1`).
 */
import { create } from 'zustand';
import {
  G1_MUTE_KEY,
  STORAGE_KEY,
  computeTotalPoints,
  createDefaultBookState,
  getLocalDateString,
  hydrateBookState,
  readPersistedBookState,
  readTestModeEnabled,
  writePersistedBookState,
  writeTestModeEnabled,
  type BookState,
  type CatalogState,
} from './persistence';
import type { Grade1LessonStore } from '../data/grade1Registry';
import type { Grade1LessonKey, Grade5LessonKey, GradeId, MapSubView } from '../types/book';

export interface BookStoreState {
  book: BookState;
  testModeEnabled: boolean;
  totalPoints: number;
  refreshFromStorage: () => void;
  setBookState: (updater: (prev: BookState) => BookState) => void;
  toggleMuted: () => void;
  setMuted: (muted: boolean) => void;
  toggleTestMode: () => void;
  setStudentName: (name: string) => void;
  setCatalog: (patch: Partial<CatalogState>) => void;
  setActiveGrade: (grade: GradeId) => void;
  setMapSubView: (subView: MapSubView) => void;
  setLastActiveLesson: (lessonKey: Grade5LessonKey) => void;
  setViewMode: (viewMode: string) => void;
  setL1ActiveNode: (nodeId: number) => void;
  toggleL1StageExpanded: (stageId: number) => void;
  setGrade1LastActive: (lessonKey: Grade1LessonKey) => void;
  updateGrade1LessonStore: (
    lessonKey: Grade1LessonKey,
    updater: (prev: Grade1LessonStore) => Grade1LessonStore,
  ) => void;
  awardAiQuizBonus: (quizId: string) => boolean;
  resetAllProgress: (preservePrefs?: boolean) => void;
}

const initialBook = readPersistedBookState();
const initialTestMode = readTestModeEnabled();

function commitBook(next: BookState): Pick<BookStoreState, 'book' | 'totalPoints'> {
  writePersistedBookState(next);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(G1_MUTE_KEY, String(next.muted));
    }
  } catch {
    // Ignore storage rejection.
  }
  return {
    book: next,
    totalPoints: computeTotalPoints(next),
  };
}

export const useBookStore = create<BookStoreState>((set) => ({
  book: initialBook,
  testModeEnabled: initialTestMode,
  totalPoints: computeTotalPoints(initialBook),

  refreshFromStorage: () => {
    const fresh = readPersistedBookState();
    const tm = readTestModeEnabled();
    set({
      book: fresh,
      testModeEnabled: tm,
      totalPoints: computeTotalPoints(fresh),
    });
  },

  setBookState: (updater) =>
    set((state) => commitBook(updater(state.book))),

  toggleMuted: () =>
    set((state) => commitBook({ ...state.book, muted: !state.book.muted })),

  setMuted: (muted) =>
    set((state) => commitBook({ ...state.book, muted })),

  toggleTestMode: () =>
    set((state) => {
      const next = !state.testModeEnabled;
      writeTestModeEnabled(next);
      return { testModeEnabled: next };
    }),

  setStudentName: (name) =>
    set((state) => commitBook({ ...state.book, studentName: name.trim() })),

  setCatalog: (patch) =>
    set((state) =>
      commitBook({
        ...state.book,
        catalog: { ...state.book.catalog, ...patch },
      }),
    ),

  setActiveGrade: (grade) =>
    set((state) => commitBook({ ...state.book, activeGrade: grade })),

  setMapSubView: (mapSubView) =>
    set((state) => commitBook({ ...state.book, mapSubView })),

  setLastActiveLesson: (lessonKey) =>
    set((state) => commitBook({ ...state.book, lastActiveLesson: lessonKey })),

  setViewMode: (viewMode) =>
    set((state) => commitBook({ ...state.book, viewMode })),

  setL1ActiveNode: (nodeId) =>
    set((state) => commitBook({ ...state.book, activeNode: nodeId })),

  toggleL1StageExpanded: (stageId) =>
    set((state) => {
      const exists = state.book.expandedStages.includes(stageId);
      const nextStages = exists
        ? state.book.expandedStages.filter((id) => id !== stageId)
        : [...state.book.expandedStages, stageId];
      return commitBook({ ...state.book, expandedStages: nextStages });
    }),

  setGrade1LastActive: (lessonKey) =>
    set((state) =>
      commitBook({
        ...state.book,
        grade1: { ...state.book.grade1, lastActiveLesson: lessonKey },
      }),
    ),

  updateGrade1LessonStore: (lessonKey, updater) =>
    set((state) => {
      const current = state.book.grade1[lessonKey];
      const updated = updater(current);
      return commitBook({
        ...state.book,
        grade1: {
          ...state.book.grade1,
          lastActiveLesson: lessonKey,
          [lessonKey]: updated,
        },
      });
    }),

  awardAiQuizBonus: (quizId) => {
    let granted = false;
    set((state) => {
      const today = getLocalDateString();
      const prevQuiz = state.book.aiQuiz;
      const isSameDay = prevQuiz.day === today;
      const currentRewarded = isSameDay ? prevQuiz.rewarded : 0;
      const seenList = [...(prevQuiz.seen || [])];
      const normalizedId = String(quizId || '');

      if (currentRewarded < 3 && (!normalizedId || !seenList.includes(normalizedId))) {
        granted = true;
        if (normalizedId) {
          seenList.push(normalizedId);
          if (seenList.length > 100) seenList.shift();
        }
        return commitBook({
          ...state.book,
          infiniteStats: {
            ...state.book.infiniteStats,
            bonusPoints: (state.book.infiniteStats.bonusPoints || 0) + 10,
          },
          aiQuiz: {
            day: today,
            rewarded: currentRewarded + 1,
            seen: seenList,
          },
        });
      }

      if (!isSameDay) {
        return commitBook({
          ...state.book,
          aiQuiz: {
            day: today,
            rewarded: 0,
            seen: seenList,
          },
        });
      }

      return state;
    });
    return granted;
  },

  resetAllProgress: () =>
    set((state) => {
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.removeItem(STORAGE_KEY);
        }
      } catch {
        // Ignore storage errors.
      }
      const fresh = createDefaultBookState();
      fresh.muted = state.book.muted;
      return commitBook(fresh);
    }),
}));

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (ev) => {
    if (ev.key === STORAGE_KEY || ev.key === null) {
      const hydrated = hydrateBookState(ev.newValue);
      useBookStore.setState({
        book: hydrated,
        totalPoints: computeTotalPoints(hydrated),
      });
    }
  });
}
