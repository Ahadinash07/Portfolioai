import { create } from 'zustand';
import type { AppState, User } from '@/types';

export const useStore = create<AppState>((set) => ({
    user: null,
    isAuthenticated: false,
    sidebarOpen: true,
    setUser: (user: User | null) => set({ user, isAuthenticated: !!user }),
    setAuthenticated: (v: boolean) => set({ isAuthenticated: v }),
    toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
    setSidebarOpen: (v: boolean) => set({ sidebarOpen: v }),
}));
