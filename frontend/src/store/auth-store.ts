"use client";

import { create } from "zustand";
import { api, setAccessToken } from "@/lib/api-client";
import type { User } from "@/lib/types";

type AuthState = {
  user: User | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  bootstrap: () => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  setUser: (user) => set({ user }),
  bootstrap: async () => {
    try {
      const user = await api.me();
      set({ user, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },
  logout: async () => {
    await api.logout().catch(() => undefined);
    setAccessToken(null);
    set({ user: null });
  }
}));

