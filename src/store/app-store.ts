import { create } from 'zustand';

interface AppState {
  /** Null until the database is ready (set once at startup, then by the onboarding). */
  onboarded: boolean | null;
  setOnboarded: (onboarded: boolean) => void;
}

export const useAppStore = create<AppState>()((set) => ({
  onboarded: null,
  setOnboarded: (onboarded) => set({ onboarded }),
}));
