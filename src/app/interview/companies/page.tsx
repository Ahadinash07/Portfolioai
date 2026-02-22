'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { GlowCard } from '@/components/shared/GlowCard';
import { Building2, Search, Star, Clock, Target, Users, DollarSign, ChevronRight, ArrowLeftRight, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

const DIFF_COLORS: Record<string, string> = {
    easy: 'bg-green-500/10 text-green-400 border-green-500/20',
    medium: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    hard: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    brutal: 'bg-red-500/10 text-red-400 border-red-500/20',
};

export default function CompanyPredictorPage() {
    const [companies, setCompanies] = useState<any[]>([]);
    const [search, setSearch] = useState('');
    const [selected, setSelected] = useState<any>(null);
    const [compareWith, setCompareWith] = useState<any>(null);
    const [showCompare, setShowCompare] = useState(false);

    useEffect(() => {
        fetch('/data/companies.json').then(r => r.json()).then(d => setCompanies(d.companies || [])).catch(() => {});
    }, []);

    const filtered = search ? companies.filter(c => c.name.toLowerCase().includes(search.toLowerCase())) : companies;

    const formatSalary = (range: any) => {
        if (!range) return 'N/A';
        const fmt = (v: number) => range.currency === 'INR' ? `₹${(v / 100000).toFixed(0)}L` : `$${(v / 1000).toFixed(0)}K`;
        return `${fmt(range.min)} – ${fmt(range.max)}`;
    };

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
                                    <Building2 size={28} className="text-orange-400" /> Interview <span className="gradient-text">Predictor</span>
                                </h1>
                                <p className="text-sm text-[var(--muted-foreground)]">Know what to expect before you interview. Research {companies.length}+ companies.</p>
                            </div>

                            {/* Search */}
                            <div className="relative max-w-lg mx-auto mb-8">
                                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
                                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search companies..."
                                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--card)] text-sm outline-none focus:border-[var(--primary)]" />
                            </div>

                            {/* Compare Mode */}
                            {selected && compareWith && showCompare && (
                                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="font-bold text-sm flex items-center gap-2"><ArrowLeftRight size={16} className="text-purple-400" /> Side-by-Side Comparison</h3>
                                        <button onClick={() => setShowCompare(false)} className="text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)]">Close</button>
                                    </div>
                                    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
                                        <table className="w-full text-sm">
                                            <thead><tr className="border-b border-[var(--border)] bg-[var(--muted)]/30">
                                                <th className="p-4 text-left font-medium text-[var(--muted-foreground)]">Aspect</th>
                                                <th className="p-4 text-center font-bold">{selected.name}</th>
                                                <th className="p-4 text-center font-bold">{compareWith.name}</th>
                                            </tr></thead>
                                            <tbody>
                                                {[
                                                    { label: 'Difficulty', a: selected.difficulty, b: compareWith.difficulty },
                                                    { label: 'Rounds', a: selected.rounds?.length, b: compareWith.rounds?.length },
                                                    { label: 'Salary', a: formatSalary(selected.salaryRange), b: formatSalary(compareWith.salaryRange) },
                                                    { label: 'Industry', a: selected.industry, b: compareWith.industry },
                                                ].map(row => (
                                                    <tr key={row.label} className="border-b border-[var(--border)]">
                                                        <td className="p-3 text-[var(--muted-foreground)] text-xs">{row.label}</td>
                                                        <td className="p-3 text-center text-xs font-semibold">{String(row.a)}</td>
                                                        <td className="p-3 text-center text-xs font-semibold">{String(row.b)}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </motion.div>
                            )}

                            {/* Company Detail */}
                            {selected && !showCompare && (
                                <motion.div key={selected.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                                    <GlowCard className="p-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <div>
                                                <h2 className="text-xl font-bold">{selected.name}</h2>
                                                <span className="text-xs text-[var(--muted-foreground)]">{selected.industry}</span>
                                            </div>
                                            <span className={`px-4 py-1.5 rounded-full text-xs font-bold capitalize border ${DIFF_COLORS[selected.difficulty]}`}>
                                                {selected.difficulty}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                            <div className="p-3 rounded-xl bg-[var(--muted)]/50">
                                                <p className="text-xs text-[var(--muted-foreground)] mb-1 flex items-center gap-1"><Users size={12} /> Rounds</p>
                                                <div className="flex flex-wrap gap-1">
                                                    {selected.rounds?.map((r: string, i: number) => (
                                                        <span key={i} className="px-2 py-0.5 rounded text-[10px] bg-[var(--card)] border border-[var(--border)]">{r}</span>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="p-3 rounded-xl bg-[var(--muted)]/50">
                                                <p className="text-xs text-[var(--muted-foreground)] mb-1 flex items-center gap-1"><Target size={12} /> Common Topics</p>
                                                <div className="flex flex-wrap gap-1">
                                                    {selected.commonTopics?.map((t: string, i: number) => (
                                                        <span key={i} className="px-2 py-0.5 rounded text-[10px] bg-purple-500/10 text-purple-400 border border-purple-500/20">{t}</span>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="p-3 rounded-xl bg-[var(--muted)]/50">
                                                <p className="text-xs text-[var(--muted-foreground)] mb-1 flex items-center gap-1"><DollarSign size={12} /> Salary Range</p>
                                                <p className="font-bold text-sm gradient-text">{formatSalary(selected.salaryRange)}</p>
                                            </div>
                                        </div>

                                        <div className="p-3 rounded-xl bg-[var(--muted)]/50 mb-4">
                                            <p className="text-xs text-[var(--muted-foreground)] mb-1 flex items-center gap-1"><Sparkles size={12} /> Tips</p>
                                            <ul className="text-xs space-y-1">
                                                {selected.tips?.map((t: string, i: number) => <li key={i}>• {t}</li>)}
                                            </ul>
                                        </div>

                                        <button onClick={() => { setCompareWith(null); setShowCompare(false); setSelected(null); }}
                                            className="text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition">← Back to list</button>
                                    </GlowCard>
                                </motion.div>
                            )}

                            {/* Company Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {filtered.map((c, i) => (
                                    <motion.div key={c.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                                        <GlowCard className="p-4 cursor-pointer hover:border-[var(--primary)] transition-colors" onClick={() => setSelected(c)}>
                                            <div className="flex items-center justify-between mb-2">
                                                <h3 className="font-bold text-sm">{c.name}</h3>
                                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize border ${DIFF_COLORS[c.difficulty]}`}>
                                                    {c.difficulty}
                                                </span>
                                            </div>
                                            <p className="text-xs text-[var(--muted-foreground)] mb-2">{c.industry} · {c.rounds?.length} rounds</p>
                                            <div className="flex items-center justify-between">
                                                <p className="text-xs font-semibold gradient-text">{formatSalary(c.salaryRange)}</p>
                                                <div className="flex gap-1">
                                                    <button onClick={(e) => { e.stopPropagation(); setSelected(c); }}
                                                        className="text-xs text-[var(--primary)] hover:underline">Detail</button>
                                                    {selected && selected.name !== c.name && (
                                                        <button onClick={(e) => { e.stopPropagation(); setCompareWith(c); setShowCompare(true); }}
                                                            className="text-xs text-purple-400 hover:underline ml-2">Compare</button>
                                                    )}
                                                </div>
                                            </div>
                                        </GlowCard>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </main>
            </div>
        </div>
    );
}
