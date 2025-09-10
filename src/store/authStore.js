import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../api/axiosConfig';

export const useAuthStore = create(
  persist(
    (set) => ({
      access: null,
      refresh: null,
      user: null,
      
      login: async (email, password) => {
        try {
          const { data } = await api.post('/auth/token/', { email, password });
          set({ access: data.access, refresh: data.refresh, user: data.user });
          return data;
        } catch (error) {
          console.error("Login failed:", error);
          throw error;
        }
      },
      
      logout: () => {
        set({ access: null, refresh: null, user: null });
      },

      setAccess: (token) => {
        set({ access: token });
      }
    }),
    {
      name: 'auth-storage', // Nombre para el localStorage
    }
  )
);