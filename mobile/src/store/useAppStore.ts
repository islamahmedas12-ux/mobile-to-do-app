import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from '../types';

interface AppStore extends AppState {
  setTheme: (theme: 'dark' | 'light') => void;
  toggleNotifications: () => void;
  setLanguage: (language: 'en' | 'ar') => void;
  completeOnboarding: () => void;
  resetApp: () => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      // Initial state
      theme: 'dark',
      notifications: true,
      language: 'ar',
      isOnboardingComplete: false,

      // Actions
      setTheme: (theme) => set({ theme }),

      toggleNotifications: () =>
        set((state) => ({ notifications: !state.notifications })),

      setLanguage: (language) => set({ language }),

      completeOnboarding: () => set({ isOnboardingComplete: true }),

      resetApp: () =>
        set({
          theme: 'dark',
          notifications: true,
          language: 'ar',
          isOnboardingComplete: false,
        }),
    }),
    {
      name: 'app-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);