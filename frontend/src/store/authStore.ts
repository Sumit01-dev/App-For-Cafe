import { create } from 'zustand';
import { User } from '@/types';
import { api } from '@/api/client';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  fetchMe: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  setUser: (user) => set({ user }),
  fetchMe: async () => {
    const token = localStorage.getItem('access_token');
    if (!token) return set({ user: null });
    set({ isLoading: true });
    try {
      const { data } = await api.get<User>('/auth/me/');
      set({ user: data, isLoading: false });
    } catch {
      set({ user: null, isLoading: false });
    }
  },
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    set({ user: null });
  },
}));
