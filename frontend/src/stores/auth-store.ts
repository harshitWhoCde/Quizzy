"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/types/api";

interface AuthState {
  token: string | null;
  user: User | null;
  hasHydrated: boolean;
  setSession: (token: string, user: User) => void;
  setHasHydrated: (value: boolean) => void;
  logout: () => void;
}

const TOKEN_COOKIE = "quizzy_token";

function setTokenCookie(token: string) {
  document.cookie = `${TOKEN_COOKIE}=${token}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
}

function clearTokenCookie() {
  document.cookie = `${TOKEN_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      setSession: (token, user) => {
        setTokenCookie(token);
        set({ token, user });
      },
      logout: () => {
        clearTokenCookie();
        set({ token: null, user: null });
      }
    }),
    {
      name: "quizzy-auth",
      partialize: (state) => ({
        token: state.token,
        user: state.user
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);

        if (state?.token) {
          setTokenCookie(state.token);
        }
      }
    }
  )
);
