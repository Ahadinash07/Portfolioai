'use client';
import { useState, useCallback } from 'react';
import type { Interview } from '@/types';

export function useInterview() {
    const [interview, setInterview] = useState<Interview | null>(null);
    const [loading, setLoading] = useState(false);

    const createSession = useCallback(async (sessionData: Partial<Interview>) => {
        setLoading(true);
        try {
            const res = await fetch('/api/interviews', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(sessionData),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setInterview(data.interview);
            return data.interview;
        } finally {
            setLoading(false);
        }
    }, []);

    const updateSession = useCallback(async (id: string, updates: Partial<Interview>) => {
        setLoading(true);
        try {
            const res = await fetch(`/api/interviews/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setInterview(data.interview);
            return data.interview;
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchSession = useCallback(async (id: string) => {
        setLoading(true);
        try {
            const res = await fetch(`/api/interviews/${id}`);
            const data = await res.json();
            if (res.ok) setInterview(data.interview);
            return data.interview;
        } finally {
            setLoading(false);
        }
    }, []);

    return { interview, loading, createSession, updateSession, fetchSession, setInterview };
}
