'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { GlowCard } from '@/components/shared/GlowCard';
import { useAuth } from '@/hooks/useAuth';
import { Trophy, CheckCircle, XCircle, Clock, Zap, ArrowLeft, BarChart3, RefreshCw, TrendingUp, Star, Home } from 'lucide-react';
import Link from 'next/link';

export default function InterviewResultsPage({ params }: { params: Promise<{ id: string }> }) {
    const { user } = useAuth();
    const [session, setSession] = useState<any>(null);

    useEffect(() => {
        params.then(p => {
            fetch(`/api/interviews/${p.id}`).then(r => r.json()).then(d => setSession(d.data || d)).catch(() => {
                // Demo data
                setSession({
                    id: p.id, sessionName: 'React Developer — Medium', techStack: ['React', 'JavaScript'],
                    difficulty: 'medium', totalQuestions: 10, score: 78, maxScore: 100, timeTaken: 1245,
                    xpEarned: 145, status: 'completed',
                    answers: [
                        { questionId: '1', question: 'What is the difference between useMemo and useCallback?', isCorrect: true, timeTaken: 45, score: 10 },
                        { questionId: '2', question: 'Explain the Virtual DOM reconciliation process', isCorrect: true, timeTaken: 60, score: 10 },
                        { questionId: '3', question: 'What are React Server Components?', isCorrect: false, timeTaken: 90, score: 4 },
                        { questionId: '4', question: 'How does useEffect cleanup work?', isCorrect: true, timeTaken: 35, score: 10 },
                        { questionId: '5', question: 'Implement a custom usePrevious hook', isCorrect: true, timeTaken: 120, score: 8 },
                    ],
                    feedback: {
                        strong: ['Good React hooks knowledge', 'Clean code style', 'Quick response time'],
                        improve: ['Study React Server Components', 'Practice system design', 'Work on async patterns'],
                        nextTopics: ['React Query', 'Zustand', 'Testing Library'],
                    },
                });
            });
        });
    }, [params]);

    if (!session) return <div className="flex min-h-screen items-center justify-center"><div className="shimmer w-32 h-32 rounded-full" /></div>;

    const grade = session.score >= 90 ? 'A+' : session.score >= 80 ? 'A' : session.score >= 70 ? 'B' : session.score >= 60 ? 'C' : 'D';
    const gradeColor = session.score >= 90 ? 'text-green-400' : session.score >= 80 ? 'text-blue-400' : session.score >= 70 ? 'text-yellow-400' : session.score >= 60 ? 'text-orange-400' : 'text-red-400';

    return (
        <div className="flex min-h-screen bg-[var(--background)]">
            <Sidebar />
            <div className="flex-1 flex flex-col">
                <Navbar />
                <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto">
                        {/* Score Reveal */}
                        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.3 }}
                            className="text-center mb-8">
                            <div className="inline-flex flex-col items-center">
                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3, type: 'spring', bounce: 0.5 }}
                                    className={`text-7xl font-black ${gradeColor} mb-2`}>{grade}</motion.div>
                                <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ delay: 0.5, duration: 1 }}
                                    className="h-2 rounded-full bg-gradient-to-r from-[hsl(var(--primary))] to-purple-500 mb-3" style={{ maxWidth: 200 }} />
                                <p className="text-3xl font-bold">{session.score}<span className="text-lg text-[var(--muted-foreground)]">/{session.maxScore}</span></p>
                                <p className="text-sm text-[var(--muted-foreground)] mt-1">{session.sessionName}</p>
                            </div>
                        </motion.div>

                        {/* Stats Cards */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                            {[
                                { icon: Clock, label: 'Time', value: `${Math.floor(session.timeTaken / 60)}m ${session.timeTaken % 60}s`, color: 'text-blue-400' },
                                { icon: CheckCircle, label: 'Correct', value: `${session.answers?.filter((a: any) => a.isCorrect).length || 0}/${session.totalQuestions}`, color: 'text-green-400' },
                                { icon: Zap, label: 'XP Earned', value: `+${session.xpEarned}`, color: 'text-purple-400' },
                                { icon: TrendingUp, label: 'Difficulty', value: session.difficulty, color: 'text-orange-400' },
                            ].map((s, i) => (
                                <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 + i * 0.1 }}>
                                    <GlowCard className="p-3 text-center">
                                        <s.icon size={16} className={`mx-auto mb-1 ${s.color}`} />
                                        <p className="text-sm font-bold capitalize">{s.value}</p>
                                        <p className="text-[10px] text-[var(--muted-foreground)]">{s.label}</p>
                                    </GlowCard>
                                </motion.div>
                            ))}
                        </div>

                        {/* Feedback */}
                        {session.feedback && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                <GlowCard className="p-4">
                                    <h3 className="text-xs font-bold text-green-400 mb-2 flex items-center gap-1.5"><Star size={12} /> Strengths</h3>
                                    {session.feedback.strong?.map((s: string, i: number) => <p key={i} className="text-[11px] text-[var(--muted-foreground)] mb-1">✅ {s}</p>)}
                                </GlowCard>
                                <GlowCard className="p-4">
                                    <h3 className="text-xs font-bold text-orange-400 mb-2 flex items-center gap-1.5"><TrendingUp size={12} /> Improve</h3>
                                    {session.feedback.improve?.map((s: string, i: number) => <p key={i} className="text-[11px] text-[var(--muted-foreground)] mb-1">⚡ {s}</p>)}
                                </GlowCard>
                                <GlowCard className="p-4">
                                    <h3 className="text-xs font-bold text-blue-400 mb-2 flex items-center gap-1.5"><BarChart3 size={12} /> Study Next</h3>
                                    {session.feedback.nextTopics?.map((s: string, i: number) => <p key={i} className="text-[11px] text-[var(--muted-foreground)] mb-1">📚 {s}</p>)}
                                </GlowCard>
                            </div>
                        )}

                        {/* Question Review */}
                        <GlowCard className="p-4 mb-6">
                            <h3 className="text-sm font-bold mb-3">Question Review</h3>
                            <div className="space-y-2">
                                {session.answers?.map((a: any, i: number) => (
                                    <div key={i} className={`flex items-center gap-3 p-2 rounded-lg border ${a.isCorrect ? 'border-green-500/20 bg-green-500/5' : 'border-red-500/20 bg-red-500/5'}`}>
                                        {a.isCorrect ? <CheckCircle size={14} className="text-green-400 shrink-0" /> : <XCircle size={14} className="text-red-400 shrink-0" />}
                                        <div className="flex-1 min-w-0">
                                            <p className="text-[11px] truncate">{a.question || `Question ${i + 1}`}</p>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <span className="text-[9px] text-[var(--muted-foreground)]">{a.timeTaken}s</span>
                                            <span className="text-[9px] font-bold">{a.score}pts</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </GlowCard>

                        {/* Actions */}
                        <div className="flex gap-3 flex-wrap">
                            <Link href="/interview/setup" className="px-4 py-2 rounded-lg animated-gradient text-white text-xs font-bold flex items-center gap-1.5 hover:scale-105 transition-transform">
                                <RefreshCw size={12} /> New Interview
                            </Link>
                            <Link href="/interview" className="px-4 py-2 rounded-lg border border-[var(--border)] text-xs font-medium flex items-center gap-1.5 hover:border-[var(--primary)] transition">
                                <ArrowLeft size={12} /> Interview Home
                            </Link>
                            <Link href="/dashboard" className="px-4 py-2 rounded-lg border border-[var(--border)] text-xs font-medium flex items-center gap-1.5 hover:border-[var(--primary)] transition">
                                <Home size={12} /> Dashboard
                            </Link>
                        </div>
                    </motion.div>
                </main>
            </div>
        </div>
    );
}
