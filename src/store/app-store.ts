import { create } from 'zustand';

export type SplashVariant = 'full' | 'short';

interface AppState {
  /** Null until the database is ready (set once at startup, then by the onboarding). */
  onboarded: boolean | null;
  setOnboarded: (onboarded: boolean) => void;
  /** Splash animation currently playing over the app, if any; `splashRun` remounts it. */
  splash: SplashVariant | null;
  splashRun: number;
  playSplash: (variant: SplashVariant) => void;
  endSplash: () => void;
}

export const useAppStore = create<AppState>()((set) => ({
  onboarded: null,
  setOnboarded: (onboarded) => set({ onboarded }),
  splash: null,
  splashRun: 0,
  playSplash: (splash) => set((s) => ({ splash, splashRun: s.splashRun + 1 })),
  endSplash: () => set({ splash: null }),
}));
