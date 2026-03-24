import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ThemeSettings, Notification, UIState } from '@/types';

interface UIStore extends UIState {
  // Theme actions
  setTheme: (theme: Partial<ThemeSettings>) => void;
  toggleThemeMode: () => void;
  resetTheme: () => void;

  // Sidebar actions
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;

  // Notification actions
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  clearNotifications: () => void;

  // Modal actions
  openModal: (modal: keyof UIState['modals']) => void;
  closeModal: (modal: keyof UIState['modals']) => void;
  closeAllModals: () => void;

  // Utility actions
  setMobileMenuOpen: (open: boolean) => void;
  toggleMobileMenu: () => void;

  // Computed
  getUnreadNotifications: () => Notification[];
  getUnreadCount: () => number;
}

const defaultTheme: ThemeSettings = {
  mode: 'dark',
  primaryColor: '#6366f1',
  fontSize: 'medium',
  compactMode: false,
};

export const useUIStore = create<UIStore>()(
  persist(
    (set, get) => ({
      // Initial state
      theme: defaultTheme,
      sidebarOpen: true,
      notifications: [],
      modals: {
        todo: false,
        project: false,
        category: false,
        profile: false,
      },

      // Theme actions
      setTheme: (newTheme: Partial<ThemeSettings>) => {
        set((state) => ({
          theme: { ...state.theme, ...newTheme },
        }));

        // Update CSS custom properties
        const { theme } = get();
        const root = document.documentElement;

        if (theme.mode === 'dark') {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }

        // Update primary color
        root.style.setProperty('--primary-color', theme.primaryColor);

        // Update font size
        const fontSizes = {
          small: '14px',
          medium: '16px',
          large: '18px',
        };
        root.style.setProperty('--base-font-size', fontSizes[theme.fontSize]);

        // Update compact mode
        if (theme.compactMode) {
          root.classList.add('compact-mode');
        } else {
          root.classList.remove('compact-mode');
        }
      },

      toggleThemeMode: () => {
        const currentMode = get().theme.mode;
        const newMode = currentMode === 'dark' ? 'light' : 'dark';
        get().setTheme({ mode: newMode });
      },

      resetTheme: () => {
        set({ theme: defaultTheme });
        get().setTheme(defaultTheme);
      },

      // Sidebar actions
      toggleSidebar: () => {
        set((state) => ({ sidebarOpen: !state.sidebarOpen }));
      },

      setSidebarOpen: (sidebarOpen: boolean) => {
        set({ sidebarOpen });
      },

      // Notification actions
      addNotification: (notification: Omit<Notification, 'id'>) => {
        const newNotification: Notification = {
          ...notification,
          id: crypto.randomUUID(),
        };

        set((state) => ({
          notifications: [newNotification, ...state.notifications],
        }));

        // Auto-remove info/success notifications after 5 seconds
        if (notification.type === 'info' || notification.type === 'success') {
          setTimeout(() => {
            get().removeNotification(newNotification.id);
          }, 5000);
        }
      },

      removeNotification: (id: string) => {
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        }));
      },

      markNotificationAsRead: (id: string) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        }));
      },

      markAllNotificationsAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        }));
      },

      clearNotifications: () => {
        set({ notifications: [] });
      },

      // Modal actions
      openModal: (modal: keyof UIState['modals']) => {
        set((state) => ({
          modals: { ...state.modals, [modal]: true },
        }));
      },

      closeModal: (modal: keyof UIState['modals']) => {
        set((state) => ({
          modals: { ...state.modals, [modal]: false },
        }));
      },

      closeAllModals: () => {
        set({
          modals: {
            todo: false,
            project: false,
            category: false,
            profile: false,
          },
        });
      },

      // Utility actions
      setMobileMenuOpen: (open: boolean) => {
        // For mobile responsive menu
        set({ sidebarOpen: open });
      },

      toggleMobileMenu: () => {
        set((state) => ({ sidebarOpen: !state.sidebarOpen }));
      },

      // Computed functions
      getUnreadNotifications: () => {
        const { notifications } = get();
        return notifications.filter((n) => !n.read);
      },

      getUnreadCount: () => {
        return get().getUnreadNotifications().length;
      },
    }),
    {
      name: 'ui-storage',
      partialize: (state) => ({
        theme: state.theme,
        sidebarOpen: state.sidebarOpen,
      }),
      onRehydrateStorage: () => (state) => {
        // Apply theme settings on app start
        if (state?.theme) {
          // Theme will be applied in App.tsx
        }
      },
    }
  )
);