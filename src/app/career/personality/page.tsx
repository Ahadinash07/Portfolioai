'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { useAuth } from '@/hooks/useAuth';
import { GlowCard } from '@/components/shared/GlowCard';
import { Brain, Share2, Copy, Sparkles, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

const PERSONALITY_TYPES = [
    { type: 'The Architect', emoji: '🏗️', desc: 'You think in systems and patterns. You draw diagrams before writing code. Your strength is building scalable, well-structured solutions.', traits: ['Structured Thinker', 'System Designer', 'Pattern Recognizer'], color: 'from-blue-500 to-cyan-500' },
    { type: 'The Craftsman', emoji: '⚒️', desc: 'You care deeply about code quality. Every function is polished, every variable named perfectly. You believe good code is an art form.', traits: ['Detail Oriented', 'Clean Coder', 'Quality Focused'], color: 'from-purple-500 to-violet-500' },
    { type: 'The Hacker', emoji: '💻', desc: 'Speed is your superpower. You get things done before others finish planning. Ship fast, iterate faster.', traits: ['Fast Builder', 'Problem Solver', 'MVP Mindset'], color: 'from-green-500 to-emerald-500' },
    { type: 'The Explorer', emoji: '🗺️', desc: 'New frameworks? Yes please. You have tried every JS framework ever created and have opinions about all of them. Your curiosity drives innovation.', traits: ['Tech Explorer', 'Early Adopter', 'Versatile'], color: 'from-orange-500 to-amber-500' },
    { type: 'The Leader', emoji: '👑', desc: 'You see the big picture. Code is just a tool — the real challenge is people and process. You turn chaos into productive teams.', traits: ['Big Picture', 'Team Player', 'Strategic'], color: 'from-pink-500 to-rose-500' },
    { type: 'The Scientist', emoji: '🔬', desc: 'Data drives your decisions. You benchmark everything, test every hypothesis, and never ship without evidence. Performance is your religion.', traits: ['Data Driven', 'Performance Geek', 'Analytical'], color: 'from-red-500 to-orange-500' },
];

export default function PersonalityPage() {
    const { user } = useAuth();
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const analyze = async () => {
        setLoading(true);
        // Simulate analysis based on user data
        await new Promise(r => setTimeout(r, 2000));

        const techStack = user?.techStack || [];
        const interviewCount = user?.interviewCount || 0;
        const avgScore = user?.avgScore || 50;

        // Weighted personality determination
        let idx = 0;
        if (techStack.length > 5) idx = 3; // Explorer
        if (avgScore >= 80) idx = 1; // Craftsman
        if (interviewCount >= 5) idx = 0; // Architect
        if (techStack.some(t => ['React', 'Vue', 'Svelte'].includes(t)) && avgScore >= 70) idx = 2; // Hacker
        if (avgScore >= 90) idx = 5; // Scientist

        const personality = PERSONALITY_TYPES[idx];
        const strengthAreas = ['Frontend Architecture', 'Performance Optimization', 'Team Leadership', 'DevOps', 'API Design', 'UI/UX Sense'];
        const weakAreas = ['System Design depth', 'Algorithm Practice', 'Open Source Contributions'];

        setResult({
            ...personality,
            strengths: strengthAreas.slice(0, 3),
            weaknesses: weakAreas.slice(0, 2),
            techStrength: techStack.length >= 3 ? 'Versatile' : 'Specialized',
            interviewReady: avgScore >= 70,
            dailyTip: avgScore >= 80 ? 'Focus on system design to reach the next level' : 'Consistency is key — practice 1 problem daily',
        });
        setLoading(false);
    };

    const shareText = result ? `🎭 My Dev Personality: ${result.emoji} ${result.type}\n\n${result.desc}\n\nTraits: ${result.traits.join(' · ')}\n\nFind yours on PortfolioAI! 🚀` : '';

    return (
        <div className="flex min-h-screen bg-[var(--background)]">
            <Sidebar />
            <div className="flex-1 flex flex-col">
                <Navbar />
                <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="max-w-3xl mx-auto">
                            <div className="text-center mb-8">
                                <h1 className="text-2xl md:text-3xl font-bold mb-2 flex items-center justify-center gap-3">
                                    <Brain size={28} className="text-pink-400" /> Dev <span className="gradient-text">Personality</span>
                                </h1>
                                <p className="text-sm text-[var(--muted-foreground)]">Discover what kind of developer you are based on your profile and behavior</p>
                            </div>

                            {!result ? (
                                <div className="text-center py-16">
                                    <motion.div animate={{ rotate: [0, 5, -5, 0] }} transition={{ repeat: Infinity, duration: 4 }}
                                        className="text-8xl mb-8 mx-auto inline-block">🧬</motion.div>
                                    <p className="text-lg text-[var(--muted-foreground)] mb-6">Your personality awaits...</p>
                                    <button onClick={analyze} disabled={loading}
                                        className="px-10 py-4 rounded-2xl animated-gradient text-white font-bold text-lg hover:scale-105 transition-transform disabled:opacity-50">
                                        {loading ? <><RefreshCw size={20} className="inline animate-spin mr-2" /> Analyzing...</> : <><Sparkles size={20} className="inline mr-2" /> Reveal My Personality</>}
                                    </button>
                                </div>
                            ) : (
                                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                                    {/* Personality Card */}
                                    <GlowCard className="p-8 text-center mb-6">
                                        <p className="text-6xl mb-4">{result.emoji}</p>
                                        <h2 className={`text-3xl font-black bg-gradient-to-r ${result.color} bg-clip-text text-transparent mb-3`}>{result.type}</h2>
                                        <p className="text-sm text-[var(--muted-foreground)] leading-relaxed max-w-md mx-auto mb-4">{result.desc}</p>
                                        <div className="flex flex-wrap justify-center gap-2">
                                            {result.traits.map((t: string) => (
                                                <span key={t} className="px-4 py-1.5 rounded-full text-xs font-semibold border border-[var(--border)] bg-[var(--muted)]/50">{t}</span>
                                            ))}
                                        </div>
                                    </GlowCard>

                                    {/* Details */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                        <GlowCard className="p-5">
                                            <h3 className="font-bold text-sm mb-3 text-green-400">💪 Strengths</h3>
                                            <ul className="space-y-2 text-sm">
                                                {result.strengths.map((s: string) => <li key={s} className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-green-400" />{s}</li>)}
                                            </ul>
                                        </GlowCard>
                                        <GlowCard className="p-5">
                                            <h3 className="font-bold text-sm mb-3 text-orange-400">🎯 Growth Areas</h3>
                                            <ul className="space-y-2 text-sm">
                                                {result.weaknesses.map((w: string) => <li key={w} className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-orange-400" />{w}</li>)}
                                            </ul>
                                        </GlowCard>
                                    </div>

                                    <GlowCard className="p-5 mb-6">
                                        <h3 className="font-bold text-sm mb-2">💡 Daily Tip</h3>
                                        <p className="text-sm text-[var(--muted-foreground)]">{result.dailyTip}</p>
                                    </GlowCard>

                                    <div className="flex justify-center gap-3">
                                        <button onClick={() => setResult(null)} className="px-6 py-3 rounded-xl border border-[var(--border)] text-sm font-semibold flex items-center gap-2">
                                            <RefreshCw size={16} /> Re-analyze
                                        </button>
                                        <button onClick={() => { navigator.clipboard.writeText(shareText); toast.success('Copied!'); }}
                                            className="px-6 py-3 rounded-xl animated-gradient text-white text-sm font-semibold flex items-center gap-2 hover:scale-105 transition-transform">
                                            <Share2 size={16} /> Share on Social
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                </main>
            </div>
        </div>
    );
}
