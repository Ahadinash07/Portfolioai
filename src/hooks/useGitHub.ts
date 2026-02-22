// useGitHub Hook — GitHub profile + repos fetching
'use client';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export function useGitHub(username: string | null) {
    const { data, error } = useSWR(username ? `/api/github?username=${username}` : null, fetcher);
    return {
        profile: data?.profile || null,
        repos: data?.repos || [],
        languages: data?.languages || {},
        totalStars: data?.totalStars || 0,
        isLoading: !data && !error && !!username,
        error,
    };
}
