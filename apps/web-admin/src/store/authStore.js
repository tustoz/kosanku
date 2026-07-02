import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      permissions: [],

      setAuth: (user, accessToken, refreshToken) => {
        set({ user, accessToken, refreshToken, permissions: user.permissions || [] });
      },

      setTokens: (accessToken, refreshToken) => {
        set({ accessToken, refreshToken });
      },

      logout: () => {
        set({ user: null, accessToken: null, refreshToken: null, permissions: [] });
      },

      hasPermission: (key) => {
        return get().permissions.includes(key);
      },

      isAuthenticated: () => !!get().accessToken,
    }),
    {
      name: 'kosanku-auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        permissions: state.permissions,
      }),
    }
  )
);

export default useAuthStore;
