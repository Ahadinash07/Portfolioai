// useJobTracker Hook — SWR-based job tracker data fetching
'use client';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export function useJobTracker() {
    const { data, error, mutate } = useSWR('/api/job-tracker', fetcher);
    return {
        applications: data?.applications || data?.data || [],
        isLoading: !data && !error,
        error,
        mutate,
        addApplication: async (app: any) => {
            await fetch('/api/job-tracker', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(app) });
            mutate();
        },
        updateApplication: async (id: string, updates: any) => {
            await fetch(`/api/job-tracker/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updates) });
            mutate();
        },
    };
}
