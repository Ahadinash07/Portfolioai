// useLeaderboard Hook — SWR-based leaderboard data
'use client';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export function useLeaderboard(tab: 'global' | 'weekly' | string = 'global') {
    const { data, error, mutate } = useSWR(`/api/leaderboard?tab=${tab}`, fetcher);
    return {
        leaderboard: data?.global || data?.data || [],
        isLoading: !data && !error,
        error,
        mutate,
    };
}
