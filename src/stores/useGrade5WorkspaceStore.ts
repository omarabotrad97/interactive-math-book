/**
 * Minimal Zustand store controlling lazy mounting & visibility of the persistent Grade 5 portal
 * plus native React lab/project overlays invoked either via route or from inside Grade 5 stations.
 */
import { create } from 'zustand';

export type ActiveNativeG5Lab =
  | { kind: 'compare'; a?: number; b?: number }
  | { kind: 'ops'; a?: number; b?: number; op?: 'add' | 'sub' }
  | { kind: 'neg'; mode?: 'line' | 'thermo' | 'altitude'; val?: number }
  | { kind: 'table'; preset?: string }
  | { kind: 'mental' }
  | { kind: 'u2project'; tab?: 'overview' | 'lines' | 'lattice' }
  | null;

interface Grade5WorkspaceState {
  mounted: boolean;
  active: boolean;
  activeNativeLab: ActiveNativeG5Lab;
  mountPortal: () => void;
  setActive: (active: boolean) => void;
  openNativeLab: (lab: Exclude<ActiveNativeG5Lab, null>) => void;
  closeNativeLab: () => void;
}

export const useGrade5WorkspaceStore = create<Grade5WorkspaceState>((set) => ({
  mounted: false,
  active: false,
  activeNativeLab: null,
  mountPortal: () => set({ mounted: true }),
  setActive: (active) => set((prev) => ({ mounted: prev.mounted || active, active })),
  openNativeLab: (lab) => set({ activeNativeLab: lab }),
  closeNativeLab: () => set({ activeNativeLab: null }),
}));
