'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { GlowCard } from '@/components/shared/GlowCard';
import { useAuth } from '@/hooks/useAuth';
import { GitBranch, Clock, Tag, ChevronRight, RotateCcw, BarChart3, FileText } from 'lucide-react';
import { toast } from 'sonner';

interface ResumeVersion { version: number; tag: string; createdAt: string; commitMessage: string; score?: number; applicationCount?: number; responseCount?: number }

export default function ResumeVersionsPage() {
    const { user } = useAuth();
    const [versions, setVersions] = useState<ResumeVersion[]>([]);
    const [activeVersion, setActiveVersion] = useState(1);
    const [compareMode, setCompareMode] = useState(false);
    const [compareA, setCompareA] = useState<number | null>(null);
    const [compareB, setCompareB] = useState<number | null>(null);

    useEffect(() => {
        // Demo versions
        setVersions([
            { version: 1, tag: 'Initial Upload', createdAt: '2024-01-01', commitMessage: 'First resume upload', score: 62, applicationCount: 2, responseCount: 0 },
            { version: 2, tag: 'Skills Update', createdAt: '2024-01-08', commitMessage: 'Added Docker, Kubernetes, and AWS skills', score: 71, applicationCount: 5, responseCount: 1 },
            { version: 3, tag: 'FAANG Focus', createdAt: '2024-01-15', commitMessage: 'Restructured for FAANG applications, added quantifiable metrics', score: 82, applicationCount: 8, responseCount: 3 },
            { version: 4, tag: 'ATS Optimized', createdAt: '2024-01-22', commitMessage: 'Added missing ATS keywords, reformatted sections, enhanced project descriptions', score: 89, applicationCount: 4, responseCount: 2 },
        ]);
        setActiveVersion(4);
    }, []);

    const restore = (v: number) => {
        setActiveVersion(v);
        toast.success(`Restored to Version ${v}`);
    };

    return (
        <div className="flex min-h-screen bg-[var(--background)]">
            <Sidebar />
            <div className="flex-1 flex flex-col">
                <Navbar />
                <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto">
                        <div className="flex items-center justify-between mb-6">
                            <h1 className="text-xl font-bold flex items-center gap-2"><GitBranch size={22} className="text-purple-400" /> Resume <span className="gradient-text">Versions</span></h1>
                            <button onClick={() => setCompareMode(!compareMode)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${compareMode ? 'border-[var(--primary)] bg-[var(--primary)]/10' : 'border-[var(--border)]'}`}>
                                {compareMode ? 'Exit Compare' : 'Compare Versions'}
                            </button>
                        </div>

                        {/* Score Trend */}
                        <GlowCard className="p-4 mb-6">
                            <h3 className="text-xs font-bold mb-3 flex items-center gap-1.5"><BarChart3 size={14} className="text-green-400" /> Score Evolution</h3>
                            <div className="flex items-end gap-3 h-24">
                                {versions.map((v, i) => (
                                    <div key={v.version} className="flex-1 flex flex-col items-center gap-1">
                                        <span className="text-[10px] font-bold">{v.score}%</span>
                                        <motion.div initial={{ height: 0 }} animate={{ height: `${v.score}%` }}
                                            className={`w-full rounded-t-md ${v.version === activeVersion ? 'bg-gradient-to-t from-[hsl(var(--primary))] to-purple-400' : 'bg-[var(--muted)]'}`} />
                                        <span className="text-[8px] text-[var(--muted-foreground)]">v{v.version}</span>
                                    </div>
                                ))}
                            </div>
                        </GlowCard>

                        {/* Version Timeline */}
                        <div className="relative">
                            <div className="absolute left-5 top-0 bottom-0 w-px bg-[var(--border)]" />
                            {versions.slice().reverse().map((v, i) => (
                                <motion.div key={v.version} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                                    className="relative flex items-start gap-4 mb-4 pl-10">
                                    <div className={`absolute left-3.5 w-3 h-3 rounded-full border-2 ${v.version === activeVersion ? 'bg-[hsl(var(--primary))] border-[hsl(var(--primary))]' : 'bg-[var(--background)] border-[var(--border)]'}`} />
                                    <GlowCard className={`flex-1 p-4 ${v.version === activeVersion ? 'border-[var(--primary)]' : ''}`}>
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="flex items-center gap-2">
                                                <Tag size={12} className="text-purple-400" />
                                                <span className="text-xs font-bold">v{v.version} — {v.tag}</span>
                                                {v.version === activeVersion && <span className="px-1.5 py-0.5 rounded-full bg-green-500/10 text-green-400 text-[8px] font-bold">ACTIVE</span>}
                                            </div>
                                            <span className="text-[10px] text-[var(--muted-foreground)] flex items-center gap-1"><Clock size={10} />{v.createdAt}</span>
                                        </div>
                                        <p className="text-[11px] text-[var(--muted-foreground)] mb-2">{v.commitMessage}</p>
                                        <div className="flex items-center gap-4 text-[10px]">
                                            <span>Score: <strong className={v.score && v.score >= 80 ? 'text-green-400' : 'text-yellow-400'}>{v.score}%</strong></span>
                                            <span>Applications: <strong>{v.applicationCount}</strong></span>
                                            <span>Responses: <strong>{v.responseCount}</strong></span>
                                            <span>Rate: <strong>{v.applicationCount ? Math.round(((v.responseCount || 0) / v.applicationCount) * 100) : 0}%</strong></span>
                                        </div>
                                        <div className="flex gap-2 mt-3">
                                            {v.version !== activeVersion && (
                                                <button onClick={() => restore(v.version)} className="px-2 py-1 rounded-md border border-[var(--border)] text-[10px] font-medium flex items-center gap-1 hover:border-[var(--primary)] transition">
                                                    <RotateCcw size={10} /> Restore
                                                </button>
                                            )}
                                            {compareMode && (
                                                <button onClick={() => !compareA ? setCompareA(v.version) : setCompareB(v.version)}
                                                    className={`px-2 py-1 rounded-md text-[10px] font-medium border ${(compareA === v.version || compareB === v.version) ? 'border-[var(--primary)] bg-[var(--primary)]/10' : 'border-[var(--border)]'}`}>
                                                    {compareA === v.version ? 'Version A ✓' : compareB === v.version ? 'Version B ✓' : 'Select'}
                                                </button>
                                            )}
                                        </div>
                                    </GlowCard>
                                </motion.div>
                            ))}
                        </div>

                        {/* Compare Panel */}
                        {compareMode && compareA && compareB && (
                            <GlowCard className="p-4 mt-4">
                                <h3 className="text-sm font-bold mb-3">Comparing v{compareA} vs v{compareB}</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    {[compareA, compareB].map(vn => {
                                        const v = versions.find(x => x.version === vn)!;
                                        return (
                                            <div key={vn} className="p-3 rounded-lg border border-[var(--border)]">
                                                <p className="text-xs font-bold mb-1">v{v.version} — {v.tag}</p>
                                                <p className="text-[10px]">Score: {v.score}%</p>
                                                <p className="text-[10px]">Applications: {v.applicationCount}</p>
                                                <p className="text-[10px]">Response Rate: {v.applicationCount ? Math.round(((v.responseCount || 0) / v.applicationCount) * 100) : 0}%</p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </GlowCard>
                        )}
                    </motion.div>
                </main>
            </div>
        </div>
    );
}
