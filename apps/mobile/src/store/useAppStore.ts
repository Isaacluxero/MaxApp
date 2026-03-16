import { create } from "zustand";
import type { GuestPredictionInput } from "@maxapp/shared";

interface AppState {
  /** Auth token — null when not logged in */
  accessToken: string | null;
  refreshToken: string | null;

  /** Locally cached input (guest/offline mode) */
  localInput: Partial<GuestPredictionInput>;

  /** Last computed prediction results */
  lastResults: Record<string, unknown> | null;

  // ── Actions ──────────────────────────────────────────────────────────────
  setTokens: (access: string, refresh: string) => void;
  clearAuth: () => void;
  setLocalInput: (input: Partial<GuestPredictionInput>) => void;
  setResults: (results: Record<string, unknown>) => void;
}

export const useAppStore = create<AppState>((set) => ({
  accessToken: null,
  refreshToken: null,
  localInput: {},
  lastResults: null,

  setTokens: (access, refresh) =>
    set({ accessToken: access, refreshToken: refresh }),

  clearAuth: () => set({ accessToken: null, refreshToken: null }),

  setLocalInput: (input) =>
    set((state) => ({ localInput: { ...state.localInput, ...input } })),

  setResults: (results) => set({ lastResults: results }),
}));
