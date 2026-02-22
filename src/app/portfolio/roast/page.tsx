'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { useAuth } from '@/hooks/useAuth';
import { GlowCard } from '@/components/shared/GlowCard';
import { roastPortfolio } from '@/lib/portfolio-roast';
import { Flame, Heart, Share2, Download, RotateCcw, Eye, AlertTriangle, Trophy } from 'lucide-react';
import { toast } from 'sonner';

export default function PortfolioRoastPage() {
    const { user } = useAuth();
    const [result, setResult] = useState<any>(null);
    const [mode, setMode] = useState<'roast' | 'hype'>('roast');
    const [loading, setLoading] = useState(false);
    const [portfolio, setPortfolio] = useState<any>(null);

    const runRoast = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/portfolios/${user?.username || 'demo'}`);
            const data = await res.json();
            if (data.portfolio) {
                setPortfolio(data.portfolio);
                const roast = roastPortfolio(data.portfolio.sections);
                setResult(roast);
            } else {
                toast.error('No published portfolio found. Build one first!');
            }
        } catch { toast.error('Failed to analyze portfolio'); }
        setLoading(false);
    };

    const gradeColors: Record<string, string> = {
        S: 'from-yellow-400 to-amber-500', A: 'from-green-400 to-emerald-500', B: 'from-blue-400 to-cyan-500',
        C: 'from-orange-400 to-amber-500', D: 'from-red-400 to-rose-500', F: 'from-red-600 to-red-800'
    };

    const scoreColor = (s: number) => s >= 80 ? 'text-green-400' : s >= 50 ? 'text-yellow-400' : 'text-red-400';

    return (
        <div className="flex min-h-screen bg-[var(--background)]">
            <Sidebar />
            <div className="flex-1 flex flex-col">
                <Navbar />
                <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="max-w-4xl mx-auto">
                            {/* Header */}
                            <div className="text-center mb-8">
                                <h1 className="text-3xl md:text-4xl font-bold mb-3 flex items-center justify-center gap-3">
                                    <Flame className="text-orange-400" size={32} /> Portfolio <span className="gradient-text">Roast</span>
                                </h1>
                                <p className="text-[var(--muted-foreground)]">Get brutally honest feedback on your portfolio. Or the kind version. Your call.</p>
                            </div>

                            {!result ? (
                                <div className="text-center py-16">
                                    <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 2 }}
                                        className="w-32 h-32 rounded-full mx-auto mb-8 animated-gradient flex items-center justify-center">
                                        <Flame size={48} className="text-white" />
                                    </motion.div>
                                    <p className="text-lg mb-6 text-[var(--muted-foreground)]">Ready to find out what your portfolio <em>really</em> says about you?</p>
                                    <button onClick={runRoast} disabled={loading}
                                        className="px-8 py-4 rounded-2xl animated-gradient text-white font-bold text-lg hover:scale-105 transition-transform disabled:opacity-50">
                                        {loading ? 'Analyzing...' : '🔥 Roast My Portfolio'}
                                    </button>
                                </div>
                            ) : (
                                <div>
                                    {/* Mode Toggle */}
                                    <div className="flex justify-center gap-2 mb-8">
                                        <button onClick={() => setMode('roast')}
                                            className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center gap-2 ${mode === 'roast' ? 'bg-red-500/10 text-red-400 border border-red-500/30' : 'border border-[var(--border)] text-[var(--muted-foreground)]'}`}>
                                            <Flame size={16} /> Roast Mode
                                        </button>
                                        <button onClick={() => setMode('hype')}
                                            className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center gap-2 ${mode === 'hype' ? 'bg-green-500/10 text-green-400 border border-green-500/30' : 'border border-[var(--border)] text-[var(--muted-foreground)]'}`}>
                                            <Heart size={16} /> Hype Mode
                                        </button>
                                    </div>

                                    {/* Score Card */}
                                    <GlowCard className="p-8 text-center mb-8">
                                        <div className={`w-24 h-24 rounded-full mx-auto mb-4 bg-gradient-to-br ${gradeColors[result.grade]} flex items-center justify-center`}>
                                            <span className="text-white text-4xl font-black">{result.grade}</span>
                                        </div>
                                        <p className="text-4xl font-black mb-2">{result.overallScore}<span className="text-lg text-[var(--muted-foreground)]">/100</span></p>
                                        <p className={`text-lg font-medium ${mode === 'roast' ? 'text-red-400' : 'text-green-400'}`}>
                                            {mode === 'roast' ? result.summary.roast : result.summary.hype}
                                        </p>
                                    </GlowCard>

                                    {/* Section Breakdown */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                                        {result.sections.map((s: any, i: number) => (
                                            <motion.div key={s.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                                                <GlowCard className="p-5 h-full">
                                                    <div className="flex items-center justify-between mb-3">
                                                        <h3 className="font-bold text-sm">{s.name}</h3>
                                                        <span className={`text-xl font-black ${scoreColor(s.score)}`}>{s.score}</span>
                                                    </div>
                                                    <div className="h-2 rounded-full bg-[var(--muted)] mb-3 overflow-hidden">
                                                        <motion.div initial={{ width: 0 }} animate={{ width: `${s.score}%` }} transition={{ duration: 1, delay: i * 0.1 }}
                                                            className={`h-full rounded-full ${s.score >= 80 ? 'bg-green-500' : s.score >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`} />
                                                    </div>
                                                    <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                                                        {mode === 'roast' ? s.roast : s.hype}
                                                    </p>
                                                </GlowCard>
                                            </motion.div>
                                        ))}
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-wrap gap-3 justify-center">
                                        <button onClick={runRoast} className="px-6 py-3 rounded-xl border border-[var(--border)] font-semibold text-sm hover:border-[var(--primary)] transition-colors flex items-center gap-2">
                                            <RotateCcw size={16} /> Re-Analyze
                                        </button>
                                        <button onClick={() => { navigator.clipboard.writeText(`My portfolio scored ${result.overallScore}/100 (Grade: ${result.grade}) on PortfolioAI Roast! 🔥`); toast.success('Copied to clipboard!'); }}
                                            className="px-6 py-3 rounded-xl animated-gradient text-white font-semibold text-sm hover:scale-105 transition-transform flex items-center gap-2">
                                            <Share2 size={16} /> Share My Roast
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </main>
            </div>
        </div>
    );
}
