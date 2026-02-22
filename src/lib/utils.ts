import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatDate(date: string) {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

export function getGradeFromScore(score: number): { grade: string; color: string } {
    if (score >= 90) return { grade: 'A+', color: '#22c55e' };
    if (score >= 80) return { grade: 'A', color: '#4ade80' };
    if (score >= 70) return { grade: 'B', color: '#facc15' };
    if (score >= 60) return { grade: 'C', color: '#fb923c' };
    if (score >= 50) return { grade: 'D', color: '#f87171' };
    return { grade: 'F', color: '#ef4444' };
}

export function getScoreColor(score: number): string {
    if (score >= 76) return '#22c55e';
    if (score >= 61) return '#facc15';
    if (score >= 41) return '#fb923c';
    return '#ef4444';
}

export function generateId(): string {
    return crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2) + Date.now().toString(36);
}

export function truncate(str: string, length: number): string {
    if (str.length <= length) return str;
    return str.slice(0, length) + '...';
}

export function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
