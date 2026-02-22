'use client';
import { useState, useCallback } from 'react';
import type { Resume, Analysis } from '@/types';

export function useResume() {
    const [resume, setResume] = useState<Resume | null>(null);
    const [analysis, setAnalysis] = useState<Analysis | null>(null);
    const [loading, setLoading] = useState(false);

    const uploadResume = useCallback(async (resumeData: Partial<Resume>) => {
        setLoading(true);
        try {
            const res = await fetch('/api/resumes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(resumeData),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setResume(data.resume);
            return data.resume;
        } finally {
            setLoading(false);
        }
    }, []);

    const analyzeResume = useCallback(async (resumeId: string) => {
        setLoading(true);
        try {
            const res = await fetch('/api/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ resumeId }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setAnalysis(data.analysis);
            return data.analysis;
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchResume = useCallback(async (id: string) => {
        setLoading(true);
        try {
            const res = await fetch(`/api/resumes/${id}`);
            const data = await res.json();
            if (res.ok) setResume(data.resume);
            return data.resume;
        } finally {
            setLoading(false);
        }
    }, []);

    return { resume, analysis, loading, uploadResume, analyzeResume, fetchResume, setResume, setAnalysis };
}
