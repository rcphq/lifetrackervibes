import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '@/lib/api';
import { clearDatabase, clearSeedStatus } from '@/lib/db';

interface User {
  id: string;
  username: string;
  settings: Record<string, unknown>;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string, confirmPassword: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (username, password) => {
        set({ isLoading: true, error: null });
        try {
          await api.login(username, password);
          const user = await api.getMe();
          set({ user: user as User, isAuthenticated: true, isLoading: false });
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : 'Login failed',
            isLoading: false
          });
          throw err;
        }
      },

      register: async (username, password, confirmPassword) => {
        set({ isLoading: true, error: null });
        try {
          await api.register(username, password, confirmPassword);
          const user = await api.getMe();
          set({ user: user as User, isAuthenticated: true, isLoading: false });
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : 'Registration failed',
            isLoading: false
          });
          throw err;
        }
      },

      logout: async () => {
        api.logout();
        // Clear the local database on logout
        await clearDatabase();
        set({ user: null, isAuthenticated: false });
      },

      checkAuth: async () => {
        const token = api.getToken();
        if (!token) {
          set({ isAuthenticated: false, user: null });
          return;
        }

        try {
          const user = await api.getMe();
          set({ user: user as User, isAuthenticated: true });
        } catch {
          api.logout();
          set({ user: null, isAuthenticated: false });
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        user: state.user,
      }),
    }
  )
);
