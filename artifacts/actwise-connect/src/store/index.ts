import { create } from "zustand";
import { persist } from "zustand/middleware";

type User = {
  id: number;
  name: string;
  email: string;
  role: "client" | "provider" | "admin";
  phone?: string;
  city?: string;
  avatarUrl?: string;
  language?: "ar" | "en";
  isVerified: boolean;
  createdAt: string;
};

type AppState = {
  lang: "ar" | "en";
  setLang: (lang: "ar" | "en") => void;
  token: string | null;
  user: User | null;
  setAuth: (token: string, user: User) => void;
  updateUser: (partial: Partial<User>) => void;
  logout: () => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      lang: "ar",
      setLang: (lang) => {
        document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
        set({ lang });
      },
      token: null,
      user: null,
      setAuth: (token, user) => set({ token, user }),
      updateUser: (partial) => set((s) => ({ user: s.user ? { ...s.user, ...partial } : s.user })),
      logout: () => set({ token: null, user: null }),
    }),
    {
      name: "actwise-storage",
      onRehydrateStorage: () => (state) => {
        if (state) {
          document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
          if (state.token) {
            localStorage.setItem("actwise_token", state.token);
          }
        }
      },
    }
  )
);
