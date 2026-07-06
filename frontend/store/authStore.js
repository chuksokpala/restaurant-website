import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '@/lib/axios';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      setUser: (user) => set({ user, isAuthenticated: !!user }),

      login: async (credentials) => {
        set({ isLoading: true });
        try {
          const { data } = await api.post('/auth/login', credentials);
          localStorage.setItem('accessToken', data.data.accessToken);
          set({ user: data.data.user, isAuthenticated: true, isLoading: false });
          return data.data.user;
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      register: async (userData) => {
        set({ isLoading: true });
        try {
          const { data } = await api.post('/auth/register', userData);
          localStorage.setItem('accessToken', data.data.accessToken);
          set({ user: data.data.user, isAuthenticated: true, isLoading: false });
          return data.data.user;
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: async () => {
        try {
          await api.post('/auth/logout');
        } catch {
          // continue logout locally
        }
        localStorage.removeItem('accessToken');
        set({ user: null, isAuthenticated: false });
      },

      fetchProfile: async () => {
        const token = localStorage.getItem('accessToken');
        if (!token) return null;
        try {
          const { data } = await api.get('/auth/profile');
          set({ user: data.data.user, isAuthenticated: true });
          return data.data.user;
        } catch {
          localStorage.removeItem('accessToken');
          set({ user: null, isAuthenticated: false });
          return null;
        }
      },

      isAdmin: () => get().user?.role === 'admin',
      isCustomer: () => get().user?.role === 'customer',
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);

export default useAuthStore;
