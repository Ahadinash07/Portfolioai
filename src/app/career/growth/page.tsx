'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { GlowCard } from '@/components/shared/GlowCard';
import { useAuth } from '@/hooks/useAuth';
import { getAIMemory, getGrowthMetrics, type AIMemoryProfile } from '@/lib/ai-memory';
import { TrendingUp, Brain, Target, Clock, Flame, Award, AlertTriangle, Zap, BarChart3 } from 'lucide-react';

export default function GrowthPage() {
    const { user } = useAuth();
    const [memory, setMemory] = useState<AIMemoryProfile | null>(null);
    const [metrics, setMetrics] = useState<any>(null);

    useEffect(() => {
        if (user?.id) {
            const mem = getAIMemory(user.id);
            setMemory(mem);
            setMetrics(getGrowthMetrics(user.id));
        }
    }, [user?.id]);

    const difficultyColors: Record<string, string> = {
        beginner: 'text-green-400', intermediate: 'text-blue-400',
        advanced: 'text-purple-400', expert: 'text-red-400',
    };

    // Demo data for display when no real data exists
    const scoreHistory = memory?.scoreHistory?.length ? memory.scoreHistory : [45, 52, 48, 60, 55, 68, 72, 65, 78, 82, 75, 85];
    const maxScore = Math.max(...scoreHistory, 100);

    return (
        <div className="flex min-h-screen bg-[var(--background)]">
            <Sidebar />
            <div className="flex-1 flex flex-col">
                <Navbar />
                <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="max-w-5xl mx-auto">
                            <div className="text-center mb-8">
                                <h1 className="text-2xl md:text-3xl font-bold mb-2 flex items-center justify-center gap-3">
                                    <TrendingUp size={28} className="text-green-400" /> Skill <span className="gradient-text">Evolution</span>
                                </h1>
                                <p className="text-sm text-[var(--muted-foreground)]">Track your growth, identify weaknesses, and level up with AI-powered insights</p>
                            </div>

                            {/* Key Metrics */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                                {[
                                    { label: 'AI Confidence', value: `${memory?.confidenceScore || 50}%`, icon: Brain, color: 'from-purple-500 to-pink-500' },
                                    { label: 'Difficulty Level', value: memory?.difficultyLevel || 'beginner', icon: Zap, color: 'from-blue-500 to-cyan-500' },
                                    { label: 'Total Sessions', value: memory?.totalInterviews || 0, icon: BarChart3, color: 'from-green-500 to-emerald-500' },
                                    { label: 'Avg Score', value: `${memory?.avgScore || 0}%`, icon: Target, color: 'from-orange-500 to-red-500' },
                                ].map((s, i) => (
                                    <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                                        <GlowCard className="p-4 text-center">
                                            <s.icon size={18} className="mx-auto mb-2 text-[var(--muted-foreground)]" />
                                            <p className={`text-xl font-black bg-gradient-to-r ${s.color} bg-clip-text text-transparent capitalize`}>{s.value}</p>
                                            <p className="text-[10px] text-[var(--muted-foreground)] mt-1">{s.label}</p>
                                        </GlowCard>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Score Evolution Chart */}
                            <GlowCard className="p-5 mb-6">
                                <h3 className="font-bold text-sm mb-4 flex items-center gap-2"><TrendingUp size={16} className="text-green-400" /> Score Evolution</h3>
                                <div className="flex items-end gap-1.5 h-32">
                                    {scoreHistory.map((score, i) => (
                                        <div key={i} className="flex-1 flex flex-col items-center gap-1">
                                            <span className="text-[8px] text-[var(--muted-foreground)]">{score}</span>
                                            <motion.div
                                                initial={{ height: 0 }}
                                                animate={{ height: `${(score / maxScore) * 100}%` }}
                                                transition={{ duration: 0.5, delay: i * 0.05 }}
                                                className={`w-full rounded-t-md min-h-[4px] ${score >= 70 ? 'bg-gradient-to-t from-green-600 to-green-400' : score >= 50 ? 'bg-gradient-to-t from-yellow-600 to-yellow-400' : 'bg-gradient-to-t from-red-600 to-red-400'}`}
                                            />
                                            <span className="text-[8px] text-[var(--muted-foreground)]">#{i + 1}</span>
                                        </div>
                                    ))}
                                </div>
                                {metrics?.scoreGrowth !== undefined && (
                                    <p className={`text-xs mt-3 font-semibold ${metrics.scoreGrowth >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                        {metrics.scoreGrowth >= 0 ? '📈' : '📉'} {metrics.scoreGrowth >= 0 ? '+' : ''}{metrics.scoreGrowth} points growth
                                    </p>
                                )}
                            </GlowCard>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                {/* Strengths */}
                                <GlowCard className="p-5">
                                    <h3 className="font-bold text-sm mb-3 flex items-center gap-2"><Award size={16} className="text-green-400" /> Strongest Topics</h3>
                                    {(metrics?.strongestTopics?.length ? metrics.strongestTopics : ['JavaScript', 'React', 'Problem Solving']).map((topic: string, i: number) => (
                                        <div key={topic} className="flex items-center gap-2 mb-2">
                                            <span className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center text-[10px] font-bold text-green-400">{i + 1}</span>
                                            <span className="text-sm">{topic}</span>
                                        </div>
                                    ))}
                                </GlowCard>

                                {/* Weaknesses */}
                                <GlowCard className="p-5">
                                    <h3 className="font-bold text-sm mb-3 flex items-center gap-2"><AlertTriangle size={16} className="text-orange-400" /> Predicted Weaknesses</h3>
                                    {(memory?.predictedWeaknesses?.length ? memory.predictedWeaknesses : ['Dynamic Programming', 'System Design', 'Graphs']).map((topic: string, i: number) => (
                                        <div key={topic} className="flex items-center gap-2 mb-2">
                                            <span className="w-5 h-5 rounded-full bg-orange-500/20 flex items-center justify-center text-[10px] font-bold text-orange-400">{i + 1}</span>
                                            <span className="text-sm">{topic}</span>
                                        </div>
                                    ))}
                                    {memory?.repeatedMistakes?.length ? (
                                        <p className="text-[10px] text-red-400 mt-2">⚠️ Repeated mistakes in: {memory.repeatedMistakes.join(', ')}</p>
                                    ) : null}
                                </GlowCard>
                            </div>

                            {/* Adaptive Difficulty */}
                            <GlowCard className="p-5 mb-6">
                                <h3 className="font-bold text-sm mb-3 flex items-center gap-2"><Zap size={16} className="text-purple-400" /> Adaptive Difficulty Engine</h3>
                                <div className="flex items-center gap-4">
                                    {['beginner', 'intermediate', 'advanced', 'expert'].map((level) => (
                                        <div key={level} className={`flex-1 text-center p-3 rounded-xl border transition-all ${memory?.difficultyLevel === level ? 'border-[var(--primary)] bg-[var(--primary)]/10 scale-105' : 'border-[var(--border)] opacity-40'}`}>
                                            <p className={`text-xs font-bold capitalize ${difficultyColors[level]}`}>{level}</p>
                                        </div>
                                    ))}
                                </div>
                                <p className="text-[10px] text-[var(--muted-foreground)] mt-3">
                                    Questions automatically adjust based on your performance. Current level determined by {memory?.totalInterviews || 0} sessions with {memory?.avgScore || 0}% avg score.
                                </p>
                            </GlowCard>

                            {/* Quick Stats */}
                            <div className="grid grid-cols-3 gap-4">
                                <GlowCard className="p-4 text-center">
                                    <Clock size={18} className="mx-auto mb-1 text-blue-400" />
                                    <p className="text-lg font-bold">{metrics?.avgTimePerQuestion || 0}s</p>
                                    <p className="text-[10px] text-[var(--muted-foreground)]">Avg Time/Question</p>
                                </GlowCard>
                                <GlowCard className="p-4 text-center">
                                    <Flame size={18} className="mx-auto mb-1 text-orange-400" />
                                    <p className="text-lg font-bold">{metrics?.streak || 0} days</p>
                                    <p className="text-[10px] text-[var(--muted-foreground)]">Current Streak</p>
                                </GlowCard>
                                <GlowCard className="p-4 text-center">
                                    <TrendingUp size={18} className="mx-auto mb-1 text-green-400" />
                                    <p className="text-lg font-bold">{metrics?.improvementRate || 0}%</p>
                                    <p className="text-[10px] text-[var(--muted-foreground)]">Improvement</p>
                                </GlowCard>
                            </div>
                        </div>
                    </motion.div>
                </main>
            </div>
        </div>
    );
}
