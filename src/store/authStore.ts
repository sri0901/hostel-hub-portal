import { create } from 'zustand';
import { User, UserRole } from '@/types';

interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setSession: (user: User, token: string) => void;
  clearSession: () => void;
  setIsLoading: (isLoading: boolean) => void;
  hasRole: (role: UserRole) => boolean;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  // Related auth fields change together so they can never disagree.
  setSession: (user, token) => set({ user, token, isAuthenticated: true }),
  clearSession: () => set({ user: null, token: null, isAuthenticated: false }),
  setIsLoading: (isLoading) => set({ isLoading }),

  hasRole: (role: UserRole) => {
    const { user } = get();
    return user?.role === role;
  },
}));
