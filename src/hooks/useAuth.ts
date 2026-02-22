'use client';
import { useEffect, useCallback } from 'react';
import { useStore } from '@/store/useStore';
import type { User } from '@/types';

export function useAuth() {
    const { user, isAuthenticated, setUser, setAuthenticated } = useStore();

    useEffect(() => {
        // Check localStorage for saved user on mount
        const savedUser = localStorage.getItem('portfolioai_user');
        if (savedUser && !user) {
            try {
                const parsed = JSON.parse(savedUser) as User;
                setUser(parsed);
            } catch {
                localStorage.removeItem('portfolioai_user');
            }
        }
    }, [user, setUser]);

    const login = useCallback(async (email: string, password: string) => {
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Login failed');
        setUser(data.user);
        localStorage.setItem('portfolioai_user', JSON.stringify(data.user));
        return data.user;
    }, [setUser]);

    const signup = useCallback(async (userData: {
        name: string; email: string; password: string; username: string;
        techStack: string[]; experienceLevel: string;
    }) => {
        const res = await fetch('/api/auth/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Signup failed');
        setUser(data.user);
        localStorage.setItem('portfolioai_user', JSON.stringify(data.user));
        return data.user;
    }, [setUser]);

    const logout = useCallback(async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        setUser(null);
        setAuthenticated(false);
        localStorage.removeItem('portfolioai_user');
    }, [setUser, setAuthenticated]);

    return { user, isAuthenticated, login, signup, logout };
}
