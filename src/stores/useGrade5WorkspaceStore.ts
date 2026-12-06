/**
 * Minimal Zustand store controlling lazy mounting & visibility of the persistent Grade 5 portal.
 */
import { create } from 'zustand';

interface Grade5WorkspaceState {
  mounted: boolean;
  active: boolean;
  mountPortal: () => void;
  setActive: (active: boolean) => void;
}

export const useGrade5WorkspaceStore = create<Grade5WorkspaceState>((set) => ({
  mounted: false,
  active: false,
  mountPortal: () => set({ mounted: true }),
  setActive: (active) => set((prev) => ({ mounted: prev.mounted || active, active })),
}));
