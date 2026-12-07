/**
 * Shared modal/sheet coordination store replacing scattered imperative `<dialog>.showModal()` calls.
 */
import { create } from 'zustand';
import type { CurriculumMetadataItem, MilestoneBadgeDef } from '../data/curriculumCatalog';
import type { Grade5LessonKey } from '../types/book';

export type ActiveModalPayload =
  | { type: 'prefs' }
  | { type: 'reset' }
  | { type: 'more' }
  | { type: 'catalogSearch' }
  | { type: 'lessonPicker' }
  | { type: 'report'; lessonKey?: Grade5LessonKey }
  | { type: 'badge'; badge: MilestoneBadgeDef; isPreview: boolean }
  | { type: 'stationInfo'; lessonKey: Grade5LessonKey; nodeId: number }
  | {
      type: 'curriculumInfo';
      item: CurriculumMetadataItem;
      locked?: boolean;
      upcoming?: boolean;
      unlockMessage?: string;
    };

export interface ModalStoreState {
  active: ActiveModalPayload | null;
  openPrefs: () => void;
  openReset: () => void;
  openMore: () => void;
  openCatalogSearch: () => void;
  openLessonPicker: () => void;
  openReport: (lessonKey?: Grade5LessonKey) => void;
  openBadge: (badge: MilestoneBadgeDef, isPreview?: boolean) => void;
  openStationInfo: (lessonKey: Grade5LessonKey, nodeId: number) => void;
  openCurriculumInfo: (payload: Omit<Extract<ActiveModalPayload, { type: 'curriculumInfo' }>, 'type'>) => void;
  closeModal: () => void;
}

export const useModalStore = create<ModalStoreState>((set) => ({
  active: null,
  openPrefs: () => set({ active: { type: 'prefs' } }),
  openReset: () => set({ active: { type: 'reset' } }),
  openMore: () => set({ active: { type: 'more' } }),
  openCatalogSearch: () => set({ active: { type: 'catalogSearch' } }),
  openLessonPicker: () => set({ active: { type: 'lessonPicker' } }),
  openReport: (lessonKey) => set({ active: { type: 'report', lessonKey } }),
  openBadge: (badge, isPreview = false) =>
    set({ active: { type: 'badge', badge, isPreview } }),
  openStationInfo: (lessonKey, nodeId) =>
    set({ active: { type: 'stationInfo', lessonKey, nodeId } }),
  openCurriculumInfo: (payload) =>
    set({ active: { type: 'curriculumInfo', ...payload } }),
  closeModal: () => set({ active: null }),
}));
