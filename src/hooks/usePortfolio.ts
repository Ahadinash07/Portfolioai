'use client';
import { useState, useCallback } from 'react';
import type { Portfolio } from '@/types';

export function usePortfolio() {
    const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
    const [loading, setLoading] = useState(false);

    const fetchPortfolio = useCallback(async (username: string) => {
        setLoading(true);
        try {
            const res = await fetch(`/api/portfolios/${username}`);
            const data = await res.json();
            if (res.ok) setPortfolio(data.portfolio);
            return data.portfolio;
        } finally {
            setLoading(false);
        }
    }, []);

    const savePortfolio = useCallback(async (portfolioData: Partial<Portfolio>) => {
        setLoading(true);
        try {
            const res = await fetch('/api/portfolios', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(portfolioData),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setPortfolio(data.portfolio);
            return data.portfolio;
        } finally {
            setLoading(false);
        }
    }, []);

    const updatePortfolio = useCallback(async (username: string, updates: Partial<Portfolio>) => {
        setLoading(true);
        try {
            const res = await fetch(`/api/portfolios/${username}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setPortfolio(data.portfolio);
            return data.portfolio;
        } finally {
            setLoading(false);
        }
    }, []);

    return { portfolio, loading, fetchPortfolio, savePortfolio, updatePortfolio, setPortfolio };
}
